import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, radius, spacing, touchTarget, useTheme } from '@/theme';

import { Text } from './Text';

export type SegmentedTabsOption<K extends string> = {
  key: K;
  label: string;
};

export type SegmentedTabsProps<K extends string> = {
  options: readonly SegmentedTabsOption<K>[];
  value: K;
  onChange: (key: K) => void;
  testID: string;
};

// Abas em pílula dentro da tela (Aulas / Materiais).
export function SegmentedTabs<K extends string>({
  options,
  value,
  onChange,
  testID,
}: SegmentedTabsProps<K>) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      style={[styles.container, { backgroundColor: theme.colors.surfaceMuted }]}
    >
      {options.map((opcao) => {
        const ativa = opcao.key === value;
        return (
          <Pressable
            key={opcao.key}
            onPress={() => onChange(opcao.key)}
            testID={`${testID}-${opcao.key}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={opcao.label}
            style={[styles.aba, ativa && { backgroundColor: theme.colors.primary }]}
          >
            <Text color={ativa ? 'onPrimary' : 'textStrong'} style={styles.label}>
              {opcao.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: spacing.xs,
    borderRadius: radius.full,
  },
  aba: {
    flex: 1,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  label: {
    fontWeight: fontWeight.bold,
  },
});
