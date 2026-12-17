import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/env';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

import { urlDoPdf } from './api';
import { nomeDoPdf } from './utils';

// Baixar e compartilhar os arquivos do certificado, como no foca-mobile: o app baixa para o cache
// do aparelho (expo-file-system) e abre a folha de compartilhar do sistema (expo-sharing), de
// onde a pessoa salva nos arquivos, abre no leitor de PDF ou manda pelo WhatsApp. No navegador
// vale o arquivos.web.ts (o Metro escolhe pelo final do nome).

async function compartilhar(arquivo: File, mimeType: string, UTI: string) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new AppError('unknown', { message: 'compartilhar_indisponivel' });
  }
  await Sharing.shareAsync(arquivo.uri, { mimeType, UTI });
}

// O PDF: o endereço temporário do Storage, baixado para o cache e entregue à folha do sistema.
export async function baixarPdf(arquivoPath: string, codigo: string | null): Promise<void> {
  const nome = nomeDoPdf(codigo);
  const url = await urlDoPdf(arquivoPath, nome);
  try {
    const arquivo = await File.downloadFileAsync(url, new File(Paths.cache, nome), {
      idempotent: true,
    });
    await compartilhar(arquivo, 'application/pdf', 'com.adobe.pdf');
  } catch (error) {
    throw toAppError(error);
  }
}

// A imagem para as redes (Edge certificado-imagem): a arte com o nome, o curso e as horas, sem
// CPF nem código. A Edge pede a sessão da pessoa no cabeçalho, então o download leva o token.
export async function compartilharImagem(certificadoId: string): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new AppError('unauthorized');
  const url = `${SUPABASE_URL}/functions/v1/certificado-imagem?certificado=${encodeURIComponent(certificadoId)}`;
  try {
    const arquivo = await File.downloadFileAsync(
      url,
      new File(Paths.cache, `certificado-${certificadoId}.png`),
      {
        idempotent: true,
        headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_PUBLISHABLE_KEY },
      },
    );
    await compartilhar(arquivo, 'image/png', 'public.png');
  } catch (error) {
    throw toAppError(error);
  }
}
