import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { fontWeight, opacity, radius, shadow, spacing, useTheme } from '@/theme';

import type { MeuConteudo } from '../api';
import { situacaoDoMeuConteudo } from './MeuConteudoPoster';

export type CursoCompraCardProps = {
  item: MeuConteudo;
  width?: number;
  // Cursos e congressos abrem a tela do curso ("Continuar aula"). Apostilas e documentos ficam
  // sem toque por enquanto (o leitor é de outra rodada).
  onPress?: () => void;
  testID: string;
};

// Um item de Minhas compras na aba Cursos (design 6): a capa pequena ao lado do título, de até
// quando vale e do "Continuar aula".
export function CursoCompraCard({ item, width = 300, onPress, testID }: CursoCompraCardProps) {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();
  const situacao = situacaoDoMeuConteudo(item, t);
  const material = item.tipo === 'apostila' || item.tipo === 'documento';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      testID={testID}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[item.titulo, situacao].filter(Boolean).join(', ')}
      style={({ pressed }) => [
        styles.cartao,
        { width, backgroundColor: theme.colors.background, borderColor: theme.colors.borderInfo },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.capa, { backgroundColor: theme.colors.surfaceMuted }]}>
        {item.capa && !material ? (
          <Image source={{ uri: item.capa }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Icon name="document-text-outline" size={28} color="textStrong" />
        )}
      </View>
      <View style={styles.textos}>
        <Text color="textStrong" style={styles.titulo} numberOfLines={2}>
          {item.titulo}
        </Text>
        {situacao ? <Badge label={situacao} tone="successSoft" size="lg" /> : null}
        {onPress ? (
          <Text color="link" style={styles.continuar}>
            {t('catalogo:cartao.continuarAula')}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: radius.xl,
    boxShadow: shadow.sm,
  },
  capa: {
    width: 72,
    height: 108,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: spacing.sm,
    justifyContent: 'center',
  },
  titulo: {
    fontWeight: fontWeight.bold,
  },
  continuar: {
    fontWeight: fontWeight.bold,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
