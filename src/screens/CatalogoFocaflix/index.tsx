import { useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/Chip';
import { ErrorView } from '@/components/ErrorView';
import { HorizontalList } from '@/components/HorizontalList';
import { Icon } from '@/components/Icon';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  categoriasDoCatalogo,
  CursoPoster,
  daCategoria,
  destinoDoCartao,
  FocaflixBarra,
  FocaflixFaixa,
  FocaflixMarca,
  formatarPreco,
  type ItemCatalogo,
  planoFocaflix,
  precoPorDia,
  todosOsCursos,
  useCatalogoQuery,
  useOfertaFocaflixQuery,
  usePlanosLojaQuery,
} from '@/features/catalogo';
import { opacity, spacing } from '@/theme';

const COLUNAS = 2;
// As faixas de oferta entram depois destas linhas da grade (como no design: 2 linhas, faixa, 2
// linhas, faixa).
const FAIXA_1_DEPOIS = 2;
const FAIXA_2_DEPOIS = 4;

type Bloco =
  | { tipo: 'linha'; id: string; itens: ItemCatalogo[] }
  | { tipo: 'faixa1'; id: 'faixa1' }
  | { tipo: 'faixa2'; id: 'faixa2' };

// Agrupa a grade em linhas de dois cursos e encaixa as faixas da oferta.
function montarBlocos(itens: readonly ItemCatalogo[], comOferta: boolean, comPreco: boolean) {
  const blocos: Bloco[] = [];
  for (let i = 0; i < itens.length; i += COLUNAS) {
    const linha = itens.slice(i, i + COLUNAS);
    blocos.push({ tipo: 'linha', id: linha.map((item) => item.id).join('-'), itens: linha });
    const linhas = i / COLUNAS + 1;
    if (comOferta && linhas === FAIXA_1_DEPOIS) blocos.push({ tipo: 'faixa1', id: 'faixa1' });
    if (comOferta && comPreco && linhas === FAIXA_2_DEPOIS) {
      blocos.push({ tipo: 'faixa2', id: 'faixa2' });
    }
  }
  return blocos;
}

