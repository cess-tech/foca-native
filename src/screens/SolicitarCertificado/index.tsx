import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { Icon } from '@/components/Icon';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { Text } from '@/components/Text';
import { AccountRequired, useSession } from '@/features/auth';
import { filtrarPorNome } from '@/features/catalogo';
import {
  aVendaSemEmitiveis,
  certificadoErrorKey,
  CursoCertificadoItem,
  faltaIdentidade,
  useAVendaQuery,
  useEmitiveisQuery,
  useSolicitarPeloPlanoMutation,
} from '@/features/certificados';
import { opacity, spacing } from '@/theme';

// "Solicitar certificado": o que a pessoa emite pelo plano (rpc_emitiveis_pelo_plano, com
// Emitir de verdade) e o que está à venda (rpc_certificados_a_venda, que abre o sheet de compra
// só de interface). A busca filtra as duas listas pelo nome.
export function SolicitarCertificadoScreen() {
  const { session, isGuest } = useSession();
  if (isGuest || !session) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="solicitar">
        <AccountRequired />
      </Screen>
    );
  }
  return <Solicitar usuarioId={session.user.id} />;
}

function Solicitar({ usuarioId }: { usuarioId: string }) {
  const { t } = useTranslation(['certificados', 'errors']);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const emitiveis = useEmitiveisQuery(usuarioId);
  const aVenda = useAVendaQuery(usuarioId);
  const emitir = useSolicitarPeloPlanoMutation();
  const [busca, setBusca] = useState('');

  const emitirPeloPlano = (conteudoId: string) =>
    emitir.mutate(conteudoId, {
      onSuccess: () =>
        router.push({ pathname: '/certificado-confirmado', params: { id: conteudoId } }),
      onError: (error) => {
        if (faltaIdentidade(error)) router.push('/dados-conta');
      },
    });

  const carregando = emitiveis.isPending || aVenda.isPending;
  const falha = emitiveis.error ?? aVenda.error;
  const peloPlano = filtrarPorNome(emitiveis.data ?? [], busca, (item) => item.nome);
  const venda = filtrarPorNome(
    aVendaSemEmitiveis(aVenda.data ?? [], emitiveis.data ?? []),
    busca,
    (item) => item.nome,
  );

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem} testID="solicitar">
      <ScrollView
        contentContainerStyle={[styles.rolagem, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('certificados:voltar')}
          testID="solicitar-voltar"
          style={({ pressed }) => [styles.voltar, pressed && styles.pressed]}
        >
          <Icon name="chevron-back" size={20} />
          <Text variant="subtitle">{t('certificados:voltar')}</Text>
        </Pressable>
        <Text variant="title">{t('certificados:solicitarTela.titulo')}</Text>
        <SearchField
          placeholder={t('certificados:solicitarTela.buscar')}
          value={busca}
          onChangeText={setBusca}
          testID="solicitar-busca"
        />

        {emitir.isError ? (
          <Text color="danger" accessibilityRole="alert" testID="solicitar-erro-emitir">
            {t(certificadoErrorKey(emitir.error))}
          </Text>
        ) : null}

        {carregando ? <Loading testID="solicitar-carregando" /> : null}
        {!carregando && falha ? (
          <ErrorView
            error={falha}
            onRetry={() => {
              void emitiveis.refetch();
              void aVenda.refetch();
            }}
            testID="solicitar-erro"
          />
        ) : null}

        {!carregando && !falha && peloPlano.length === 0 && venda.length === 0 ? (
          <Text color="textMuted" testID="solicitar-vazio">
            {busca.trim()
              ? t('certificados:solicitarTela.buscaVazia', { busca: busca.trim() })
              : t('certificados:solicitarTela.vazio')}
          </Text>
        ) : null}

        {peloPlano.length > 0 ? (
          <View style={styles.secao} testID="solicitar-plano">
            <Text variant="label" style={styles.rotulo}>
              {t('certificados:solicitarTela.peloPlano')}
            </Text>
            <Text color="textMuted">{t('certificados:solicitarTela.peloPlanoTexto')}</Text>
            {peloPlano.map((item) => (
              <CursoCertificadoItem
                key={item.conteudoId}
                nome={item.nome}
                capa={item.capa}
                legenda={item.categoriaNome}
                botao={t('certificados:emitir')}
                carregando={emitir.isPending && emitir.variables === item.conteudoId}
                onPress={() => emitirPeloPlano(item.conteudoId)}
                testID={`solicitar-emitivel-${item.conteudoId}`}
              />
            ))}
          </View>
        ) : null}

        {venda.length > 0 ? (
          <View style={styles.secao} testID="solicitar-venda">
            <Text variant="label" style={styles.rotulo}>
              {t('certificados:solicitarTela.aVenda')}
            </Text>
            <Text color="textMuted">{t('certificados:solicitarTela.aVendaTexto')}</Text>
            {venda.map((item) => (
              <CursoCertificadoItem
                key={item.conteudoId}
                nome={item.nome}
                capa={item.capa}
                legenda={item.categoriaNome}
                botao={t('certificados:solicitarTela.comprar')}
                onPress={() =>
                  router.push({
                    pathname: '/comprar-certificado/[id]',
                    params: { id: item.conteudoId },
                  })
                }
                testID={`solicitar-venda-${item.conteudoId}`}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Screen>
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
  secao: {
    gap: spacing.md,
  },
  rotulo: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
