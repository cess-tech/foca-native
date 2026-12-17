import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { HorizontalList } from '@/components/HorizontalList';
import { SectionHeader } from '@/components/SectionHeader';
import { Text } from '@/components/Text';
import {
  CursoPoster,
  filtrarPorNome,
  type ItemCatalogo,
  MeuConteudoPoster,
  useLiberadosQuery,
} from '@/features/catalogo';
import { spacing } from '@/theme';

import { useAbrirCartao, useAbrirMeuConteudo } from '../useAbrirCartao';

export type ResultadosBuscaProps = {
  itens: readonly ItemCatalogo[];
  busca: string;
  usuarioId: string | null;
};

const COLUNAS = 2;

// A busca da Início: primeiro o que a pessoa já tem liberado (meus_conteudos_aba, bloco
// liberados), depois os cursos do catálogo. Os dois filtram pelo nome na lista que o servidor
// mandou. Os certificados na busca esperam uma porta no servidor
// (docs/pendencias-servidor.md).
export function ResultadosBusca({ itens, busca, usuarioId }: ResultadosBuscaProps) {
  const { t } = useTranslation(['catalogo']);
  const { width } = useWindowDimensions();
  const abrir = useAbrirCartao();
  const abrirMeu = useAbrirMeuConteudo();
  const liberados = useLiberadosQuery(usuarioId, true);

  const meus = filtrarPorNome(liberados.data?.itens ?? [], busca, (item) => item.titulo);
  const cursos = filtrarPorNome(itens, busca, (item) => item.nome);
  const largura = (width - spacing.xl * 2 - spacing.lg * (COLUNAS - 1)) / COLUNAS;

  if (meus.length === 0 && cursos.length === 0) {
    return (
      <Text color="textMuted" style={styles.margem} testID="inicio-busca-vazia">
        {t('catalogo:inicio.buscaVazia', { busca: busca.trim() })}
      </Text>
    );
  }

  return (
    <View style={styles.resultados} testID="inicio-busca-resultados">
      {meus.length > 0 ? (
        <View style={styles.secao}>
          <View style={styles.margem}>
            <SectionHeader title={t('catalogo:inicio.buscaMeus')} testID="inicio-busca-meus" />
          </View>
          <HorizontalList
            data={meus}
            keyExtractor={(item) => `${item.tipo}-${item.id}`}
            renderItem={(item, indice) => (
              <MeuConteudoPoster
                item={item}
                indice={indice}
                onPress={abrirMeu(item)}
                testID={`inicio-busca-meu-${item.id}`}
              />
            )}
          />
        </View>
      ) : null}
      {cursos.length > 0 ? (
        <View style={[styles.secao, styles.margem]}>
          <SectionHeader title={t('catalogo:inicio.buscaCursos')} testID="inicio-busca-cursos" />
          <View style={styles.grade}>
            {cursos.map((item) => (
              <CursoPoster
                key={item.id}
                item={item}
                destaque={
                  item.secao === 'no_ar'
                    ? 'no_ar'
                    : item.secao === 'em_breve'
                      ? 'estreia'
                      : 'catalogo'
                }
                width={largura}
                onPress={abrir(item)}
                testID={`inicio-busca-curso-${item.id}`}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  resultados: {
    gap: spacing['2xl'],
  },
  secao: {
    gap: spacing.md,
  },
  margem: {
    paddingHorizontal: spacing.xl,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
});
