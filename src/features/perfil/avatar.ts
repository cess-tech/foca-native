import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

// Foto de perfil: o mesmo armazenamento e as mesmas regras do foca-app e do foca-mobile.
// - Bucket privado avatares, arquivo <uid>/avatar.jpg (a regra do Storage só deixa gravar na
//   própria pasta).
// - JPEG quadrado de até 512 px (recorte central, qualidade 0,85), regravado por cima.
// - usuarios.avatar_path aponta para ele, e a exibição usa uma URL assinada de 1 h.
// O bucket aceita até 2 MB: a foto sai daqui bem abaixo disso.

export type OrigemFoto = 'galeria' | 'camera';

export type ResultadoFoto =
  | { status: 'ok' }
  | { status: 'cancelado' }
  | { status: 'semPermissao' }
  | { status: 'grandeDemais' };

const LADO_MAXIMO = 512;
const QUALIDADE = 0.85;
// O site recusa a original acima de 8 MB; aqui também.
const LIMITE_ORIGINAL = 8 * 1024 * 1024;

export async function trocarFotoPerfil(
  usuarioId: string,
  origem: OrigemFoto,
): Promise<ResultadoFoto> {
  if (origem === 'camera') {
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) return { status: 'semPermissao' };
  }
  // allowsEditing + aspect 1:1: o recorte quadrado do próprio sistema. O recorte abaixo garante o
  // quadrado mesmo se a imagem vier retangular.
  const opcoes: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  };
  const escolha =
    origem === 'camera'
      ? await ImagePicker.launchCameraAsync(opcoes)
      : await ImagePicker.launchImageLibraryAsync(opcoes);
  const foto = escolha.canceled ? null : escolha.assets[0];
  if (!foto) return { status: 'cancelado' };
  if (foto.fileSize && foto.fileSize > LIMITE_ORIGINAL) return { status: 'grandeDemais' };

  const lado = Math.min(foto.width, foto.height);
  const destino = Math.min(lado, LADO_MAXIMO);
  const contexto = ImageManipulator.manipulate(foto.uri);
  if (foto.width !== foto.height) {
    contexto.crop({
      originX: Math.floor((foto.width - lado) / 2),
      originY: Math.floor((foto.height - lado) / 2),
      width: lado,
      height: lado,
    });
  }
  contexto.resize({ width: destino, height: destino });
  const imagem = await contexto.renderAsync();
  const salva = await imagem.saveAsync({ compress: QUALIDADE, format: SaveFormat.JPEG });
  const corpo = await new File(salva.uri).arrayBuffer();

  const caminho = `${usuarioId}/avatar.jpg`;
  const envio = await supabase.storage
    .from('avatares')
    .upload(caminho, corpo, { upsert: true, contentType: 'image/jpeg', cacheControl: '0' });
  if (envio.error) throw toAppError(envio.error);

  // 0 linhas não é sucesso: a conta precisa ter a linha em usuarios.
  const { data, error } = await supabase
    .from('usuarios')
    .update({ avatar_path: caminho })
    .eq('id', usuarioId)
    .select('id');
  if (error) throw toAppError(error);
  if (data.length === 0) {
    throw new AppError('notFound', { message: 'foto sem conta', cause: { code: 'zero_linhas' } });
  }
  return { status: 'ok' };
}
