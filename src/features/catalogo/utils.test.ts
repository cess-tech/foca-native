import type { ItemCatalogo, PlanoLoja } from './api';
import {
  catalogoFocaflix,
  categoriasDoCatalogo,
  congressos,
  daCategoria,
  destinoDoCartao,
  diaDaSemanaCurto,
  diaMes,
  diasDoCongresso,
  edicaoDoCongresso,
  ehPeriodo,
  estaTrancado,
  estreias,
  filtrarPorNome,
  formatarPreco,
  gratuitosDaSemana,
  normalizar,
  planoComCongresso,
  planoFocaflix,
  precoPorDia,
  sugestoes,
  todosOsCursos,
  top10,
  ultimoDiaDeAulas,
} from './utils';

function item(parcial: Partial<ItemCatalogo> & { id: string }): ItemCatalogo {
  return {
    tipo: 'curso',
    nome: parcial.id,
    capa: null,
    numero: null,
    codigo: null,
    categoriaId: null,
    categoriaNome: null,
    secao: 'catalogo',
    ehEstreia: false,
    ehReabertura: false,
    daAreaDoAluno: false,
    acessoProprio: false,
    acessoAte: null,
    diasRestantes: null,
    dataSemanaAula: null,
    fimAulasEm: null,
    totalAulas: null,
    realizacaoInicio: null,
    realizacaoFim: null,
    ...parcial,
  };
}

const ids = (lista: readonly ItemCatalogo[]) => lista.map((x) => x.id);

describe('busca', () => {
  it('ignora acento, maiúscula e espaço nas pontas', () => {
    expect(normalizar('  Psicofármacos ')).toBe('psicofarmacos');
    const lista = [item({ id: 'a', nome: 'Psicofármacos' }), item({ id: 'b', nome: 'Neuro' })];
    expect(ids(filtrarPorNome(lista, 'PSICOFARM', (x) => x.nome))).toEqual(['a']);
    expect(ids(filtrarPorNome(lista, '  ', (x) => x.nome))).toEqual(['a', 'b']);
  });
});

describe('seções', () => {
  it('gratuitos: só cursos no ar, a estreia primeiro, depois quem sai antes, a área na frente', () => {
    const lista = [
      item({ id: 'longe', secao: 'no_ar', diasRestantes: 5 }),
      item({ id: 'perto', secao: 'no_ar', diasRestantes: 1 }),
      item({ id: 'estreia', secao: 'no_ar', diasRestantes: 6, ehEstreia: true }),
      item({ id: 'area', secao: 'no_ar', diasRestantes: 9, daAreaDoAluno: true }),
      item({ id: 'congresso', secao: 'no_ar', tipo: 'congresso' }),
      item({ id: 'breve', secao: 'em_breve' }),
    ];
    expect(ids(gratuitosDaSemana(lista))).toEqual(['area', 'estreia', 'perto', 'longe']);
  });

  it('estreias: em breve, da data mais próxima para a mais distante', () => {
    const lista = [
      item({ id: 'depois', secao: 'em_breve', dataSemanaAula: '2026-12-28' }),
      item({ id: 'antes', secao: 'em_breve', dataSemanaAula: '2026-12-21' }),
      item({ id: 'no-ar', secao: 'no_ar' }),
    ];
    expect(ids(estreias(lista))).toEqual(['antes', 'depois']);
  });

  it('catálogo, todos os cursos, congressos e sugestões', () => {
    const lista = [
      item({ id: 'c1' }),
      item({ id: 'c2', daAreaDoAluno: true }),
      item({ id: 'no-ar', secao: 'no_ar' }),
      item({ id: 'cong', tipo: 'congresso' }),
    ];
    expect(ids(catalogoFocaflix(lista))).toEqual(['c2', 'c1']);
    expect(ids(todosOsCursos(lista))).toEqual(['c2', 'c1', 'no-ar']);
    expect(ids(congressos(lista))).toEqual(['cong']);
    expect(ids(sugestoes(lista))).toEqual(['c2']);
  });

  it('top 10 segue a ordem do servidor e pula o que não está no catálogo', () => {
    const lista = [item({ id: 'a' }), item({ id: 'b' })];
    expect(ids(top10(lista, ['b', 'sumiu', 'a']))).toEqual(['b', 'a']);
  });

  it('chips: as categorias da lista, as do aluno primeiro e o resto de A a Z', () => {
    const lista = [
      item({ id: '1', categoriaId: 'psi', categoriaNome: 'Psicologia' }),
      item({ id: '2', categoriaId: 'est', categoriaNome: 'Estética' }),
      item({ id: '3', categoriaId: 'vet', categoriaNome: 'Veterinária', daAreaDoAluno: true }),
      item({ id: '4', categoriaId: 'psi', categoriaNome: 'Psicologia' }),
      item({ id: '5' }),
    ];
    expect(categoriasDoCatalogo(lista).map((c) => c.nome)).toEqual([
      'Veterinária',
      'Estética',
      'Psicologia',
    ]);
    expect(ids(daCategoria(lista, 'psi'))).toEqual(['1', '4']);
    expect(daCategoria(lista, null)).toHaveLength(5);
  });

  it('cadeado e destino do toque vêm do que o servidor disse', () => {
    expect(estaTrancado(item({ id: 'a' }))).toBe(true);
    expect(estaTrancado(item({ id: 'a', acessoProprio: true }))).toBe(false);
    expect(estaTrancado(item({ id: 'a', secao: 'no_ar' }))).toBe(false);

    expect(destinoDoCartao(item({ id: 'a', tipo: 'congresso' }))).toBe('congresso');
    expect(destinoDoCartao(item({ id: 'a', tipo: 'congresso', secao: 'no_ar' }))).toBe('curso');
    expect(destinoDoCartao(item({ id: 'a' }))).toBe('sem_turma');
    expect(destinoDoCartao(item({ id: 'a', secao: 'no_ar' }))).toBe('curso');
    expect(destinoDoCartao(item({ id: 'a', acessoProprio: true }))).toBe('curso');
  });

  it('edição do congresso só com número e sigla', () => {
    expect(edicaoDoCongresso(item({ id: 'a', numero: 2, codigo: 'CBFONO' }))).toBe('2º CBFONO');
    expect(edicaoDoCongresso(item({ id: 'a', codigo: 'CBFONO' }))).toBeNull();
  });
});

