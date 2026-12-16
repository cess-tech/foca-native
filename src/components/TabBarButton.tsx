import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, radius, spacing, touchTarget, useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

// Sem o ref: o TabTrigger o passa para a View, e o Pressable tem outro tipo de ref. A barra não
// precisa medir o botão.
export type TabBarButtonProps = Omit<TabTriggerSlotProps, 'ref'> & {
  icon: IconName;
  label: string;
  // Número no canto do ícone (notificações não lidas); 0 ou ausente = sem selo.
  badgeCount?: number;
  testID: string;
};

// Um botão da barra de abas do design: a aba ativa vira uma pílula marinho com o ícone em amarelo
// e o nome; as outras mostram só o ícone. Recebe do TabTrigger (expo-router/ui) o isFocused e o
// onPress.
export function TabBarButton({
  icon,
  label,
  badgeCount = 0,
  isFocused = false,
  testID,
  ...pressable
}: TabBarButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      {...pressable}
      testID={testID}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={badgeCount > 0 ? `${label}, ${badgeCount}` : label}
      style={[styles.botao, isFocused && { backgroundColor: theme.colors.primary }]}
    >
      <View>
        <Icon name={icon} size={24} color={isFocused ? 'cta' : 'primary'} />
        {badgeCount > 0 ? (
          <View
            testID={`${testID}-badge`}
            style={[styles.selo, { backgroundColor: theme.colors.highlight }]}
          >
            <Text color="onPrimary" style={styles.seloTexto}>
              {badgeCount > 9 ? '9+' : String(badgeCount)}
            </Text>
          </View>
        ) : null}
      </View>
      {isFocused ? (
        <Text color="onPrimary" style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    minHeight: touchTarget + spacing.sm,
    minWidth: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
  },
  label: {
    fontWeight: fontWeight.bold,
  },
  selo: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seloTexto: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: fontWeight.bold,
  },
});
