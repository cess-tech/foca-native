import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { APP_VARIANT, APP_VERSION, BUILD_NUMBER, IS_IOS, OS_VERSION, SUPABASE_URL } from '@/env';
import { InfoRow, useSupabaseHealthQuery } from '@/features/diagnostico';
import { toAppError } from '@/lib/errors';
import { radius, spacing, useTheme } from '@/theme';

// Tela técnica provisória (a rota /): mostra como o app foi montado e se ele alcança o Supabase.
// Sai quando a primeira tela de produto assumir a rota / (docs/estrutura.md, seção 11).
export function DiagnosticoScreen() {
  const { t, i18n } = useTranslation(['diagnostico', 'errors', 'dev']);
  const router = useRouter();
  const theme = useTheme();
  const health = useSupabaseHealthQuery();

  const naoInformado = t('diagnostico:naoInformado');
  const versao = t('diagnostico:versaoValor', {
    versao: APP_VERSION ?? naoInformado,
    build: BUILD_NUMBER ?? naoInformado,
  });
  const sistema = IS_IOS
    ? t('diagnostico:sistemaIos', { versao: OS_VERSION })
    : t('diagnostico:sistemaAndroid', { versao: OS_VERSION });

  let conexao: string;
  if (health.isFetching) {
    conexao = t('diagnostico:verificando');
  } else if (health.isError) {
    conexao = t('diagnostico:falhou', {
      mensagem: t(toAppError(health.error).messageKey),
    });
  } else {
    conexao = t('diagnostico:conectado', { versao: health.data?.authVersion ?? naoInformado });
  }

  return (
    <Screen scroll testID="diagnostico">
      <Text variant="title" testID="diagnostico-titulo">
        {t('diagnostico:titulo')}
      </Text>
      <View
        style={[
          styles.aviso,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        ]}
        testID="diagnostico-aviso"
      >
        <Text variant="caption">{t('diagnostico:aviso')}</Text>
      </View>

      <View>
        <InfoRow
          label={t('diagnostico:variante')}
          value={APP_VARIANT}
          testID="diagnostico-variante"
        />
        <InfoRow label={t('diagnostico:versao')} value={versao} testID="diagnostico-versao" />
        <InfoRow label={t('diagnostico:sistema')} value={sistema} testID="diagnostico-sistema" />
        <InfoRow
          label={t('diagnostico:idioma')}
          value={i18n.language}
          testID="diagnostico-idioma"
        />
        <InfoRow
          label={t('diagnostico:supabase')}
          value={new URL(SUPABASE_URL).host}
          testID="diagnostico-supabase"
        />
        <InfoRow
          label={t('diagnostico:conexao')}
          value={conexao}
          valueColor={!health.isFetching && health.isError ? 'danger' : undefined}
          testID="diagnostico-conexao"
        />
      </View>

      <Button
        label={t('diagnostico:testarDeNovo')}
        onPress={() => void health.refetch()}
        loading={health.isFetching}
        variant="secondary"
        testID="diagnostico-testar-de-novo"
      />

      {/* Só em development: a tela de peças (/dev/pecas) não existe nas outras variantes. */}
      {APP_VARIANT === 'development' ? (
        <Button
          label={t('dev:pecas.abrir')}
          onPress={() => router.push('/dev/pecas')}
          variant="ghost"
          testID="diagnostico-pecas"
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  aviso: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
});
