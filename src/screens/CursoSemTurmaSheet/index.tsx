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
  FocaflixMarca,
  formatarPreco,
  planoFocaflix,
  ResumoDoConteudo,
  useCatalogoQuery,
  useOfertaFocaflixQuery,
  usePlanosLojaQuery,
} from '@/features/catalogo';

// O sheet do curso sem turma aberta (design 19): o FocaFlix (só quando o servidor oferece, por
// oferta_focaflix) ou comprar só este curso. Nesta fase não há compra: as opções só fecham. O
// visitante vai para a entrada, porque comprar pede conta.
export function CursoSemTurmaSheetScreen() {
  const { t } = useTranslation(['catalogo']);
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session, isGuest, leaveGuest } = useSession();
  const usuarioId = session?.user.id ?? null;
  const catalogo = useCatalogoQuery(usuarioId);
  const oferta = useOfertaFocaflixQuery(usuarioId);
  const planos = usePlanosLojaQuery();

  const agir = () => (isGuest ? leaveGuest() : router.back());

  if (catalogo.isPending) {
    return (
      <Sheet testID="sem-turma">
        <Loading testID="sem-turma-carregando" />
      </Sheet>
    );
  }
  if (catalogo.isError) {
    return (
      <Sheet testID="sem-turma">
        <ErrorView
          error={catalogo.error}
          onRetry={() => void catalogo.refetch()}
          testID="sem-turma-erro"
        />
      </Sheet>
    );
  }

  const item = catalogo.data.find((conteudo) => conteudo.id === id);
  if (!item) {
    return (
      <Sheet testID="sem-turma">
        <Text testID="sem-turma-nao-encontrado">{t('catalogo:semTurma.naoEncontrado')}</Text>
      </Sheet>
    );
  }

  const focaflix = oferta.data === true ? planoFocaflix(planos.data ?? []) : null;
  const categoria = item.categoriaNome ?? '';
  const rotulo =
    item.totalAulas !== null && item.totalAulas > 0
      ? t('catalogo:semTurma.rotuloAulas', { categoria, count: item.totalAulas })
      : t('catalogo:semTurma.rotulo', { categoria });

  return (
    <Sheet testID="sem-turma">
      <ResumoDoConteudo
        item={item}
        rotulo={rotulo}
        titulo={item.nome}
        texto={t('catalogo:semTurma.texto')}
      />
      {focaflix ? (
        <ActionCard
          tone="brand"
          title={t('catalogo:semTurma.focaflixTitulo')}
          heading={<FocaflixMarca fundo="escuro" tamanho={22} />}
          description={t('catalogo:semTurma.focaflixTextoPreco', {
            preco: formatarPreco(focaflix.preco),
          })}
          badge={t('catalogo:semTurma.maisEscolhido')}
          onPress={agir}
          testID="sem-turma-focaflix"
        />
      ) : null}
      <ActionCard
        title={t('catalogo:semTurma.comprar')}
        description={t('catalogo:semTurma.comprarTexto')}
        onPress={agir}
        testID="sem-turma-comprar"
      />
      <Button
        label={t('catalogo:semTurma.agoraNao')}
        variant="ghost"
        onPress={() => router.back()}
        testID="sem-turma-agora-nao"
      />
    </Sheet>
  );
}
