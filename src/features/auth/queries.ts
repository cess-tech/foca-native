import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  requestPasswordReset,
  signInWithEmail,
  signOut,
  signUp,
  type SignUpInput,
  updatePassword,
} from './api';

// O login não tem consulta em cache: são só ações (mutations). A sessão é acompanhada pelo
// SessionProvider (session.tsx), e as rotas protegidas trocam de tela sozinhas quando ela muda.

export function useSignInWithEmailMutation() {
  return useMutation({
    mutationFn: ({ email, senha }: { email: string; senha: string }) =>
      signInWithEmail(email, senha),
  });
}

export function useSignUpMutation() {
  return useMutation({ mutationFn: (input: SignUpInput) => signUp(input) });
}

export function usePasswordResetMutation() {
  return useMutation({ mutationFn: (email: string) => requestPasswordReset(email) });
}

export function useUpdatePasswordMutation() {
  return useMutation({ mutationFn: (senha: string) => updatePassword(senha) });
}

export function useSignOutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    // Os dados em cache eram da conta que saiu: nada deles pode aparecer para a próxima.
    onSuccess: () => queryClient.clear(),
  });
}
