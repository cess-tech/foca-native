import { APP_VARIANTS as VARIANTES_DO_APP_CONFIG } from '../../app.config';
import {
  APP_SCHEME,
  APP_VARIANT,
  STORE_CHANNEL,
  STORE_PLATFORM,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
} from './index';
import { APP_VARIANTS, EnvError, parsePublicVariables, parseScheme, parseVariant } from './schema';

const VALIDAS = {
  EXPO_PUBLIC_SUPABASE_URL: 'https://exemplo.supabase.co',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_exemplo',
};

describe('parsePublicVariables', () => {
  it('aceita as variáveis válidas', () => {
    expect(parsePublicVariables(VALIDAS)).toEqual(VALIDAS);
  });

  it('aceita http, para o Supabase local', () => {
    const local = { ...VALIDAS, EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' };
    expect(parsePublicVariables(local).EXPO_PUBLIC_SUPABASE_URL).toBe('http://127.0.0.1:54321');
  });

  it('acusa cada variável que falta e aponta o .env.local', () => {
    const chamar = () =>
      parsePublicVariables({
        EXPO_PUBLIC_SUPABASE_URL: undefined,
        EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: undefined,
      });
    expect(chamar).toThrow(EnvError);
    expect(chamar).toThrow('- EXPO_PUBLIC_SUPABASE_URL: faltando');
    expect(chamar).toThrow('- EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: faltando');
    expect(chamar).toThrow('.env.local');
  });

  it('trata o valor vazio (o .env.example copiado sem preencher) como faltando', () => {
    expect(() =>
      parsePublicVariables({ ...VALIDAS, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: '' }),
    ).toThrow('- EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: faltando');
  });

  it.each(['exemplo.supabase.co', 'ftp://exemplo.supabase.co', 'não é endereço'])(
    'recusa a URL inválida %p',
    (url) => {
      expect(() => parsePublicVariables({ ...VALIDAS, EXPO_PUBLIC_SUPABASE_URL: url })).toThrow(
        '- EXPO_PUBLIC_SUPABASE_URL: não é um endereço http(s) válido',
      );
    },
  );
});

describe('parseVariant', () => {
  it.each(APP_VARIANTS)('aceita %p', (variante) => {
    expect(parseVariant(variante)).toBe(variante);
  });

  it('recusa variante desconhecida ou ausente, apontando o app.config.ts', () => {
    expect(() => parseVariant('staging')).toThrow('app.config.ts');
    expect(() => parseVariant(undefined)).toThrow(EnvError);
  });

  it('usa a mesma lista de variantes do app.config.ts', () => {
    expect(APP_VARIANTS).toEqual(VARIANTES_DO_APP_CONFIG);
  });
});

describe('@/env', () => {
  it('expõe os valores do ambiente de teste (jest/setup.ts) e a variante de desenvolvimento', () => {
    expect(SUPABASE_URL).toBe('https://teste.supabase.co');
    expect(SUPABASE_PUBLISHABLE_KEY).toBe('sb_publishable_teste');
    expect(APP_VARIANT).toBe('development');
    expect(APP_SCHEME).toBe('foca-dev');
  });

  // O jest-expo roda como iOS: a loja é a App Store, nas duas grafias.
  it('dá a loja do aparelho com os nomes que o servidor usa', () => {
    expect(STORE_PLATFORM).toBe('apple');
    expect(STORE_CHANNEL).toBe('apple');
  });
});

describe('parseScheme', () => {
  it('aceita o esquema em texto ou o primeiro da lista', () => {
    expect(parseScheme('foca-dev')).toBe('foca-dev');
    expect(parseScheme(['foca', 'outro'])).toBe('foca');
  });

  it.each([undefined, '', []])('recusa %p, apontando o app.config.ts', (valor) => {
    expect(() => parseScheme(valor)).toThrow(EnvError);
  });
});
