import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

import type { Bonus, Certificado } from '../api';
import { diaMes } from '../utils';

export type CertificadoCardProps = {
  certificado: Certificado;
  bonus: readonly Bonus[];
  onVer: () => void;
  onBaixar: () => void;
  baixando: boolean;
  // Situação falta_identidade: completar o nome e o CPF.
  onCompletarDados: () => void;
  // Situação em_analise: a Central de ajuda.
  onAjuda: () => void;
  testID: string;
};

const TIPOS = ['curso', 'congresso', 'apostila'] as const;

// Um certificado da pessoa (design 11): o nome, o tipo e o período, o código, os links do bônus e
// da nota fiscal, e Ver e Baixar quando está emitido. Fora isso, a situação que o servidor deu.
export function CertificadoCard({
  certificado,
  bonus,
  onVer,
  onBaixar,
  baixando,
  onCompletarDados,
  onAjuda,
  testID,
}: CertificadoCardProps) {
  const { t } = useTranslation(['certificados']);
  const theme = useTheme();
  const emitido = certificado.situacao === 'emitido' && certificado.arquivoPath !== null;
  const tipoConhecido = TIPOS.find((tipo) => tipo === certificado.produtoTipo);
  const tipo = tipoConhecido ? t(`certificados:tipo.${tipoConhecido}`) : null;
  const linha =
    tipo && certificado.periodoInicio && certificado.periodoFim
      ? t('certificados:periodo', {
          tipo,
          inicio: diaMes(certificado.periodoInicio),
          fim: diaMes(certificado.periodoFim),
        })
      : tipo;
  const situacao = certificado.situacao;
  const notaFiscal = certificado.notaFiscalUrl;

  return (
    <View
      testID={testID}
      style={[
        styles.cartao,
        { backgroundColor: theme.colors.surfaceInfo, borderColor: theme.colors.borderInfo },
      ]}
    >
      <View style={styles.textos}>
        <Text variant="subtitle">{certificado.produtoNome}</Text>
        {linha ? <Text color="textMuted">{linha}</Text> : null}
        {emitido && certificado.codigo ? (
          <Text color="textStrong" style={styles.codigo}>
            {t('certificados:codigo', { codigo: certificado.codigo })}
          </Text>
        ) : null}
        {!emitido && situacao !== 'emitido' && situacao !== 'cancelado' ? (
          <Text color="text" testID={`${testID}-situacao`}>
            {t(`certificados:situacao.${situacao}`)}
          </Text>
        ) : null}
        {situacao === 'falta_identidade' ? (
          <Link
            texto={t('certificados:completarDados')}
            onPress={onCompletarDados}
            testID={`${testID}-completar`}
          />
        ) : null}
        {situacao === 'em_analise' ? (
          <Link
            texto={t('certificados:centralAjuda')}
            onPress={onAjuda}
            testID={`${testID}-ajuda`}
          />
        ) : null}
        {bonus.map((item) => (
          <Link
            key={item.link}
            texto={item.nome}
            onPress={() => void Linking.openURL(item.link)}
            testID={`${testID}-bonus`}
          />
        ))}
        {notaFiscal ? (
          <Link
            texto={t('certificados:notaFiscal')}
            onPress={() => void Linking.openURL(notaFiscal)}
            testID={`${testID}-nota`}
          />
        ) : null}
      </View>
      {emitido ? (
        <View style={styles.botoes}>
          <Button
            label={t('certificados:ver')}
            variant="cta"
            size="sm"
            onPress={onVer}
            testID={`${testID}-ver`}
          />
          <Button
            label={t('certificados:baixar')}
            variant="primary"
            size="sm"
            loading={baixando}
            onPress={onBaixar}
            testID={`${testID}-baixar`}
          />
        </View>
      ) : null}
    </View>
  );
}

function Link({ texto, onPress, testID }: { texto: string; onPress: () => void; testID: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      testID={testID}
      hitSlop={spacing.xs}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Text color="textStrong" style={styles.link}>
        {texto}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.xl,
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  codigo: {
    fontWeight: fontWeight.bold,
  },
  link: {
    textDecorationLine: 'underline',
    fontStyle: 'italic',
    marginTop: spacing.xs,
  },
  botoes: {
    gap: spacing.sm,
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
