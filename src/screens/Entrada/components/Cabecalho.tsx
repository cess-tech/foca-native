import { Image } from 'expo-image';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '@/components/Mascot';
import { Text } from '@/components/Text';
import { fontSize, spacing } from '@/theme';

export type CabecalhoProps = {
  marca: string;
  titulo: string;
  destaque: string;
};

// O topo da entrada (design 1): o mar azul, a foca acenando e as ondas por cima dela, com o
// título "VOCÊ CHEGOU!". As artes do fundo e das ondas são as mesmas do foca-app
// (FocaHeroOnda.jsx). A altura acompanha a largura da tela, para a onda cortar a foca sempre no
// mesmo ponto.
export function Cabecalho({ marca, titulo, destaque }: CabecalhoProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const altura = Math.round(width * 0.82) + insets.top;
  const lado = Math.round(width * 0.62);

  return (
    <View style={[styles.cena, { height: altura }]}>
      <Image
        source={require('@/assets/images/entrada/fundo-azul.webp')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        accessible={false}
      />
      <View style={[styles.textos, { paddingTop: insets.top + spacing.lg }]}>
        <Text variant="label" color="cta" style={styles.marca}>
          {marca}
        </Text>
        {/* Um cabeçalho só: o título já é anunciado como cabeçalho (variante display), e o
            pedaço colorido faz parte dele, sem papel próprio. Cabeçalho dentro de cabeçalho é
            HTML inválido no navegador (h1 dentro de h1). */}
        <Text variant="display" color="onPrimary" style={styles.titulo}>
          {titulo}
          <Text variant="display" color="cta" accessibilityRole="none">
            {destaque}
          </Text>
        </Text>
      </View>
      <Mascot pose="acenando" size={lado} style={[styles.foca, { bottom: -lado * 0.18 }]} />
      <Image
        source={require('@/assets/images/entrada/ondas.webp')}
        style={[styles.ondas, { height: width * (872 / 941) }]}
        contentFit="cover"
        contentPosition="bottom"
        accessible={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cena: {
    overflow: 'hidden',
    alignItems: 'center',
  },
  textos: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  marca: {
    letterSpacing: 3,
    fontSize: fontSize.md,
  },
  titulo: {
    textAlign: 'center',
  },
  foca: {
    position: 'absolute',
  },
  ondas: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});
