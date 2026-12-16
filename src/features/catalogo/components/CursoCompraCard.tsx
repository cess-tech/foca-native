import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { fontWeight, radius, shadow, spacing, useTheme } from '@/theme';

import type { MeuConteudo } from '../api';
import { situacaoDoMeuConteudo } from './MeuConteudoPoster';

export type CursoCompraCardProps = {
  item: MeuConteudo;
  width?: number;
  testID: string;
};

// Um item de Minhas compras na aba Cursos: a capa pequena ao lado do título e de até quando vale.
// O "Continuar aula" entra com a tela do curso (Etapa 5).
export function CursoCompraCard({ item, width = 300, testID }: CursoCompraCardProps) {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();
  const situacao = situacaoDoMeuConteudo(item, t);
  const material = item.tipo === 'apostila' || item.tipo === 'documento';

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={[item.titulo, situacao].filter(Boolean).join(', ')}
      style={[
        styles.cartao,
        { width, backgroundColor: theme.colors.background, borderColor: theme.colors.borderInfo },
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
      </View>
    </View>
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
});
