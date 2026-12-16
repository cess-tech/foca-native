import type { ReactElement } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { spacing } from '@/theme';

export type HorizontalListProps<T> = {
  data: readonly T[];
  renderItem: (item: T, index: number) => ReactElement;
  keyExtractor: (item: T) => string;
  testID?: string;
};

// Fileira que rola para o lado (as seções de capas). Vai até a borda da tela: quem usa dentro de
// uma tela com margem deve compensar a margem lateral (o padding da fileira já repõe o recuo).
export function HorizontalList<T>({
  data,
  renderItem,
  keyExtractor,
  testID,
}: HorizontalListProps<T>) {
  return (
    <FlatList
      horizontal
      data={data}
      testID={testID}
      keyExtractor={keyExtractor}
      renderItem={({ item, index }) => renderItem(item, index)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.conteudo}
    />
  );
}

const styles = StyleSheet.create({
  conteudo: {
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
});
