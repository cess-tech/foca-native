import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, opacity, radius, spacing, touchTarget, useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type ListItemProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  // danger: ações que tiram a pessoa de algum lugar ("Sair da conta").
  tone?: 'default' | 'danger';
  testID: string;
};

// Linha tocável com a seta à direita (os menus do Perfil).
export function ListItem({ label, onPress, icon, tone = 'default', testID }: ListItemProps) {
  const theme = useTheme();
  const cor = tone === 'danger' ? 'danger' : 'primary';
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        { borderColor: theme.colors.border, backgroundColor: theme.colors.background },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.conteudo}>
        {icon ? <Icon name={icon} color={cor} size={22} /> : null}
        <Text color={cor} style={styles.label}>
          {label}
        </Text>
      </View>
      <Icon name="chevron-forward" color={cor} size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    borderWidth: 1.5,
    borderRadius: radius.xl,
  },
  conteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  label: {
    fontWeight: fontWeight.bold,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
