import { QueryClientProvider } from '@tanstack/react-query';
import { type ErrorBoundaryProps, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ErrorView } from '@/components/ErrorView';
import { SessionProvider, useSession } from '@/features/auth';
import { logger } from '@/lib/logger';
import { queryClient } from '@/lib/queryClient';
import { i18n } from '@/locale';
import { navigationTheme, useFontsReady } from '@/theme';

// O layout da raiz faz o papel do App.tsx do Bluesky (docs/estrutura.md, seção 5): é o único
// lugar que monta os providers, controla a splash e captura os erros do app.
// A área segura (SafeAreaProvider) não entra aqui: o Expo Router já a coloca na raiz.

// A splash nativa fica na tela até o app saber se há uma sessão guardada.
void SplashScreen.preventAutoHideAsync();

// Erro inesperado ao desenhar qualquer tela: registra e mostra o ErrorView com "Tentar de novo".
// Também esconde a splash, que senão cobriria o erro para sempre.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    logger.error('erro capturado pelo ErrorBoundary da raiz', { error });
    SplashScreen.hide();
  }, [error]);
  return <ErrorView error={error} onRetry={retry} />;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <SessionProvider>
            <ThemeProvider value={navigationTheme}>
              <RootNavigator />
              <StatusBar style="dark" />
            </ThemeProvider>
          </SessionProvider>
        </I18nextProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

// Quais grupos de rotas existem agora, pelo estado da sessão (Stack.Protected). Quando o estado
// muda (entrou, saiu, virou visitante), o Expo Router leva a pessoa para a primeira tela
// permitida, sem ninguém chamar router.replace. Essa proteção é só de navegação: quem protege o
// dado é o RLS do banco (docs/estrutura.md, seção 5).
function RootNavigator() {
  const { ready, session, isGuest, isRecovering } = useSession();
  const fontsReady = useFontsReady();

  // Pronto: a sessão guardada já foi lida, os textos já estão carregados (o i18n inicia sem
  // esperar) e as fontes estão prontas. No celular elas vêm embutidas no build (plugin expo-font
  // no app.config.ts); no navegador, o useFontsReady espera o carregamento.
  useEffect(() => {
    if (ready && fontsReady) SplashScreen.hide();
  }, [ready, fontsReady]);

  if (!ready || !fontsReady) {
    return null;
  }

  const temAcesso = session !== null || isGuest;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Veio do link de nova senha do e-mail: só essa tela, até a senha ser trocada. */}
      <Stack.Protected guard={isRecovering}>
        <Stack.Screen name="nova-senha" />
      </Stack.Protected>
      <Stack.Protected guard={!isRecovering && temAcesso}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!isRecovering && !temAcesso}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      {/* As telas técnicas (/dev) também ficam fora durante a recuperação: sem isto, o roteador
          poderia escolher uma delas como a primeira tela permitida. */}
      <Stack.Protected guard={!isRecovering}>
        <Stack.Screen name="dev" />
      </Stack.Protected>
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
