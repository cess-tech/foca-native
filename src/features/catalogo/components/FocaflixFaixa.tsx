import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Mascot, type MascotPose } from '@/components/Mascot';
import { Text } from '@/components/Text';
import { radius, spacing, useTheme } from '@/theme';

export type FocaflixFaixaProps = {
  // 'escuro': a faixa marinho com o botão amarelo. 'claro': a faixa creme com o botão marinho.
  tom: 'escuro' | 'claro';
  titulo: string;
  texto: string;
  botao: string;
  mascote: MascotPose;
  onPress: () => void;
  testID: string;
};

// As faixas de oferta no meio da grade do Catálogo FocaFlix (design 4), com a mascote no canto.
export function FocaflixFaixa({
  tom,
  titulo,
  texto,
  botao,
  mascote,
  onPress,
  testID,
}: FocaflixFaixaProps) {
  const theme = useTheme();
  const escuro = tom === 'escuro';
  return (
    <View
      testID={testID}
      style={[
        styles.faixa,
        { backgroundColor: escuro ? theme.colors.primary : theme.colors.surfaceWarning },
      ]}
    >
      <View style={styles.textos}>
        <Text variant="subtitle" color={escuro ? 'onPrimary' : 'textStrong'}>
          {titulo}
        </Text>
        <Text color={escuro ? 'onPrimary' : 'text'}>{texto}</Text>
        <Button
          label={botao}
          variant={escuro ? 'cta' : 'primary'}
          onPress={onPress}
          testID={`${testID}-botao`}
          style={styles.botao}
        />
      </View>
      <Mascot pose={mascote} size={110} style={styles.mascote} />
    </View>
  );
}

const styles = StyleSheet.create({
  faixa: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: radius.xl,
    padding: spacing.xl,
    paddingRight: 0,
    overflow: 'hidden',
  },
  textos: {
    flex: 1,
    gap: spacing.sm,
  },
  botao: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  mascote: {
    marginBottom: -spacing.xl,
  },
});
