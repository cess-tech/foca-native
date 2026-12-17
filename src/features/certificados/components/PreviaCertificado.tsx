import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { fontFamily, fontSize, fontWeight, radius, shadow, spacing, useTheme } from '@/theme';

import type { Certificado } from '../api';

export type PreviaCertificadoProps = {
  certificado: Certificado;
};

// A prévia do certificado (design 17), desenhada com os dados que o servidor guardou nele: o
// nome impresso, o que foi concluído, as horas e o código. O arquivo de verdade é o PDF.
export function PreviaCertificado({ certificado }: PreviaCertificadoProps) {
  const { t } = useTranslation(['certificados']);
  const theme = useTheme();
  const tipo =
    certificado.produtoTipo === 'congresso'
      ? t('certificados:pronto.tipoCongresso')
      : certificado.produtoTipo === 'apostila'
        ? t('certificados:pronto.tipoApostila')
        : t('certificados:pronto.tipoCurso');
  const frase = certificado.cargaHoraria
    ? t('certificados:pronto.concluiuHoras', {
        tipo,
        curso: certificado.produtoNome,
        horas: certificado.cargaHoraria,
      })
    : t('certificados:pronto.concluiu', { tipo, curso: certificado.produtoNome });

  return (
    <View style={[styles.fundo, { backgroundColor: theme.colors.surface }]} testID="previa">
      <View
        style={[
          styles.folha,
          { backgroundColor: theme.colors.background, borderLeftColor: theme.colors.primary },
        ]}
        accessible
        accessibilityLabel={[
          t('certificados:pronto.certificado'),
          t('certificados:pronto.certificamos'),
          certificado.nomeAluno,
          frase,
          certificado.codigo,
        ]
          .filter(Boolean)
          .join(', ')}
      >
        <Text color="textStrong" style={styles.titulo}>
          {t('certificados:pronto.certificado')}
        </Text>
        <Text variant="caption" style={styles.centro}>
          {t('certificados:pronto.certificamos')}
        </Text>
        {certificado.nomeAluno ? (
          <Text variant="subtitle" style={styles.centro}>
            {certificado.nomeAluno}
          </Text>
        ) : null}
        <Text variant="caption" style={styles.centro}>
          {frase}
        </Text>
        {certificado.codigo ? (
          <Text color="textStrong" style={[styles.centro, styles.codigo]}>
            {certificado.codigo}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fundo: {
    padding: spacing.xl,
    borderRadius: radius['2xl'],
  },
  folha: {
    padding: spacing.xl,
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderLeftWidth: 14,
    boxShadow: shadow.md,
  },
  titulo: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    letterSpacing: 2,
    textAlign: 'center',
  },
  centro: {
    textAlign: 'center',
  },
  codigo: {
    fontWeight: fontWeight.bold,
    marginTop: spacing.sm,
  },
});
