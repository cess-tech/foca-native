import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { fontWeight, radius, shadow, spacing, useTheme } from '@/theme';

import { formatarPreco } from '../utils';
import { FocaflixMarca } from './FocaflixMarca';

export type FocaflixCardProps = {
  // Até três capas do catálogo, enfeitando o canto do cartão.
  capas: readonly string[];
  // O preço do plano no servidor. Sem ele, a linha do preço some.
  precoMensal: number | null;
  onAssinar: () => void;
  testID: string;
};

// O cartão fixo do FocaFlix na Início (design 3). Quem decide se ele aparece é o servidor
// (oferta_focaflix); o botão abre o paywall.
export function FocaflixCard({ capas, precoMensal, onAssinar, testID }: FocaflixCardProps) {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();

  return (
    <View testID={testID} style={[styles.cartao, { backgroundColor: theme.colors.primary }]}>
      <View
        style={styles.capas}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {capas.slice(0, 3).map((uri, indice) => (
          <Image
            key={uri}
            source={{ uri }}
            style={[styles.capa, { transform: [{ rotate: `${(indice - 1) * 6}deg` }] }]}
            contentFit="cover"
          />
        ))}
      </View>
      <FocaflixMarca fundo="escuro" tamanho={28} />
      <Text color="onPrimary" style={styles.texto}>
        <Text color="onPrimary" style={styles.forte}>
          {t('catalogo:focaflix.cartaoTexto')}
        </Text>
        {t('catalogo:focaflix.cartaoTextoResto')}
      </Text>
      {precoMensal !== null ? (
        <Text color="onPrimary" style={styles.preco}>
          {t('catalogo:focaflix.porMes', { preco: formatarPreco(precoMensal) })}
        </Text>
      ) : null}
      <Button
        label={t('catalogo:focaflix.assinar')}
        variant="cta"
        onPress={onAssinar}
        testID={`${testID}-assinar`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    borderRadius: radius['2xl'],
    padding: spacing.xl,
    gap: spacing.md,
    overflow: 'hidden',
    boxShadow: shadow.lg,
  },
  capas: {
    position: 'absolute',
    top: -spacing.md,
    right: -spacing['2xl'],
    flexDirection: 'row',
    gap: spacing.sm,
    opacity: 0.9,
  },
  capa: {
    width: 84,
    height: 126,
    borderRadius: radius.lg,
  },
  texto: {
    maxWidth: '62%',
  },
  forte: {
    fontWeight: fontWeight.bold,
  },
  preco: {
    opacity: 0.85,
  },
});
