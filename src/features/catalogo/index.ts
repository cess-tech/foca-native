// A porta da frente da feature: só o que as telas usam. De fora, importe @/features/catalogo.
export type {
  ItemCatalogo,
  Material,
  MeuConteudo,
  MeusConteudos,
  PlanoLoja,
  SecaoCatalogo,
} from './api';
export { CongressoCard } from './components/CongressoCard';
export { CursoCompraCard } from './components/CursoCompraCard';
export { CursoPoster } from './components/CursoPoster';
export { FocaflixBarra } from './components/FocaflixBarra';
export { FocaflixCard } from './components/FocaflixCard';
export { FocaflixFaixa } from './components/FocaflixFaixa';
export { FocaflixMarca } from './components/FocaflixMarca';
export { MaterialCard } from './components/MaterialCard';
export { MeuConteudoPoster } from './components/MeuConteudoPoster';
export { ResumoDoConteudo } from './components/ResumoDoConteudo';
export { Top10Item } from './components/Top10Item';
export {
  catalogoKeys,
  useApostilasQuery,
  useCatalogoQuery,
  useDocumentosQuery,
  useLiberadosQuery,
  useMinhasComprasQuery,
  useOfertaFocaflixQuery,
  usePlanosLojaQuery,
  usePopupFocaflixQuery,
  useRegistrarEventoPopupMutation,
  useTop10Query,
} from './queries';
export {
  catalogoFocaflix,
  type CategoriaDoCatalogo,
  categoriasDoCatalogo,
  congressos,
  daCategoria,
  type DestinoDoCartao,
  destinoDoCartao,
  edicaoDoCongresso,
  ehPeriodo,
  estaTrancado,
  estreias,
  filtrarPorNome,
  formatarPreco,
  gratuitosDaSemana,
  type Periodo,
  planoComCongresso,
  planoFocaflix,
  precoPorDia,
  sugestoes,
  todosOsCursos,
  top10,
} from './utils';
