import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { Card } from '@/components/Card';
import { SegmentedProgress, type SegmentState } from '@/components/ProgressBar';
import { Text } from '@/components/Text';
import { spacing } from '@/theme';

import type { AcessoCurso, Aula, Curso } from '../api';
import { contarConcluidas, diaMes, prazoDoCurso } from '../utils';

export type CartaoCursoProps = {
  curso: Curso;
  acesso: AcessoCurso;
  aulas: readonly Aula[];
  aulaAtualId: string | null;
};

// O cartão do curso (design 10): nome, como a pessoa assiste, o prazo das aulas e o andamento.
// O prazo e o motivo do acesso vêm do servidor (rpc_acesso_conteudo).
export function CartaoCurso({ curso, acesso, aulas, aulaAtualId }: CartaoCursoProps) {
  const { t } = useTranslation(['aulas']);
  const concluidas = contarConcluidas(aulas);

  const comoAssiste =
    acesso.motivo === 'turma'
      ? t('aulas:curso.gratuito')
      : acesso.motivo === 'assinatura'
        ? t('aulas:curso.noPlano')
        : acesso.motivo === 'avulso' || acesso.motivo === 'compra_turma'
          ? t('aulas:curso.comprado')
          : curso.tipo === 'congresso'
            ? t('aulas:curso.congresso')
            : null;
  const meta = [comoAssiste, t('aulas:curso.aulas', { count: aulas.length }), curso.categoriaNome]
    .filter(Boolean)
    .join(' · ');

  const prazo = prazoDoCurso(acesso);
  let textoPrazo: string | null = null;
  if (prazo.tipo === 'assinatura') textoPrazo = t('aulas:curso.prazoAssinatura');
  if (prazo.tipo === 'avulso') {
    textoPrazo = prazo.ate
      ? t('aulas:curso.prazoAvulso', { data: diaMes(prazo.ate) })
      : t('aulas:curso.prazoAvulsoSemData');
  }
  if (prazo.tipo === 'estreia' && prazo.dia) {
    textoPrazo = prazo.reabertura
      ? t('aulas:curso.reabre', { data: diaMes(prazo.dia) })
      : t('aulas:curso.estreia', { data: diaMes(prazo.dia) });
  }
  if (prazo.tipo === 'turma') {
    textoPrazo =
      prazo.diasRestantes === null
        ? t('aulas:curso.prazoTurmaSemDias', { data: diaMes(prazo.ate) })
        : t('aulas:curso.prazoTurma', {
            data: diaMes(prazo.ate),
            count: Math.max(0, prazo.diasRestantes),
          });
  }

  const trechos: SegmentState[] = aulas.map((aula) =>
    aula.concluida ? 'done' : aula.id === aulaAtualId ? 'current' : 'todo',
  );
  // O plural segue o total: "1 de 3 aulas concluídas".
  const andamento = t('aulas:curso.concluidas', { count: aulas.length, feitas: concluidas });

  return (
    <Card tone="surface" testID="curso-cartao">
      <Text variant="title">{curso.nome}</Text>
      <Text color="textMuted">{meta}</Text>
      {textoPrazo ? (
        <Badge
          label={textoPrazo}
          tone={prazo.tipo === 'turma' ? 'danger' : 'successSoft'}
          icon="time-outline"
          size="lg"
          testID="curso-prazo"
        />
      ) : null}
      {aulas.length > 0 ? (
        <View style={styles.andamento}>
          <SegmentedProgress segments={trechos} accessibilityLabel={andamento} />
          <Text variant="caption">{andamento}</Text>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  andamento: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
