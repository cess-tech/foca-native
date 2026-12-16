import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ActionCard } from '@/components/ActionCard';
import { Button } from '@/components/Button';
import { ErrorView } from '@/components/ErrorView';
import { Loading } from '@/components/Loading';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  edicaoDoCongresso,
  ehPeriodo,
  formatarPreco,
  planoComCongresso,
  ResumoDoConteudo,
  useCatalogoQuery,
  usePlanosLojaQuery,
} from '@/features/catalogo';

// O sheet do congresso (design 9): os congressos não fazem parte do FocaFlix, então as opções
// são comprar a edição ou assinar o plano que inclui os congressos (o que o servidor marca com
// inclui_congresso). Nesta fase não há compra: as opções só fecham. O visitante vai para a
// entrada, porque comprar pede conta.
export function CongressoSheetScreen() {
  const { t } = useTranslation(['catalogo']);
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session, isGuest, leaveGuest } = useSession();
  const catalogo = useCatalogoQuery(session?.user.id ?? null);
  const planos = usePlanosLojaQuery();

  const agir = () => (isGuest ? leaveGuest() : router.back());

  if (catalogo.isPending) {
    return (
      <Sheet testID="congresso">
        <Loading testID="congresso-carregando" />
      </Sheet>
    );
  }
  if (catalogo.isError) {
    return (
      <Sheet testID="congresso">
        <ErrorView
          error={catalogo.error}
          onRetry={() => void catalogo.refetch()}
          testID="congresso-erro"
        />
      </Sheet>
    );
  }

  const item = catalogo.data.find((conteudo) => conteudo.id === id);
  if (!item) {
    return (
      <Sheet testID="congresso">
        <Text testID="congresso-nao-encontrado">{t('catalogo:congresso.naoEncontrado')}</Text>
      </Sheet>
    );
  }

  const edicao = edicaoDoCongresso(item);
  const plano = planoComCongresso(planos.data ?? []);
  const precoDoPlano = plano
    ? `${formatarPreco(plano.preco)}${ehPeriodo(plano.tipoPeriodo) ? t(`catalogo:periodo.${plano.tipoPeriodo}`) : ''}`
    : null;

  return (
    <Sheet testID="congresso">
      <ResumoDoConteudo
        item={item}
        rotulo={t('catalogo:congresso.rotulo')}
        titulo={edicao ? `${edicao} · ${item.nome}` : item.nome}
      />
      <Text color="textMuted">{t('catalogo:congresso.texto')}</Text>
      <ActionCard
        title={t('catalogo:congresso.comprar')}
        description={t('catalogo:congresso.comprarTexto', { edicao: edicao ?? item.nome })}
        onPress={agir}
        testID="congresso-comprar"
      />
      {plano ? (
        <ActionCard
          tone="brand"
          title={t('catalogo:congresso.assinarPlano', { nome: plano.nome })}
          description={
            precoDoPlano
              ? t('catalogo:congresso.assinarPlanoPreco', { preco: precoDoPlano })
              : t('catalogo:congresso.assinarPlanoTexto')
          }
          badge={t('catalogo:congresso.liberaTudo')}
          onPress={agir}
          testID="congresso-assinar"
        />
      ) : null}
      <Button
        label={t('catalogo:congresso.agoraNao')}
        variant="ghost"
        onPress={() => router.back()}
        testID="congresso-agora-nao"
      />
    </Sheet>
  );
}
