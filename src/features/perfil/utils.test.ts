import { AppError } from '@/lib/errors';

import {
  exclusaoErrorKey,
  formatDateBR,
  formatHourBR,
  isFullName,
  isValidCpf,
  maskCpf,
  maskStoredCpf,
  orderAreas,
  perfilErrorKey,
  phoneDigitsFromStored,
  toggleArea,
} from './utils';

describe('CPF', () => {
  it.each([
    ['529.982.247-25', true],
    ['52998224725', true],
    ['529.982.247-24', false],
    ['111.111.111-11', false],
    ['123', false],
  ])('isValidCpf(%p) = %p', (cpf, valido) => {
    expect(isValidCpf(cpf)).toBe(valido);
  });

  it.each([
    ['', ''],
    ['529', '529'],
    ['5299', '529.9'],
    ['5299822', '529.982.2'],
    ['52998224725', '529.982.247-25'],
    ['529982247259999', '529.982.247-25'],
  ])('maskCpf(%p) = %p', (digitado, mascarado) => {
    expect(maskCpf(digitado)).toBe(mascarado);
  });

  it('esconde o começo e o fim do CPF guardado', () => {
    expect(maskStoredCpf('52998224725')).toBe('***.982.247-**');
  });
});

describe('perfil', () => {
  it.each([
    ['Sabrina Nunes', true],
    ['  Ana   Paula ', true],
    ['Sabrina', false],
    ['A Nunes', false],
  ])('isFullName(%p) = %p', (nome, completo) => {
    expect(isFullName(nome)).toBe(completo);
  });

  it.each([
    [null, ''],
    ['+5511900000000', '11900000000'],
    ['11900000000', '11900000000'],
  ])('phoneDigitsFromStored(%p) = %p', (guardado, digitos) => {
    expect(phoneDigitsFromStored(guardado)).toBe(digitos);
  });

  it('põe a área principal na frente', () => {
    expect(orderAreas('b', ['a', 'b', 'c'])).toEqual(['b', 'a', 'c']);
    expect(orderAreas(null, ['a', 'c'])).toEqual(['a', 'c']);
  });

  it('a primeira área tocada vira a principal; tocar de novo tira', () => {
    const uma = toggleArea([], 'fisio');
    const duas = toggleArea(uma, 'psico');
    expect(duas).toEqual(['fisio', 'psico']);
    expect(toggleArea(duas, 'fisio')).toEqual(['psico']);
  });
});

describe('erros', () => {
  const comCodigo = (code: string) => new AppError('badRequest', { cause: { code } });

  it.each([
    ['tipo_invalido', 'perfil:erros.tipo'],
    ['categoria_invalida', 'perfil:erros.areas'],
    ['nome_incompleto', 'perfil:erros.nome'],
    ['telefone_invalido', 'perfil:erros.telefone'],
    ['23505', 'perfil:erros.cpfEmUso'],
    ['zero_linhas', 'perfil:erros.semPerfil'],
  ])('perfil: %s → %s', (code, chave) => {
    expect(perfilErrorKey(comCodigo(code))).toBe(chave);
  });

  it('perfil: rede e o resto', () => {
    expect(perfilErrorKey(new AppError('network'))).toBe('errors:network');
    expect(perfilErrorKey(new Error('x'))).toBe('perfil:erros.generico');
  });

  it('exclusão: aceita o erro ou o código do bloqueio', () => {
    expect(exclusaoErrorKey(comCodigo('ja_agendada'))).toBe('perfil:exclusao.erros.jaAgendada');
    expect(exclusaoErrorKey('assinatura_ativa')).toBe('perfil:exclusao.erros.assinaturaAtiva');
    expect(exclusaoErrorKey('conta_equipe')).toBe('perfil:exclusao.erros.contaEquipe');
    expect(exclusaoErrorKey('qualquer')).toBe('perfil:exclusao.erros.generico');
  });
});

describe('datas no horário de Brasília', () => {
  it('formata o dia e a hora como os e-mails da exclusão', () => {
    expect(formatDateBR('2026-12-10T17:40:00Z')).toBe('10/12/2026');
    expect(formatHourBR('2026-12-10T17:40:00Z')).toBe('14h40');
    expect(formatHourBR('2026-12-10T12:00:00Z')).toBe('9h');
  });

  it('valor vazio ou inválido vira texto vazio', () => {
    expect(formatDateBR(null)).toBe('');
    expect(formatHourBR('não é data')).toBe('');
  });
});
