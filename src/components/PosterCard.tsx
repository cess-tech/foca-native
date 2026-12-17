import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { fontWeight, opacity, radius, shadow, spacing, useTheme } from '@/theme';

import { Icon } from './Icon';
import { Text } from './Text';

export type PosterCardProps = {
  // Capa vertical (URL do Supabase Storage). O expo-image guarda em cache no aparelho.
  imageUri?: string | null;
  title: string;
  subtitle?: string;
  // Linha acima do título ("ESTREIA SEG, 16/11").
  eyebrow?: string;
  // Mostra o cadeado no canto da capa. Quem decide se está bloqueado é o servidor.
  locked?: boolean;
  // Selo no canto de baixo da capa ("No ar", "Novo", "Curso comprado").
  badge?: ReactNode;
  // Conteúdo sobre a capa, embaixo (o botão "Avisar").
  overlay?: ReactNode;
  width?: number;
  onPress?: () => void;
  // O que o leitor de tela anuncia. O padrão junta a linha de cima, o título e o subtítulo.
  accessibilityLabel?: string;
  testID: string;
};

// Proporção das capas verticais do Foca (1000x1500).
const PROPORCAO = 2 / 3;

// Capa de um conteúdo com o título embaixo: as fileiras e as grades de cursos.
export function PosterCard({
  imageUri,
  title,
  subtitle,
  eyebrow,
  locked = false,
  badge,
  overlay,
  width = 200,
  onPress,
  accessibilityLabel,
  testID,
}: PosterCardProps) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      testID={testID}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={
        accessibilityLabel ?? [eyebrow, title, subtitle].filter(Boolean).join(', ')
      }
      style={({ pressed }) => [{ width }, styles.container, pressed && styles.pressed]}
    >
      <View
        style={[
          styles.capa,
          { height: width / PROPORCAO, backgroundColor: theme.colors.primaryStrong },
        ]}
      >
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={150}
          />
        ) : null}
        {badge ? <View style={styles.selo}>{badge}</View> : null}
        {locked ? (
          <View
            testID={`${testID}-locked`}
            style={[styles.cadeado, { backgroundColor: theme.colors.primaryStrong }]}
          >
            <Icon name="lock-closed-outline" size={14} color="onPrimary" />
          </View>
        ) : null}
        {overlay ? <View style={styles.sobre}>{overlay}</View> : null}
      </View>
      <View style={styles.textos}>
        {eyebrow ? (
          <Text variant="label" color="link" style={styles.eyebrow}>
            {eyebrow}
          </Text>
        ) : null}
        <Text color="textStrong" style={styles.titulo} numberOfLines={3}>
          {title}
        </Text>
        {subtitle ? (
          <Text color="textMuted" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  capa: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    boxShadow: shadow.md,
  },
  selo: {
    position: 'absolute',
    left: spacing.md,
    bottom: spacing.md,
  },
  cadeado: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sobre: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
  },
  textos: {
    gap: 2,
    paddingHorizontal: spacing.xs,
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  titulo: {
    fontWeight: fontWeight.bold,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
