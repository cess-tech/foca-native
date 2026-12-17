import { kv } from './kv.web';

// O Jest do projeto roda como no celular, sem navegador: o localStorage é imitado com um Map.
const guardado = new Map<string, string>();
const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

beforeAll(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (chave: string) => guardado.get(chave) ?? null,
      setItem: (chave: string, valor: string) => guardado.set(chave, valor),
      removeItem: (chave: string) => guardado.delete(chave),
    },
  });
});

afterAll(() => {
  if (original) Object.defineProperty(globalThis, 'localStorage', original);
});

beforeEach(() => {
  guardado.clear();
});

describe('kv no navegador', () => {
  it('grava e lê pelo localStorage', () => {
    kv.setItemSync('foca.ultimaAba', '"cursos"');
    expect(guardado.get('foca.ultimaAba')).toBe('"cursos"');
    expect(kv.getItemSync('foca.ultimaAba')).toBe('"cursos"');
  });

  it('devolve null para a chave que nunca foi gravada', () => {
    expect(kv.getItemSync('foca.nada')).toBeNull();
  });

  it('remove', () => {
    kv.setItemSync('foca.ultimaAba', '"cursos"');
    kv.removeItemSync('foca.ultimaAba');
    expect(kv.getItemSync('foca.ultimaAba')).toBeNull();
  });
});
