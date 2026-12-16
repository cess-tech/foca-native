import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, shadow, spacing, useTheme } from '@/theme';

import { Icon } from './Icon';

// O conteúdo dos modais. Quem apresenta é o Expo Router: a rota do modal usa
// presentation 'formSheet' (Sheet, que sobe de baixo) ou 'transparentModal' (Dialog, centralizado
// sobre o véu). Estas peças só desenham a moldura de dentro.

export type SheetProps = {
  children: ReactNode;
  testID?: string;
};

// Folha que sobe de baixo: a alça no topo e o conteúdo com a margem da área segura.
// É uma View, não uma ScrollView: a rota usa sheetAllowedDetents 'fitToContents', e a folha
// mede a altura do conteúdo. Uma ScrollView sem altura fixa ficaria com altura zero.
export function Sheet({ children, testID }: SheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      testID={testID}
      style={[
        styles.sheet,
        { backgroundColor: theme.colors.background, paddingBottom: insets.bottom + spacing.xl },
      ]}
    >
      <View style={[styles.alca, { backgroundColor: theme.colors.border }]} />
      {children}
    </View>
  );
}

export type DialogProps = {
  children: ReactNode;
  // Com esta função, aparece o X no canto.
  onClose?: () => void;
  // Fecha também ao tocar no véu, fora do cartão.
  onDismiss?: () => void;
  // 'brand': o cartão marinho do paywall do FocaFlix.
  tone?: 'light' | 'brand';
  testID?: string;
};

// Cartão centralizado sobre o véu escuro (os modais "Mandou bem!" e o paywall).
export function Dialog({ children, onClose, onDismiss, tone = 'light', testID }: DialogProps) {
  const theme = useTheme();
  const { t } = useTranslation(['common']);
  return (
    <View style={[styles.fundo, { backgroundColor: theme.colors.scrim }]}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onDismiss}
        disabled={!onDismiss}
        accessibilityLabel={t('common:close')}
        accessibilityRole={onDismiss ? 'button' : undefined}
        testID={testID ? `${testID}-scrim` : undefined}
      />
      <View
        testID={testID}
        accessibilityViewIsModal
        style={[
          styles.dialog,
          { backgroundColor: tone === 'brand' ? theme.colors.primary : theme.colors.background },
        ]}
      >
        {children}
        {onClose ? (
          <Pressable
            onPress={onClose}
            testID={testID ? `${testID}-close` : undefined}
            accessibilityRole="button"
            accessibilityLabel={t('common:close')}
            hitSlop={spacing.sm}
            style={[
              styles.fechar,
              {
                backgroundColor:
                  tone === 'brand' ? theme.colors.primaryStrong : theme.colors.surfaceMuted,
              },
            ]}
          >
            <Icon name="close" size={22} color={tone === 'brand' ? 'onPrimary' : 'textStrong'} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  alca: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  fundo: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  dialog: {
    borderRadius: radius['2xl'],
    padding: spacing.xl,
    gap: spacing.lg,
    overflow: 'hidden',
    boxShadow: shadow.lg,
  },
  fechar: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
