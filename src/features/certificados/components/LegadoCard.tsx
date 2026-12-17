import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { opacity, radius, spacing, useTheme } from '@/theme';

import type { CertificadoLegado } from '../api';
import { dataCompleta, separarTituloLegado } from '../utils';

export type LegadoCardProps = {
  legado: CertificadoLegado;
  // Gera o certificado, se ainda não foi gerado, e baixa o PDF.
  onAcessar: () => void;
  carregando: boolean;
  testID: string;
};

// Um curso da plataforma anterior (design 11): o título sem a data, "Turma de 14/03/2025" e
// "Acessar certificado".
export function LegadoCard({ legado, onAcessar, carregando, testID }: LegadoCardProps) {
  const { t } = useTranslation(['certificados']);
  const theme = useTheme();
  const { titulo, turmaData } = separarTituloLegado(legado.curso);
  const ebook = legado.ebookUrl;

  return (
    <View
      testID={testID}
      style={[
        styles.cartao,
        { backgroundColor: theme.colors.surfaceInfo, borderColor: theme.colors.borderInfo },
      ]}
    >
      <View style={styles.textos}>
        <Text variant="subtitle">{titulo}</Text>
        {turmaData ? (
          <Text color="textMuted">
            {t('certificados:turmaDe', { data: dataCompleta(turmaData) })}
          </Text>
        ) : null}
        {ebook ? (
          <Pressable
            onPress={() => void Linking.openURL(ebook)}
            accessibilityRole="link"
            testID={`${testID}-bonus`}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text color="textStrong" style={styles.link}>
              {t('certificados:materialBonus')}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Button
        label={t('certificados:acessarCertificado')}
        variant="primary"
        size="sm"
        loading={carregando}
        onPress={onAcessar}
        testID={`${testID}-acessar`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.xl,
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  link: {
    textDecorationLine: 'underline',
    fontStyle: 'italic',
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
