import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { radius, spacing, useTheme } from '@/theme';

import type { ItemCatalogo } from '../api';
import { edicaoDoCongresso } from '../utils';

export type ResumoDoConteudoProps = {
  item: ItemCatalogo;
  // A linha pequena acima do título ("CONGRESSO", "VETERINÁRIA · 5 AULAS").
  rotulo: string;
  titulo: string;
  texto?: string;
};

// O topo dos sheets de compra: a capa pequena, o rótulo, o título e um texto curto. Sem capa,
// a edição do congresso (ou o nome) sobre o marinho.
export function ResumoDoConteudo({ item, rotulo, titulo, texto }: ResumoDoConteudoProps) {
  const theme = useTheme();
  return (
    <View style={styles.linha}>
      <View style={[styles.capa, { backgroundColor: theme.colors.primary }]}>
        {item.capa ? (
          <Image source={{ uri: item.capa }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Text color="onPrimary" variant="subtitle" style={styles.edicao} numberOfLines={3}>
            {edicaoDoCongresso(item) ?? item.nome}
          </Text>
        )}
      </View>
      <View style={styles.textos}>
        <Text variant="label" style={styles.rotulo}>
          {rotulo}
        </Text>
        <Text variant="heading" accessibilityRole="header">
          {titulo}
        </Text>
        {texto ? <Text color="textMuted">{texto}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  capa: {
    width: 80,
    height: 120,
    borderRadius: radius.lg,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  edicao: {
    padding: spacing.sm,
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  rotulo: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
