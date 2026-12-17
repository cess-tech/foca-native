import type { MeuConteudo } from '@/features/catalogo';
import { AppError } from '@/lib/errors';

import type { Certificado, CertificadoLegado, Emitivel } from './api';
import {
  aVendaSemEmitiveis,
  certificadoErrorKey,
  certificadosVisiveis,
  dataCompleta,
  diaMes,
  emitiveisAssistidos,
  faltaIdentidade,
  nomeDoPdf,
  separarTituloLegado,
  tempoAte,
} from './utils';

function certificado(parcial: Partial<Certificado> & { id: string }): Certificado {
  return {
    codigo: null,
    status: 'emitido',
    situacao: 'emitido',
    arquivoPath: null,
    periodoInicio: null,
    periodoFim: null,
    emitidoEm: null,
    conteudoId: null,
    legadoId: null,
    nomeAluno: null,
    produtoNome: parcial.id,
    produtoTipo: 'curso',
    cargaHoraria: 40,
    notaFiscalUrl: null,
    ...parcial,
  };
}

function legado(parcial: Partial<CertificadoLegado> & { legadoId: string }): CertificadoLegado {
  return {
    curso: 'Curso antigo',
    ebookUrl: null,
    status: null,
    codigo: null,
    arquivoPath: null,
    emitidoEm: null,
    ...parcial,
  };
}

const emitivel = (conteudoId: string): Emitivel => ({
  conteudoId,
  nome: conteudoId,
  tipo: 'curso',
  capa: null,
  categoriaNome: null,
});

function meu(id: string, iniciado: boolean, concluidas = 0): MeuConteudo {
  return {
    id,
    tipo: 'curso',
    titulo: id,
    capa: null,
    liberado: true,
    comprado: false,
    iniciado,
    aulasConcluidas: concluidas,
    totalAulas: 5,
    gratisAte: null,
    acessoAte: null,
  };
}

describe('seções', () => {
  it('"Seus certificados" sem revogados, cancelados e os que já aparecem no legado', () => {
    const lista = [
      certificado({ id: 'ok' }),
      certificado({ id: 'revogado', status: 'revogado' }),
      certificado({ id: 'cancelado', situacao: 'cancelado' }),
      certificado({ id: 'do-legado', legadoId: 'L1' }),
      certificado({ id: 'legado-nao-gerado', legadoId: 'L2' }),
    ];
    const legados = [legado({ legadoId: 'L1', codigo: 'FOCA-1' }), legado({ legadoId: 'L2' })];
    expect(certificadosVisiveis(lista, legados).map((c) => c.id)).toEqual([
      'ok',
      'legado-nao-gerado',
    ]);
  });

  it('"Cursos que você assistiu": os emitíveis que a pessoa começou, com o andamento', () => {
    const assistidos = emitiveisAssistidos(
      [emitivel('a'), emitivel('b'), emitivel('c')],
      [meu('a', true, 3), meu('b', false), meu('x', true)],
    );
    expect(assistidos).toEqual([{ emitivel: emitivel('a'), aulasConcluidas: 3, totalAulas: 5 }]);
  });

  it('à venda sem o que a pessoa já emite pelo plano', () => {
    const aVenda = [emitivel('a'), emitivel('b')];
    expect(aVendaSemEmitiveis(aVenda, [emitivel('a')]).map((x) => x.conteudoId)).toEqual(['b']);
  });
});

describe('separarTituloLegado', () => {
  it.each([
    ['Primeiros Socorros - 14/03/25', 'Primeiros Socorros', '2025-03-14'],
    ['Primeiros Socorros 14/03/2025', 'Primeiros Socorros', '2025-03-14'],
    ['Primeiros Socorros', 'Primeiros Socorros', null],
    // Data fora do calendário: o título sai limpo, sem data.
    ['Curso - 31/02/2025', 'Curso', null],
  ])('%s', (nome, titulo, turmaData) => {
    expect(separarTituloLegado(nome)).toEqual({ titulo, turmaData });
  });
});

describe('arquivos', () => {
  it('o PDF tem o nome do código', () => {
    expect(nomeDoPdf('FOCA-1')).toBe('certificado-FOCA-1.pdf');
    expect(nomeDoPdf(null)).toBe('certificado.pdf');
  });
});

describe('datas', () => {
  it('dia e mês, e a data completa', () => {
    expect(diaMes('2026-11-03')).toBe('03/11');
    expect(dataCompleta('2025-03-14')).toBe('14/03/2025');
  });

  it('quanto falta até o fim das aulas; nada quando já passou', () => {
    const agora = new Date('2026-12-16T12:00:00Z').getTime();
    expect(tempoAte('2026-12-18T17:20:00Z', agora)).toEqual({ dias: 2, horas: 5, minutos: 20 });
    expect(tempoAte('2026-12-16T11:00:00Z', agora)).toBeNull();
  });
});

describe('erros', () => {
  const doServidor = (codigo: string) =>
    new AppError('badRequest', { message: codigo, cause: { code: codigo } });

  it('o código do servidor escolhe o texto; o resto usa o erro genérico', () => {
    expect(certificadoErrorKey(doServidor('sem_creditos'))).toBe('certificados:erros.sem_creditos');
    expect(certificadoErrorKey(doServidor('outro'))).toBe('errors:badRequest');
    expect(certificadoErrorKey(new AppError('network'))).toBe('errors:network');
  });

  it('sabe quando falta a identidade', () => {
    expect(faltaIdentidade(doServidor('sem_identidade'))).toBe(true);
    expect(faltaIdentidade(doServidor('sem_creditos'))).toBe(false);
  });
});
