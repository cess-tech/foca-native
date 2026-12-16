import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import {
  AuthFrame,
  authErrorKey,
  useSession,
  useUpdatePasswordMutation,
  validateNewPassword,
} from '@/features/auth';

// Nova senha, aberta pelo link do e-mail "Esqueci minha senha". A sessão já está aberta com os
// tokens do link (SessionProvider); ao salvar, o modo de recuperação acaba e as rotas protegidas
// levam ao app.
export function NovaSenhaScreen() {
  const { t } = useTranslation(['auth', 'errors']);
  const { finishRecovery } = useSession();
  const trocar = useUpdatePasswordMutation();
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [tentou, setTentou] = useState(false);

  const erroDoForm = tentou ? validateNewPassword(senha, confirmacao) : null;

  function salvar() {
    setTentou(true);
    if (validateNewPassword(senha, confirmacao)) return;
    trocar.mutate(senha, { onSuccess: finishRecovery });
  }

  return (
    <AuthFrame
      title={t('auth:novaSenha.titulo')}
      subtitle={t('auth:novaSenha.subtitulo')}
      testID="nova-senha"
    >
      <TextField
        label={t('auth:novaSenha.senha')}
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        testID="nova-senha-senha"
      />
      <TextField
        label={t('auth:novaSenha.confirmar')}
        value={confirmacao}
        onChangeText={setConfirmacao}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        error={erroDoForm ? t(erroDoForm) : undefined}
        testID="nova-senha-confirmar"
      />
      {trocar.isError ? (
        <Text
          color="danger"
          style={styles.centro}
          testID="nova-senha-erro"
          accessibilityRole="alert"
        >
          {t(authErrorKey(trocar.error))}
        </Text>
      ) : null}
      <Button
        label={t('auth:novaSenha.botao')}
        variant="cta"
        onPress={salvar}
        loading={trocar.isPending}
        testID="nova-senha-salvar"
      />
      <Button
        label={t('auth:novaSenha.cancelar')}
        variant="ghost"
        onPress={finishRecovery}
        testID="nova-senha-cancelar"
      />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  centro: {
    textAlign: 'center',
  },
});
