import { useRouter } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { HorizontalList } from '@/components/HorizontalList';
import { Loading } from '@/components/Loading';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { SectionHeader } from '@/components/SectionHeader';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  catalogoFocaflix,
  CursoPoster,
  estreias,
  FocaflixCard,
  FocaflixMarca,
  gratuitosDaSemana,
  type ItemCatalogo,
  MaterialCard,
  MeuConteudoPoster,
  planoFocaflix,
  sugestoes,
  top10,
  Top10Item,
  useApostilasQuery,
  useCatalogoQuery,
  useDocumentosQuery,
  useMinhasComprasQuery,
  useOfertaFocaflixQuery,
  usePlanosLojaQuery,
  usePopupFocaflixQuery,
  useTop10Query,
} from '@/features/catalogo';
import { spacing } from '@/theme';

import { Cabecalho } from './components/Cabecalho';
import { MaisCursos } from './components/MaisCursos';
import { ResultadosBusca } from './components/ResultadosBusca';
import { useAbrirCartao, useAbrirMeuConteudo } from './useAbrirCartao';

// O respiro antes de perguntar pelo pop-up do FocaFlix: a Início aparece primeiro (como no PWA).
const ESPERA_POPUP_MS = 1500;

// A aba Início (design 3): a busca, a oferta do FocaFlix e as fileiras do catálogo, na ordem do
// design. Seção sem dado ou sem porta no servidor fica oculta (docs/pendencias-servidor.md: o
// cartão do tempo da semana, o "Avisar" das estreias e as Novidades). O cartão abre a tela do
// curso, ou o sheet de compra quando o conteúdo está trancado.
export function InicioScreen() {
  const { t } = useTranslation(['catalogo']);
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const usuarioId = session?.user.id ?? null;
  const [busca, setBusca] = useState('');

  const catalogo = useCatalogoQuery(usuarioId);
  usePopupAutomatico(usuarioId);

  let conteudo: ReactNode;
  if (catalogo.isPending) {
    conteudo = <Loading testID="inicio-carregando" />;
  } else if (catalogo.isError) {
    conteudo = (
      <ErrorView
        error={catalogo.error}
        onRetry={() => void catalogo.refetch()}
        testID="inicio-erro"
      />
    );
  } else if (catalogo.data.length === 0) {
    conteudo = (
      <View style={styles.vazio} testID="inicio-vazio">
        <Mascot pose="duvida" size={160} />
        <Text variant="heading" style={styles.centro}>
          {t('catalogo:inicio.vazioTitulo')}
        </Text>
        <Text color="textMuted" style={styles.centro}>
          {t('catalogo:inicio.vazioTexto')}
        </Text>
      </View>
    );
  } else if (busca.trim() !== '') {
    conteudo = <ResultadosBusca itens={catalogo.data} busca={busca} usuarioId={usuarioId} />;
  } else {
    conteudo = <Secoes itens={catalogo.data} usuarioId={usuarioId} />;
  }

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem} testID="inicio">
      <ScrollView
        contentContainerStyle={[styles.rolagem, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <Cabecalho />
        <View style={styles.busca}>
          <SearchField
            placeholder={t('catalogo:buscar')}
            value={busca}
            onChangeText={setBusca}
            testID="inicio-busca"
          />
        </View>
        {conteudo}
      </ScrollView>
    </Screen>
  );
}

// O pop-up automático do FocaFlix: depois do respiro, pergunta ao servidor (popup_focaflix) e,
// se ele mandar, abre o paywall marcado como automático (os eventos visto, fechado e clicado
// são só dele).
function usePopupAutomatico(usuarioId: string | null) {
  const router = useRouter();
  const [liberado, setLiberado] = useState(false);
  const popup = usePopupFocaflixQuery(usuarioId, liberado);
  const mostrar = popup.data === true;

  useEffect(() => {
    if (usuarioId === null) return;
    const espera = setTimeout(() => setLiberado(true), ESPERA_POPUP_MS);
    return () => clearTimeout(espera);
  }, [usuarioId]);

  useEffect(() => {
    if (mostrar) router.push({ pathname: '/focaflix', params: { origem: 'popup' } });
  }, [mostrar, router]);
}

type SecoesProps = {
  itens: readonly ItemCatalogo[];
  usuarioId: string | null;
};

