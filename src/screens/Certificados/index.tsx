import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ErrorView } from '@/components/ErrorView';
import { Loading } from '@/components/Loading';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { AccountRequired, useSession } from '@/features/auth';
import { useMinhasComprasQuery } from '@/features/catalogo';
import {
  type Certificado,
  CertificadoCard,
  certificadoErrorKey,
  certificadosVisiveis,
  CursoCertificadoItem,
  emitiveisAssistidos,
  faltaIdentidade,
  LegadoCard,
  useBaixarPdfMutation,
  useBonusQuery,
  useEmitiveisQuery,
  useGerarLegadoMutation,
  useLegadosQuery,
  useMeusCertificadosQuery,
  useReprocessarMutation,
  useSolicitarPeloPlanoMutation,
} from '@/features/certificados';
import { HELP_CENTER_URL, usePerfilQuery } from '@/features/perfil';
import { spacing } from '@/theme';

// A aba Certificados (design 11): consultar e solicitar, os certificados da pessoa, os cursos que
// ela assistiu e pode emitir pelo plano, e os da plataforma anterior. Tudo pede conta: o visitante
// vê o convite para entrar.
export function CertificadosScreen() {
  const { session, isGuest } = useSession();
  if (isGuest || !session) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="certificados">
        <AccountRequired />
      </Screen>
    );
  }
  return <CertificadosComConta usuarioId={session.user.id} />;
}

