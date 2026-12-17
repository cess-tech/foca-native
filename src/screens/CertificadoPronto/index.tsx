import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ErrorView } from '@/components/ErrorView';
import { Icon } from '@/components/Icon';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { AccountRequired, useSession } from '@/features/auth';
import {
  catalogoFocaflix,
  FocaflixMarca,
  formatarPreco,
  planoFocaflix,
  useCatalogoQuery,
  useOfertaFocaflixQuery,
  usePlanosLojaQuery,
} from '@/features/catalogo';
import {
  certificadoErrorKey,
  PreviaCertificado,
  registrarSemEsperar,
  useBaixarPdfMutation,
  useCompartilharImagemMutation,
  useMeusCertificadosQuery,
} from '@/features/certificados';
import { opacity, radius, shadow, spacing, useTheme } from '@/theme';

// "Seu certificado está pronto" (design 17): a prévia desenhada com os dados do certificado,
// Baixar PDF (abre a folha do sistema para salvar ou abrir), Compartilhar (a imagem da Edge
// certificado-imagem) e a oferta do FocaFlix quando o servidor oferece. Abre pelo "Ver" da aba
// (decisão do Miguel de 16/12/2026) e registra a visualização, como o "Ver" do PWA.
export function CertificadoProntoScreen() {
  const { session, isGuest } = useSession();
  if (isGuest || !session) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="certificado-pronto">
        <AccountRequired />
      </Screen>
    );
  }
  return <Pronto usuarioId={session.user.id} />;
}

function Pronto({ usuarioId }: { usuarioId: string }) {
  const { t } = useTranslation(['certificados', 'errors']);
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const certificados = useMeusCertificadosQuery(usuarioId);
  const baixar = useBaixarPdfMutation();
  const compartilhar = useCompartilharImagemMutation();
  const oferta = useOfertaFocaflixQuery(usuarioId);
  const planos = usePlanosLojaQuery();
  const catalogo = useCatalogoQuery(usuarioId);

  useEffect(() => {
    registrarSemEsperar(id, 'ver');
  }, [id]);

  const voltar = (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={t('certificados:voltar')}
      testID="certificado-pronto-voltar"
      style={({ pressed }) => [styles.voltar, pressed && styles.pressed]}
    >
      <Icon name="chevron-back" size={20} />
      <Text variant="subtitle">{t('certificados:voltar')}</Text>
    </Pressable>
  );

  if (certificados.isPending || certificados.isError) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="certificado-pronto">
        {voltar}
        {certificados.isPending ? (
          <Loading testID="certificado-pronto-carregando" />
        ) : (
          <ErrorView
            error={certificados.error}
            onRetry={() => void certificados.refetch()}
            testID="certificado-pronto-erro"
          />
        )}
      </Screen>
    );
  }

  const certificado = certificados.data.find((item) => item.id === id);
  if (!certificado || !certificado.arquivoPath) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="certificado-pronto">
        {voltar}
        <Text color="textMuted" testID="certificado-pronto-nao-encontrado">
          {t('certificados:pronto.naoEncontrado')}
        </Text>
      </Screen>
    );
  }

  const arquivoPath = certificado.arquivoPath;
  const focaflix = oferta.data === true ? planoFocaflix(planos.data ?? []) : null;
  const capas = catalogoFocaflix(catalogo.data ?? [])
    .flatMap((item) => item.capa ?? [])
    .slice(0, 4);
  const falha = baixar.error ?? compartilhar.error;

  return (
    <Screen
      edges={['top', 'left', 'right']}
      contentStyle={styles.semMargem}
      testID="certificado-pronto"
    >
      <ScrollView
        contentContainerStyle={[styles.rolagem, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {voltar}
        <PreviaCertificado certificado={certificado} />
        <View style={styles.textos}>
          <Text variant="title">{t('certificados:pronto.titulo')}</Text>
          <Text color="textMuted">
            {certificado.cargaHoraria
              ? t('certificados:pronto.subtituloHoras', {
                  curso: certificado.produtoNome,
                  horas: certificado.cargaHoraria,
                })
              : certificado.produtoNome}
          </Text>
        </View>
        <View style={styles.botoes}>
          <Button
            label={t('certificados:pronto.baixarPdf')}
            loading={baixar.isPending}
            onPress={() =>
              baixar.mutate({
                certificadoId: certificado.id,
                arquivoPath,
                codigo: certificado.codigo,
              })
            }
            testID="certificado-pronto-baixar"
            style={styles.botao}
          />
          <Button
            label={t('certificados:pronto.compartilhar')}
            variant="secondary"
            loading={compartilhar.isPending}
            onPress={() => compartilhar.mutate(certificado.id)}
            testID="certificado-pronto-compartilhar"
            style={styles.botao}
          />
        </View>
        {falha ? (
          <Text color="danger" accessibilityRole="alert" testID="certificado-pronto-falha">
            {t(certificadoErrorKey(falha))}
          </Text>
        ) : null}

        {focaflix ? (
          <View
            style={[styles.oferta, { backgroundColor: theme.colors.primary }]}
            testID="certificado-pronto-focaflix"
          >
            <View style={styles.ofertaTopo}>
              <FocaflixMarca fundo="escuro" tamanho={24} />
              <Text color="cta">
                {t('certificados:pronto.focaflixPreco', { preco: formatarPreco(focaflix.preco) })}
              </Text>
            </View>
            <Text variant="subtitle" color="onPrimary">
              {t('certificados:pronto.focaflixTitulo')}
            </Text>
            <Text color="onPrimary">{t('certificados:pronto.focaflixTexto')}</Text>
            {capas.length > 0 ? (
              <View
                style={styles.capas}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {capas.map((uri) => (
                  <Image key={uri} source={{ uri }} style={styles.capa} contentFit="cover" />
                ))}
              </View>
            ) : null}
            <Button
              label={t('certificados:pronto.focaflixBotao')}
              variant="cta"
              onPress={() => router.push('/focaflix')}
              testID="certificado-pronto-conhecer"
            />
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
    gap: spacing.xl,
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
  textos: {
    gap: spacing.xs,
  },
  botoes: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  botao: {
    flex: 1,
  },
  oferta: {
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    boxShadow: shadow.lg,
  },
  ofertaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  capas: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  capa: {
    flex: 1,
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
  },
});
