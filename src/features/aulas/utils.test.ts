import type { AcessoCurso, Aula } from './api';
import {
  agruparPorModulo,
  aulaAtual,
  certificadoDoCurso,
  contarConcluidas,
  diaMes,
  extrairIdYoutube,
  numeroDaAula,
  ofereceCertificadoAoConcluir,
  prazoDoCurso,
  proximaAula,
  ultimoMinuto,
} from './utils';

function aula(parcial: Partial<Aula> & { id: string }): Aula {
  return {
    nome: parcial.id,
    link: null,
    tipo: 'video',
    ordem: 1,
    moduloId: null,
    moduloNome: null,
    moduloIndice: null,
    moduloAbreEm: null,
    liberada: true,
    abreEm: null,
    concluida: false,
    ...parcial,
  };
}

function acesso(parcial: Partial<AcessoCurso> = {}): AcessoCurso {
  return {
    tela: 'aberta',
    temAcesso: true,
    motivo: 'turma',
    emBreve: false,
    ehReabertura: false,
    dataSemanaAula: null,
    dataEncerramento: null,
    diasRestantes: null,
    assinante: false,
    avulsoVigente: false,
    acessoAte: null,
    certComprado: false,
    certificadoEmitido: false,
    podeComprarCertificado: false,
    certificadoAParte: false,
    certificadoAteEm: null,
    ...parcial,
  };
}

describe('extrairIdYoutube', () => {
  it.each([
    ['https://www.youtube.com/watch?v=abc123XYZ_-', 'abc123XYZ_-'],
    ['https://youtu.be/abc123XYZ', 'abc123XYZ'],
    ['https://www.youtube.com/embed/abc123XYZ?rel=0', 'abc123XYZ'],
    ['https://youtube.com/shorts/abc123XYZ', 'abc123XYZ'],
  ])('acha o id em %s', (link, id) => {
    expect(extrairIdYoutube(link)).toBe(id);
  });

  it('fora do YouTube ou sem link, não há id', () => {
    expect(extrairIdYoutube('https://drive.google.com/arquivo.pdf')).toBeNull();
    expect(extrairIdYoutube(null)).toBeNull();
  });
});

describe('aulas', () => {
  const lista = [
    aula({ id: 'a1', concluida: true }),
    aula({ id: 'a2' }),
    aula({ id: 'a3' }),
    aula({ id: 'a4', liberada: false }),
  ];

  it('a aula do player: a escolhida, senão a primeira aberta e não concluída', () => {
    expect(aulaAtual(lista, null)?.id).toBe('a2');
    expect(aulaAtual(lista, 'a3')?.id).toBe('a3');
    // Escolher uma aula fechada não vale.
    expect(aulaAtual(lista, 'a4')?.id).toBe('a2');
    expect(aulaAtual([aula({ id: 'x', concluida: true })], null)?.id).toBe('x');
    expect(aulaAtual([aula({ id: 'x', liberada: false })], null)).toBeNull();
  });

  it('a próxima aberta e não concluída, a posição e as concluídas', () => {
    expect(proximaAula(lista, 'a2')?.id).toBe('a3');
    expect(proximaAula(lista, 'a3')).toBeNull();
    expect(numeroDaAula(lista, 'a3')).toBe(3);
    expect(contarConcluidas(lista)).toBe(1);
  });

  it('agrupa por módulo na ordem do servidor; sem módulos, um grupo só', () => {
    const comModulos = [
      aula({ id: 'm1a', moduloId: 'm1', moduloNome: 'Base', moduloIndice: 1 }),
      aula({ id: 'm1b', moduloId: 'm1', moduloNome: 'Base', moduloIndice: 1 }),
      aula({ id: 'm2a', moduloId: 'm2', moduloNome: 'Casos', moduloIndice: 2 }),
    ];
    const grupos = agruparPorModulo(comModulos, true);
    expect(grupos.map((g) => [g.moduloNome, g.aulas.length])).toEqual([
      ['Base', 2],
      ['Casos', 1],
    ]);
    expect(agruparPorModulo(comModulos, false)).toHaveLength(1);
  });
});

describe('prazos e certificado', () => {
  it('o prazo segue o que o servidor disse, na ordem do PWA', () => {
    expect(prazoDoCurso(acesso({ assinante: true, dataEncerramento: '2026-12-20' }))).toEqual({
      tipo: 'assinatura',
    });
    expect(prazoDoCurso(acesso({ avulsoVigente: true, acessoAte: '2027-02-08' }))).toEqual({
      tipo: 'avulso',
      ate: '2027-02-08',
    });
    expect(prazoDoCurso(acesso({ emBreve: true, dataSemanaAula: '2026-12-21' }))).toEqual({
      tipo: 'estreia',
      dia: '2026-12-21',
      reabertura: false,
    });
    expect(prazoDoCurso(acesso({ dataEncerramento: '2026-12-20', diasRestantes: 3 }))).toEqual({
      tipo: 'turma',
      ate: '2026-12-20',
      diasRestantes: 3,
    });
    expect(prazoDoCurso(acesso())).toEqual({ tipo: 'nenhum' });
  });

  it('o cartão do certificado: já tem, pelo plano, à venda ou nada', () => {
    expect(certificadoDoCurso(acesso({ certificadoEmitido: true }))).toBe('tem');
    expect(certificadoDoCurso(acesso({ certComprado: true }))).toBe('tem');
    expect(certificadoDoCurso(acesso({ assinante: true }))).toBe('pelo_plano');
    // FocaFlix: o certificado é à parte, então vale o "à venda" do servidor.
    expect(certificadoDoCurso(acesso({ assinante: true, certificadoAParte: true }))).toBeNull();
    expect(
      certificadoDoCurso(
        acesso({ assinante: true, certificadoAParte: true, podeComprarCertificado: true }),
      ),
    ).toBe('comprar');
    expect(certificadoDoCurso(acesso({ podeComprarCertificado: true }))).toBe('comprar');
    expect(certificadoDoCurso(acesso())).toBeNull();
  });

  it('o "Mandou bem!" só oferece o que está à venda e a pessoa não tem', () => {
    expect(ofereceCertificadoAoConcluir(acesso({ podeComprarCertificado: true }))).toBe(true);
    expect(
      ofereceCertificadoAoConcluir(acesso({ podeComprarCertificado: true, certComprado: true })),
    ).toBe(false);
    expect(ofereceCertificadoAoConcluir(acesso({ assinante: true }))).toBe(false);
  });
});

describe('datas', () => {
  it('dia e mês, e o último minuto da janela em Brasília', () => {
    expect(diaMes('2026-12-20')).toBe('20/12');
    // Segunda, 00:00 em Brasília (03:00 UTC): o último minuto é domingo, 23:59.
    expect(ultimoMinuto('2026-12-21T03:00:00Z')).toBe('domingo, 23:59');
  });
});
