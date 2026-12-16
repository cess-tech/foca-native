import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { radius, shadow, spacing, useTheme } from '@/theme';

import { formatarPreco } from '../utils';
import { FocaflixMarca } from './FocaflixMarca';

export type FocaflixBarraProps = {
  precoMensal: number;
  onAssinar: () => void;
  testID: string;
};

// A barra fixa no pé do Catálogo FocaFlix: a marca, o preço do mês e "Assinar".
export function FocaflixBarra({ precoMensal, onAssinar, testID }: FocaflixBarraProps) {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();
  return (
    <View testID={testID} style={[styles.barra, { backgroundColor: theme.colors.primaryStrong }]}>
      <View style={styles.textos}>
        <FocaflixMarca fundo="escuro" tamanho={18} />
        <Text color="onPrimary" numberOfLines={2}>
          {t('catalogo:focaflix.barraTexto', { preco: formatarPreco(precoMensal) })}
        </Text>
      </View>
      <Button
        label={t('catalogo:focaflix.barraBotao')}
        variant="cta"
        size="sm"
        onPress={onAssinar}
        testID={`${testID}-assinar`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    boxShadow: shadow.lg,
  },
  textos: {
    flex: 1,
    gap: 2,
  },
});
