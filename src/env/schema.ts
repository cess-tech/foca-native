import { z } from 'zod';

// As variantes do app (docs/estrutura.md, seção 7). A mesma lista está no app.config.ts, que
// não entra no app; o env.test.ts confere que as duas continuam iguais.
export const APP_VARIANTS = ['development', 'preview', 'production'] as const;
export type AppVariant = (typeof APP_VARIANTS)[number];

// As variáveis públicas que o app lê do ambiente. EXPO_PUBLIC_ vai dentro do app e qualquer
// pessoa consegue ler: aqui só entra valor público por natureza (docs/estrutura.md, seção 9.9).
export const PUBLIC_VARIABLES = [
  'EXPO_PUBLIC_SUPABASE_URL',
  'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
] as const;
type PublicVariable = (typeof PUBLIC_VARIABLES)[number];
export type RawPublicVariables = Record<PublicVariable, string | undefined>;

const ONDE_CONFIGURAR =
  'Na sua máquina, copie o .env.example para .env.local, preencha os valores e reinicie o ' +
  '"pnpm start". Nos builds do EAS, os valores vêm das variáveis de ambiente do EAS.';

// Vazio conta como faltando: é o que fica no .env.local copiado do .env.example sem preencher.
function faltando(input: unknown) {
  return input === undefined || input === '';
}

const publicVariablesSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: z.url({
    protocol: /^https?$/,
    error: (issue) => (faltando(issue.input) ? 'faltando' : 'não é um endereço http(s) válido'),
  }),
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string({ error: 'faltando' }).min(1, 'faltando'),
});
export type PublicVariables = z.infer<typeof publicVariablesSchema>;

export class EnvError extends Error {
  override name = 'EnvError';
}

// Valida as variáveis públicas. Se alguma falta ou está errada, o erro lista cada uma e diz
// onde configurar.
export function parsePublicVariables(raw: RawPublicVariables): PublicVariables {
  const result = publicVariablesSchema.safeParse(raw);
  if (result.success) {
    return result.data;
  }
  const problemas = result.error.issues.map(
    (issue) => `- ${issue.path.join('.')}: ${issue.message}`,
  );
  throw new EnvError(
    `Variáveis de ambiente com problema:\n${problemas.join('\n')}\n${ONDE_CONFIGURAR}`,
  );
}

// A variante não vem do .env: vem do extra do app.config.ts, montado a partir do APP_VARIANT
// do build. Valor fora da lista quer dizer configuração quebrada, e o erro aponta para lá.
export function parseVariant(value: unknown): AppVariant {
  const result = z.enum(APP_VARIANTS).safeParse(value);
  if (result.success) {
    return result.data;
  }
  throw new EnvError(
    `Variante do app inválida: ${JSON.stringify(value)}. Ela vem do extra.variant do ` +
      `app.config.ts e precisa ser uma destas: ${APP_VARIANTS.join(', ')}.`,
  );
}

// O esquema de link do app (foca, foca-dev, foca-preview), vindo do app.config.ts. Os links dos
// e-mails de login (nova senha, confirmação) voltam por ele.
export function parseScheme(value: unknown): string {
  const esquema = Array.isArray(value) ? value[0] : value;
  if (typeof esquema === 'string' && esquema.length > 0) {
    return esquema;
  }
  throw new EnvError(
    `Esquema de link do app inválido: ${JSON.stringify(value)}. Ele vem do scheme do app.config.ts.`,
  );
}
