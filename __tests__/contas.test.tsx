// Teste de integração das telas de conta (entrada, criar conta, esqueci a senha e nova senha),
// pelo roteador de verdade: elas usam a navegação e a sessão do app.
import { Linking } from 'react-native';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { emitAuthEvent, fakeSession } from '../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';
import { queryClient } from '@/lib/queryClient';

// Mesmo motivo do rotas.test.tsx: o primeiro render carrega todas as rotas.
jest.setTimeout(20_000);

const auth = jest.mocked(supabase.auth);

afterEach(() => {
  queryClient.clear();
});

async function abrir(url: string) {
  await renderRouter('./src/app', { initialUrl: url });
}

describe('entrada', () => {
  it('sem e-mail e senha, pede para preencher e não chama o Supabase', async () => {
    await abrir('/entrada');
    await fireEvent.press(await screen.findByTestId('entrada-entrar'));

    expect(screen.getByTestId('entrada-erro')).toHaveTextContent('Preencha o e-mail e a senha.');
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('senha errada mostra a mensagem que não revela se o e-mail tem conta', async () => {
    auth.signInWithPassword.mockResolvedValueOnce({
      data: {},
      error: { name: 'AuthApiError', message: 'x', status: 400, code: 'invalid_credentials' },
    } as never);
    await abrir('/entrada');

    await fireEvent.changeText(await screen.findByTestId('entrada-email'), 'a@b.com');
    await fireEvent.changeText(screen.getByTestId('entrada-senha'), 'errada');
    await fireEvent.press(screen.getByTestId('entrada-entrar'));

    expect(await screen.findByText('E-mail ou senha incorretos.')).toBeOnTheScreen();
  });

  it('o olho mostra e esconde a senha', async () => {
    await abrir('/entrada');
    const senha = await screen.findByTestId('entrada-senha');
    expect(senha).toHaveProp('secureTextEntry', true);

    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar a senha' }));
    expect(screen.getByTestId('entrada-senha')).toHaveProp('secureTextEntry', false);
  });

  it('a política de privacidade abre o site', async () => {
    const abrirUrl = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined);
    await abrir('/entrada');
    await fireEvent.press(await screen.findByTestId('entrada-privacidade'));
    expect(abrirUrl).toHaveBeenCalledWith('https://foca-app-e2a.pages.dev/privacidade');
  });
});

describe('criar conta', () => {
  it('mostra o erro de cada campo antes de chamar o Supabase', async () => {
    await abrir('/entrada');
    await fireEvent.press(await screen.findByTestId('entrada-criar-conta'));
    await fireEvent.press(await screen.findByTestId('criar-conta-enviar'));

    expect(screen.getByTestId('criar-conta-nome-error')).toBeOnTheScreen();
    expect(screen.getByTestId('criar-conta-email-error')).toBeOnTheScreen();
    expect(screen.getByTestId('criar-conta-senha-error')).toBeOnTheScreen();
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('com a confirmação de e-mail ligada, avisa para abrir o e-mail', async () => {
    auth.signUp.mockResolvedValueOnce({ data: { session: null, user: null }, error: null });
    await abrir('/criar-conta');

    await fireEvent.changeText(await screen.findByTestId('criar-conta-nome'), 'Sabrina Nunes');
    await fireEvent.changeText(screen.getByTestId('criar-conta-email'), 'sabrina@exemplo.com');
    await fireEvent.changeText(screen.getByTestId('criar-conta-senha'), '123456');
    await fireEvent.changeText(screen.getByTestId('criar-conta-telefone'), '11900000000');
    expect(screen.getByTestId('criar-conta-telefone')).toHaveDisplayValue('(11) 90000-0000');
    await fireEvent.press(screen.getByTestId('criar-conta-enviar'));

    expect(await screen.findByTestId('conta-criada')).toBeOnTheScreen();
    expect(auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        options: expect.objectContaining({
          data: { nome: 'Sabrina Nunes', telefone: '+5511900000000' },
        }),
      }),
    );
  });
});

describe('esqueci a senha', () => {
  it('manda o e-mail e confirma do mesmo jeito para qualquer e-mail', async () => {
    await abrir('/esqueci-senha');
    await fireEvent.changeText(await screen.findByTestId('esqueci-email'), 'ana@exemplo.com');
    await fireEvent.press(screen.getByTestId('esqueci-enviar'));

    expect(await screen.findByTestId('esqueci-enviado')).toBeOnTheScreen();
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('ana@exemplo.com', {
      redirectTo: 'foca-dev://nova-senha',
    });
  });

  it('com e-mail inválido, avisa e não manda nada', async () => {
    await abrir('/esqueci-senha');
    await fireEvent.changeText(await screen.findByTestId('esqueci-email'), 'ana');
    await fireEvent.press(screen.getByTestId('esqueci-enviar'));

    expect(screen.getByTestId('esqueci-email-error')).toBeOnTheScreen();
    expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });
});

describe('nova senha', () => {
  it('pelo link do e-mail, pede a senha nova e depois leva ao app', async () => {
    // O link chega com o app aberto, pelo evento url do Linking. (O renderRouter entrega o
    // initialUrl sem o fragmento #…, por isso o link não vai pelo getInitialURL aqui.)
    const ouvir = jest.spyOn(Linking, 'addEventListener');
    await abrir('/');
    const link = 'foca-dev://nova-senha#access_token=a&refresh_token=r&type=recovery';
    await act(async () => {
      for (const [evento, ouvinte] of ouvir.mock.calls) {
        if (evento === 'url') ouvinte({ url: link });
      }
    });
    expect(auth.setSession).toHaveBeenCalledWith({ access_token: 'a', refresh_token: 'r' });
    await act(() => emitAuthEvent('SIGNED_IN', fakeSession()));

    expect(await screen.findByTestId('nova-senha')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByTestId('nova-senha-senha'), '1234567');
    await fireEvent.changeText(screen.getByTestId('nova-senha-confirmar'), '123456');
    await fireEvent.press(screen.getByTestId('nova-senha-salvar'));
    expect(screen.getByText('As duas senhas não são iguais.')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByTestId('nova-senha-confirmar'), '1234567');
    await fireEvent.press(screen.getByTestId('nova-senha-salvar'));

    expect(auth.updateUser).toHaveBeenCalledWith({ password: '1234567' });
    expect(await screen.findByTestId('inicio')).toBeOnTheScreen();
  });
});
