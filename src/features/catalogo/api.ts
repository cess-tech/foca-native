import { STORE_CHANNEL, STORE_PLATFORM } from '@/env';
import { toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { Json } from '@/types';

// O catálogo do aluno e o que mora em volta dele na Início e na aba Cursos: Top 10, Minhas
// compras, apostilas, documentos e as ofertas do FocaFlix. Tudo o que decide vem pronto do
// servidor (docs/portas.md do foca-app): a seção de cada curso, se é da área do aluno, se ele já
// tem acesso, quem vê a oferta do FocaFlix. Aqui só se busca e se dá nome em português às colunas.

// --- Catálogo (view_catalogo_aluno) ---------------------------------------------------------

// 'no_ar': turma com aulas nesta semana (grátis). 'em_breve': turma que estreia em breve.
// 'catalogo': sem turma aberta, só no FocaFlix ou na compra avulsa.
export type SecaoCatalogo = 'no_ar' | 'em_breve' | 'catalogo';

export type ItemCatalogo = {
  id: string;
  tipo: 'curso' | 'congresso';
  nome: string;
  // A capa vertical, ou a horizontal quando o conteúdo não tem a vertical. Já é o endereço
  // público (o gatilho do banco calcula a capa que o app mostra).
  capa: string | null;
  // Número e sigla da edição dos congressos ("2º CBFONO").
  numero: number | null;
  codigo: string | null;
  categoriaId: string | null;
  categoriaNome: string | null;
  secao: SecaoCatalogo;
  // A estreia da semana (o servidor marca um só).
  ehEstreia: boolean;
  ehReabertura: boolean;
  daAreaDoAluno: boolean;
  // Compra avulsa paga ou compra da turma exibida: o cartão sai sem cadeado.
  acessoProprio: boolean;
  acessoAte: string | null;
  diasRestantes: number | null;
  // Primeiro dia de aulas da turma exibida (data, sem hora).
  dataSemanaAula: string | null;
  // Quando as aulas da turma saem do ar (data e hora).
  fimAulasEm: string | null;
  totalAulas: number | null;
  // Datas do congresso (data, sem hora).
  realizacaoInicio: string | null;
  realizacaoFim: string | null;
};

// Só as colunas que as telas usam: a view tem mais de 40, e cada uma a mais é tráfego pago.
const COLUNAS_CATALOGO = [
  'id',
  'tipo',
  'nome',
  'imagem',
  'capa_vertical',
  'numero',
  'codigo',
  'categoria_id',
  'categoria_nome',
  'secao',
  'eh_estreia',
  'eh_reabertura',
  'da_area_do_aluno',
  'acesso_proprio',
  'acesso_ate',
  'dias_restantes',
  'data_semana_aula',
  'fim_aulas_em',
  'total_aulas',
  'data_realizacao_inicio',
  'data_realizacao_fim',
].join(', ');

type LinhaCatalogo = {
  id: string | null;
  tipo: string | null;
  nome: string | null;
  imagem: string | null;
  capa_vertical: string | null;
  numero: number | null;
  codigo: string | null;
  categoria_id: string | null;
  categoria_nome: string | null;
  secao: string | null;
  eh_estreia: boolean | null;
  eh_reabertura: boolean | null;
  da_area_do_aluno: boolean | null;
  acesso_proprio: boolean | null;
  acesso_ate: string | null;
  dias_restantes: number | null;
  data_semana_aula: string | null;
  fim_aulas_em: string | null;
  total_aulas: number | null;
  data_realizacao_inicio: string | null;
  data_realizacao_fim: string | null;
};

function paraSecao(valor: string | null): SecaoCatalogo {
  return valor === 'no_ar' || valor === 'em_breve' ? valor : 'catalogo';
}

export function paraItemCatalogo(linha: LinhaCatalogo): ItemCatalogo | null {
  // A view vem de um left join: linha sem id ou nome não é um conteúdo que dê para mostrar.
  if (!linha.id || !linha.nome) return null;
  return {
    id: linha.id,
    tipo: linha.tipo === 'congresso' ? 'congresso' : 'curso',
    nome: linha.nome,
    capa: linha.capa_vertical ?? linha.imagem,
    numero: linha.numero,
    codigo: linha.codigo,
    categoriaId: linha.categoria_id,
    categoriaNome: linha.categoria_nome,
    secao: paraSecao(linha.secao),
    ehEstreia: linha.eh_estreia === true,
    ehReabertura: linha.eh_reabertura === true,
    daAreaDoAluno: linha.da_area_do_aluno === true,
    acessoProprio: linha.acesso_proprio === true,
    acessoAte: linha.acesso_ate,
    diasRestantes: linha.dias_restantes,
    dataSemanaAula: linha.data_semana_aula,
    fimAulasEm: linha.fim_aulas_em,
    totalAulas: linha.total_aulas,
    realizacaoInicio: linha.data_realizacao_inicio,
    realizacaoFim: linha.data_realizacao_fim,
  };
}

// O catálogo inteiro, dos mais novos para os mais antigos (a mesma ordem do PWA). O visitante
// também lê: a view responde ao anon.
export async function fetchCatalogo(): Promise<ItemCatalogo[]> {
  const { data, error } = await supabase
    .from('view_catalogo_aluno')
    .select(COLUNAS_CATALOGO)
    .order('criado_em', { ascending: false })
    .order('id', { ascending: false })
    .overrideTypes<LinhaCatalogo[], { merge: false }>();
  if (error) throw toAppError(error);
  return (data ?? []).flatMap((linha) => paraItemCatalogo(linha) ?? []);
}

// --- Top 10 (top_conteudos_assistidos) ------------------------------------------------------

// Os ids dos mais assistidos nos últimos 30 dias, do 1º ao 10º. A tela cruza com o catálogo.
export async function fetchTop10(): Promise<string[]> {
  const { data, error } = await supabase.rpc('top_conteudos_assistidos', { limite: 10 });
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => linha.conteudo_id);
}

