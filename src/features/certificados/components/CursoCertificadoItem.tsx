import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { ProgressBar } from '@/components/ProgressBar';
import { Text } from '@/components/Text';
import { fontWeight, radius, spacing, useTheme } from '@/theme';

export type CursoCertificadoItemProps = {
  nome: string;
  capa: string | null;
  // A linha de baixo ("3 de 5 aulas assistidas", a área).
  legenda?: string | null;
  // O andamento, de 0 a 1, quando a pessoa começou o curso.
  andamento?: number;
  botao: string;
  onPress: () => void;
  carregando?: boolean;
  testID: string;
};

// Um curso com o botão do certificado (design 11): "Emitir" pelo plano ou "Solicitar" o que está
// à venda.
export function CursoCertificadoItem({
  nome,
  capa,
  legenda,
  andamento,
  botao,
  onPress,
  carregando = false,
  testID,
}: CursoCertificadoItemProps) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      style={[
        styles.linha,
        { backgroundColor: theme.colors.background, borderColor: theme.colors.borderInfo },
      ]}
    >
      <View style={[styles.capa, { backgroundColor: theme.colors.surfaceMuted }]}>
        {capa ? (
          <Image source={{ uri: capa }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Icon name="ribbon-outline" size={24} color="textStrong" />
        )}
      </View>
      <View style={styles.textos}>
        <Text color="textStrong" style={styles.nome} numberOfLines={2}>
          {nome}
        </Text>
        {legenda ? <Text color="textMuted">{legenda}</Text> : null}
        {andamento !== undefined ? (
          <ProgressBar value={andamento} color="cta" accessibilityLabel={legenda ?? nome} />
        ) : null}
      </View>
      <Button
        label={botao}
        variant="primary"
        size="sm"
        loading={carregando}
        onPress={onPress}
        accessibilityLabel={`${botao}, ${nome}`}
        testID={`${testID}-botao`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: radius.xl,
  },
  capa: {
    width: 60,
    height: 88,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  nome: {
    fontWeight: fontWeight.bold,
  },
});
