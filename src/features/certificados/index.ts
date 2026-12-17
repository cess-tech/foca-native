// A porta da frente da feature: só o que as telas usam. De fora, importe @/features/certificados.
export type {
  Bonus,
  Certificado,
  CertificadoAVenda,
  CertificadoConsultado,
  CertificadoLegado,
  Emitivel,
  ResultadoConsulta,
  SituacaoCertificado,
  TipoConsulta,
} from './api';
export { CertificadoCard } from './components/CertificadoCard';
export { CursoCertificadoItem } from './components/CursoCertificadoItem';
export { LegadoCard } from './components/LegadoCard';
export { PreviaCertificado } from './components/PreviaCertificado';
export {
  certificadosKeys,
  registrarSemEsperar,
  useAVendaQuery,
  useBaixarPdfMutation,
  useBonusQuery,
  useCompartilharImagemMutation,
  useConsultarMutation,
  useEmitiveisQuery,
  useGerarLegadoMutation,
  useLegadosQuery,
  useMeusCertificadosQuery,
  useReprocessarMutation,
  useSolicitarPeloPlanoMutation,
} from './queries';
export {
  aVendaSemEmitiveis,
  certificadoErrorKey,
  type CertificadoErrorKey,
  certificadosVisiveis,
  dataCompleta,
  diaMes,
  type EmitivelAssistido,
  emitiveisAssistidos,
  faltaIdentidade,
  separarTituloLegado,
  tempoAte,
  type TempoRestante,
} from './utils';
