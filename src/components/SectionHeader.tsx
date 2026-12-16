import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, spacing } from '@/theme';

import { Text } from './Text';

export type SectionHeaderProps = {
  // Texto do título, ou um nó quando ele traz a marca (Catálogo FOCAFLIX).
  title: string | ReactNode;
  subtitle?: string;
  // "ver todos →"
  actionLabel?: string;
  onAction?: () => void;
  // O fim do título à direita, sem ação ("4 itens").
  trailing?: string;
  testID: string;
};

// Cabeçalho das seções das telas: título, subtítulo e o link "ver todos".
export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  trailing,
  testID,
}: SectionHeaderProps) {
  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.linha}>
        <View style={styles.titulo}>
          {typeof title === 'string' ? <Text variant="heading">{title}</Text> : title}
        </View>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            testID={`${testID}-action`}
            accessibilityRole="link"
            accessibilityLabel={actionLabel}
            hitSlop={spacing.md}
          >
            <Text color="link" style={styles.acao}>
              {actionLabel}
            </Text>
          </Pressable>
        ) : trailing ? (
          <Text variant="label">{trailing}</Text>
        ) : null}
      </View>
      {subtitle ? <Text color="textMuted">{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  titulo: {
    flex: 1,
  },
  acao: {
    fontWeight: fontWeight.semibold,
    textDecorationLine: 'underline',
  },
});
