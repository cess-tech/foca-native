import { APP_SCHEME } from '@/env';
import { toAppError } from '@/lib/errors';

// Funções puras do login: validação dos formulários (só a forma do dado; quem aceita ou recusa
// a conta é o Supabase Auth), máscara do telefone, tradução dos erros e leitura dos links dos
// e-mails. Todas têm teste em utils.test.ts.

// As mesmas regras do cadastro do foca-app e do foca-mobile.
export const MIN_PASSWORD_LENGTH = 6;
export const MIN_NAME_LENGTH = 2;

export function isValidEmail(email: string): boolean {
  return /^\S+@\S+\.\S+$/.test(email.trim());
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

// Telefone brasileiro só na exibição: "11900000000" → "(11) 90000-0000". O que vai ao servidor
// são os dígitos (onlyDigits), com o +55 na frente.
export function maskPhoneBR(value: string): string {
  const digitos = onlyDigits(value).slice(0, 11);
  if (digitos.length <= 2) {
    return digitos.length ? `(${digitos}` : '';
  }
  const ddd = digitos.slice(0, 2);
  const resto = digitos.slice(2);
  const meio = resto.length > 8 ? 5 : 4;
  if (resto.length <= meio) {
    return `(${ddd}) ${resto}`;
  }
  return `(${ddd}) ${resto.slice(0, meio)}-${resto.slice(meio)}`;
}

// Telefone opcional: vazio vale; preenchido, precisa de DDD + número (10 ou 11 dígitos).
export function isValidOptionalPhone(value: string): boolean {
  const digitos = onlyDigits(value);
  return digitos.length === 0 || digitos.length === 10 || digitos.length === 11;
}

export type ValidationKey =
  | 'auth:validacao.email'
  | 'auth:validacao.emailESenha'
  | 'auth:validacao.nome'
  | 'auth:validacao.senha'
  | 'auth:validacao.senhasDiferentes'
  | 'auth:validacao.telefone';

export type SignUpForm = { nome: string; email: string; senha: string; telefone: string };

// Os erros de cada campo do cadastro, pela chave do texto. Objeto vazio = tudo certo.
export function validateSignUp(form: SignUpForm): Partial<Record<keyof SignUpForm, ValidationKey>> {
  const erros: Partial<Record<keyof SignUpForm, ValidationKey>> = {};
  if (form.nome.trim().length < MIN_NAME_LENGTH) erros.nome = 'auth:validacao.nome';
  if (!isValidEmail(form.email)) erros.email = 'auth:validacao.email';
  if (form.senha.length < MIN_PASSWORD_LENGTH) erros.senha = 'auth:validacao.senha';
  if (!isValidOptionalPhone(form.telefone)) erros.telefone = 'auth:validacao.telefone';
  return erros;
}

export function validateNewPassword(senha: string, confirmacao: string): ValidationKey | null {
  if (senha.length < MIN_PASSWORD_LENGTH) return 'auth:validacao.senha';
  if (senha !== confirmacao) return 'auth:validacao.senhasDiferentes';
  return null;
}

// --- Erros --------------------------------------------------------------------------------

export type AuthErrorKey =
  | 'auth:erros.credenciais'
  | 'auth:erros.emailNaoConfirmado'
  | 'auth:erros.muitasTentativas'
  | 'auth:erros.emailEmUso'
  | 'auth:erros.senhaFraca'
  | 'auth:erros.emailInvalido'
  | 'auth:erros.mesmaSenha'
  | 'auth:erros.linkExpirado'
  | 'auth:erros.generico'
  | 'errors:network';

// Os códigos do Supabase Auth (campo code do AuthError) que têm texto próprio.
// Lista oficial: https://supabase.com/docs/guides/auth/debugging/error-codes
const POR_CODIGO: Record<string, AuthErrorKey> = {
  invalid_credentials: 'auth:erros.credenciais',
  email_not_confirmed: 'auth:erros.emailNaoConfirmado',
  over_request_rate_limit: 'auth:erros.muitasTentativas',
  over_email_send_rate_limit: 'auth:erros.muitasTentativas',
  user_already_exists: 'auth:erros.emailEmUso',
  email_exists: 'auth:erros.emailEmUso',
  weak_password: 'auth:erros.senhaFraca',
  email_address_invalid: 'auth:erros.emailInvalido',
  same_password: 'auth:erros.mesmaSenha',
  otp_expired: 'auth:erros.linkExpirado',
};

function codigoDoAuth(error: unknown): string | undefined {
  const causa = error instanceof Error && error.cause !== undefined ? error.cause : error;
  if (typeof causa === 'object' && causa !== null && 'code' in causa) {
    const { code } = causa as { code: unknown };
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

// A chave do texto de um erro do login. A mensagem nunca revela se o e-mail tem conta (regra do
// Foca): "usuário não encontrado" do servidor vira o mesmo "E-mail ou senha incorretos".
export function authErrorKey(error: unknown): AuthErrorKey {
  const codigo = codigoDoAuth(error);
  if (codigo && POR_CODIGO[codigo]) {
    return POR_CODIGO[codigo];
  }
  if (codigo === 'user_not_found') {
    return 'auth:erros.credenciais';
  }
  if (toAppError(error).code === 'network') {
    return 'errors:network';
  }
  return 'auth:erros.generico';
}

// A política de privacidade é a página do site (a mesma do foca-mobile; resposta do Miguel de
// 14/12/2026).
export const PRIVACY_POLICY_URL = 'https://foca-app-e2a.pages.dev/privacidade';

// --- Links dos e-mails ----------------------------------------------------------------------

// Os endereços para onde os e-mails do Supabase Auth mandam a pessoa de volta, no esquema desta
// variante (foca-dev://nova-senha no desenvolvimento). Precisam estar nas Redirect URLs do
// projeto no painel do Supabase; fora da lista, o Supabase manda para o site.
export const PASSWORD_RESET_LINK = `${APP_SCHEME}://nova-senha`;
export const EMAIL_CONFIRMATION_LINK = `${APP_SCHEME}://confirmado`;

export type LinkTokens = {
  accessToken: string;
  refreshToken: string;
  type: string | null;
};

// Os links dos e-mails chegam como foca-dev://nova-senha#access_token=…&refresh_token=…&
// type=recovery. No celular o supabase-js não lê a URL (detectSessionInUrl: false), então o app
// tira os tokens do fragmento e cria a sessão com eles.
export function tokensFromUrl(url: string | null | undefined): LinkTokens | null {
  if (!url) return null;
  const inicio = url.indexOf('#');
  if (inicio < 0) return null;
  const params = new URLSearchParams(url.slice(inicio + 1));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken, type: params.get('type') };
}
