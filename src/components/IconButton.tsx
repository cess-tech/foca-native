import { Pressable, StyleSheet } from 'react-native';

import { type ColorName, opacity, radius, touchTarget } from '@/theme';

import { Icon, type IconName } from './Icon';

export type IconButtonProps = {
  icon: IconName;
  // Sem texto na tela, o rótulo é o que o leitor de tela anuncia: obrigatório.
  accessibilityLabel: string;
  onPress: () => void;
  color?: ColorName;
  size?: number;
  testID: string;
};

// Botão só com ícone (mostrar a senha, fechar), com a área de toque mínima.
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color = 'textStrong',
  size = 22,
  testID,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
    >
      <Icon name={icon} size={size} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
