import type { ItemCatalogo, PlanoLoja } from './api';

// Helpers de APRESENTAÇÃO do catálogo: separar as seções da tela pelo que o servidor já decidiu
// (secao, tipo, da_area_do_aluno, acesso_proprio), ordenar para exibir e escrever datas e
// preços. Nenhum decide acesso, preço ou prazo.

const FUSO = 'America/Sao_Paulo';

// --- Busca -----------------------------------------------------------------------------------

// Minúsculas e sem acento: "Psicofármacos" acha "psicofarmacos".
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Filtra a lista já carregada pelo nome. Busca vazia devolve a lista inteira.
export function filtrarPorNome<T>(lista: readonly T[], busca: string, nomeDe: (item: T) => string) {
  const termo = normalizar(busca);
  if (termo === '') return [...lista];
  return lista.filter((item) => normalizar(nomeDe(item)).includes(termo));
}

// --- Seções ----------------------------------------------------------------------------------

// As áreas do aluno primeiro, mantendo a ordem de dentro de cada metade (a mesma régua do PWA).
export function ordenarPorArea(lista: readonly ItemCatalogo[]): ItemCatalogo[] {
  return [
    ...lista.filter((item) => item.daAreaDoAluno),
    ...lista.filter((item) => !item.daAreaDoAluno),
  ];
}

// O cadeado do cartão: curso sem turma aberta que a pessoa não comprou.
export function estaTrancado(item: ItemCatalogo): boolean {
  return item.secao === 'catalogo' && !item.acessoProprio;
}

// O que abre ao tocar no cartão, pelo que o servidor já disse: o congresso abre o sheet do
// congresso, o curso trancado abre o sheet do curso sem turma. null: nada abre por enquanto (a
// tela do curso entra na Etapa 5).
export type DestinoDoCartao = 'congresso' | 'sem_turma' | null;

export function destinoDoCartao(item: ItemCatalogo): DestinoDoCartao {
  if (item.tipo === 'congresso') return 'congresso';
  if (estaTrancado(item)) return 'sem_turma';
  return null;
}

function cursos(lista: readonly ItemCatalogo[]) {
  return lista.filter((item) => item.tipo === 'curso');
}

// "Gratuitos desta semana": no ar, a estreia primeiro, depois quem sai do ar antes.
export function gratuitosDaSemana(lista: readonly ItemCatalogo[]): ItemCatalogo[] {
  const noAr = cursos(lista).filter((item) => item.secao === 'no_ar');
  const ordenados = [...noAr].sort((a, b) => {
    if (a.ehEstreia !== b.ehEstreia) return a.ehEstreia ? -1 : 1;
    return (a.diasRestantes ?? Infinity) - (b.diasRestantes ?? Infinity);
  });
  return ordenarPorArea(ordenados);
}

// "Estreiam na próxima semana": em breve, da estreia mais próxima para a mais distante.
export function estreias(lista: readonly ItemCatalogo[]): ItemCatalogo[] {
  const emBreve = cursos(lista).filter((item) => item.secao === 'em_breve');
  const ordenados = [...emBreve].sort((a, b) =>
    (a.dataSemanaAula ?? '').localeCompare(b.dataSemanaAula ?? ''),
  );
  return ordenarPorArea(ordenados);
}

// O Catálogo FocaFlix: os cursos sem turma aberta, os da área do aluno primeiro.
export function catalogoFocaflix(lista: readonly ItemCatalogo[]): ItemCatalogo[] {
  return ordenarPorArea(cursos(lista).filter((item) => item.secao === 'catalogo'));
}

// Todos os cursos, para a grade do Catálogo FocaFlix ("tudo o que você libera assinando").
export function todosOsCursos(lista: readonly ItemCatalogo[]): ItemCatalogo[] {
  return ordenarPorArea(cursos(lista));
}

export function congressos(lista: readonly ItemCatalogo[]): ItemCatalogo[] {
  return ordenarPorArea(lista.filter((item) => item.tipo === 'congresso'));
}

// "Sugestões pra você": cursos do catálogo das áreas que a pessoa escolheu.
export function sugestoes(lista: readonly ItemCatalogo[], limite = 10): ItemCatalogo[] {
  return cursos(lista)
    .filter((item) => item.secao === 'catalogo' && item.daAreaDoAluno)
    .slice(0, limite);
}

