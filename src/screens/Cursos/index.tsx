import { useRouter } from 'expo-router';
import { type ReactElement, type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/Chip';
import { ErrorView } from '@/components/ErrorView';
import { HorizontalList } from '@/components/HorizontalList';
import { Icon } from '@/components/Icon';
import { Loading } from '@/components/Loading';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { SectionHeader } from '@/components/SectionHeader';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  catalogoFocaflix,
  categoriasDoCatalogo,
  CongressoCard,
  congressos,
  CursoCompraCard,
  CursoPoster,
  daCategoria,
  destinoDoCartao,
  filtrarPorNome,
  FocaflixMarca,
  gratuitosDaSemana,
  type ItemCatalogo,
  useCatalogoQuery,
  useMinhasComprasQuery,
} from '@/features/catalogo';
import { radius, spacing, useTheme } from '@/theme';

// A aba Cursos (design 6): a busca, Minhas compras, os chips de área e as seções do catálogo
// (gratuitos no ar, congressos e o Catálogo FocaFlix). Os chips e a busca filtram a lista que o
// servidor mandou.
export function CursosScreen() {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const usuarioId = session?.user.id ?? null;
  const catalogo = useCatalogoQuery(usuarioId);
  const [busca, setBusca] = useState('');

  let conteudo: ReactNode;
  if (catalogo.isPending) {
    conteudo = <Loading testID="cursos-carregando" />;
  } else if (catalogo.isError) {
    conteudo = (
      <ErrorView
        error={catalogo.error}
        onRetry={() => void catalogo.refetch()}
        testID="cursos-erro"
      />
    );
  } else if (catalogo.data.length === 0) {
    conteudo = (
      <View style={styles.vazio} testID="cursos-vazio">
        <Mascot pose="duvida" size={160} />
        <Text variant="heading" style={styles.centro}>
          {t('catalogo:inicio.vazioTitulo')}
        </Text>
        <Text color="textMuted" style={styles.centro}>
          {t('catalogo:inicio.vazioTexto')}
        </Text>
      </View>
    );
  } else {
    conteudo = <Secoes itens={catalogo.data} busca={busca} usuarioId={usuarioId} />;
  }

  return (
    <Screen edges={['left', 'right']} contentStyle={styles.semMargem} testID="cursos">
      <ScrollView
        contentContainerStyle={[styles.rolagem, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.topo,
            { backgroundColor: theme.colors.primary, paddingTop: insets.top + spacing.xl },
          ]}
        >
          <Mascot pose="acenando" size={130} style={styles.mascote} />
          <Text variant="display" color="onPrimary" accessibilityRole="header">
            {t('catalogo:cursos.titulo')}
          </Text>
          <Text color="onPrimary" style={styles.subtitulo}>
            {t('catalogo:cursos.subtitulo')}
            <Text color="cta" style={styles.subtitulo}>
              {t('catalogo:cursos.subtituloDestaque')}
            </Text>
          </Text>
          <SearchField
            placeholder={t('catalogo:buscar')}
            value={busca}
            onChangeText={setBusca}
            onColor
            testID="cursos-busca"
          />
        </View>
        {conteudo}
      </ScrollView>
    </Screen>
  );
}

type SecoesProps = {
  itens: readonly ItemCatalogo[];
  busca: string;
  usuarioId: string | null;
};

