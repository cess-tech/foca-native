import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { Mascot } from './Mascot';
import { Text } from './Text';

export type ComingSoonProps = {
  title: string;
  children?: ReactNode;
  testID: string;
};

// Tela provisória das abas que as próximas etapas da Fase 01 ainda vão construir.
export function ComingSoon({ title, children, testID }: ComingSoonProps) {
  const { t } = useTranslation(['common']);
  return (
    <View style={styles.container} testID={testID}>
      <Mascot pose="lista" size={160} />
      <Text variant="title" style={styles.centro}>
        {title}
      </Text>
      <Text color="textMuted" style={styles.centro}>
        {t('common:comingSoon')}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  centro: {
    textAlign: 'center',
  },
});
