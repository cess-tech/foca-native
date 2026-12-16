import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import {
  type ColorName,
  fontSize,
  fontWeight,
  opacity,
  radius,
  shadow,
  spacing,
  touchTarget,
  useTheme,
} from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

// primary: ação principal, no marinho escuro (Entrar, Solicitar certificado).
// secondary: alternativa, só com borda (Criar conta, Compartilhar).
// cta: compra e avanço, no amarelo (Continuar, Assinar o FocaFlix).
// contrast: o botão preto da Apple.
// soft: faixa clara com borda ("Só quero dar uma olhada").
// ghost: só o texto ("Agora não", "Pular por enquanto").
// link: texto sublinhado na cor dos links ("Esqueci minha senha").
export type ButtonVariant =
  'primary' | 'secondary' | 'cta' | 'contrast' | 'soft' | 'ghost' | 'link';

// md: botão cheio das telas; sm: os botões pequenos dos cartões (Ver, Baixar, Emitir).
export type ButtonSize = 'md' | 'sm';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  // Ícone antes do texto (Apple, Google, sino) e depois dele (seta).
  icon?: IconName;
  trailingIcon?: IconName;
  // Mostra o indicador no lugar do texto e não aceita toque.
  loading?: boolean;
  disabled?: boolean;
  testID: string;
  // O padrão é o próprio texto do botão.
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

const VARIANTS: Record<
  ButtonVariant,
  {
    background?: ColorName;
    border?: ColorName;
    text: ColorName;
    shadow?: boolean;
    underline?: boolean;
  }
> = {
  primary: { background: 'primaryStrong', border: 'primaryStrong', text: 'onPrimary' },
  secondary: { border: 'primaryStrong', text: 'primaryStrong' },
  cta: { background: 'cta', border: 'cta', text: 'onCta', shadow: true },
  contrast: { background: 'contrast', border: 'contrast', text: 'onContrast' },
  soft: { background: 'surfaceInfo', border: 'borderInfo', text: 'textStrong' },
  ghost: { text: 'textMuted' },
  link: { text: 'link', underline: true },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  trailingIcon,
  loading = false,
  disabled = false,
  testID,
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const theme = useTheme();
  const cores = VARIANTS[variant];
  const inativo = disabled || loading;
  const pequeno = size === 'sm';

  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inativo, busy: loading }}
      // O botão pequeno desenha menor, mas a área de toque continua com a altura mínima.
      hitSlop={pequeno ? spacing.sm : undefined}
      style={({ pressed }) => [
        styles.base,
        pequeno ? styles.sm : styles.md,
        {
          backgroundColor: cores.background ? theme.colors[cores.background] : 'transparent',
          borderColor: cores.border ? theme.colors[cores.border] : 'transparent',
        },
        cores.shadow && styles.brilho,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors[cores.text]} testID={`${testID}-loading`} />
      ) : (
        <View style={styles.conteudo}>
          {icon ? <Icon name={icon} color={cores.text} size={pequeno ? 16 : 20} /> : null}
          <Text
            color={cores.text}
            style={[styles.label, pequeno && styles.labelSm, cores.underline && styles.sublinhado]}
          >
            {label}
          </Text>
          {trailingIcon ? (
            <Icon name={trailingIcon} color={cores.text} size={pequeno ? 14 : 18} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  md: {
    minHeight: touchTarget + spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  sm: {
    minHeight: touchTarget - spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  conteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  sublinhado: {
    textDecorationLine: 'underline',
  },
  labelSm: {
    fontSize: fontSize.md,
  },
  brilho: {
    boxShadow: shadow.cta,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
