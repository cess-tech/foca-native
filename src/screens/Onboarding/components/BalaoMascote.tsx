import { StyleSheet, View } from 'react-native';

import { Mascot } from '@/components/Mascot';
import { Text } from '@/components/Text';
import { radius, spacing, useTheme } from '@/theme';

// A foca acenando com o balão de fala (topo de cada passo do onboarding, designs 2 a 4).
export function BalaoMascote({ titulo, texto }: { titulo: string; texto: string }) {
  const theme = useTheme();
  return (
    <View style={styles.linha}>
      <Mascot pose="acenando" size={120} style={styles.foca} />
      <View style={[styles.balao, { backgroundColor: theme.colors.surface }]}>
        <Text variant="heading" accessibilityRole="header">
          {titulo}
        </Text>
        <Text color="textMuted">{texto}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  foca: {
    marginLeft: -spacing.md,
  },
  balao: {
    flex: 1,
    alignSelf: 'flex-start',
    padding: spacing.lg,
    gap: spacing.xs,
    borderRadius: radius.xl,
  },
});