function CertificadosComConta({ usuarioId }: { usuarioId: string }) {
  const { t } = useTranslation(['certificados', 'errors']);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const certificados = useMeusCertificadosQuery(usuarioId);
  const legados = useLegadosQuery(usuarioId);
  const emitiveis = useEmitiveisQuery(usuarioId);
  const minhas = useMinhasComprasQuery(usuarioId);
  const perfil = usePerfilQuery(usuarioId);
  const baixar = useBaixarPdfMutation();
  const gerarLegado = useGerarLegadoMutation();
  const reprocessar = useReprocessarMutation();
  const emitir = useSolicitarPeloPlanoMutation();

  const visiveis = certificadosVisiveis(certificados.data ?? [], legados.data ?? []);
  const conteudoIds = visiveis.flatMap((certificado) => certificado.conteudoId ?? []);
  const bonus = useBonusQuery(conteudoIds);
  const assistidos = emitiveisAssistidos(emitiveis.data ?? [], minhas.data?.itens ?? []);

  const completarDados = (certificado: Certificado) => {
    const dados = perfil.data;
    // Com nome e CPF já salvos, o servidor tenta emitir de novo; senão, a pessoa completa antes.
    if (dados?.nomeCertificado && dados.documentoNumero) reprocessar.mutate(certificado.id);
    else router.push('/dados-conta');
  };
  const emitirPeloPlano = (conteudoId: string) =>
    emitir.mutate(conteudoId, {
      onSuccess: () =>
        router.push({ pathname: '/certificado-confirmado', params: { id: conteudoId } }),
      onError: (error) => {
        if (faltaIdentidade(error)) router.push('/dados-conta');
      },
    });

  const falha = [baixar, gerarLegado, reprocessar, emitir].find((acao) => acao.isError);

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem} testID="certificados">
      <ScrollView
        contentContainerStyle={[styles.rolagem, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <Text variant="title">{t('certificados:titulo')}</Text>
        <View style={styles.botoes}>
          <Button
            label={t('certificados:consultarOutros')}
            variant="secondary"
            size="sm"
            onPress={() => router.push('/consultar-certificados')}
            testID="certificados-consultar"
            style={styles.botao}
          />
          <Button
            label={t('certificados:solicitar')}
            variant="primary"
            size="sm"
            onPress={() => router.push('/solicitar-certificado')}
            testID="certificados-solicitar"
            style={styles.botao}
          />
        </View>

        {falha?.error ? (
          <Text color="danger" accessibilityRole="alert" testID="certificados-acao-erro">
            {t(certificadoErrorKey(falha.error))}
          </Text>
        ) : null}
        {reprocessar.isSuccess ? (
          <Text color="successStrong" accessibilityRole="alert">
            {t('certificados:reprocessado')}
          </Text>
        ) : null}

        <Secao titulo={t('certificados:seus')}>
          {certificados.isPending ? <Loading testID="certificados-carregando" /> : null}
          {certificados.isError ? (
            <ErrorView
              error={certificados.error}
              onRetry={() => void certificados.refetch()}
              testID="certificados-erro"
            />
          ) : null}
          {certificados.isSuccess && visiveis.length === 0 ? (
            <View style={styles.vazio} testID="certificados-vazio">
              <Mascot pose="certificado" size={140} />
              <Text variant="subtitle" style={styles.centro}>
                {t('certificados:nenhum')}
              </Text>
              <Text color="textMuted" style={styles.centro}>
                {t('certificados:nenhumTexto')}
              </Text>
            </View>
          ) : null}
          {visiveis.map((certificado) => (
            <CertificadoCard
              key={certificado.id}
              certificado={certificado}
              bonus={(bonus.data ?? []).filter(
                (item) => item.conteudoId === certificado.conteudoId,
              )}
              onVer={() =>
                router.push({ pathname: '/certificado/[id]', params: { id: certificado.id } })
              }
              onBaixar={() =>
                certificado.arquivoPath &&
                baixar.mutate({
                  certificadoId: certificado.id,
                  arquivoPath: certificado.arquivoPath,
                  codigo: certificado.codigo,
                })
              }
              baixando={baixar.isPending && baixar.variables.certificadoId === certificado.id}
              onCompletarDados={() => completarDados(certificado)}
              onAjuda={() => void Linking.openURL(HELP_CENTER_URL)}
              testID={`certificado-${certificado.id}`}
            />
          ))}
        </Secao>

        {assistidos.length > 0 ? (
          <Secao titulo={t('certificados:assistidos')} texto={t('certificados:assistidosTexto')}>
            {assistidos.map(({ emitivel, aulasConcluidas, totalAulas }) => (
              <CursoCertificadoItem
                key={emitivel.conteudoId}
                nome={emitivel.nome}
                capa={emitivel.capa}
                legenda={
                  totalAulas > 0
                    ? t('certificados:aulasAssistidas', {
                        count: totalAulas,
                        feitas: aulasConcluidas,
                      })
                    : null
                }
                andamento={totalAulas > 0 ? aulasConcluidas / totalAulas : undefined}
                botao={t('certificados:emitir')}
                carregando={emitir.isPending && emitir.variables === emitivel.conteudoId}
                onPress={() => emitirPeloPlano(emitivel.conteudoId)}
                testID={`certificados-emitivel-${emitivel.conteudoId}`}
              />
            ))}
          </Secao>
        ) : null}

        {(legados.data ?? []).length > 0 ? (
          <Secao titulo={t('certificados:anterior')}>
            {(legados.data ?? []).map((legado) => (
              <LegadoCard
                key={legado.legadoId}
                legado={legado}
                carregando={
                  (gerarLegado.isPending && gerarLegado.variables === legado.legadoId) ||
                  (baixar.isPending && baixar.variables.arquivoPath === legado.arquivoPath)
                }
                onAcessar={() => {
                  const arquivoPath = legado.arquivoPath;
                  // Já gerado: baixa. Ainda não: gera primeiro (a lista volta com o arquivo).
                  if (arquivoPath) {
                    baixar.mutate({ certificadoId: null, arquivoPath, codigo: legado.codigo });
                  } else {
                    gerarLegado.mutate(legado.legadoId);
                  }
                }}
                testID={`certificados-legado-${legado.legadoId}`}
              />
            ))}
          </Secao>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Secao({
  titulo,
  texto,
  children,
}: {
  titulo: string;
  texto?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.secao}>
      <View style={styles.cabecalho}>
        <Text variant="label" style={styles.rotulo}>
          {titulo}
        </Text>
        {texto ? <Text color="textMuted">{texto}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  semMargem: {
    padding: 0,
  },
  rolagem: {
    gap: spacing.xl,
    padding: spacing.xl,
  },
  botoes: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  botao: {
    flex: 1,
  },
  secao: {
    gap: spacing.md,
  },
  cabecalho: {
    gap: spacing.xs,
  },
  rotulo: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  vazio: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  centro: {
    textAlign: 'center',
  },
});
