// A porta da frente da feature: só o que as telas usam. De fora, importe @/features/aulas.
export type { AcessoCurso, Aula, Curso, MaterialDoCurso, MotivoAcesso } from './api';
export { AulaItem } from './components/AulaItem';
export { CartaoCertificado } from './components/CartaoCertificado';
export { CartaoCurso } from './components/CartaoCurso';
export { MaterialItem } from './components/MaterialItem';
export { PlayerFoca } from './components/player/PlayerFoca';
export {
  aulasKeys,
  registrarSemEsperar,
  useAcessoQuery,
  useAulasQuery,
  useConcluirAulaMutation,
  useCursoQuery,
  useMateriaisQuery,
} from './queries';
export {
  agruparPorModulo,
  aulaAtual,
  certificadoDoCurso,
  type CertificadoDoCurso,
  contarConcluidas,
  diaMes,
  extrairIdYoutube,
  type GrupoDeAulas,
  numeroDaAula,
  ofereceCertificadoAoConcluir,
  prazoDoCurso,
  type PrazoDoCurso,
  proximaAula,
  ultimoMinuto,
} from './utils';
