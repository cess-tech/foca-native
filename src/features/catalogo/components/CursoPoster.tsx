import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/Badge';
import { PosterCard } from '@/components/PosterCard';

import type { ItemCatalogo } from '../api';
import { diaDaSemanaCurto, estaTrancado, ultimoDiaDeAulas } from '../utils';

export type CursoPosterProps = {
  item: ItemCatalogo;
  // O que a seção destaca: 'no_ar' (selo e último dia de aulas), 'estreia' (dia da estreia) ou
  // 'catalogo' (só a área, com o cadeado quando o servidor diz que não há acesso).
  destaque: 'no_ar' | 'estreia' | 'catalogo';
  width?: number;
  onPress?: () => void;
  testID: string;
};

// A capa de um curso do catálogo, com os textos de cada seção da Início e da aba Cursos.
export function CursoPoster({ item, destaque, width, onPress, testID }: CursoPosterProps) {
  const { t } = useTranslation(['catalogo']);
  const categoria = item.categoriaNome ?? undefined;

  let subtitle = categoria;
  let eyebrow: string | undefined;
  if (destaque === 'no_ar' && item.fimAulasEm) {
    const dia = ultimoDiaDeAulas(item.fimAulasEm);
    subtitle = categoria
      ? t('catalogo:cartao.aulasAte', { categoria, dia })
      : t('catalogo:cartao.aulasAteSemCategoria', { dia });
  }
  if (destaque === 'estreia' && item.dataSemanaAula) {
    const dia = diaDaSemanaCurto(item.dataSemanaAula);
    eyebrow = item.ehReabertura
      ? t('catalogo:cartao.reabre', { dia })
      : t('catalogo:cartao.estreia', { dia });
  }

  return (
    <PosterCard
      imageUri={item.capa}
      title={item.nome}
      subtitle={subtitle}
      eyebrow={eyebrow}
      locked={destaque === 'catalogo' && estaTrancado(item)}
      badge={
        destaque === 'no_ar' ? (
          <Badge label={t('catalogo:cartao.noAr')} tone="onMedia" />
        ) : undefined
      }
      width={width}
      onPress={onPress}
      testID={testID}
    />
  );
}
