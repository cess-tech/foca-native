// Roda antes de cada arquivo de teste (setupFilesAfterEnv no package.json).
// Lugar das variáveis de ambiente de teste e das configurações globais.

// Valores de mentira para o src/env/ validar. Nenhum teste fala com o Supabase de verdade, e o
// .env.local da sua máquina nunca é usado aqui: estes valores vêm antes de qualquer import do
// @/env.
process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://teste.supabase.co';
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_teste';

// Teste não acessa rede nem banco (docs/estrutura.md, seção 9.7): se algum teste tentar usar o
// fetch de verdade, ele falha na hora, em vez de depender da internet.
globalThis.fetch = jest.fn(() =>
  Promise.reject(new Error('fetch real bloqueado nos testes: imite-o no próprio teste.')),
);

// O cliente do Supabase de mentira (jest/mocks/supabase.ts) no lugar do de verdade, em todos os
// testes. Quem precisa dele importa de @/lib/supabase, como o app, e recebe este.
jest.mock('@/lib/supabase', () => jest.requireActual('./mocks/supabase'));

// Cada teste começa com o Supabase de mentira nas respostas padrão (sem sessão) e com o
// armazenamento do aparelho vazio (__mocks__/expo-sqlite/kv-store.ts).
beforeEach(() => {
  jest.requireActual<typeof import('./mocks/supabase')>('./mocks/supabase').resetSupabaseMock();
  jest
    .requireMock<{ default: { clearSync(): boolean } }>('expo-sqlite/kv-store')
    .default.clearSync();
});