// --- Meus conteúdos (meus_conteudos_aba) ----------------------------------------------------

export type TipoMeuConteudo = 'curso' | 'congresso' | 'apostila' | 'documento';

export type MeuConteudo = {
  id: string;
  tipo: TipoMeuConteudo;
  titulo: string;
  capa: string | null;
  liberado: boolean;
  comprado: boolean;
  iniciado: boolean;
  aulasConcluidas: number;
  totalAulas: number;
  // Motivo 'turma': último dia da semana grátis.
  gratisAte: string | null;
  // Motivo 'avulso': até quando vale o acesso comprado.
  acessoAte: string | null;
};

export type MeusConteudos = {
  itens: MeuConteudo[];
  // Quantos itens o bloco tem ao todo (a prévia traz no máximo 9).
  total: number;
};

function paraTipoMeuConteudo(valor: string): TipoMeuConteudo {
  return valor === 'congresso' || valor === 'apostila' || valor === 'documento' ? valor : 'curso';
}

type BlocoMeusConteudos = 'meus' | 'liberados';

// 'meus': o que a pessoa comprou ou começou (Minhas compras), na ordem do servidor.
// 'liberados': tudo o que ela tem liberado, para a busca da Início.
// Sem sessão, o servidor devolve vazio; o app nem pergunta (o visitante não tem compras).
export async function fetchMeusConteudos(bloco: BlocoMeusConteudos): Promise<MeusConteudos> {
  const { data, error } = await supabase.rpc('meus_conteudos_aba', { p_bloco: bloco });
  if (error) throw toAppError(error);
  const linhas = data ?? [];
  return {
    itens: linhas.map((linha) => ({
      id: linha.item_id,
      tipo: paraTipoMeuConteudo(linha.tipo),
      titulo: linha.titulo,
      capa: linha.capa,
      liberado: linha.liberado === true,
      comprado: linha.comprado === true,
      iniciado: linha.iniciado === true,
      aulasConcluidas: linha.aulas_concluidas ?? 0,
      totalAulas: linha.total_aulas ?? 0,
      gratisAte: linha.gratis_ate,
      acessoAte: linha.acesso_ate,
    })),
    total: linhas[0]?.total_bloco ?? 0,
  };
}

