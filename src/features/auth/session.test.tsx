import type { ReactNode } from 'react';
import { Linking } from 'react-native';

import { emitAuthEvent, fakeSession } from '../../../jest/mocks/supabase';
import { act, renderHook, waitFor } from '../../../jest/test-utils';
import { supabase } from '@/lib/supabase';
import { storage } from '@/storage';

import { SessionProvider, useSession } from './session';

function Provedor({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

async function montar() {
  const hook = await renderHook(() => useSession(), { wrapper: Provedor });
  await waitFor(() => expect(hook.result.current.ready).toBe(true));
  return hook.result;
}

describe('SessionProvider', () => {
  it('lê a sessão guardada e fica pronto', async () => {
    const sessao = fakeSession();
    jest.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: sessao },
      error: null,
    });

    const sessaoAtual = await montar();

    expect(sessaoAtual.current.session).toBe(sessao);
    expect(sessaoAtual.current.isGuest).toBe(false);
  });

  it('lembra o modo visitante e o apaga ao entrar com uma conta', async () => {
    const sessaoAtual = await montar();

    await act(() => sessaoAtual.current.enterGuest());
    expect(sessaoAtual.current.isGuest).toBe(true);
    expect(storage.get('visitante')).toBe(true);

    await act(() => emitAuthEvent('SIGNED_IN', fakeSession()));
    expect(sessaoAtual.current.isGuest).toBe(false);
    expect(storage.get('visitante')).toBeUndefined();
  });

  it('abre o app no modo visitante quando ele ficou guardado', async () => {
    storage.set('visitante', true);
    const sessaoAtual = await montar();
    expect(sessaoAtual.current.isGuest).toBe(true);

    await act(() => sessaoAtual.current.leaveGuest());
    expect(sessaoAtual.current.isGuest).toBe(false);
  });

  it('com o link de nova senha, abre a sessão e entra no modo de recuperação', async () => {
    jest
      .spyOn(Linking, 'getInitialURL')
      .mockResolvedValueOnce('foca-dev://nova-senha#access_token=a&refresh_token=r&type=recovery');

    const sessaoAtual = await montar();

    await waitFor(() => expect(sessaoAtual.current.isRecovering).toBe(true));
    expect(supabase.auth.setSession).toHaveBeenCalledWith({
      access_token: 'a',
      refresh_token: 'r',
    });

    await act(() => sessaoAtual.current.finishRecovery());
    expect(sessaoAtual.current.isRecovering).toBe(false);
  });

  it('useSession fora do provedor explica onde ele mora', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(renderHook(() => useSession())).rejects.toThrow('SessionProvider');
  });
});
