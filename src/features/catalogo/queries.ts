import { useMutation, useQuery } from '@tanstack/react-query';

import { STALE } from '@/lib/queryClient';

import {
  type EventoPopupFocaflix,
  fetchApostilas,
  fetchCatalogo,
  fetchDocumentos,
  fetchMeusConteudos,
  fetchOfertaFocaflix,
  fetchPlanosLoja,
  fetchPopupFocaflix,
  fetchTop10,
  registrarEventoPopupFocaflix,
} from './api';

// As chaves levam a conta (ou 'visitante'): o catálogo muda com a sessão (área do aluno, acesso
// próprio) e, ao trocar de conta, o cache da anterior não vale.
export const catalogoKeys = {
  all: ['catalogo'] as const,
  catalogo: (conta: string) => [...catalogoKeys.all, 'lista', conta] as const,
  top10: () => [...catalogoKeys.all, 'top10'] as const,
  meus: (conta: string, bloco: string) => [...catalogoKeys.all, 'meus', conta, bloco] as const,
  apostilas: (conta: string) => [...catalogoKeys.all, 'apostilas', conta] as const,
  documentos: (conta: string) => [...catalogoKeys.all, 'documentos', conta] as const,
  oferta: (conta: string) => [...catalogoKeys.all, 'oferta-focaflix', conta] as const,
  popup: (conta: string) => [...catalogoKeys.all, 'popup-focaflix', conta] as const,
  planos: () => [...catalogoKeys.all, 'planos'] as const,
};

const VISITANTE = 'visitante';

// O catálogo do aluno. usuarioId null = visitante: a view responde sem as colunas da pessoa.
export function useCatalogoQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: catalogoKeys.catalogo(usuarioId ?? VISITANTE),
    queryFn: fetchCatalogo,
  });
}

// O ranking muda devagar (janela de 30 dias): quinze minutos de cache.
export function useTop10Query() {
  return useQuery({
    queryKey: catalogoKeys.top10(),
    queryFn: fetchTop10,
    staleTime: STALE.MINUTES.FIFTEEN,
  });
}

// As portas abaixo pedem conta: com usuarioId null (visitante), a consulta não roda.

export function useMinhasComprasQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: catalogoKeys.meus(usuarioId ?? VISITANTE, 'meus'),
    queryFn: () => fetchMeusConteudos('meus'),
    enabled: usuarioId !== null,
  });
}

// O que a pessoa tem liberado, para a busca da Início. Só roda enquanto há uma busca.
export function useLiberadosQuery(usuarioId: string | null, buscando: boolean) {
  return useQuery({
    queryKey: catalogoKeys.meus(usuarioId ?? VISITANTE, 'liberados'),
    queryFn: () => fetchMeusConteudos('liberados'),
    enabled: usuarioId !== null && buscando,
  });
}

export function useApostilasQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: catalogoKeys.apostilas(usuarioId ?? VISITANTE),
    queryFn: fetchApostilas,
    enabled: usuarioId !== null,
  });
}

export function useDocumentosQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: catalogoKeys.documentos(usuarioId ?? VISITANTE),
    queryFn: fetchDocumentos,
    enabled: usuarioId !== null,
  });
}

// Se o FocaFlix é oferecido a esta pessoa. Visitante: não (o servidor pede sessão).
export function useOfertaFocaflixQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: catalogoKeys.oferta(usuarioId ?? VISITANTE),
    queryFn: fetchOfertaFocaflix,
    enabled: usuarioId !== null,
  });
}

// Se o pop-up automático aparece agora. Sem cache: o servidor conta as aparições do dia, e a
// resposta de minutos atrás pode não valer mais.
export function usePopupFocaflixQuery(usuarioId: string | null, liberado: boolean) {
  return useQuery({
    queryKey: catalogoKeys.popup(usuarioId ?? VISITANTE),
    queryFn: fetchPopupFocaflix,
    enabled: usuarioId !== null && liberado,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useRegistrarEventoPopupMutation() {
  return useMutation({
    mutationFn: (tipo: EventoPopupFocaflix) => registrarEventoPopupFocaflix(tipo),
  });
}

// Os preços mudam pouco: uma hora de cache.
export function usePlanosLojaQuery() {
  return useQuery({
    queryKey: catalogoKeys.planos(),
    queryFn: fetchPlanosLoja,
    staleTime: STALE.HOURS.ONE,
  });
}