function Secoes({ itens, usuarioId }: SecoesProps) {
  const { t } = useTranslation(['catalogo']);
  const router = useRouter();
  const abrir = useAbrirCartao();
  const abrirMeu = useAbrirMeuConteudo();
  const oferta = useOfertaFocaflixQuery(usuarioId);
  const planos = usePlanosLojaQuery();
  const minhas = useMinhasComprasQuery(usuarioId);
  const apostilas = useApostilasQuery(usuarioId);
  const documentos = useDocumentosQuery(usuarioId);
  const ranking = useTop10Query();

  const gratuitos = gratuitosDaSemana(itens);
  const proximas = estreias(itens);
  const catalogo = catalogoFocaflix(itens);
  const maisAssistidos = top10(itens, ranking.data ?? []);
  const paraVoce = sugestoes(itens);
  const focaflix = planoFocaflix(planos.data ?? []);
  const capas = catalogo.flatMap((item) => item.capa ?? []);
  const abrirPaywall = () => router.push('/focaflix');

  return (
    <View style={styles.secoes} testID="inicio-conteudo">
      {oferta.data === true ? (
        <View style={styles.margem}>
          <FocaflixCard
            capas={capas}
            precoMensal={focaflix?.preco ?? null}
            onAssinar={abrirPaywall}
            testID="inicio-focaflix"
          />
        </View>
      ) : null}

      <Fileira
        titulo={t('catalogo:inicio.gratuitos')}
        acao={t('catalogo:verTodos')}
        onAcao={() => router.push('/cursos')}
        itens={gratuitos}
        testID="inicio-gratuitos"
        render={(item) => (
          <CursoPoster
            item={item}
            destaque="no_ar"
            width={240}
            onPress={abrir(item)}
            testID={`inicio-gratuito-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={t('catalogo:inicio.estreias')}
        itens={proximas}
        testID="inicio-estreias"
        render={(item) => (
          <CursoPoster
            item={item}
            destaque="estreia"
            onPress={abrir(item)}
            testID={`inicio-estreia-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={t('catalogo:inicio.minhasCompras')}
        acao={t('catalogo:verTodas')}
        onAcao={() => router.push('/cursos')}
        itens={minhas.data?.itens ?? []}
        chave={(item) => `${item.tipo}-${item.id}`}
        testID="inicio-minhas"
        render={(item, indice) => (
          <MeuConteudoPoster
            item={item}
            indice={indice}
            onPress={abrirMeu(item)}
            testID={`inicio-minha-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={t('catalogo:inicio.apostilas')}
        itens={apostilas.data ?? []}
        testID="inicio-apostilas"
        render={(item, indice) => (
          <MaterialCard
            tipo="apostila"
            titulo={item.titulo}
            subtitulo={item.area}
            trancado={!item.liberado}
            indice={indice}
            testID={`inicio-apostila-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={t('catalogo:inicio.documentos')}
        subtitulo={t('catalogo:inicio.documentosTexto')}
        itens={documentos.data ?? []}
        testID="inicio-documentos"
        render={(item, indice) => (
          <MaterialCard
            tipo="documento"
            titulo={item.titulo}
            subtitulo={item.area}
            trancado={!item.liberado}
            indice={indice + 3}
            testID={`inicio-documento-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={
          <Text variant="heading">
            {`${t('catalogo:inicio.catalogo')} `}
            <FocaflixMarca fundo="claro" tamanho={20} />
          </Text>
        }
        subtitulo={t('catalogo:inicio.catalogoTexto')}
        acao={t('catalogo:verTodos')}
        onAcao={() => router.push('/catalogo-focaflix')}
        itens={catalogo.slice(0, 10)}
        testID="inicio-catalogo"
        render={(item) => (
          <CursoPoster
            item={item}
            destaque="catalogo"
            onPress={abrir(item)}
            testID={`inicio-catalogo-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={t('catalogo:inicio.top10')}
        itens={maisAssistidos}
        testID="inicio-top10"
        render={(item, indice) => (
          <Top10Item
            item={item}
            posicao={indice + 1}
            onPress={abrir(item)}
            testID={`inicio-top-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={t('catalogo:inicio.sugestoes')}
        subtitulo={t('catalogo:inicio.sugestoesTexto')}
        itens={paraVoce}
        testID="inicio-sugestoes"
        render={(item) => (
          <CursoPoster
            item={item}
            destaque="catalogo"
            onPress={abrir(item)}
            testID={`inicio-sugestao-${item.id}`}
          />
        )}
      />

      {catalogo.length > 0 ? (
        <MaisCursos
          capas={capas.slice(3)}
          total={catalogo.length}
          onVerTodos={() => router.push('/catalogo-focaflix')}
        />
      ) : null}
    </View>
  );
}

type FileiraProps<T extends { id: string }> = {
  titulo: ReactNode;
  subtitulo?: string;
  acao?: string;
  onAcao?: () => void;
  itens: readonly T[];
  chave?: (item: T) => string;
  render: (item: T, indice: number) => React.ReactElement;
  testID: string;
};

// Uma seção da Início: o título e a fileira que rola para o lado. Sem itens, não aparece.
function Fileira<T extends { id: string }>({
  titulo,
  subtitulo,
  acao,
  onAcao,
  itens,
  chave = (item) => item.id,
  render,
  testID,
}: FileiraProps<T>) {
  if (itens.length === 0) return null;
  return (
    <View style={styles.fileira} testID={testID}>
      <View style={styles.margem}>
        <SectionHeader
          title={titulo}
          subtitle={subtitulo}
          actionLabel={onAcao ? acao : undefined}
          onAction={onAcao}
          testID={`${testID}-titulo`}
        />
      </View>
      <HorizontalList data={itens} keyExtractor={chave} renderItem={render} />
    </View>
  );
}

const styles = StyleSheet.create({
  semMargem: {
    padding: 0,
  },
  rolagem: {
    gap: spacing.xl,
    paddingTop: spacing.lg,
  },
  busca: {
    paddingHorizontal: spacing.xl,
  },
  margem: {
    paddingHorizontal: spacing.xl,
  },
  secoes: {
    gap: spacing['2xl'],
  },
  fileira: {
    gap: spacing.md,
  },
  vazio: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  centro: {
    textAlign: 'center',
  },
});
