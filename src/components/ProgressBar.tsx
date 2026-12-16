import { StyleSheet, View } from 'react-native';

import { type ColorName, radius, spacing, useTheme } from '@/theme';

export type ProgressBarProps = {
  // De 0 a 1. Valores fora disso são presos às pontas.
  value: number;
  color?: ColorName;
  // Texto lido pelo leitor de tela ("3 de 5 aulas assistidas").
  accessibilityLabel: string;
  testID?: string;
};

// Barra contínua de progresso (aulas assistidas nos cartões de certificado).
export function ProgressBar({
  value,
  color = 'cta',
  accessibilityLabel,
  testID,
}: ProgressBarProps) {
  const theme = useTheme();
  const preso = Math.min(1, Math.max(0, value));
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(preso * 100) }}
      style={[styles.trilho, { backgroundColor: theme.colors.border }]}
    >
      <View
        style={[
          styles.preenchido,
          { width: `${preso * 100}%`, backgroundColor: theme.colors[color] },
        ]}
      />
    </View>
  );
}

// Cada trecho de uma barra em partes: feito, o atual e o que falta.
export type SegmentState = 'done' | 'current' | 'todo';

export type SegmentedProgressProps = {
  segments: SegmentState[];
  accessibilityLabel: string;
  testID?: string;
};

const COR_DO_TRECHO: Record<SegmentState, ColorName> = {
  done: 'primary',
  current: 'cta',
  todo: 'border',
};

// Barra em partes: os passos do onboarding e as aulas do curso.
export function SegmentedProgress({
  segments,
  accessibilityLabel,
  testID,
}: SegmentedProgressProps) {
  const theme = useTheme();
  const feitos = segments.filter((trecho) => trecho !== 'todo').length;
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: segments.length, now: feitos }}
      style={styles.partes}
    >
      {segments.map((trecho, indice) => (
        <View
          // A ordem dos trechos não muda: o índice é a identidade de cada um.
          key={indice}
          testID={testID ? `${testID}-${indice}-${trecho}` : undefined}
          style={[styles.parte, { backgroundColor: theme.colors[COR_DO_TRECHO[trecho]] }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  trilho: {
    height: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  preenchido: {
    height: '100%',
    borderRadius: radius.full,
  },
  partes: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  parte: {
    flex: 1,
    height: 8,
    borderRadius: radius.full,
  },
});
