import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type OptionCardProps = {
  title: string;
  description?: string;
  icon?: IconName;
  selected: boolean;
  onPress: () => void;
  // radio: escolha única (círculo); checkbox: várias (quadrado).
  mode?: 'radio' | 'checkbox';
  testID: string;
};

// Cartão de escolha do design (estudante ou profissional): ícone num quadro creme, título,
// descrição e a marca de escolhido à direita.
export function OptionCard({
  title,
  description,
  icon,
  selected,
  onPress,
  mode = 'radio',
  testID,
}: OptionCardProps) {
  const theme = useTheme();
  const quadrado = mode === 'checkbox';
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole={quadrado ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={description ? `${title}, ${description}` : title}
      style={({ pressed }) => [
        styles.cartao,
        {
          backgroundColor: selected ? theme.colors.surface : theme.colors.background,
          borderColor: selected ? theme.colors.borderStrong : theme.colors.border,
          borderWidth: selected ? 2 : 1.5,
        },
        pressed && styles.pressed,
      ]}
    >
      {icon ? (
        <View style={[styles.icone, { backgroundColor: theme.colors.surfaceWarning }]}>
          <Icon name={icon} size={26} color="primary" />
        </View>
      ) : null}
      <View style={styles.textos}>
        <Text variant="subtitle" style={styles.titulo}>
          {title}
        </Text>
        {description ? <Text color="textMuted">{description}</Text> : null}
      </View>
      <View
        style={[
          styles.marca,
          quadrado ? styles.quadrado : styles.circulo,
          selected
            ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
            : { borderColor: theme.colors.iconMuted },
        ]}
      >
        {selected ? <Icon name="checkmark" size={18} color="onPrimary" /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
  },
  icone: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  titulo: {
    fontWeight: fontWeight.bold,
  },
  marca: {
    width: 32,
    height: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circulo: {
    borderRadius: radius.full,
  },
  quadrado: {
    borderRadius: radius.md,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
