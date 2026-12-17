import type { ConfigContext, ExpoConfig } from 'expo/config';

// Variantes do app (docs/estrutura.md, seção 7). Cada uma tem nome, ID e esquema de link
// próprios, para o Foca da loja e o de desenvolvimento conviverem no mesmo celular.
export const APP_VARIANTS = ['development', 'preview', 'production'] as const;
export type AppVariant = (typeof APP_VARIANTS)[number];

type VariantInfo = {
  name: string;
  applicationId: string;
  scheme: string;
};

const VARIANT_INFO: Record<AppVariant, VariantInfo> = {
  development: {
    name: 'Foca (Dev)',
    applicationId: 'br.com.cessetembro.foca.dev',
    scheme: 'foca-dev',
  },
  preview: {
    name: 'Foca (Preview)',
    applicationId: 'br.com.cessetembro.foca.preview',
    scheme: 'foca-preview',
  },
  // Mesmo ID do app que já está nas lojas: o nativo chega como atualização do Foca atual.
  production: {
    name: 'Foca',
    applicationId: 'br.com.cessetembro.foca',
    scheme: 'foca',
  },
};

// Arquivos das fontes da marca, com o peso de cada um (o fontWeight que escolhe o arquivo).
const FONTES = {
  uncage: [
    { path: './assets/fonts/uncage-regular.ttf', weight: 400 },
    { path: './assets/fonts/uncage-bold.ttf', weight: 700 },
  ],
  mozillaText: [
    { path: './assets/fonts/mozilla-text-regular.ttf', weight: 400 },
    { path: './assets/fonts/mozilla-text-medium.ttf', weight: 500 },
    { path: './assets/fonts/mozilla-text-semibold.ttf', weight: 600 },
    { path: './assets/fonts/mozilla-text-bold.ttf', weight: 700 },
  ],
};

// Sem APP_VARIANT, vale development: é o caso da sua máquina. Os perfis do eas.json definem
// a variante sempre, então um build na nuvem nunca cai neste padrão.
export function resolveVariant(value: string | undefined): AppVariant {
  if (value === undefined || value === '') {
    return 'development';
  }
  if ((APP_VARIANTS as readonly string[]).includes(value)) {
    return value as AppVariant;
  }
  throw new Error(`APP_VARIANT inválida: "${value}". Use uma destas: ${APP_VARIANTS.join(', ')}.`);
}

// Função pura: recebe a variante e devolve a configuração inteira. É ela que os testes conferem.
export function createAppConfig(variant: AppVariant): ExpoConfig {
  const info = VARIANT_INFO[variant];

  return {
    name: info.name,
    slug: 'foca-native',
    version: '1.0.0',
    orientation: 'portrait',
    // iOS e Android em todas as variantes. A web entra só na de desenvolvimento, para testar e
    // programar no navegador do computador (pnpm web), com a recarga na hora. Ela não é a web do
    // aluno, que continua sendo o foca-app (PWA): nas variantes de preview e produção a lista
    // fica sem a web, e o Expo se recusa a abrir o app no navegador. A lista fica explícita
    // porque o react-dom está instalado (o expo-router exige) e, sem ela, o Expo acrescentaria a
    // web em todas as variantes.
    platforms: variant === 'development' ? ['ios', 'android', 'web'] : ['ios', 'android'],
    // Só tema claro, como o Foca é hoje. No Android, quem aplica isto é o expo-system-ui.
    userInterfaceStyle: 'light',
    scheme: info.scheme,
    icon: './assets/app/icon.png',
    ios: {
      bundleIdentifier: info.applicationId,
      icon: './assets/app/expo.icon',
    },
    android: {
      package: info.applicationId,
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/app/android-icon-foreground.png',
        backgroundImage: './assets/app/android-icon-background.png',
        monochromeImage: './assets/app/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    plugins: [
      'expo-router',
      [
        'expo-splash-screen',
        {
          backgroundColor: '#ffffff',
          image: './assets/app/splash-icon.png',
          imageWidth: 76,
        },
      ],
      // O esquema gerado pelo dev client (exp+foca-native) só existe na variante de
      // desenvolvimento; assim esses links nunca abrem o app de preview ou de produção.
      ['expo-dev-client', { addGeneratedScheme: variant === 'development' }],
      // Guarda a sessão do Supabase (src/lib/supabase.ts) e as preferências do aparelho
      // (src/storage/). Opções padrão.
      'expo-sqlite',
      // Idioma do aparelho (src/locale/). Opções padrão: a lista de idiomas para a escolha por
      // app nas configurações do sistema entra quando houver um segundo idioma.
      'expo-localization',
      // Foto do perfil (src/features/perfil/avatar.ts): os textos que o iPhone mostra ao pedir
      // acesso às fotos e à câmera. Sem microfone: o app não grava vídeo.
      [
        'expo-image-picker',
        {
          photosPermission: 'O Foca usa as suas fotos para você escolher a foto do perfil.',
          cameraPermission: 'O Foca usa a câmera para você tirar a foto do perfil.',
          microphonePermission: false,
        },
      ],
      // Fontes da marca, embutidas no build (src/theme/tokens.ts, fontFamily). No iOS, o nome da
      // família vem de dentro do arquivo ("UNCAGE" e "Mozilla Text"). No Android, o nome é o que
      // está aqui, por isso repete o do iOS: o mesmo nome vale nos dois sistemas, e o peso
      // (fontWeight) escolhe o arquivo.
      [
        'expo-font',
        {
          ios: { fonts: [...FONTES.uncage, ...FONTES.mozillaText].map((fonte) => fonte.path) },
          android: {
            fonts: [
              { fontFamily: 'UNCAGE', fontDefinitions: FONTES.uncage },
              { fontFamily: 'Mozilla Text', fontDefinitions: FONTES.mozillaText },
            ],
          },
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    // O app lê a variante daqui (via expo-constants), e não do process.env.
    extra: {
      variant,
    },
  };
}

export default function appConfig(_context: ConfigContext): ExpoConfig {
  return createAppConfig(resolveVariant(process.env.APP_VARIANT));
}
