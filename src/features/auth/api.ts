import type { Session } from '@supabase/supabase-js';

import { toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

import { EMAIL_CONFIRMATION_LINK, PASSWORD_RESET_LINK, tokensFromUrl } from './utils';

// O login por e-mail e senha no Supabase Auth. Cada função lança AppError: o erro original do
// Supabase vai no cause, e o authErrorKey (utils.ts) escolhe o texto para a pessoa.

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw toAppError(error);
  return data.session;
}

export type AuthEvent = { event: string; session: Session | null };

// Ouve as mudanças de sessão (entrou, saiu, token renovado, link de nova senha). Devolve a
// função que para de ouvir.
export function onAuthChange(listener: (change: AuthEvent) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((event, session) =>
    listener({ event, session }),
  );
  return () => data.subscription.unsubscribe();
}

export async function signInWithEmail(email: string, senha: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: senha,
  });
  if (error) throw toAppError(error);
}

export type SignUpInput = {
  nome: string;
  email: string;
  senha: string;
  // Só os dígitos, com DDD; vazio = sem telefone.
  telefoneDigitos: string;
};

// Cria a conta. O nome e o telefone vão nos metadados, e o gatilho ao_criar_conta do banco os
// copia para a tabela usuarios (o mesmo caminho do foca-app e do foca-mobile).
// needsConfirmation: a confirmação de e-mail está ligada e só o e-mail foi enviado; sem ela, o
// Supabase já devolve a sessão e a pessoa entra direto.
export async function signUp(input: SignUpInput): Promise<{ needsConfirmation: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.senha,
    options: {
      data: {
        nome: input.nome.trim(),
        telefone: input.telefoneDigitos ? `+55${input.telefoneDigitos}` : null,
      },
      emailRedirectTo: EMAIL_CONFIRMATION_LINK,
    },
  });
  if (error) throw toAppError(error);
  return { needsConfirmation: data.session === null };
}

// Manda o e-mail com o link de nova senha. O Supabase responde igual com ou sem conta, e a tela
// também: ninguém descobre por aqui se um e-mail tem conta.
export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: PASSWORD_RESET_LINK,
  });
  if (error) throw toAppError(error);
}

export async function updatePassword(senha: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) throw toAppError(error);
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw toAppError(error);
}

// Abre a sessão com os tokens de um link de e-mail. Devolve o tipo do link (recovery = nova
// senha, signup = confirmação) ou null quando a URL não é um link de login.
export async function openSessionFromLink(url: string | null | undefined): Promise<string | null> {
  const tokens = tokensFromUrl(url);
  if (!tokens) return null;
  const { error } = await supabase.auth.setSession({
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  });
  if (error) throw toAppError(error);
  return tokens.type;
}
