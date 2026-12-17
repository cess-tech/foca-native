import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/env';
import { AppError, appErrorFromStatus, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

import { urlDoPdf } from './api';
import type * as NoCelular from './arquivos';
import { nomeDoPdf } from './utils';

// Os arquivos do certificado no navegador (pnpm web, só para desenvolver). Na web não há o cache
// do aparelho (expo-file-system) nem a folha de compartilhar do sistema: o PDF e a imagem vão
// para a pasta de downloads do computador. As funções seguem a assinatura das do arquivos.ts (o
// "typeof NoCelular" confere), e as telas não mudam.

// O download pelo navegador: um link com o atributo download, clicado por código.
function baixarNoNavegador(url: string, nome: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.rel = 'noopener';
  link.click();
}

// O endereço temporário do Storage já pede o download com o nome do arquivo (urlDoPdf).
export const baixarPdf: typeof NoCelular.baixarPdf = async (arquivoPath, codigo) => {
  const nome = nomeDoPdf(codigo);
  baixarNoNavegador(await urlDoPdf(arquivoPath, nome), nome);
};

// A imagem vem da Edge certificado-imagem, que pede a sessão no cabeçalho. Por isso ela é buscada
// primeiro e só depois entregue ao navegador, como um arquivo da própria página (blob:).
export const compartilharImagem: typeof NoCelular.compartilharImagem = async (certificadoId) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new AppError('unauthorized');
  const url = `${SUPABASE_URL}/functions/v1/certificado-imagem?certificado=${encodeURIComponent(certificadoId)}`;
  try {
    const resposta = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_PUBLISHABLE_KEY },
    });
    if (!resposta.ok) throw appErrorFromStatus(resposta.status, 'certificado-imagem');
    const endereco = URL.createObjectURL(await resposta.blob());
    baixarNoNavegador(endereco, `certificado-${certificadoId}.png`);
    // Solta a imagem da memória depois que o download começou (na hora, alguns navegadores
    // cancelariam o download).
    setTimeout(() => URL.revokeObjectURL(endereco), 1000);
  } catch (error) {
    throw toAppError(error);
  }
};
