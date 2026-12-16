import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { type ColorName, useTheme } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorName;
  testID?: string;
};

// Ícone de interface. Usa o Ionicons (@expo/vector-icons), o mesmo conjunto do foca-mobile, que
// já vem com o Expo e não pede build novo. O ícone é decorativo: quem toca nele (o botão) tem o
// rótulo de acessibilidade, então ele fica escondido do leitor de tela.
export function Icon({ name, size = 20, color = 'textStrong', testID }: IconProps) {
  const theme = useTheme();
  return (
    <Ionicons
      name={name}
      size={size}
      color={theme.colors[color]}
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
