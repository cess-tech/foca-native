import { supabase } from '@/lib/supabase';

import {
  openSessionFromLink,
  requestPasswordReset,
  signInWithEmail,
  signUp,
  updatePassword,
} from './api';

// O @/lib/supabase é o de mentira (jest/mocks/supabase.ts, registrado no jest/setup.ts).
const auth = jest.mocked(supabase.auth);
// Os mocks recebem só os campos que a função lê; o as never evita montar o AuthResponse inteiro.
const erroDoAuth = {
  name: 'AuthApiError',
  message: 'Invalid login',
  status: 400,
  code: 'invalid_credentials',
};

describe('signInWithEmail', () => {
  it('entra com o e-mail sem espaços nas pontas', async () => {
    await signInWithEmail('  sabrina@exemplo.com ', 'segredo');
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'sabrina@exemplo.com',
      password: 'segredo',
    });
  });

  it('lança AppError com o erro do Supabase no cause', async () => {
    auth.signInWithPassword.mockResolvedValueOnce({ data: {}, error: erroDoAuth } as never);
    await expect(signInWithEmail('a@b.com', 'x')).rejects.toMatchObject({
      name: 'AppError',
      code: 'badRequest',
      cause: erroDoAuth,
    });
  });
});

describe('signUp', () => {
  it('manda nome e telefone nos metadados e o link de confirmação da variante', async () => {
    auth.signUp.mockResolvedValueOnce({ data: { session: null }, error: null } as never);

    const resultado = await signUp({
      nome: ' Sabrina Nunes ',
      email: 'sabrina@exemplo.com',
      senha: '123456',
      telefoneDigitos: '11900000000',
    });

    expect(resultado).toEqual({ needsConfirmation: true });
    expect(auth.signUp).toHaveBeenCalledWith({
      email: 'sabrina@exemplo.com',
      password: '123456',
      options: {
        data: { nome: 'Sabrina Nunes', telefone: '+5511900000000' },
        emailRedirectTo: 'foca-dev://confirmado',
      },
    });
  });

  it('sem telefone, manda null; com sessão, não precisa confirmar', async () => {
    auth.signUp.mockResolvedValueOnce({
      data: { session: { access_token: 'a' } },
      error: null,
    } as never);
    const resultado = await signUp({
      nome: 'Ana',
      email: 'ana@exemplo.com',
      senha: '123456',
      telefoneDigitos: '',
    });
    expect(resultado).toEqual({ needsConfirmation: false });
    expect(auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        options: expect.objectContaining({ data: { nome: 'Ana', telefone: null } }),
      }),
    );
  });
});

it('requestPasswordReset manda o link de nova senha da variante', async () => {
  await requestPasswordReset(' ana@exemplo.com ');
  expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('ana@exemplo.com', {
    redirectTo: 'foca-dev://nova-senha',
  });
});

it('updatePassword troca a senha da sessão aberta', async () => {
  await updatePassword('nova-senha');
  expect(auth.updateUser).toHaveBeenCalledWith({ password: 'nova-senha' });
});

describe('openSessionFromLink', () => {
  it('abre a sessão com os tokens e devolve o tipo do link', async () => {
    const tipo = await openSessionFromLink(
      'foca-dev://nova-senha#access_token=a1&refresh_token=r1&type=recovery',
    );
    expect(tipo).toBe('recovery');
    expect(auth.setSession).toHaveBeenCalledWith({ access_token: 'a1', refresh_token: 'r1' });
  });

  it('ignora a URL que não é link de login', async () => {
    expect(await openSessionFromLink('foca-dev://cursos')).toBeNull();
    expect(auth.setSession).not.toHaveBeenCalled();
  });
});