// --- Apostilas e documentos -----------------------------------------------------------------

export type Material = {
  id: string;
  tipo: 'apostila' | 'documento';
  titulo: string;
  area: string | null;
  capa: string | null;
  // O servidor diz se a pessoa pode ler: sem leitura, o cartão sai com o cadeado.
  liberado: boolean;
};

// As apostilas à venda e as que a pessoa comprou, na ordem do servidor (compradas, da área do
// aluno, título). Só com sessão.
export async function fetchApostilas(): Promise<Material[]> {
  const { data, error } = await supabase.rpc('apostilas_do_aluno', {});
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => ({
    id: linha.id,
    tipo: 'apostila',
    titulo: linha.titulo,
    area: linha.area,
    capa: linha.capa,
    liberado: linha.ler === true,
  }));
}

// Os pacotes de documentos à venda e os comprados. Só com sessão.
export async function fetchDocumentos(): Promise<Material[]> {
  const { data, error } = await supabase.rpc('documentos_do_aluno', {});
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => ({
    id: linha.id,
    tipo: 'documento',
    titulo: linha.titulo,
    area: linha.area,
    capa: linha.capa,
    liberado: linha.ler === true,
  }));
}

// --- FocaFlix -------------------------------------------------------------------------------

function mostrar(data: Json | null): boolean {
  return typeof data === 'object' && data !== null && !Array.isArray(data) && data.mostrar === true;
}

// O cartão fixo da Início, as faixas do Catálogo e a opção do FocaFlix no curso sem turma. Quem
// vê é do servidor: só logado, sem assinatura nem cortesia vigente, com o interruptor do admin
// ligado e o plano à venda nesta loja.
export async function fetchOfertaFocaflix(): Promise<boolean> {
  const { data, error } = await supabase.rpc('oferta_focaflix', { p_plataforma: STORE_PLATFORM });
  if (error) throw toAppError(error);
  return mostrar(data);
}

// O pop-up automático da Início. O servidor também conta quantas vezes ele já apareceu no dia,
// o intervalo entre uma vez e outra e quantas vezes a pessoa fechou.
export async function fetchPopupFocaflix(): Promise<boolean> {
  const { data, error } = await supabase.rpc('popup_focaflix', { p_plataforma: STORE_PLATFORM });
  if (error) throw toAppError(error);
  return mostrar(data);
}

export type EventoPopupFocaflix =
  'popup_focaflix_visto' | 'popup_focaflix_fechado' | 'popup_focaflix_clicado';

// Os eventos do pop-up automático, com a loja na referência (docs/portas.md do foca-app). As
// aparições e as fechadas do servidor contam por eles. Se falhar, a tela segue: o evento é só
// medida.
export async function registrarEventoPopupFocaflix(tipo: EventoPopupFocaflix): Promise<void> {
  const { error } = await supabase.rpc('registrar_evento', {
    p_tipo: tipo,
    p_referencia: STORE_CHANNEL,
  });
  if (error) throw toAppError(error);
}

// --- Preços dos planos (planos_seteplay) ----------------------------------------------------

export type PlanoLoja = {
  nome: string;
  tipoPeriodo: string;
  preco: number;
  incluiCongresso: boolean;
  certificadoIncluso: boolean;
};

// Os planos à venda na loja do aparelho, com o plano sem certificado (o FocaFlix), que o
// servidor só devolve a quem pede. O preço é o que o servidor guarda: a compra fica para a fase
// de compras.
export async function fetchPlanosLoja(): Promise<PlanoLoja[]> {
  const { data, error } = await supabase.rpc('planos_seteplay', {
    p_plataforma: STORE_PLATFORM,
    p_incluir_sem_certificado: true,
  });
  if (error) throw toAppError(error);
  return (data ?? []).map((plano) => ({
    nome: plano.nome,
    tipoPeriodo: plano.tipo_periodo,
    preco: plano.preco,
    incluiCongresso: plano.inclui_congresso === true,
    certificadoIncluso: plano.certificado_incluso === true,
  }));
}
