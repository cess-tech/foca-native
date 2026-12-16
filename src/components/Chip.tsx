import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

import { Badge } from './Badge';
import { Icon } from './Icon';
import { Text } from './Text';

export type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  // outline: fundo branco com borda (áreas do onboarding); soft: fundo apagado, sem borda (filtro
  // de área nas abas).
  appearance?: 'outline' | 'soft';
  // Mostra o tique quando escolhido (escolha múltipla).
  showCheck?: boolean;
  // Selo dentro do chip ("Principal").
  badge?: string;
  testID: string;
};

// Pílula que se escolhe tocando: filtro de área e escolha das áreas de interesse.
export function Chip({
  label,
  selected,
  onPress,
  appearance = 'outline',
  showCheck = false,
  badge,
  testID,
}: ChipProps) {
  const theme = useTheme();
  const fundoApagado = appearance === 'soft' ? theme.colors.surfaceMuted : theme.colors.background;

  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole={showCheck ? 'checkbox' : 'button'}
      accessibilityState={showCheck ? { checked: selected } : { selected }}
      accessibilityLabel={badge ? `${label}, ${badge}` : label}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: selected ? theme.colors.primary : fundoApagado,
          borderColor: selected || appearance === 'soft' ? 'transparent' : theme.colors.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.conteudo}>
        {showCheck && selected ? <Icon name="checkmark" size={18} color="onPrimary" /> : null}
        <Text color={selected ? 'onPrimary' : 'textStrong'} style={styles.label}>
          {label}
        </Text>
        {badge ? <Badge label={badge} tone="cta" /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  conteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontWeight: fontWeight.semibold,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
