import type { ConfigContext } from 'expo/config';

import appConfig, { APP_VARIANTS, createAppConfig, resolveVariant } from './app.config';

// O teste roda no Node, mas os tipos do Node ficam fora do projeto (o app não roda no Node).
// Por isso o fs vem pelo Jest, só com a tipagem da função usada.
const fs = jest.requireActual<{ existsSync(path: string): boolean }>('fs');

describe('resolveVariant', () => {
  it('usa development quando APP_VARIANT não está definida', () => {
    expect(resolveVariant(undefined)).toBe('development');
  });

  it('usa development quando APP_VARIANT está vazia', () => {
    expect(resolveVariant('')).toBe('development');
  });

  it.each(APP_VARIANTS)('aceita a variante %s', (variant) => {
    expect(resolveVariant(variant)).toBe(variant);
  });

  it('recusa um valor desconhecido com uma mensagem que lista as opções', () => {
    expect(() => resolveVariant('producao')).toThrow(
      'APP_VARIANT inválida: "producao". Use uma destas: development, preview, production.',
    );
  });
});

describe('createAppConfig', () => {
  it.each([
    ['development', 'Foca (Dev)', 'br.com.cessetembro.foca.dev', 'foca-dev'],
    ['preview', 'Foca (Preview)', 'br.com.cessetembro.foca.preview', 'foca-preview'],
    ['production', 'Foca', 'br.com.cessetembro.foca', 'foca'],
  ] as const)('%s: nome, IDs, esquema e extra', (variant, name, applicationId, scheme) => {
    const config = createAppConfig(variant);

    expect(config.name).toBe(name);
    expect(config.ios?.bundleIdentifier).toBe(applicationId);
    expect(config.android?.package).toBe(applicationId);
    expect(config.scheme).toBe(scheme);
    expect(config.extra).toEqual({ variant });
  });

  it('dá um ID diferente para cada variante, para as três conviverem no mesmo celular', () => {
    const ids = APP_VARIANTS.map((variant) => createAppConfig(variant).android?.package);
    expect(new Set(ids).size).toBe(APP_VARIANTS.length);
  });

  it('só a variante de desenvolvimento abre no navegador', () => {
    expect(createAppConfig('development').platforms).toEqual(['ios', 'android', 'web']);
    expect(createAppConfig('preview').platforms).toEqual(['ios', 'android']);
    expect(createAppConfig('production').platforms).toEqual(['ios', 'android']);
  });

  it.each(APP_VARIANTS)(
    '%s: tema claro, rotas tipadas, React Compiler e a web sem configuração própria',
    (variant) => {
      const config = createAppConfig(variant);

      expect(config.userInterfaceStyle).toBe('light');
      expect(config.experiments).toMatchObject({ typedRoutes: true, reactCompiler: true });
      expect(config).not.toHaveProperty('web');
    },
  );

  it('só registra o esquema do dev client na variante de desenvolvimento', () => {
    const addGeneratedScheme = (variant: (typeof APP_VARIANTS)[number]) => {
      const plugin = createAppConfig(variant).plugins?.find(
        (entry) => Array.isArray(entry) && entry[0] === 'expo-dev-client',
      );
      return Array.isArray(plugin) ? plugin[1].addGeneratedScheme : undefined;
    };

    expect(addGeneratedScheme('development')).toBe(true);
    expect(addGeneratedScheme('preview')).toBe(false);
    expect(addGeneratedScheme('production')).toBe(false);
  });

  it('usa splash com fundo branco', () => {
    const splash = createAppConfig('production').plugins?.find(
      (entry) => Array.isArray(entry) && entry[0] === 'expo-splash-screen',
    );
    expect(Array.isArray(splash) && splash[1]).toMatchObject({ backgroundColor: '#ffffff' });
  });

  it('aponta só para arquivos que existem em assets/app/', () => {
    const config = createAppConfig('production');
    const splash = config.plugins?.find(
      (entry) => Array.isArray(entry) && entry[0] === 'expo-splash-screen',
    );
    const referenced = [
      config.icon,
      config.ios?.icon,
      config.android?.adaptiveIcon?.foregroundImage,
      config.android?.adaptiveIcon?.backgroundImage,
      config.android?.adaptiveIcon?.monochromeImage,
      Array.isArray(splash) ? splash[1].image : undefined,
    ];

    for (const file of referenced) {
      expect(typeof file).toBe('string');
      expect(file).toMatch(/^\.\/assets\/app\//);
      // Os caminhos do app.config.ts são relativos à raiz, que é onde o npm test roda.
      expect(fs.existsSync(file as string)).toBe(true);
    }
  });

  it('embute as fontes da marca com o mesmo nome de família no Android e no iOS', () => {
    const plugin = createAppConfig('production').plugins?.find(
      (entry) => Array.isArray(entry) && entry[0] === 'expo-font',
    );
    expect(Array.isArray(plugin)).toBe(true);
    const opcoes = (plugin as [string, FontOptions])[1];

    const familias = opcoes.android.fonts.map((fonte) => fonte.fontFamily);
    // Os nomes que o iOS lê de dentro dos arquivos; src/theme/tokens.ts usa estes mesmos.
    expect(familias).toEqual(['UNCAGE', 'Mozilla Text']);

    const doAndroid = opcoes.android.fonts.flatMap((fonte) =>
      fonte.fontDefinitions.map((definicao) => definicao.path),
    );
    expect([...opcoes.ios.fonts].sort()).toEqual([...doAndroid].sort());
    for (const arquivo of opcoes.ios.fonts) {
      expect(arquivo).toMatch(/^\.\/assets\/fonts\/[a-z-]+\.ttf$/);
      expect(fs.existsSync(arquivo)).toBe(true);
    }
  });
});

type FontOptions = {
  ios: { fonts: string[] };
  android: { fonts: { fontFamily: string; fontDefinitions: { path: string }[] }[] };
};

describe('configuração lida pelo Expo (export default)', () => {
  const original = process.env.APP_VARIANT;
  const context = { config: {} } as ConfigContext;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.APP_VARIANT;
    } else {
      process.env.APP_VARIANT = original;
    }
  });

  it('sem APP_VARIANT, monta a variante de desenvolvimento', () => {
    delete process.env.APP_VARIANT;
    expect(appConfig(context).name).toBe('Foca (Dev)');
  });

  it('lê a variante de APP_VARIANT', () => {
    process.env.APP_VARIANT = 'preview';
    expect(appConfig(context).name).toBe('Foca (Preview)');
  });
});
