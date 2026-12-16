// Teste de integração: sobe o roteador de verdade, com os arquivos de src/app/ (o layout da raiz,
// os providers, as rotas protegidas e as abas), e confere para onde cada estado da sessão leva.
// Utilitário: https://docs.expo.dev/router/reference/testing/
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { emitAuthEvent, fakeSession } from '../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';
import { queryClient } from '@/lib/queryClient';
import { storage } from '@/storage';

const fetchMock = jest.mocked(fetch);

// O renderRouter carrega todos os arquivos de src/app/ (e as telas que eles importam) no primeiro
// render. Com os outros arquivos de teste rodando em paralelo, isso passou dos 5 s padrão do Jest
// numa máquina de 8 GB (14/12/2026). O limite maior vale só para este arquivo.
jest.setTimeout(20_000);

beforeEach(() => {
  // O diagnóstico chama o /auth/v1/health ao abrir; aqui ele sempre responde ok.
  fetchMock.mockImplementation(() =>
    Promise.resolve(new Response(JSON.stringify({ version: 'v2.170.0' }), { status: 200 })),
  );
});

afterEach(() => {
  // O layout usa o QueryClient do app; limpar evita que um teste veja o cache do outro.
  queryClient.clear();
});

function comSessao() {
  jest.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: fakeSession() },
    error: null,
  });
}

describe('rotas', () => {
  it('sem conta, / leva à entrada', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByTestId('entrada')).toBeOnTheScreen();
    expect(screen).toHavePathname('/entrada');
  });

  it('entrar com e-mail chama o Supabase e, com a sessão aberta, leva ao Início', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await screen.findByTestId('entrada');

    await fireEvent.changeText(screen.getByTestId('entrada-email'), 'sabrina@exemplo.com');
    await fireEvent.changeText(screen.getByTestId('entrada-senha'), 'segredo');
    await fireEvent.press(screen.getByTestId('entrada-entrar'));

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'sabrina@exemplo.com',
      password: 'segredo',
    });

    await act(() => emitAuthEvent('SIGNED_IN', fakeSession()));
    expect(await screen.findByTestId('inicio')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  });

  it('visitante navega pelas abas e, numa área que pede conta, volta para a entrada', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByTestId('entrada-olhada'));

    expect(await screen.findByTestId('inicio')).toBeOnTheScreen();
    expect(storage.get('visitante')).toBe(true);

    await fireEvent.press(screen.getByTestId('aba-cursos'));
    expect(await screen.findByTestId('cursos')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('aba-perfil'));
    await fireEvent.press(await screen.findByTestId('conta-necessaria-entrar'));

    expect(await screen.findByTestId('entrada')).toBeOnTheScreen();
    expect(storage.get('visitante')).toBeUndefined();
  });

  it('com sessão, abre no Início e "Sair da conta" volta para a entrada', async () => {
    comSessao();
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(await screen.findByTestId('inicio')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('aba-perfil'));
    expect(screen.getByRole('tab', { name: 'Perfil' })).toBeSelected();
    await fireEvent.press(await screen.findByTestId('perfil-sair'));
    expect(supabase.auth.signOut).toHaveBeenCalled();

    await act(() => emitAuthEvent('SIGNED_OUT', null));
    expect(await screen.findByTestId('entrada')).toBeOnTheScreen();
  });

  it('um endereço que não existe mostra a tela de não encontrado', async () => {
    await renderRouter('./src/app', { initialUrl: '/endereco-que-nao-existe' });

    expect(await screen.findByTestId('nao-encontrado')).toBeOnTheScreen();
    expect(screen.getByText('Página não encontrada')).toBeOnTheScreen();
  });

  // Nos testes a variante é development (__mocks__/expo-constants.ts), onde as rotas /dev existem.
  it('em development, o Perfil leva ao diagnóstico e às peças', async () => {
    comSessao();
    await renderRouter('./src/app', { initialUrl: '/perfil' });

    await fireEvent.press(await screen.findByTestId('perfil-diagnostico'));
    expect(screen).toHavePathname('/dev/diagnostico');
    expect(await screen.findByText('Ok (Auth v2.170.0)')).toBeOnTheScreen();
  });

  it('/dev/pecas abre a tela de peças', async () => {
    await renderRouter('./src/app', { initialUrl: '/dev/pecas' });
    expect(await screen.findByTestId('pecas')).toBeOnTheScreen();
  });
});
