import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ErrorView } from '@/components/ErrorView';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { AccountRequired, useSession } from '@/features/auth';
import {
  type CertificadoConsultado,
  dataCompleta,
  type TipoConsulta,
  useConsultarMutation,
} from '@/features/certificados';
import { maskCpf, onlyDigits } from '@/features/perfil';
import { fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

// "Consultar outros certificados": busca por CPF, e-mail ou código na Edge consulta-certificados
// (logado, sem o desafio anti-robô do site). Os resultados trazem o PDF por um endereço já
// assinado pelo servidor.
export function ConsultarCertificadosScreen() {
  const { session, isGuest } = useSession();
  if (isGuest || !session) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="consultar">
        <AccountRequired />
      </Screen>
    );
  }
  return <Consultar />;
}

function Consultar() {
  const { t } = useTranslation(['certificados']);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const consultar = useConsultarMutation();
  const [tipo, setTipo] = useState<TipoConsulta>('cpf');
  const [valor, setValor] = useState('');

  const pronto = tipo === 'cpf' ? onlyDigits(valor).length === 11 : valor.trim().length > 0;
  const buscar = () =>
    consultar.mutate({ tipo, valor: tipo === 'cpf' ? onlyDigits(valor) : valor.trim() });
  const trocarTipo = (novo: TipoConsulta) => {
    setTipo(novo);
    setValor('');
    consultar.reset();
  };
  const resultado = consultar.data;

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem} testID="consultar">
      <ScrollView
        contentContainerStyle={[styles.rolagem, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('certificados:voltar')}
          testID="consultar-voltar"
          style={({ pressed }) => [styles.voltar, pressed && styles.pressed]}
        >
          <Icon name="chevron-back" size={20} />
          <Text variant="subtitle">{t('certificados:voltar')}</Text>
        </Pressable>
        <Text variant="title">{t('certificados:consultar.titulo')}</Text>
        <Text color="textMuted">{t('certificados:consultar.texto')}</Text>

        <SegmentedTabs
          options={[
            { key: 'cpf', label: t('certificados:consultar.cpf') },
            { key: 'email', label: t('certificados:consultar.email') },
            { key: 'codigo', label: t('certificados:consultar.codigo') },
          ]}
          value={tipo}
          onChange={trocarTipo}
          testID="consultar-tipo"
        />
        <TextField
          placeholder={
            tipo === 'cpf'
              ? t('certificados:consultar.campoCpf')
              : tipo === 'email'
                ? t('certificados:consultar.campoEmail')
                : t('certificados:consultar.campoCodigo')
          }
          value={tipo === 'cpf' ? maskCpf(valor) : valor}
          onChangeText={setValor}
          keyboardType={
            tipo === 'cpf' ? 'number-pad' : tipo === 'email' ? 'email-address' : 'default'
          }
          autoCapitalize={tipo === 'codigo' ? 'characters' : 'none'}
          autoCorrect={false}
          onSubmitEditing={pronto ? buscar : undefined}
          testID="consultar-campo"
        />
        <Button
          label={t('certificados:consultar.buscar')}
          onPress={buscar}
          disabled={!pronto}
          loading={consultar.isPending}
          testID="consultar-buscar"
        />

        {consultar.isError ? (
          <ErrorView error={consultar.error} onRetry={buscar} testID="consultar-erro" />
        ) : null}
        {resultado?.tipo === 'nenhum' ? (
          <Text color="textMuted" testID="consultar-nenhum">
            {t('certificados:consultar.nenhum')}
          </Text>
        ) : null}
        {resultado?.tipo === 'revogado' ? (
          <Text color="danger" testID="consultar-revogado">
            {t('certificados:consultar.revogado')}
          </Text>
        ) : null}
        {resultado?.tipo === 'tente_depois' ? (
          <Text color="textMuted" testID="consultar-tente-depois">
            {t('certificados:consultar.tenteDepois')}
          </Text>
        ) : null}
        {resultado?.tipo === 'encontrados' ? (
          <View style={styles.lista} testID="consultar-resultados">
            {resultado.certificados.map((certificado, indice) => (
              <Resultado
                key={certificado.codigo ?? `${certificado.curso}-${indice}`}
                certificado={certificado}
                testID={`consultar-resultado-${indice}`}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Resultado({
  certificado,
  testID,
}: {
  certificado: CertificadoConsultado;
  testID: string;
}) {
  const { t } = useTranslation(['certificados']);
  const theme = useTheme();
  const url = certificado.url;
  const periodo =
    certificado.periodoInicio && certificado.periodoFim
      ? `${dataCompleta(certificado.periodoInicio)} a ${dataCompleta(certificado.periodoFim)}`
      : certificado.turmaData
        ? t('certificados:turmaDe', { data: dataCompleta(certificado.turmaData) })
        : null;

  return (
    <View
      testID={testID}
      style={[
        styles.cartao,
        { backgroundColor: theme.colors.surfaceInfo, borderColor: theme.colors.borderInfo },
      ]}
    >
      <View style={styles.textos}>
        <Text variant="subtitle">{certificado.curso}</Text>
        {certificado.nome ? <Text>{certificado.nome}</Text> : null}
        {periodo ? <Text color="textMuted">{periodo}</Text> : null}
        {certificado.codigo ? (
          <Text color="textStrong" style={styles.codigo}>
            {t('certificados:codigo', { codigo: certificado.codigo })}
          </Text>
        ) : null}
      </View>
      {url ? (
        <Button
          label={t('certificados:consultar.abrir')}
          variant="primary"
          size="sm"
          onPress={() => void Linking.openURL(url)}
          testID={`${testID}-abrir`}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  semMargem: {
    padding: 0,
  },
  rolagem: {
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  voltar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  lista: {
    gap: spacing.md,
  },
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
  codigo: {
    fontWeight: fontWeight.bold,
  },
});
