import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { type ColorName, type TextVariant, useTheme } from '@/theme';

export type TextProps = RNTextProps & {
  variant?: TextVariant;
  // Troca a cor que a variante já traz (ex.: texto sobre um botão).
  color?: ColorName;
};

// As variantes que o leitor de tela anuncia como cabeçalho.
const CABECALHOS: TextVariant[] = ['display', 'title', 'heading'];

// Texto do app, sempre por variante do tema (display, title, heading, subtitle, body, label e
// caption).
export function Text({ variant = 'body', color, style, ...rest }: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      accessibilityRole={CABECALHOS.includes(variant) ? 'header' : undefined}
      {...rest}
      style={[theme.text[variant], color && { color: theme.colors[color] }, style]}
    />
  );
}
