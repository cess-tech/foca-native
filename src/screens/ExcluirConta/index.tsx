import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ErrorView } from '@/components/ErrorView';
import { Loading } from '@/components/Loading';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { AuthFrame, useSession, useSignOutMutation } from '@/features/auth';
import {
  type AssinaturaAfetada,
  exclusaoErrorKey,
  formatDateBR,
  useMinhaExclusaoQuery,
  useSolicitarExclusaoMutation,
} from '@/features/perfil';
import { spacing } from '@/theme';

const CANAIS = ['google_play', 'apple', 'hotmart', 'cortesia'] as const;
type Canal = (typeof CANAIS)[number];

function canalConhecido(gateway: string | null): gateway is Canal {
  return CANAIS.includes(gateway as Canal);
}

// Pedido de exclusão da conta (o mesmo fluxo do PedidoExclusao.jsx do foca-app). Tudo o que
// decide vem do servidor (minha_exclusao): o prazo, os bloqueios, o acesso que a pessoa perde e
// quantos segundos o botão espera. A confirmação é escrever EXCLUIR. Depois do pedido, a tela de
// confirmação e a saída da conta.
export function ExcluirContaScreen() {
  const { t } = useTranslation(['perfil', 'errors']);
  const { session } = useSession();
  const info = useMinhaExclusaoQuery(session?.user.id ?? null);
  const pedir = useSolicitarExclusaoMutation();
  const sair = useSignOutMutation();
  const [palavra, setPalavra] = useState('');
  const [restante, setRestante] = useState<number | null>(null);

  // A espera do botão começa quando o servidor diz que pode pedir.
  const segundos = info.data?.podeSolicitar ? info.data.segundosConfirmacao : null;
  useEffect(() => {
    if (segundos === null) return;
    const liberaEm = Date.now() + segundos * 1000;
    const relogio = setInterval(() => {
      const falta = Math.max(0, Math.ceil((liberaEm - Date.now()) / 1000));
      setRestante(falta);
      if (falta === 0) clearInterval(relogio);
    }, 250);
    return () => clearInterval(relogio);
  }, [segundos]);

  if (pedir.isSuccess) {
    return (
      <AuthFrame title={t('perfil:exclusao.pedidoTitulo')} pose="triste" testID="exclusao-pedida">
        <Card tone="surface">
          <Text>
            {t('perfil:exclusao.pedidoTexto', { data: formatDateBR(pedir.data.apagarEm) })}
          </Text>
        </Card>
        <Button
          label={t('perfil:exclusao.pedidoSair')}
          loading={sair.isPending}
          onPress={() => sair.mutate()}
          testID="exclusao-sair"
        />
      </AuthFrame>
    );
  }

  if (info.isPending) {
    return <Loading testID="exclusao-carregando" />;
  }
  if (info.isError) {
    return (
      <ErrorView error={info.error} onRetry={() => void info.refetch()} testID="exclusao-erro" />
    );
  }

  const dados = info.data;
  const nomeDoCanal = (assinatura: AssinaturaAfetada) =>
    canalConhecido(assinatura.gateway)
      ? ` (${t(`perfil:exclusao.canal.${assinatura.gateway}`)})`
      : '';

  if (!dados.podeSolicitar) {
    const bloqueio = dados.estado !== 'nenhuma' ? 'ja_agendada' : dados.bloqueio;
    return (
      <AuthFrame title={t('perfil:exclusao.titulo')} pose="duvida" testID="exclusao-bloqueada">
        {bloqueio === 'assinatura_ativa' ? (
          <Card tone="warning">
            <Text>{t('perfil:exclusao.renovando')}</Text>
            {dados.assinaturasRenovando.map((assinatura, indice) => (
              <Text key={indice}>
                {t('perfil:exclusao.renovandoItem', {
                  plano: assinatura.plano ?? t('perfil:exclusao.assinaturaPadrao'),
                  onde: t(
                    `perfil:exclusao.ondeCancelar.${
                      assinatura.gateway === 'google_play' ||
                      assinatura.gateway === 'apple' ||
                      assinatura.gateway === 'hotmart'
                        ? assinatura.gateway
                        : 'outro'
                    }`,
                  ),
                })}
              </Text>
            ))}
            <Text>{t('perfil:exclusao.renovandoFim')}</Text>
          </Card>
        ) : (
          <Card tone="danger">
            <Text color="onSurfaceDanger">{t(exclusaoErrorKey(bloqueio ?? ''))}</Text>
          </Card>
        )}
      </AuthFrame>
    );
  }

  const palavraCerta = palavra.trim().toLocaleUpperCase('pt-BR') === t('perfil:exclusao.palavra');
  const esperando = restante === null || restante > 0;

  return (
    <AuthFrame title={t('perfil:exclusao.titulo')} pose="triste" testID="excluir-conta">
      <Text>{t('perfil:exclusao.prazo', { dias: dados.prazoDias ?? '' })}</Text>
      {dados.acessoQuePerde.map((assinatura, indice) => (
        <Text key={indice}>
          {t('perfil:exclusao.perde', {
            plano: assinatura.plano ?? t('perfil:exclusao.planoPadrao'),
            canal: nomeDoCanal(assinatura),
            data: formatDateBR(assinatura.expiraEm),
          })}
        </Text>
      ))}

      <Lista
        titulo={t('perfil:exclusao.apagamos')}
        itens={t('perfil:exclusao.apagamosItens', { returnObjects: true })}
      />
      <Lista
        titulo={t('perfil:exclusao.fica')}
        itens={t('perfil:exclusao.ficaItens', { returnObjects: true })}
      />

      <TextField
        label={t('perfil:exclusao.confirmeRotulo')}
        value={palavra}
        onChangeText={setPalavra}
        autoCapitalize="characters"
        autoCorrect={false}
        testID="excluir-conta-palavra"
      />
      {pedir.isError ? (
        <Text color="danger" accessibilityRole="alert" testID="excluir-conta-erro">
          {t(exclusaoErrorKey(pedir.error))}
        </Text>
      ) : null}
      <Button
        label={
          esperando
            ? t('perfil:exclusao.aguarde', { segundos: restante ?? dados.segundosConfirmacao })
            : t('perfil:exclusao.confirmar')
        }
        variant="primary"
        disabled={!palavraCerta || esperando}
        loading={pedir.isPending}
        onPress={() => pedir.mutate()}
        testID="excluir-conta-confirmar"
      />
    </AuthFrame>
  );
}

function Lista({ titulo, itens }: { titulo: string; itens: readonly string[] }) {
  return (
    <View style={styles.lista}>
      <Text variant="label">{titulo}</Text>
      {itens.map((item) => (
        <Text key={item}>{`• ${item}`}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lista: {
    gap: spacing.xs,
  },
});