// O Top 10 na ordem do servidor, com os dados do catálogo. Conteúdo que não está no catálogo
// (oculto ou inativo) fica de fora.
export function top10(lista: readonly ItemCatalogo[], ids: readonly string[]): ItemCatalogo[] {
  const porId = new Map(lista.map((item) => [item.id, item]));
  return ids.flatMap((id) => porId.get(id) ?? []);
}

export type CategoriaDoCatalogo = { id: string; nome: string };

// Os chips de área: as categorias que aparecem nesta lista, as do aluno primeiro e o resto em
// ordem alfabética.
export function categoriasDoCatalogo(lista: readonly ItemCatalogo[]): CategoriaDoCatalogo[] {
  const vistas = new Map<string, CategoriaDoCatalogo & { daArea: boolean }>();
  for (const item of lista) {
    if (!item.categoriaId || !item.categoriaNome || vistas.has(item.categoriaId)) continue;
    vistas.set(item.categoriaId, {
      id: item.categoriaId,
      nome: item.categoriaNome,
      daArea: item.daAreaDoAluno,
    });
  }
  return [...vistas.values()]
    .sort((a, b) => {
      if (a.daArea !== b.daArea) return a.daArea ? -1 : 1;
      return a.nome.localeCompare(b.nome, 'pt-BR');
    })
    .map(({ id, nome }) => ({ id, nome }));
}

// Filtro dos chips: null é "Todos".
export function daCategoria(lista: readonly ItemCatalogo[], categoriaId: string | null) {
  return categoriaId === null
    ? [...lista]
    : lista.filter((item) => item.categoriaId === categoriaId);
}

// "2º CBFONO", quando o congresso tem número e sigla.
export function edicaoDoCongresso(item: ItemCatalogo): string | null {
  return item.numero !== null && item.codigo ? `${item.numero}º ${item.codigo}` : null;
}

// --- Planos ----------------------------------------------------------------------------------

// O FocaFlix é o plano sem certificado (planos.certificado_incluso = false, docs/portas.md).
export function planoFocaflix(planos: readonly PlanoLoja[]): PlanoLoja | null {
  return planos.find((plano) => !plano.certificadoIncluso) ?? null;
}

// O plano que inclui os congressos, oferecido no sheet do congresso.
export function planoComCongresso(planos: readonly PlanoLoja[]): PlanoLoja | null {
  return planos.find((plano) => plano.incluiCongresso) ?? null;
}

// Os períodos que o servidor usa em planos.tipo_periodo, para escrever "/ano" depois do preço.
export const PERIODOS = ['mensal', 'trimestral', 'semestral', 'anual'] as const;
export type Periodo = (typeof PERIODOS)[number];

export function ehPeriodo(valor: string): valor is Periodo {
  return (PERIODOS as readonly string[]).includes(valor);
}

// --- Datas e preços --------------------------------------------------------------------------

// Uma data sem hora ("2026-11-16") como o meio-dia em Brasília, para o fuso não mudar o dia.
function diaEmBrasilia(data: string): Date {
  return new Date(`${data.slice(0, 10)}T12:00:00-03:00`);
}

// "16/11"
export function diaMes(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: FUSO,
  }).format(diaEmBrasilia(data));
}

// "seg, 16/11": o dia da estreia.
export function diaDaSemanaCurto(data: string): string {
  const dia = diaEmBrasilia(data);
  const semana = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: FUSO })
    .format(dia)
    .replace('.', '');
  return `${semana}, ${diaMes(data)}`;
}

// "quarta": o último dia de aulas. As aulas saem do ar à meia-noite (fim_aulas_em é o começo do
// dia seguinte), então o último dia é o de um minuto antes.
export function ultimoDiaDeAulas(fimAulasEm: string): string {
  const ultimoMinuto = new Date(new Date(fimAulasEm).getTime() - 60_000);
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: FUSO })
    .format(ultimoMinuto)
    .replace('-feira', '');
}

// Quantos dias o congresso dura, contando o primeiro e o último.
export function diasDoCongresso(inicio: string, fim: string): number {
  const dia = 24 * 60 * 60 * 1000;
  return Math.round((diaEmBrasilia(fim).getTime() - diaEmBrasilia(inicio).getTime()) / dia) + 1;
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// "R$ 9,90"
export function formatarPreco(valor: number): string {
  return brl.format(valor);
}

// "R$ 0,33": o preço do mês dividido por 30, arredondado em centavos (a pílula do PWA).
export function precoPorDia(precoMensal: number): string {
  return brl.format(Math.round((precoMensal * 100) / 30) / 100);
}
