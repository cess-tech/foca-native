import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { fontFamily, fontSize, radius, spacing, touchTarget, useTheme } from '@/theme';

import { Icon } from './Icon';

export type SearchFieldProps = Omit<
  TextInputProps,
  'style' | 'placeholderTextColor' | 'returnKeyType'
> & {
  // O placeholder ("Buscar curso pelo nome") também é o nome lido pelo leitor de tela.
  placeholder: string;
  // Fundo branco sem borda, para quando o campo fica sobre uma faixa colorida (aba Cursos).
  onColor?: boolean;
  testID: string;
};

// Campo de busca do design: pílula com a lupa à esquerda.
export function SearchField({ placeholder, onColor = false, testID, ...rest }: SearchFieldProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          borderColor: onColor ? theme.colors.background : theme.colors.borderStrong,
        },
      ]}
    >
      <Icon name="search" size={22} color="textStrong" />
      <TextInput
        {...rest}
        testID={testID}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        accessibilityRole="search"
        returnKeyType="search"
        placeholderTextColor={theme.colors.textMuted}
        style={[styles.input, { color: theme.colors.textStrong }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.full,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontFamily: fontFamily.body,
    fontSize: fontSize.lg,
  },
});