describe('planos', () => {
  const plano = (parcial: Partial<PlanoLoja>): PlanoLoja => ({
    nome: 'Plano',
    tipoPeriodo: 'mensal',
    preco: 10,
    incluiCongresso: false,
    certificadoIncluso: true,
    ...parcial,
  });

  it('o FocaFlix é o sem certificado; o do congresso é o que inclui congressos', () => {
    const planos = [
      plano({ nome: 'Mensal' }),
      plano({ nome: 'Anual', tipoPeriodo: 'anual', incluiCongresso: true }),
      plano({ nome: 'FocaFlix', certificadoIncluso: false }),
    ];
    expect(planoFocaflix(planos)?.nome).toBe('FocaFlix');
    expect(planoComCongresso(planos)?.nome).toBe('Anual');
    expect(planoFocaflix([])).toBeNull();
  });

  it('conhece os períodos do servidor', () => {
    expect(ehPeriodo('anual')).toBe(true);
    expect(ehPeriodo('vitalicio')).toBe(false);
  });
});

describe('datas e preços', () => {
  it('dia e mês, e o dia da semana da estreia', () => {
    expect(diaMes('2026-11-16')).toBe('16/11');
    expect(diaDaSemanaCurto('2026-11-16')).toBe('seg, 16/11');
  });

  it('o último dia de aulas é o de um minuto antes da meia-noite em que elas saem', () => {
    // Quinta, 00:00 em Brasília: as aulas vão até quarta.
    expect(ultimoDiaDeAulas('2026-12-17T03:00:00Z')).toBe('quarta');
    // Domingo, 00:00 em Brasília: vão até sábado (que não tem "-feira").
    expect(ultimoDiaDeAulas('2026-12-20T03:00:00Z')).toBe('sábado');
  });

  it('dias do congresso contando o primeiro e o último', () => {
    expect(diasDoCongresso('2026-12-10', '2026-12-12')).toBe(3);
    expect(diasDoCongresso('2026-12-10', '2026-12-10')).toBe(1);
  });

  it('preço em reais e o preço por dia (o do mês dividido por 30)', () => {
    expect(formatarPreco(9.9)).toBe('R$ 9,90');
    expect(precoPorDia(9.9)).toBe('R$ 0,33');
  });
});
