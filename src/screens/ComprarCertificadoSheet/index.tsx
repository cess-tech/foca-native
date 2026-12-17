import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ActionCard } from '@/components/ActionCard';
import { Button } from '@/components/Button';
import { ErrorView } from '@/components/ErrorView';
import { Loading } from '@/components/Loading';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import { useCursoQuery } from '@/features/aulas';
import { ResumoDoConteudo, useCatalogoQuery } from '@/features/catalogo';

// O sheet de compra do certificado, só de interface (decisão do Miguel de 16/12/2026): abre pelo
// "Solicitar certificado" de quem não emite pelo plano, no curso, no "Mandou bem!" e na lista à
// venda. O botão de comprar só fecha (a compra é da fase de compras); o visitante vai para a
// entrada, porque comprar pede conta.
export function ComprarCertificadoSheetScreen() {
  const { t } = useTranslation(['certificados']);
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session, isGuest, leaveGuest } = useSession();
  const catalogo = useCatalogoQuery(session?.user.id ?? null);
  const curso = useCursoQuery(id);

  const agir = () => (isGuest ? leaveGuest() : router.back());

  if (catalogo.isPending || curso.isPending) {
    return (
      <Sheet testID="comprar-certificado">
        <Loading testID="comprar-certificado-carregando" />
      </Sheet>
    );
  }
  const falha = catalogo.error ?? curso.error;
  if (falha) {
    return (
      <Sheet testID="comprar-certificado">
        <ErrorView
          error={falha}
          onRetry={() => {
            void catalogo.refetch();
            void curso.refetch();
          }}
          testID="comprar-certificado-erro"
        />
      </Sheet>
    );
  }

  const item = (catalogo.data ?? []).find((conteudo) => conteudo.id === id);
  if (!item) {
    return (
      <Sheet testID="comprar-certificado">
        <Text testID="comprar-certificado-nao-encontrado">
          {t('certificados:comprarSheet.naoEncontrado')}
        </Text>
      </Sheet>
    );
  }

  const horas = curso.data?.cargaHoraria ?? null;

  return (
    <Sheet testID="comprar-certificado">
      <ResumoDoConteudo
        item={item}
        rotulo={t('certificados:comprarSheet.rotulo')}
        titulo={
          horas
            ? t('certificados:comprarSheet.tituloHoras', { horas })
            : t('certificados:comprarSheet.titulo')
        }
        texto={t('certificados:comprarSheet.texto')}
      />
      <ActionCard
        tone="brand"
        title={t('certificados:comprarSheet.comprar')}
        description={t('certificados:comprarSheet.comprarTexto', { curso: item.nome })}
        onPress={agir}
        testID="comprar-certificado-comprar"
      />
      <Button
        label={t('certificados:comprarSheet.agoraNao')}
        variant="ghost"
        onPress={() => router.back()}
        testID="comprar-certificado-agora-nao"
      />
    </Sheet>
  );
}
