import { AppError } from '@/lib/errors';

import {
  authErrorKey,
  isValidEmail,
  isValidOptionalPhone,
  maskPhoneBR,
  onlyDigits,
  PASSWORD_RESET_LINK,
  tokensFromUrl,
  validateNewPassword,
  validateSignUp,
} from './utils';

describe('validação', () => {
  it.each([
    ['maria@gmail.com', true],
    ['  maria@gmail.com  ', true],
    ['maria@gmail', false],
    ['maria gmail.com', false],
    ['', false],
  ])('isValidEmail(%p) = %p', (email, valido) => {
    expect(isValidEmail(email)).toBe(valido);
  });

  it.each([
    ['', true],
    ['(85) 91234-5678', true],
    ['(85) 3123-4567', true],
    ['859123', false],
    ['+55 (85) 91234-5678', false],
  ])('isValidOptionalPhone(%p) = %p', (telefone, valido) => {
    expect(isValidOptionalPhone(telefone)).toBe(valido);
  });

  it('acusa cada campo do cadastro pela chave do texto', () => {
    expect(validateSignUp({ nome: 'M', email: 'x', senha: '123', telefone: '859' })).toEqual({
      nome: 'auth:validacao.nome',
      email: 'auth:validacao.email',
      senha: 'auth:validacao.senha',
      telefone: 'auth:validacao.telefone',
    });
    expect(
      validateSignUp({ nome: 'Maria', email: 'maria@gmail.com', senha: '123456', telefone: '' }),
    ).toEqual({});
  });

  it('confere a senha nova e a repetição', () => {
    expect(validateNewPassword('123', '123')).toBe('auth:validacao.senha');
    expect(validateNewPassword('123456', '1234567')).toBe('auth:validacao.senhasDiferentes');
    expect(validateNewPassword('123456', '123456')).toBeNull();
  });
});

describe('telefone', () => {
  it('tira tudo que não é dígito', () => {
    expect(onlyDigits('(85) 91234-5678')).toBe('85912345678');
  });

  it.each([
    ['', ''],
    ['8', '(8'],
    ['85', '(85'],
    ['859', '(85) 9'],
    ['8531234567', '(85) 3123-4567'],
    ['85912345678', '(85) 91234-5678'],
    ['859123456789999', '(85) 91234-5678'],
  ])('maskPhoneBR(%p) = %p', (digitado, mascarado) => {
    expect(maskPhoneBR(digitado)).toBe(mascarado);
  });
});

describe('authErrorKey', () => {
  const doAuth = (code: string) => new AppError('badRequest', { cause: { code }, status: 400 });

  it.each([
    ['invalid_credentials', 'auth:erros.credenciais'],
    ['email_not_confirmed', 'auth:erros.emailNaoConfirmado'],
    ['over_request_rate_limit', 'auth:erros.muitasTentativas'],
    ['user_already_exists', 'auth:erros.emailEmUso'],
    ['weak_password', 'auth:erros.senhaFraca'],
    ['same_password', 'auth:erros.mesmaSenha'],
    ['otp_expired', 'auth:erros.linkExpirado'],
  ])('%s → %s', (code, chave) => {
    expect(authErrorKey(doAuth(code))).toBe(chave);
  });

  it('nunca revela que o e-mail não tem conta', () => {
    expect(authErrorKey(doAuth('user_not_found'))).toBe('auth:erros.credenciais');
  });

  it('sem internet, usa o texto de rede; o resto cai no genérico', () => {
    expect(authErrorKey(new AppError('network'))).toBe('errors:network');
    expect(authErrorKey(new Error('???'))).toBe('auth:erros.generico');
  });
});

describe('links dos e-mails', () => {
  it('usam o esquema da variante', () => {
    expect(PASSWORD_RESET_LINK).toBe('foca-dev://nova-senha');
  });

  it('tira os tokens do fragmento', () => {
    expect(
      tokensFromUrl('foca-dev://nova-senha#access_token=a1&refresh_token=r1&type=recovery'),
    ).toEqual({ accessToken: 'a1', refreshToken: 'r1', type: 'recovery' });
  });

  it.each([null, undefined, 'foca-dev://nova-senha', 'foca-dev://x#access_token=a1'])(
    'ignora %p',
    (url) => {
      expect(tokensFromUrl(url)).toBeNull();
    },
  );
});
