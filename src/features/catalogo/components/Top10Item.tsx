import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { PosterCard } from '@/components/PosterCard';
import { Text } from '@/components/Text';
import { fontFamily, fontWeight, spacing } from '@/theme';

import type { ItemCatalogo } from '../api';
import { estaTrancado } from '../utils';

export type Top10ItemProps = {
  item: ItemCatalogo;
  // 1 a 10, na ordem do servidor.
  posicao: number;
  width?: number;
  onPress?: () => void;
  testID: string;
};

const TAMANHO_NUMERO = 96;

// Um curso do Top 10: a capa com o número grande da posição saindo pela esquerda, embaixo.
export function Top10Item({ item, posicao, width = 160, onPress, testID }: Top10ItemProps) {
  const { t } = useTranslation(['catalogo']);
  return (
    <View style={[styles.container, { width: width + spacing.lg }]}>
      <View style={styles.capa}>
        <PosterCard
          imageUri={item.capa}
          title={item.nome}
          subtitle={item.categoriaNome ?? undefined}
          locked={estaTrancado(item)}
          width={width}
          onPress={onPress}
          accessibilityLabel={[t('catalogo:cartao.posicao', { posicao }), item.nome].join(', ')}
          testID={testID}
        />
      </View>
      <Text
        color="textStrong"
        style={[styles.numero, { top: width * 1.5 - TAMANHO_NUMERO * 0.55 }]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {posicao}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  capa: {
    marginLeft: spacing.lg,
  },
  numero: {
    position: 'absolute',
    left: 0,
    fontFamily: fontFamily.display,
    fontWeight: fontWeight.bold,
    fontSize: TAMANHO_NUMERO,
    lineHeight: TAMANHO_NUMERO,
  },
});
