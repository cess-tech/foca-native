import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { catalogoKeys } from '@/features/catalogo';
import { logger } from '@/lib/logger';

import {
  concluirAula,
  type EventoDoCurso,
  fetchAcesso,
  fetchAulas,
  fetchCurso,
  fetchMateriais,
  registrarEventoDoCurso,
} from './api';

// As chaves levam a conta: o acesso, as aulas liberadas e o progresso mudam com a sessão.
export const aulasKeys = {
  all: ['aulas'] as const,
  curso: (conteudoId: string) => [...aulasKeys.all, 'curso', conteudoId] as const,
  acesso: (conta: string, conteudoId: string) =>
    [...aulasKeys.all, 'acesso', conta, conteudoId] as const,
  aulas: (conta: string, conteudoId: string) =>
    [...aulasKeys.all, 'lista', conta, conteudoId] as const,
  materiais: (conta: string, conteudoId: string) =>
    [...aulasKeys.all, 'materiais', conta, conteudoId] as const,
};

export function useCursoQuery(conteudoId: string) {
  return useQuery({
    queryKey: aulasKeys.curso(conteudoId),
    queryFn: () => fetchCurso(conteudoId),
  });
}

// O acesso tem prazos (fim das aulas, janela do certificado): é lido de novo ao voltar à tela.
export function useAcessoQuery(usuarioId: string, conteudoId: string) {
  return useQuery({
    queryKey: aulasKeys.acesso(usuarioId, conteudoId),
    queryFn: () => fetchAcesso(conteudoId),
    staleTime: 0,
  });
}

export function useAulasQuery(usuarioId: string, conteudoId: string) {
  return useQuery({
    queryKey: aulasKeys.aulas(usuarioId, conteudoId),
    queryFn: () => fetchAulas(conteudoId),
  });
}

export function useMateriaisQuery(usuarioId: string, conteudoId: string) {
  return useQuery({
    queryKey: aulasKeys.materiais(usuarioId, conteudoId),
    queryFn: () => fetchMateriais(conteudoId),
  });
}

// Grava a aula como concluída. Depois, a lista de aulas (com o concluída do servidor) e as
// listas de Minhas compras (o andamento) estão velhas. O evento aula_concluida é só medida: se
// falhar, a aula continua concluída.
export function useConcluirAulaMutation(usuarioId: string, conteudoId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (aulaId: string) => concluirAula(usuarioId, aulaId),
    onSuccess: async (_vazio, aulaId) => {
      registrarSemEsperar('aula_concluida', aulaId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: aulasKeys.aulas(usuarioId, conteudoId) }),
        // Só Minhas compras: o catálogo em si não muda com a aula concluída.
        queryClient.invalidateQueries({ queryKey: [...catalogoKeys.all, 'meus'] }),
      ]);
    },
  });
}

// Os eventos de medida não seguram a tela: falha vira só um aviso no log.
export function registrarSemEsperar(tipo: EventoDoCurso, referencia: string) {
  registrarEventoDoCurso(tipo, referencia).catch((error: unknown) => {
    logger.warn('evento do curso não registrado', { tipo, error });
  });
}
