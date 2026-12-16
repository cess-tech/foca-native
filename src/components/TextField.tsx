import { type ReactNode, useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { fontFamily, fontSize, fontWeight, radius, spacing, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  // Rótulo acima do campo ("Nome completo"). Sem rótulo, o placeholder faz esse papel e vira o
  // nome lido pelo leitor de tela.
  label?: string;
  // Mensagem de erro embaixo do campo; também pinta a borda de vermelho.
  error?: string;
  // Texto de ajuda embaixo do campo, quando não há erro.
  hint?: string;
  // Peça dentro do campo, à direita (o botão de mostrar a senha).
  trailing?: ReactNode;
  testID: string;
};

// Campo de texto do design: borda clara, cantos arredondados e a borda escurece com o foco.
export function TextField({
  label,
  error,
  hint,
  trailing,
  testID,
  accessibilityLabel,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const theme = useTheme();
  const [focado, setFocado] = useState(false);

  const corDaBorda = error
    ? theme.colors.danger
    : focado
      ? theme.colors.borderStrong
      : theme.colors.borderInfo;

  return (
    <View style={styles.container}>
      {label ? (
        <Text style={[styles.label, { color: theme.colors.textStrong }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.caixa,
          { borderColor: corDaBorda, backgroundColor: theme.colors.background },
        ]}
      >
        <TextInput
          {...rest}
          testID={testID}
          accessibilityLabel={accessibilityLabel ?? label ?? rest.placeholder}
          accessibilityHint={error ?? hint}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={(event) => {
            setFocado(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocado(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: theme.colors.textStrong }]}
        />
        {trailing}
      </View>
      {error ? (
        <Text variant="caption" color="danger" testID={`${testID}-error`}>
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption">{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget + spacing.sm,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    paddingRight: spacing.xs,
  },
  input: {
    flex: 1,
    alignSelf: 'stretch',
    paddingHorizontal: spacing.lg,
    fontFamily: fontFamily.body,
    fontSize: fontSize.lg,
  },
});
