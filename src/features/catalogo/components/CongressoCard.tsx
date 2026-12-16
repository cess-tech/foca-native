import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { Text } from '@/components/Text';
import { fontWeight, opacity, radius, shadow, spacing, useTheme } from '@/theme';

import type { ItemCatalogo } from '../api';
import { diasDoCongresso, edicaoDoCongresso } from '../utils';

export type CongressoCardProps = {
  item: ItemCatalogo;
  width?: number;
  onPress?: () => void;
  testID: string;
};

// A capa de um congresso, com o selo "Fora do FocaFlix". Sem capa, a edição ("2º CBFONO") em
// letras grandes sobre o marinho.
export function CongressoCard({ item, width = 220, onPress, testID }: CongressoCardProps) {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();
  const edicao = edicaoDoCongresso(item);
  const dias =
    item.realizacaoInicio && item.realizacaoFim
      ? diasDoCongresso(item.realizacaoInicio, item.realizacaoFim)
      : null;
  const subtitulo =
    dias !== null && dias > 0
      ? t('catalogo:cartao.congressoDias', { count: dias })
      : t('catalogo:cartao.congresso');
  const titulo = edicao ?? item.nome;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      testID={testID}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[titulo, subtitulo, t('catalogo:cartao.foraDoFocaflix')].join(', ')}
      style={({ pressed }) => [{ width }, styles.container, pressed && styles.pressed]}
    >
      <View style={[styles.capa, { height: width * 1.1, backgroundColor: theme.colors.primary }]}>
        {item.capa ? (
          <Image
            source={{ uri: item.capa }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View style={styles.edicao}>
            {item.numero !== null ? (
              <Text color="onPrimary" style={styles.numero}>
                {`${item.numero}º`}
              </Text>
            ) : null}
            <Text variant="title" color="onPrimary" numberOfLines={2}>
              {item.codigo ?? item.nome}
            </Text>
            {item.categoriaNome ? <Text color="onPrimary">{item.categoriaNome}</Text> : null}
          </View>
        )}
        <View style={styles.selo}>
          <Badge label={t('catalogo:cartao.foraDoFocaflix')} icon="lock-closed-outline" />
        </View>
      </View>
      <View style={styles.textos}>
        <Text color="textStrong" style={styles.titulo} numberOfLines={2}>
          {titulo}
        </Text>
        <Text color="textMuted">{subtitulo}</Text>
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
  edicao: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  numero: {
    fontWeight: fontWeight.bold,
  },
  selo: {
    position: 'absolute',
    left: spacing.md,
    bottom: spacing.md,
  },
  textos: {
    gap: 2,
    paddingHorizontal: spacing.xs,
  },
  titulo: {
    fontWeight: fontWeight.bold,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
