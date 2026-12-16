import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { Card } from '@/components/Card';
import { ErrorView } from '@/components/ErrorView';
import { Loading } from '@/components/Loading';
import { Text } from '@/components/Text';
import { type PlanoOferta, usePlanosOfertaQuery } from '@/features/perfil';
import { fontWeight, radius, spacing, useTheme } from '@/theme';

const PERIODOS = ['mensal', 'trimestral', 'semestral', 'anual'] as const;
type Periodo = (typeof PERIODOS)[number];

function periodoConhecido(valor: string): valor is Periodo {
  return PERIODOS.includes(valor as Periodo);
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// As ofertas de upgrade do Perfil (design 12): os planos com certificado que a loja do aparelho
// vende, com o preço do servidor. O plano ilimitado ("Tudo liberado") vem em destaque. Só
// exibe: a compra entra na fase de compras.
export function CartaoPlanos() {
  const { t } = useTranslation(['perfil', 'errors']);
  const planos = usePlanosOfertaQuery();

  if (planos.isPending) return <Loading testID="perfil-planos-carregando" />;
  if (planos.isError) {
    return (
      <ErrorView
        error={planos.error}
        onRetry={() => void planos.refetch()}
        testID="perfil-planos-erro"
      />
    );
  }

  const comCertificado = planos.data.filter((plano) => plano.certificadoIncluso);
  if (comCertificado.length === 0) return null;

  return (
    <Card tone="surface" testID="perfil-planos">
      <View style={styles.cabecalho}>
        <Text variant="subtitle">{t('perfil:tela.upgradeTitulo')}</Text>
        <Text color="textMuted">{t('perfil:tela.upgradeTexto')}</Text>
      </View>
      {comCertificado.map((plano) => (
        <LinhaPlano key={plano.nome} plano={plano} />
      ))}
    </Card>
  );
}

function LinhaPlano({ plano }: { plano: PlanoOferta }) {
  const { t } = useTranslation(['perfil']);
  const theme = useTheme();
  const destaque = plano.creditosPorPeriodo === null;
  const preco = brl.format(plano.preco);
  const valor = periodoConhecido(plano.tipoPeriodo)
    ? t(`perfil:tela.porPeriodo.${plano.tipoPeriodo}`, { preco })
    : preco;
  const descricao = [
    destaque
      ? t('perfil:tela.ilimitado')
      : t('perfil:tela.creditos', { count: plano.creditosPorPeriodo ?? 0 }),
    plano.incluiCongresso ? t('perfil:tela.incluiCongresso') : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <View
      testID={`perfil-plano-${plano.tipoPeriodo}`}
      style={[
        styles.plano,
        destaque
          ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
          : { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
      ]}
    >
      {destaque ? (
        <View style={styles.selo}>
          <Badge label={t('perfil:tela.tudoLiberado')} tone="cta" />
        </View>
      ) : null}
      <View style={styles.planoTextos}>
        <Text color={destaque ? 'onPrimary' : 'textStrong'} style={styles.planoNome}>
          {plano.nome}
        </Text>
        <Text color={destaque ? 'onPrimary' : 'textMuted'}>{descricao}</Text>
      </View>
      <Text color={destaque ? 'cta' : 'textStrong'} style={styles.preco}>
        {valor}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cabecalho: {
    gap: spacing.xs,
  },
  plano: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.lg,
  },
  selo: {
    position: 'absolute',
    top: -spacing.md,
    right: spacing.lg,
  },
  planoTextos: {
    flex: 1,
    gap: 2,
  },
  planoNome: {
    fontWeight: fontWeight.bold,
  },
  preco: {
    fontWeight: fontWeight.bold,
  },
});