// O Catálogo FocaFlix (design 4): todos os cursos em grade, com os chips de área. As faixas e a
// barra de oferta só aparecem quando o servidor oferece o FocaFlix a esta pessoa
// (oferta_focaflix). O curso trancado abre o sheet do curso sem turma.
export function CatalogoFocaflixScreen() {
  const { t } = useTranslation(['catalogo']);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const usuarioId = session?.user.id ?? null;
  const catalogo = useCatalogoQuery(usuarioId);
  const oferta = useOfertaFocaflixQuery(usuarioId);
  const planos = usePlanosLojaQuery();
  const abrir = useAbrirCartao();
  const [categoria, setCategoria] = useState<string | null>(null);

  const focaflix = planoFocaflix(planos.data ?? []);
  const comOferta = oferta.data === true;
  const largura = (width - spacing.xl * 2 - spacing.lg * (COLUNAS - 1)) / COLUNAS;
  const abrirPaywall = () => router.push('/focaflix');

  const cabecalho = (
    <View style={styles.cabecalho}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={t('catalogo:catalogoTela.voltar')}
        testID="catalogo-voltar"
        style={({ pressed }) => [styles.voltar, pressed && styles.pressed]}
      >
        <Icon name="chevron-back" size={20} />
        <Text variant="subtitle">{t('catalogo:catalogoTela.voltar')}</Text>
      </Pressable>
      <Text variant="title">
        {`${t('catalogo:catalogoTela.titulo')} `}
        <FocaflixMarca fundo="claro" tamanho={28} />
      </Text>
      <Text color="textMuted">{t('catalogo:catalogoTela.subtitulo')}</Text>
    </View>
  );

  let conteudo: ReactNode;
  if (catalogo.isPending) {
    conteudo = (
      <View style={styles.estado}>
        {cabecalho}
        <Loading testID="catalogo-carregando" />
      </View>
    );
  } else if (catalogo.isError) {
    conteudo = (
      <View style={styles.estado}>
        {cabecalho}
        <ErrorView
          error={catalogo.error}
          onRetry={() => void catalogo.refetch()}
          testID="catalogo-erro"
        />
      </View>
    );
  } else {
    const cursos = todosOsCursos(catalogo.data);
    const chips = categoriasDoCatalogo(cursos);
    const blocos = montarBlocos(daCategoria(cursos, categoria), comOferta, focaflix !== null);
    conteudo = (
      <FlatList
        testID="catalogo-grade"
        data={blocos}
        keyExtractor={(bloco) => bloco.id}
        contentContainerStyle={[
          styles.lista,
          { paddingBottom: insets.bottom + spacing['3xl'] * (comOferta && focaflix ? 3 : 1) },
        ]}
        ListHeaderComponent={
          <View style={styles.topo}>
            {cabecalho}
            {chips.length > 0 ? (
              <View style={styles.chips}>
                <HorizontalList
                  data={[{ id: 'todos', nome: t('catalogo:cursos.todos') }, ...chips]}
                  keyExtractor={(chip) => chip.id}
                  renderItem={(chip) => {
                    const id = chip.id === 'todos' ? null : chip.id;
                    return (
                      <Chip
                        label={chip.nome}
                        selected={categoria === id}
                        onPress={() => setCategoria(id)}
                        testID={`catalogo-chip-${chip.id}`}
                      />
                    );
                  }}
                />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <Text color="textMuted" style={styles.vazio} testID="catalogo-vazio">
            {t('catalogo:catalogoTela.vazio')}
          </Text>
        }
        renderItem={({ item: bloco }) => {
          if (bloco.tipo === 'faixa1') {
            return (
              <FocaflixFaixa
                tom="escuro"
                titulo={t('catalogo:focaflix.faixa1Titulo')}
                texto={t('catalogo:focaflix.faixa1Texto')}
                botao={t('catalogo:focaflix.faixa1Botao')}
                mascote="celular"
                onPress={abrirPaywall}
                testID="catalogo-faixa1"
              />
            );
          }
          if (bloco.tipo === 'faixa2') {
            const preco = focaflix?.preco ?? 0;
            return (
              <FocaflixFaixa
                tom="claro"
                titulo={t('catalogo:focaflix.faixa2Titulo', { porDia: precoPorDia(preco) })}
                texto={t('catalogo:focaflix.faixa2Texto', { preco: formatarPreco(preco) })}
                botao={t('catalogo:focaflix.faixa2Botao', { preco: formatarPreco(preco) })}
                mascote="certificado"
                onPress={abrirPaywall}
                testID="catalogo-faixa2"
              />
            );
          }
          return (
            <View style={styles.linha}>
              {bloco.itens.map((item) => (
                <CursoPoster
                  key={item.id}
                  item={item}
                  destaque="catalogo"
                  width={largura}
                  onPress={abrir(item)}
                  testID={`catalogo-curso-${item.id}`}
                />
              ))}
            </View>
          );
        }}
      />
    );
  }

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem} testID="catalogo">
      {conteudo}
      {comOferta && focaflix && catalogo.isSuccess ? (
        <View style={[styles.barra, { bottom: insets.bottom + spacing.md }]}>
          <FocaflixBarra
            precoMensal={focaflix.preco}
            onAssinar={abrirPaywall}
            testID="catalogo-barra"
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  semMargem: {
    padding: 0,
  },
  estado: {
    flex: 1,
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  lista: {
    gap: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  topo: {
    gap: spacing.lg,
  },
  cabecalho: {
    gap: spacing.sm,
    paddingTop: spacing.lg,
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
  chips: {
    marginHorizontal: -spacing.xl,
  },
  linha: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  vazio: {
    textAlign: 'center',
  },
  barra: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
  },
});

// O que abre ao tocar num cartão do Catálogo: a feature diz o destino, a tela navega (feature não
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
