import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

import { Icon } from './Icon';
import { Text } from './Text';

export type ActionCardProps = {
  // O título, também lido pelo leitor de tela.
  title: string;
  // Desenha outra coisa no lugar do título (ex.: a marca FOCAFLIX). O leitor continua lendo o
  // title.
  heading?: ReactNode;
  description?: string;
  // 'outline': borda marinho sobre o branco. 'brand': o cartão marinho, para a opção em destaque.
  tone?: 'outline' | 'brand';
  // Selo amarelo pendurado no canto de cima ("Libera tudo", "Mais escolhido").
  badge?: string;
  onPress: () => void;
  testID: string;
};

// Cartão-botão com título, descrição e a seta à direita: as opções dos sheets de compra.
export function ActionCard({
  title,
  heading,
  description,
  tone = 'outline',
  badge,
  onPress,
  testID,
}: ActionCardProps) {
  const theme = useTheme();
  const brand = tone === 'brand';
  const corTexto = brand ? 'onPrimary' : 'textStrong';

  return (
    <View>
      <Pressable
        onPress={onPress}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={[title, description].filter(Boolean).join(', ')}
        style={({ pressed }) => [
          styles.cartao,
          brand
            ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
            : { backgroundColor: theme.colors.background, borderColor: theme.colors.borderStrong },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.textos}>
          {heading ?? (
            <Text variant="subtitle" color={corTexto}>
              {title}
            </Text>
          )}
          {description ? (
            <Text color={brand ? 'onPrimary' : 'textMuted'}>{description}</Text>
          ) : null}
        </View>
        <Icon name="chevron-forward" size={20} color={corTexto} />
      </Pressable>
      {badge ? (
        <View style={[styles.selo, { backgroundColor: theme.colors.cta }]}>
          <Text color="onCta" style={styles.seloTexto}>
            {badge}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.xl,
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  selo: {
    position: 'absolute',
    top: -spacing.md,
    right: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  seloTexto: {
    fontWeight: fontWeight.bold,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
