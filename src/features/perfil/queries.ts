import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { STORE_PLATFORM } from '@/env';
import { STALE } from '@/lib/queryClient';

import {
  adiarOnboarding,
  type AtualizacaoDoPerfil,
  atualizarPerfil,
  completarPerfil,
  type DadosDoPerfil,
  fetchAreasDoUsuario,
  fetchAvatarUrl,
  fetchCategorias,
  fetchMinhaExclusao,
  fetchPerfil,
  fetchPlanosOferta,
  recuperarMinhaConta,
  registrarOnboardingVisto,
  salvarDadosCertificado,
  solicitarMinhaExclusao,
} from './api';
import { type OrigemFoto, trocarFotoPerfil } from './avatar';

export const perfilKeys = {
  all: ['perfil'] as const,
  perfil: (usuarioId: string) => [...perfilKeys.all, 'perfil', usuarioId] as const,
  areas: (usuarioId: string) => [...perfilKeys.all, 'areas', usuarioId] as const,
  avatar: (avatarPath: string) => [...perfilKeys.all, 'avatar', avatarPath] as const,
  categorias: () => [...perfilKeys.all, 'categorias'] as const,
  planos: (plataforma: string) => [...perfilKeys.all, 'planos', plataforma] as const,
};

// usuarioId null = sem conta (visitante): a consulta não roda.
export function usePerfilQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: perfilKeys.perfil(usuarioId ?? ''),
    queryFn: () => fetchPerfil(usuarioId ?? ''),
    enabled: usuarioId !== null,
  });
}

export function useAreasDoUsuarioQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: perfilKeys.areas(usuarioId ?? ''),
    queryFn: () => fetchAreasDoUsuario(usuarioId ?? ''),
    enabled: usuarioId !== null,
  });
}

// As áreas mudam pouco: uma hora de cache.
export function useCategoriasQuery() {
  return useQuery({
    queryKey: perfilKeys.categorias(),
    queryFn: fetchCategorias,
    staleTime: STALE.HOURS.ONE,
  });
}

// A URL assinada vale 1 h; o cache dura menos, para nunca mostrar uma vencida.
export function useAvatarUrlQuery(avatarPath: string | null) {
  return useQuery({
    queryKey: perfilKeys.avatar(avatarPath ?? ''),
    queryFn: () => fetchAvatarUrl(avatarPath ?? ''),
    enabled: avatarPath !== null,
    staleTime: STALE.MINUTES.THIRTY,
  });
}

// Os planos da loja do aparelho (Google Play no Android, App Store no iPhone).
export function usePlanosOfertaQuery() {
  return useQuery({
    queryKey: perfilKeys.planos(STORE_PLATFORM),
    queryFn: () => fetchPlanosOferta(STORE_PLATFORM),
    staleTime: STALE.HOURS.ONE,
  });
}

// Depois de gravar o perfil, o que estava em cache sobre ele está velho.
function useInvalidarPerfil() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: perfilKeys.all });
}

export function useCompletarPerfilMutation() {
  const invalidar = useInvalidarPerfil();
  return useMutation({
    mutationFn: (dados: DadosDoPerfil) => completarPerfil(dados),
    onSuccess: invalidar,
  });
}

export function useAdiarOnboardingMutation() {
  const invalidar = useInvalidarPerfil();
  return useMutation({ mutationFn: adiarOnboarding, onSuccess: invalidar });
}

export function useRegistrarOnboardingVistoMutation() {
  return useMutation({ mutationFn: registrarOnboardingVisto });
}

export function useAtualizarPerfilMutation() {
  const invalidar = useInvalidarPerfil();
  return useMutation({
    mutationFn: (dados: AtualizacaoDoPerfil) => atualizarPerfil(dados),
    onSuccess: invalidar,
  });
}

export function useSalvarDadosCertificadoMutation(usuarioId: string) {
  const invalidar = useInvalidarPerfil();
  return useMutation({
    mutationFn: ({ nome, cpfDigitos }: { nome: string; cpfDigitos: string | null }) =>
      salvarDadosCertificado(usuarioId, nome, cpfDigitos),
    onSuccess: invalidar,
  });
}

// --- Exclusão de conta --------------------------------------------------------------------

export const exclusaoKeys = {
  all: ['exclusao'] as const,
  minha: (usuarioId: string) => [...exclusaoKeys.all, 'minha', usuarioId] as const,
};

// Lida ao abrir o app com conta: com a exclusão agendada, o app mostra só a tela de conta
// desativada (o servidor recusa o resto). Sem cache: o estado muda com o pedido e a recuperação.
export function useMinhaExclusaoQuery(usuarioId: string | null) {
  return useQuery({
    queryKey: exclusaoKeys.minha(usuarioId ?? ''),
    queryFn: fetchMinhaExclusao,
    enabled: usuarioId !== null,
    staleTime: 0,
  });
}

export function useSolicitarExclusaoMutation() {
  return useMutation({ mutationFn: solicitarMinhaExclusao });
}

export function useRecuperarContaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recuperarMinhaConta,
    // Conta de volta: tudo o que estava em cache (inclusive os erros "conta desativada") é velho.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

// Troca a foto. O arquivo tem sempre o mesmo nome: as URLs assinadas em cache apontam para a
// foto antiga, por isso o perfil e as URLs são lidos de novo.
export function useTrocarFotoMutation(usuarioId: string) {
  const invalidar = useInvalidarPerfil();
  return useMutation({
    mutationFn: (origem: OrigemFoto) => trocarFotoPerfil(usuarioId, origem),
    onSuccess: (resultado) => {
      if (resultado.status === 'ok') void invalidar();
    },
  });
}
