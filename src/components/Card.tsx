import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { type ColorName, radius, shadow, spacing, useTheme } from '@/theme';

// Os fundos dos cartões do design:
// outline: branco com borda (opções, compras, notificações); surface: lavanda clara (curso,
// plano, balão); info: gelo com borda menta (certificados); success, warning e danger: as faixas
// coloridas; brand: o marinho (FocaFlix, contagem da semana).
export type CardTone = 'outline' | 'surface' | 'info' | 'success' | 'warning' | 'danger' | 'brand';

export type CardProps = {
  children: ReactNode;
  tone?: CardTone;
  // Borda mais forte (a opção escolhida).
  emphasis?: boolean;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const TONS: Record<CardTone, { background: ColorName; border?: ColorName }> = {
  outline: { background: 'background', border: 'border' },
  surface: { background: 'surface' },
  info: { background: 'surfaceInfo', border: 'borderInfo' },
  success: { background: 'surfaceSuccess', border: 'borderInfo' },
  warning: { background: 'surfaceWarning', border: 'cta' },
  danger: { background: 'surfaceDanger' },
  brand: { background: 'primary' },
};

// Moldura de cartão: fundo, borda, cantos e sombra. O conteúdo é de quem usa.
export function Card({
  children,
  tone = 'outline',
  emphasis = false,
  elevated = false,
  style,
  testID,
}: CardProps) {
  const theme = useTheme();
  const cores = TONS[tone];
  const borda = emphasis ? 'borderStrong' : cores.border;
  return (
    <View
      testID={testID}
      style={[
        styles.base,
        { backgroundColor: theme.colors[cores.background] },
        borda && { borderColor: theme.colors[borda], borderWidth: emphasis ? 2 : 1.5 },
        elevated && styles.elevado,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  elevado: {
    boxShadow: shadow.md,
  },
});
