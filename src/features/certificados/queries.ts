import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { aulasKeys } from '@/features/aulas';
import { catalogoKeys } from '@/features/catalogo';
import { logger } from '@/lib/logger';

import {
  consultarCertificados,
  fetchAVenda,
  fetchBonus,
  fetchEmitiveis,
  fetchLegados,
  fetchMeusCertificados,
  gerarLegado,
  registrarDownload,
  reprocessarCertificado,
  solicitarPeloPlano,
  type TipoConsulta,
} from './api';
import { baixarPdf, compartilharImagem } from './arquivos';

// As chaves levam a conta: tudo aqui é da pessoa.
export const certificadosKeys = {
  all: ['certificados'] as const,
  meus: (conta: string) => [...certificadosKeys.all, 'meus', conta] as const,
  bonus: (conteudoIds: readonly string[]) =>
    [...certificadosKeys.all, 'bonus', [...conteudoIds].sort().join(',')] as const,
  legados: (conta: string) => [...certificadosKeys.all, 'legados', conta] as const,
  emitiveis: (conta: string) => [...certificadosKeys.all, 'emitiveis', conta] as const,
  aVenda: (conta: string) => [...certificadosKeys.all, 'a-venda', conta] as const,
};

// Um certificado recém-pedido fica em "preparando" até o servidor emitir: a lista é lida de novo
// ao voltar à aba.
export function useMeusCertificadosQuery(usuarioId: string) {
  return useQuery({
    queryKey: certificadosKeys.meus(usuarioId),
    queryFn: fetchMeusCertificados,
    staleTime: 0,
  });
}

export function useBonusQuery(conteudoIds: readonly string[]) {
  return useQuery({
    queryKey: certificadosKeys.bonus(conteudoIds),
    queryFn: () => fetchBonus(conteudoIds),
    enabled: conteudoIds.length > 0,
  });
}

export function useLegadosQuery(usuarioId: string) {
  return useQuery({
    queryKey: certificadosKeys.legados(usuarioId),
    queryFn: fetchLegados,
  });
}

// O saldo do plano muda a cada emissão: sem cache longo.
export function useEmitiveisQuery(usuarioId: string) {
  return useQuery({
    queryKey: certificadosKeys.emitiveis(usuarioId),
    queryFn: fetchEmitiveis,
    staleTime: 0,
  });
}

export function useAVendaQuery(usuarioId: string) {
  return useQuery({
    queryKey: certificadosKeys.aVenda(usuarioId),
    queryFn: fetchAVenda,
  });
}

// Depois de emitir ou gerar, o que estava em cache sobre certificados, o acesso do curso (o
// cartão do certificado) e Minhas compras está velho.
function useInvalidarDepoisDeEmitir() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: certificadosKeys.all }),
      queryClient.invalidateQueries({ queryKey: aulasKeys.all }),
      queryClient.invalidateQueries({ queryKey: [...catalogoKeys.all, 'meus'] }),
    ]);
}

// Emite pelo plano (solicitar_certificado_assinatura). O erro traz o código do servidor:
// sem_identidade leva aos Dados pessoais (faltaIdentidade, em utils.ts).
export function useSolicitarPeloPlanoMutation() {
  const invalidar = useInvalidarDepoisDeEmitir();
  return useMutation({
    mutationFn: (conteudoId: string) => solicitarPeloPlano(conteudoId),
    onSuccess: invalidar,
  });
}

export function useGerarLegadoMutation() {
  const invalidar = useInvalidarDepoisDeEmitir();
  return useMutation({
    mutationFn: (legadoId: string) => gerarLegado(legadoId),
    onSuccess: invalidar,
  });
}

export function useReprocessarMutation() {
  const invalidar = useInvalidarDepoisDeEmitir();
  return useMutation({
    mutationFn: (certificadoId: string) => reprocessarCertificado(certificadoId),
    onSuccess: invalidar,
  });
}

// O registro do download é só medida: falha vira um aviso no log.
export function registrarSemEsperar(certificadoId: string, acao: 'ver' | 'baixar') {
  registrarDownload(certificadoId, acao).catch((error: unknown) => {
    logger.warn('download do certificado não registrado', { acao, error });
  });
}

type ArquivoDoCertificado = {
  // null no certificado da plataforma anterior: a RPC não devolve o id, e o download não é
  // registrado.
  certificadoId: string | null;
  arquivoPath: string;
  codigo: string | null;
};

export function useBaixarPdfMutation() {
  return useMutation({
    mutationFn: async ({ certificadoId, arquivoPath, codigo }: ArquivoDoCertificado) => {
      await baixarPdf(arquivoPath, codigo);
      if (certificadoId) registrarSemEsperar(certificadoId, 'baixar');
    },
  });
}

export function useCompartilharImagemMutation() {
  return useMutation({
    mutationFn: (certificadoId: string) => compartilharImagem(certificadoId),
  });
}

export function useConsultarMutation() {
  return useMutation({
    mutationFn: ({ tipo, valor }: { tipo: TipoConsulta; valor: string }) =>
      consultarCertificados(tipo, valor),
  });
}
