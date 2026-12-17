import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { agruparPorModulo, type Aula, AulaItem, diaMes, numeroDaAula } from '@/features/aulas';
import { spacing } from '@/theme';

export type ListaDeAulasProps = {
  aulas: readonly Aula[];
  emModulos: boolean;
  aulaAtualId: string | null;
  aoEscolher: (aula: Aula) => void;
};

// A aba Aulas: as aulas na ordem do servidor, agrupadas por módulo quando o curso tem módulos.
export function ListaDeAulas({ aulas, emModulos, aulaAtualId, aoEscolher }: ListaDeAulasProps) {
  const { t } = useTranslation(['aulas']);

  if (aulas.length === 0) {
    return (
      <Text color="textMuted" testID="curso-aulas-vazia">
        {t('aulas:aula.semAulas')}
      </Text>
    );
  }

  return (
    <View style={styles.lista} testID="curso-aulas">
      {agruparPorModulo(aulas, emModulos).map((grupo) => (
        <View key={grupo.moduloId ?? 'sem-modulo'} style={styles.lista}>
          {emModulos ? (
            <Text variant="label" style={styles.modulo}>
              {grupo.moduloNome === null
                ? t('aulas:aula.outrasAulas')
                : grupo.moduloAbreEm
                  ? t('aulas:aula.moduloAbre', {
                      numero: grupo.moduloIndice ?? 0,
                      nome: grupo.moduloNome,
                      data: diaMes(grupo.moduloAbreEm),
                    })
                  : t('aulas:aula.modulo', {
                      numero: grupo.moduloIndice ?? 0,
                      nome: grupo.moduloNome,
                    })}
            </Text>
          ) : null}
          {grupo.aulas.map((aula) => (
            <AulaItem
              key={aula.id}
              aula={aula}
              numero={numeroDaAula(aulas, aula.id)}
              atual={aula.id === aulaAtualId}
              onPress={() => aoEscolher(aula)}
              testID={`curso-aula-${aula.id}`}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lista: {
    gap: spacing.md,
  },
  modulo: {
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: spacing.sm,
  },
});