function Secoes({ itens, busca, usuarioId }: SecoesProps) {
  const { t } = useTranslation(['catalogo']);
  const router = useRouter();
  const abrir = useAbrirCartao();
  const minhas = useMinhasComprasQuery(usuarioId);
  const [categoria, setCategoria] = useState<string | null>(null);

  const encontrados = filtrarPorNome(itens, busca, (item) => item.nome);
  const daArea = daCategoria(encontrados, categoria);
  const gratuitos = gratuitosDaSemana(daArea);
  const doCongresso = congressos(daArea);
  const doCatalogo = catalogoFocaflix(daArea);
  const chips = categoriasDoCatalogo(itens);
  const compras = filtrarPorNome(minhas.data?.itens ?? [], busca, (item) => item.titulo);

  return (
    <View style={styles.secoes} testID="cursos-conteudo">
      {compras.length > 0 ? (
        <View style={styles.fileira} testID="cursos-minhas">
          <View style={styles.margem}>
            <SectionHeader
              title={
                <View style={styles.tituloComIcone}>
                  <Icon name="bag-handle-outline" size={22} />
                  <Text variant="heading">{t('catalogo:cursos.minhasCompras')}</Text>
                </View>
              }
              trailing={t('catalogo:cursos.itens', { count: minhas.data?.total ?? compras.length })}
              testID="cursos-minhas-titulo"
            />
          </View>
          <HorizontalList
            data={compras}
            keyExtractor={(item) => `${item.tipo}-${item.id}`}
            renderItem={(item) => (
              <CursoCompraCard
                item={item}
                onPress={
                  item.tipo === 'curso' || item.tipo === 'congresso'
                    ? () => router.push({ pathname: '/curso/[id]', params: { id: item.id } })
                    : undefined
                }
                testID={`cursos-minha-${item.id}`}
              />
            )}
          />
        </View>
      ) : null}

      {chips.length > 0 ? (
        <HorizontalList
          data={[{ id: 'todos', nome: t('catalogo:cursos.todos') }, ...chips]}
          keyExtractor={(chip) => chip.id}
          testID="cursos-chips"
          renderItem={(chip) => {
            const id = chip.id === 'todos' ? null : chip.id;
            return (
              <Chip
                label={chip.nome}
                selected={categoria === id}
                onPress={() => setCategoria(id)}
                testID={`cursos-chip-${chip.id}`}
              />
            );
          }}
        />
      ) : null}

      <Fileira
        titulo={t('catalogo:cursos.gratuitos')}
        itens={gratuitos}
        testID="cursos-gratuitos"
        render={(item) => (
          <CursoPoster
            item={item}
            destaque="no_ar"
            width={220}
            onPress={abrir(item)}
            testID={`cursos-gratuito-${item.id}`}
          />
        )}
      />

      <Fileira
        titulo={t('catalogo:cursos.congressos')}
        subtitulo={t('catalogo:cursos.congressosTexto')}
        itens={doCongresso}
        testID="cursos-congressos"
        render={(item) => (
          <CongressoCard item={item} onPress={abrir(item)} testID={`cursos-congresso-${item.id}`} />
        )}
      />

      <Fileira
        titulo={
          <Text variant="heading">
            {`${t('catalogo:cursos.catalogo')} `}
            <FocaflixMarca fundo="claro" tamanho={20} />
          </Text>
        }
        acao={t('catalogo:verTodos')}
        onAcao={() => router.push('/catalogo-focaflix')}
        itens={doCatalogo.slice(0, 10)}
        testID="cursos-catalogo"
        render={(item) => (
          <CursoPoster
            item={item}
            destaque="catalogo"
            onPress={abrir(item)}
            testID={`cursos-catalogo-${item.id}`}
          />
        )}
      />

      {gratuitos.length === 0 && doCongresso.length === 0 && doCatalogo.length === 0 ? (
        <Text color="textMuted" style={[styles.margem, styles.centro]} testID="cursos-nada">
          {t('catalogo:cursos.nadaNaArea')}
        </Text>
      ) : null}
    </View>
  );
}

type FileiraProps = {
  titulo: ReactNode;
  subtitulo?: string;
  acao?: string;
  onAcao?: () => void;
  itens: readonly ItemCatalogo[];
  render: (item: ItemCatalogo) => ReactElement;
  testID: string;
};

// Uma seção da aba: o título e a fileira que rola para o lado. Sem itens, não aparece.
function Fileira({ titulo, subtitulo, acao, onAcao, itens, render, testID }: FileiraProps) {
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
      <HorizontalList data={itens} keyExtractor={(item) => item.id} renderItem={render} />
    </View>
  );
}

const styles = StyleSheet.create({
  semMargem: {
    padding: 0,
  },
  rolagem: {
    gap: spacing.xl,
  },
  topo: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
    borderBottomLeftRadius: radius['2xl'],
    borderBottomRightRadius: radius['2xl'],
    overflow: 'hidden',
  },
  mascote: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing['3xl'],
  },
  subtitulo: {
    marginBottom: spacing.md,
  },
  secoes: {
    gap: spacing['2xl'],
  },
  fileira: {
    gap: spacing.md,
  },
  margem: {
    paddingHorizontal: spacing.xl,
  },
  tituloComIcone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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

// O que abre ao tocar num cartão da aba Cursos: a feature diz o destino, a tela navega (feature não
// conhece rota). Igual ao da Início (uma tela não importa de outra).
function useAbrirCartao() {
  const router = useRouter();
  return (item: ItemCatalogo): (() => void) => {
    const destino = destinoDoCartao(item);
    if (destino === 'congresso') {
      return () => router.push({ pathname: '/congresso/[id]', params: { id: item.id } });
    }
    if (destino === 'sem_turma') {
      return () => router.push({ pathname: '/curso-sem-turma/[id]', params: { id: item.id } });
    }
    return () => router.push({ pathname: '/curso/[id]', params: { id: item.id } });
  };
}
