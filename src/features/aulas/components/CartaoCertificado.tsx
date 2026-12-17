import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Mascot } from '@/components/Mascot';
import { Text } from '@/components/Text';
import { fontFamily, fontSize, fontWeight, radius, shadow, spacing, useTheme } from '@/theme';

import type { CertificadoDoCurso } from '../utils';
import { ultimoMinuto } from '../utils';

export type CartaoCertificadoProps = {
  // O que o servidor permite (certificadoDoCurso): nunca null aqui.
  estado: Exclude<CertificadoDoCurso, null>;
  cargaHoraria: number | null;
  // Primeiro instante fora da janela do certificado (certificado_ate_em).
  certificadoAteEm: string | null;
  // 'compacto': o cartão creme do topo. 'destaque': o cartão amarelo com a mascote, no fim.
  formato: 'compacto' | 'destaque';
  // A tela decide o que o botão faz (emitir pelo plano, abrir a compra ou a aba Certificados).
  onPress: () => void;
  // A emissão pelo plano em andamento.
  carregando?: boolean;
  testID: string;
};

// O certificado do curso (design 10), conforme o servidor: à venda (com o prazo), pelo plano
// de quem assina, ou já da pessoa.
export function CartaoCertificado({
  estado,
  cargaHoraria,
  certificadoAteEm,
  formato,
  onPress,
  carregando = false,
  testID,
}: CartaoCertificadoProps) {
  const { t } = useTranslation(['aulas']);
  const theme = useTheme();
  const destaque = formato === 'destaque';

  const titulo =
    estado === 'tem'
      ? t('aulas:certificado.temTitulo')
      : cargaHoraria
        ? t('aulas:certificado.titulo', { horas: cargaHoraria })
        : t('aulas:certificado.tituloSemHoras');
  let texto: string | null = null;
  if (estado === 'tem') texto = t('aulas:certificado.temTexto');
  else if (estado === 'pelo_plano') texto = t('aulas:certificado.peloPlano');
  else if (!destaque && certificadoAteEm) {
    texto = t('aulas:certificado.soliciteAte', { quando: ultimoMinuto(certificadoAteEm) });
  } else {
    texto = cargaHoraria
      ? t('aulas:certificado.pelaApostilaHoras', { horas: cargaHoraria })
      : t('aulas:certificado.pelaApostila');
  }
  const botao =
    estado === 'tem' ? t('aulas:certificado.verCertificados') : t('aulas:certificado.solicitar');

  return (
    <View
      testID={testID}
      style={[
        destaque ? styles.destaque : styles.compacto,
        destaque
          ? { backgroundColor: theme.colors.cta }
          : { backgroundColor: theme.colors.surfaceWarning, borderColor: theme.colors.cta },
      ]}
    >
      {destaque ? <Mascot pose="certificado" size={120} style={styles.mascote} /> : null}
      <View style={styles.conteudo}>
        <View style={styles.textos}>
          <Text color="textStrong" style={styles.titulo}>
            {titulo}
          </Text>
          {texto ? <Text color="text">{texto}</Text> : null}
        </View>
        <Button
          label={botao}
          variant="primary"
          size={destaque ? 'md' : 'sm'}
          loading={carregando}
          onPress={onPress}
          testID={`${testID}-botao`}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  compacto: {
    padding: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.xl,
  },
  destaque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius['2xl'],
    boxShadow: shadow.cta,
  },
  mascote: {
    marginVertical: -spacing.sm,
  },
  conteudo: {
    flex: 1,
    gap: spacing.md,
  },
  textos: {
    gap: spacing.xs,
  },
  titulo: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    textTransform: 'uppercase',
  },
});
