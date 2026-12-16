import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { AuthFrame, authErrorKey, isValidEmail, usePasswordResetMutation } from '@/features/auth';

// Esqueci a senha: manda o e-mail com o link de nova senha. A confirmação é a mesma com ou sem
// conta para o e-mail: ninguém descobre por aqui quem tem conta no Foca.
export function EsqueciSenhaScreen() {
  const { t } = useTranslation(['auth', 'errors']);
  const router = useRouter();
  const pedir = usePasswordResetMutation();
  const [email, setEmail] = useState('');
  const [tentou, setTentou] = useState(false);

  const emailInvalido = tentou && !isValidEmail(email);

  function enviar() {
    setTentou(true);
    if (!isValidEmail(email)) return;
    pedir.mutate(email);
  }

  if (pedir.isSuccess) {
    return (
      <AuthFrame title={t('auth:esqueci.enviadoTitulo')} pose="celular" testID="esqueci-enviado">
        <Card tone="success">
          <Text>{t('auth:esqueci.enviadoTexto', { email: email.trim() })}</Text>
        </Card>
        <Button
          label={t('auth:esqueci.voltar')}
          variant="secondary"
          onPress={() => router.back()}
          testID="esqueci-voltar-enviado"
        />
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title={t('auth:esqueci.titulo')}
      subtitle={t('auth:esqueci.subtitulo')}
      pose="duvida"
      testID="esqueci"
    >
      <TextField
        label={t('auth:esqueci.email')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={enviar}
        error={emailInvalido ? t('auth:validacao.email') : undefined}
        testID="esqueci-email"
      />
      {pedir.isError ? (
        <Text color="danger" style={styles.centro} testID="esqueci-erro" accessibilityRole="alert">
          {t(authErrorKey(pedir.error))}
        </Text>
      ) : null}
      <Button
        label={t('auth:esqueci.botao')}
        onPress={enviar}
        loading={pedir.isPending}
        testID="esqueci-enviar"
      />
      <Button
        label={t('auth:esqueci.voltar')}
        variant="link"
        onPress={() => router.back()}
        testID="esqueci-voltar"
      />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  centro: {
    textAlign: 'center',
  },
});
