import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { type ColorName, fontWeight, opacity, radius, shadow, spacing, useTheme } from '@/theme';

export type MaterialCardProps = {
  tipo: 'apostila' | 'documento';
  titulo: string;
  subtitulo?: string | null;
  // Sem leitura liberada pelo servidor, o cartão sai com o cadeado.
  trancado: boolean;
  // A posição na fileira escolhe a cor da moldura, que se alterna como no design.
  indice: number;
  width?: number;
  onPress?: () => void;
  testID: string;
};

const MOLDURAS: ColorName[] = [
  'surfaceSuccess',
  'surfaceDanger',
  'surfaceWarning',
  'surfaceAccent',
];

// O cartão de uma apostila ou de um pacote de documentos: a folha com o ícone sobre a moldura
// colorida, e o título embaixo.
export function MaterialCard({
  tipo,
  titulo,
  subtitulo,
  trancado,
  indice,
  width = 160,
  onPress,
  testID,
}: MaterialCardProps) {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();
  const rotulo =
    tipo === 'apostila' ? t('catalogo:cartao.apostila') : t('catalogo:cartao.documento');
  const moldura = MOLDURAS[indice % MOLDURAS.length] ?? 'surfaceSuccess';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      testID={testID}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[
        rotulo,
        titulo,
        subtitulo,
        trancado ? t('catalogo:cartao.trancado') : null,
      ]
        .filter(Boolean)
        .join(', ')}
      style={({ pressed }) => [{ width }, styles.container, pressed && styles.pressed]}
    >
      <View
        style={[styles.moldura, { height: width * 1.2, backgroundColor: theme.colors[moldura] }]}
      >
        <View style={[styles.folha, { backgroundColor: theme.colors.background }]}>
          <Icon name="document-text-outline" size={32} color="textStrong" />
          <Text variant="label" style={styles.rotulo}>
            {rotulo}
          </Text>
        </View>
        {trancado ? (
          <View
            testID={`${testID}-locked`}
            style={[styles.cadeado, { backgroundColor: theme.colors.primaryStrong }]}
          >
            <Icon name="lock-closed-outline" size={14} color="onPrimary" />
          </View>
        ) : null}
      </View>
      <View style={styles.textos}>
        <Text color="textStrong" style={styles.titulo} numberOfLines={2}>
          {titulo}
        </Text>
        {subtitulo ? (
          <Text color="textMuted" numberOfLines={1}>
            {subtitulo}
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
  moldura: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: 0,
    boxShadow: shadow.sm,
  },
  folha: {
    flex: 1,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  rotulo: {
    textTransform: 'uppercase',
    letterSpacing: 1,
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
