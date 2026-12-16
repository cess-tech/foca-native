import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import {
  AuthFrame,
  authErrorKey,
  maskPhoneBR,
  onlyDigits,
  type SignUpForm,
  useSignUpMutation,
  validateSignUp,
} from '@/features/auth';
import { spacing } from '@/theme';

// Criar conta por e-mail: as mesmas regras do cadastro do foca-app e do foca-mobile. Com a
// confirmação de e-mail ligada no Supabase, mostra o aviso para abrir o e-mail; sem ela, a sessão
// abre e as rotas protegidas levam ao app.
export function CriarContaScreen() {
  const { t } = useTranslation(['auth', 'errors']);
  const router = useRouter();
  const criar = useSignUpMutation();
  const [form, setForm] = useState<SignUpForm>({ nome: '', email: '', senha: '', telefone: '' });
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [tentou, setTentou] = useState(false);

  const erros = tentou ? validateSignUp(form) : {};
  const mudar = (campo: keyof SignUpForm) => (valor: string) =>
    setForm((atual) => ({ ...atual, [campo]: valor }));

  function enviar() {
    setTentou(true);
    if (Object.keys(validateSignUp(form)).length > 0) return;
    criar.mutate({
      nome: form.nome,
      email: form.email,
      senha: form.senha,
      telefoneDigitos: onlyDigits(form.telefone),
    });
  }

  if (criar.data?.needsConfirmation) {
    return (
      <AuthFrame title={t('auth:criarConta.criadaTitulo')} pose="celular" testID="conta-criada">
        <Card tone="success">
          <Text>{t('auth:criarConta.criadaTexto', { email: form.email.trim() })}</Text>
        </Card>
        <Button
          label={t('auth:criarConta.voltar')}
          variant="secondary"
          onPress={() => router.back()}
          testID="conta-criada-voltar"
        />
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title={t('auth:criarConta.titulo')}
      subtitle={t('auth:criarConta.subtitulo')}
      testID="criar-conta"
    >
      <View style={styles.campos}>
        <TextField
          label={t('auth:criarConta.nome')}
          placeholder={t('auth:criarConta.nomePlaceholder')}
          value={form.nome}
          onChangeText={mudar('nome')}
          autoComplete="name"
          textContentType="name"
          error={erros.nome && t(erros.nome)}
          testID="criar-conta-nome"
        />
        <TextField
          label={t('auth:criarConta.email')}
          placeholder={t('auth:criarConta.emailPlaceholder')}
          value={form.email}
          onChangeText={mudar('email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={erros.email && t(erros.email)}
          testID="criar-conta-email"
        />
        <TextField
          label={t('auth:criarConta.senha')}
          placeholder={t('auth:criarConta.senhaPlaceholder')}
          value={form.senha}
          onChangeText={mudar('senha')}
          secureTextEntry={!mostrarSenha}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          error={erros.senha && t(erros.senha)}
          testID="criar-conta-senha"
          trailing={
            <IconButton
              icon={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
              accessibilityLabel={t(
                mostrarSenha ? 'auth:entrada.esconderSenha' : 'auth:entrada.mostrarSenha',
              )}
              color="textMuted"
              onPress={() => setMostrarSenha((atual) => !atual)}
              testID="criar-conta-mostrar-senha"
            />
          }
        />
        <TextField
          label={t('auth:criarConta.telefone')}
          placeholder={t('auth:criarConta.telefonePlaceholder')}
          value={form.telefone}
          onChangeText={(valor) => mudar('telefone')(maskPhoneBR(valor))}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          hint={t('auth:criarConta.telefoneAjuda')}
          error={erros.telefone && t(erros.telefone)}
          testID="criar-conta-telefone"
        />
      </View>

      {criar.isError ? (
        <Text
          color="danger"
          style={styles.centro}
          testID="criar-conta-erro"
          accessibilityRole="alert"
        >
          {t(authErrorKey(criar.error))}
        </Text>
      ) : null}

      <Button
        label={t('auth:criarConta.botao')}
        variant="cta"
        onPress={enviar}
        loading={criar.isPending}
        testID="criar-conta-enviar"
      />
      <Button
        label={t('auth:criarConta.jaTenho')}
        variant="link"
        onPress={() => router.back()}
        testID="criar-conta-voltar"
      />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  campos: {
    gap: spacing.lg,
  },
  centro: {
    textAlign: 'center',
  },
});
