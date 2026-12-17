// Por que existe: teste não fala com o banco (docs/estrutura.md, seção 9.7). Este é o cliente do
// Supabase de mentira que o jest/setup.ts coloca no lugar do @/lib/supabase em todos os testes.
// Cada função é um jest.fn(): o teste diz o que ela devolve (mockResolvedValueOnce) e confere
// como foi chamada. O clearMocks do Jest limpa as chamadas entre os testes, e o beforeEach do
// setup devolve as respostas padrão abaixo.
import type { Session } from '@supabase/supabase-js';

type AuthListener = (event: string, session: Session | null) => void;

const listeners = new Set<AuthListener>();

export const supabase = {
  auth: {
    getSession: jest.fn(),
    onAuthStateChange: jest.fn(),
    signInWithPassword: jest.fn(),
    signUp: jest.fn(),
    resetPasswordForEmail: jest.fn(),
    updateUser: jest.fn(),
    setSession: jest.fn(),
    signOut: jest.fn(),
  },
  from: jest.fn(),
  rpc: jest.fn(),
  storage: { from: jest.fn() },
  functions: { invoke: jest.fn() },
};

// --- Tabelas, RPCs, Storage e Edge Functions ----------------------------------------------------
// Cada tabela, RPC, bucket e Edge Function responde o que o teste combinou com mockTable,
// mockRpc, mockStorage e mockFunction; sem combinação, responde vazio e sem erro. As consultas ficam registradas em
// queryCalls, para o teste conferir filtros e gravações.

type Resposta = { data: unknown; error: unknown };

const tabelas = new Map<string, Resposta[]>();
const rpcs = new Map<string, Resposta[]>();
const buckets = new Map<string, Record<string, Resposta>>();
const funcoes = new Map<string, Resposta[]>();

export type QueryCall = { table: string; calls: { method: string; args: unknown[] }[] };
export const queryCalls: QueryCall[] = [];

const VAZIO: Resposta = { data: null, error: null };

// Combina a resposta da próxima consulta à tabela (várias chamadas = respostas em fila; a última
// fica valendo para as seguintes).
export function mockTable(table: string, ...respostas: Resposta[]) {
  tabelas.set(table, respostas);
}

export function mockRpc(nome: string, ...respostas: Resposta[]) {
  rpcs.set(nome, respostas);
}

export function mockStorage(bucket: string, metodos: Record<string, Resposta>) {
  buckets.set(bucket, metodos);
}

export function mockFunction(nome: string, ...respostas: Resposta[]) {
  funcoes.set(nome, respostas);
}

function proxima(fila: Resposta[] | undefined): Resposta {
  if (!fila || fila.length === 0) return VAZIO;
  return fila.length > 1 ? (fila.shift() as Resposta) : (fila[0] as Resposta);
}

// O construtor de consulta do supabase-js: todo método devolve ele mesmo, e ele pode ser
// esperado (await) como uma Promise.
function construtor(table: string) {
  const registro: QueryCall = { table, calls: [] };
  queryCalls.push(registro);
  let resposta: Resposta | null = null;
  const pegar = () => (resposta ??= proxima(tabelas.get(table)));
  const alvo: Record<string, unknown> = {
    then: (ok: (valor: Resposta) => unknown, falha: (erro: unknown) => unknown) =>
      Promise.resolve(pegar()).then(ok, falha),
  };
  const proxy: Record<string, unknown> = new Proxy(alvo, {
    get(objeto, metodo: string) {
      if (metodo in objeto) return objeto[metodo];
      return (...args: unknown[]) => {
        registro.calls.push({ method: metodo, args });
        if (metodo === 'maybeSingle' || metodo === 'single') return Promise.resolve(pegar());
        return proxy;
      };
    },
  });
  return proxy;
}

// Dispara um evento de login para quem ouve o onAuthStateChange (o SessionProvider).
export function emitAuthEvent(event: string, session: Session | null) {
  for (const listener of listeners) {
    listener(event, session);
  }
}

// Uma sessão de mentira, com o mínimo que o app lê.
export function fakeSession(overrides: Partial<Session['user']> = {}): Session {
  return {
    access_token: 'token',
    refresh_token: 'refresh',
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: 'usuario-1',
      email: 'sabrina@exemplo.com',
      app_metadata: {},
      user_metadata: {},
      aud: 'authenticated',
      created_at: '2026-12-14T00:00:00Z',
      ...overrides,
    },
  };
}

// As respostas padrão: sem sessão, e cada chamada dá certo sem dados.
export function resetSupabaseMock() {
  listeners.clear();
  supabase.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
  supabase.auth.onAuthStateChange.mockImplementation((listener: AuthListener) => {
    listeners.add(listener);
    return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
  });
  tabelas.clear();
  rpcs.clear();
  buckets.clear();
  funcoes.clear();
  queryCalls.length = 0;
  supabase.functions.invoke.mockImplementation((nome: string) =>
    Promise.resolve(proxima(funcoes.get(nome))),
  );
  supabase.from.mockImplementation((table: string) => construtor(table));
  supabase.rpc.mockImplementation((nome: string) => Promise.resolve(proxima(rpcs.get(nome))));
  supabase.storage.from.mockImplementation((bucket: string) => {
    const metodos = buckets.get(bucket) ?? {};
    return new Proxy(
      {},
      {
        get: (_objeto, metodo: string) => jest.fn(() => Promise.resolve(metodos[metodo] ?? VAZIO)),
      },
    );
  });
  for (const nome of [
    'signInWithPassword',
    'signUp',
    'resetPasswordForEmail',
    'updateUser',
    'setSession',
    'signOut',
  ] as const) {
    supabase.auth[nome].mockResolvedValue({ data: {}, error: null });
  }
}
