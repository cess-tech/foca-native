import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { AuthFrame, useSession, useSignOutMutation } from '@/features/auth';
import {
  exclusaoErrorKey,
  formatDateBR,
  formatHourBR,
  useMinhaExclusaoQuery,
  useRecuperarContaMutation,
} from '@/features/perfil';

// Conta com a exclusão agendada (o mesmo papel do ContaDesativada.jsx do foca-app): o servidor
// recusa o resto da API até a conta voltar, então o app mostra só esta tela. Quem decide se dá
// para recuperar é o servidor (pode_recuperar); "Sair da conta" para ninguém ficar preso aqui.
export function ContaDesativadaScreen() {
  const { t } = useTranslation(['perfil', 'errors']);
  const { session } = useSession();
  const exclusao = useMinhaExclusaoQuery(session?.user.id ?? null);
  const recuperar = useRecuperarContaMutation();
  const sair = useSignOutMutation();
  // A hora de quando a tela abriu: só para escolher a frase (vai ser apagada ou estava marcada).
  const [agora] = useState(() => Date.now());

  const dados = exclusao.data;
  const passou = dados?.apagarEm ? new Date(dados.apagarEm).getTime() <= agora : false;
  const data = formatDateBR(dados?.apagarEm ?? null);
  const hora = formatHourBR(dados?.apagarEm ?? null);

  return (
    <AuthFrame title={t('perfil:desativada.titulo')} pose="triste" testID="conta-desativada">
      <Card tone="surface">
        <Text>
          {dados?.tipo === 'equipe'
            ? t('perfil:desativada.pediuEquipe', { data: formatDateBR(dados.iniciadaEm) })
            : t('perfil:desativada.pediuAluno', { data: formatDateBR(dados?.iniciadaEm ?? null) })}
        </Text>
        <Text>
          {passou
            ? t('perfil:desativada.estavaMarcada', { data, hora })
            : t('perfil:desativada.seraApagada', { data, hora })}
        </Text>
        {dados?.appleRenovando && dados.podeRecuperar ? (
          <Text>{t('perfil:desativada.appleRenovando')}</Text>
        ) : null}
      </Card>

      {dados?.podeRecuperar !== false ? (
        <>
          <Text color="textMuted" style={styles.centro}>
            {t('perfil:desativada.mudouIdeia')}
          </Text>
          {recuperar.isError ? (
            <Text
              color="danger"
              style={styles.centro}
              accessibilityRole="alert"
              testID="conta-desativada-erro"
            >
              {t(exclusaoErrorKey(recuperar.error))}
            </Text>
          ) : null}
          <Button
            label={t('perfil:desativada.recuperar')}
            variant="cta"
            loading={recuperar.isPending}
            onPress={() => recuperar.mutate()}
            testID="conta-desativada-recuperar"
          />
        </>
      ) : (
        <Card tone="danger">
          <Text color="onSurfaceDanger" accessibilityRole="alert">
            {t('perfil:desativada.semVolta')}
          </Text>
        </Card>
      )}

      <Button
        label={t('perfil:desativada.sair')}
        variant="ghost"
        loading={sair.isPending}
        onPress={() => sair.mutate()}
        testID="conta-desativada-sair"
      />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  centro: {
    textAlign: 'center',
  },
});
