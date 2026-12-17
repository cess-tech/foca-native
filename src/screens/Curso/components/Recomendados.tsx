import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { HorizontalList } from '@/components/HorizontalList';
import { SectionHeader } from '@/components/SectionHeader';
import {
  CursoPoster,
  destinoDoCartao,
  type ItemCatalogo,
  useCatalogoQuery,
} from '@/features/catalogo';
import { spacing } from '@/theme';

export type RecomendadosProps = {
  usuarioId: string;
  conteudoId: string;
  categoriaId: string | null;
  categoriaNome: string | null;
};

const LIMITE = 10;

// "Recomendados pra você" (design 10): outros cursos da mesma área, da lista que o servidor já
// manda (view_catalogo_aluno). É só filtro de exibição: não há regra de recomendação no
// servidor (decisão do Miguel de 16/12/2026). Sem área ou sem outros cursos, não aparece.
export function Recomendados({
  usuarioId,
  conteudoId,
  categoriaId,
  categoriaNome,
}: RecomendadosProps) {
  const { t } = useTranslation(['aulas']);
  const catalogo = useCatalogoQuery(usuarioId);
  const abrir = useAbrirCartao();

  if (!categoriaId || !categoriaNome) return null;
  const mesmaArea = (catalogo.data ?? [])
    .filter(
      (item) => item.tipo === 'curso' && item.categoriaId === categoriaId && item.id !== conteudoId,
    )
    .slice(0, LIMITE);
  if (mesmaArea.length === 0) return null;

  return (
    <View style={styles.secao} testID="curso-recomendados">
      <View style={styles.margem}>
        <SectionHeader
          title={t('aulas:recomendados.titulo')}
          subtitle={t('aulas:recomendados.texto', { area: categoriaNome })}
          testID="curso-recomendados-titulo"
        />
      </View>
      <HorizontalList
        data={mesmaArea}
        keyExtractor={(item) => item.id}
        renderItem={(item) => (
          <CursoPoster
            item={item}
            destaque="catalogo"
            onPress={abrir(item)}
            testID={`curso-recomendado-${item.id}`}
          />
        )}
      />
    </View>
  );
}

// O que abre ao tocar num cartão: a feature diz o destino, a tela navega (feature não conhece
// rota). Igual ao da Início, da aba Cursos e do Catálogo.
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

const styles = StyleSheet.create({
  secao: {
    gap: spacing.md,
    // A fileira vai até a borda da tela: desfaz a margem da tela do curso.
    marginHorizontal: -spacing.xl,
  },
  margem: {
    paddingHorizontal: spacing.xl,
  },
});
