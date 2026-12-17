import { DefaultTheme, type Theme as NavigationTheme } from 'expo-router';

import { lightTheme, type Theme } from './themes';

export * from './tokens';
export { useFontsReady } from './fonts';
export { darkTheme, lightTheme, type ColorName, type TextVariant, type Theme } from './themes';

// O tema em uso. Hoje é sempre o claro: o darkTheme ainda é um modelo com as cores a escolher.
// Quando o modo escuro for ligado, é aqui que se escolhe entre os dois (pelo useColorScheme), e
// nenhum componente muda.
export function useTheme(): Theme {
  return lightTheme;
}

// O tema que o Expo Router usa nas barras e no fundo das telas, montado com as mesmas cores.
// Vai no ThemeProvider do src/app/_layout.tsx.
export const navigationTheme: NavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: lightTheme.colors.primary,
    background: lightTheme.colors.background,
    card: lightTheme.colors.background,
    text: lightTheme.colors.textStrong,
    border: lightTheme.colors.border,
    notification: lightTheme.colors.danger,
  },
};
