import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/Badge';
import { PosterCard } from '@/components/PosterCard';

import type { MeuConteudo } from '../api';
import { diaMes } from '../utils';
import { MaterialCard } from './MaterialCard';

// A linha de baixo de um item de Minhas compras: até quando vale o acesso, ou o andamento.
export function situacaoDoMeuConteudo(
  item: MeuConteudo,
  t: TFunction<['catalogo']>,
): string | undefined {
  if (item.acessoAte) return t('catalogo:cartao.liberadoAte', { data: diaMes(item.acessoAte) });
  if (item.gratisAte) return t('catalogo:cartao.gratisAte', { data: diaMes(item.gratisAte) });
  if (item.totalAulas > 0) {
    return t('catalogo:cartao.aulasFeitas', {
      feitas: item.aulasConcluidas,
      total: item.totalAulas,
    });
  }
  return undefined;
}

export type MeuConteudoPosterProps = {
  item: MeuConteudo;
  indice: number;
  width?: number;
  // Cursos e congressos abrem a tela do curso; apostilas e documentos, por enquanto, nada (o
  // leitor fica para outra rodada).
  onPress?: () => void;
  testID: string;
};

// Um item de Minhas compras na Início: a capa para cursos e congressos, o cartão de material para
// apostilas e documentos.
export function MeuConteudoPoster({
  item,
  indice,
  width = 180,
  onPress,
  testID,
}: MeuConteudoPosterProps) {
  const { t } = useTranslation(['catalogo']);
  const situacao = situacaoDoMeuConteudo(item, t);

  if (item.tipo === 'apostila' || item.tipo === 'documento') {
    return (
      <MaterialCard
        tipo={item.tipo}
        titulo={item.titulo}
        subtitulo={situacao}
        trancado={!item.liberado}
        indice={indice}
        width={width}
        testID={testID}
      />
    );
  }

  return (
    <PosterCard
      imageUri={item.capa}
      title={item.titulo}
      subtitle={situacao}
      badge={
        item.comprado ? (
          <Badge label={t('catalogo:cartao.cursoComprado')} tone="success" />
        ) : undefined
      }
      width={width}
      onPress={onPress}
      testID={testID}
    />
  );
}
