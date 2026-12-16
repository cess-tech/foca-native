import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import {
  authErrorKey,
  PRIVACY_POLICY_URL,
  useSession,
  useSignInWithEmailMutation,
} from '@/features/auth';
import { fontWeight, spacing, useTheme } from '@/theme';

import { Cabecalho } from './components/Cabecalho';

// A entrada do app (design 1): e-mail e senha, criar conta, esqueci a senha e o modo visitante.
// Os botões da Apple e do Google ficam fora por enquanto (decisão do Miguel de 14/12/2026).
// Quando a sessão abre, as rotas protegidas (src/app/_layout.tsx) levam ao Início sozinhas.
export function EntradaScreen() {
  const { t } = useTranslation(['auth', 'errors']);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { enterGuest } = useSession();
  const entrar = useSignInWithEmailMutation();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [faltaPreencher, setFaltaPreencher] = useState(false);

  function enviar() {
    if (!email.trim() || !senha) {
      setFaltaPreencher(true);
      return;
    }
    setFaltaPreencher(false);
    entrar.mutate({ email, senha });
  }

  const erro = faltaPreencher
    ? t('auth:validacao.emailESenha')
    : entrar.isError
      ? t(authErrorKey(entrar.error))
      : null;

  return (
    <KeyboardAvoidingView
      style={[styles.tela, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        testID="entrada"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}
      >
        <Cabecalho
          marca={t('auth:entrada.marca')}
          titulo={t('auth:entrada.tituloInicio')}
          destaque={t('auth:entrada.tituloDestaque')}
        />

        <View style={styles.conteudo}>
          <View style={styles.chamada}>
            <Text variant="heading" style={styles.centro}>
              {t('auth:entrada.titulo')}
            </Text>
            <Text color="textMuted" style={styles.centro}>
              {t('auth:entrada.subtituloInicio')}
              <Text color="textStrong" style={styles.negrito}>
                {t('auth:entrada.subtituloDestaque')}
              </Text>
              {t('auth:entrada.subtituloFim')}
            </Text>
          </View>

          <TextField
            placeholder={t('auth:entrada.email')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            testID="entrada-email"
          />
          <TextField
            placeholder={t('auth:entrada.senha')}
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={!mostrarSenha}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={enviar}
            testID="entrada-senha"
            trailing={
              <IconButton
                icon={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                accessibilityLabel={t(
                  mostrarSenha ? 'auth:entrada.esconderSenha' : 'auth:entrada.mostrarSenha',
                )}
                color="textMuted"
                onPress={() => setMostrarSenha((atual) => !atual)}
                testID="entrada-mostrar-senha"
              />
            }
          />

          {erro ? (
            <Text
              color="danger"
              style={styles.centro}
              testID="entrada-erro"
              accessibilityRole="alert"
            >
              {erro}
            </Text>
          ) : null}

          <View style={styles.linha}>
            <Button
              label={t('auth:entrada.entrar')}
              onPress={enviar}
              loading={entrar.isPending}
              testID="entrada-entrar"
              style={styles.metade}
            />
            <Button
              label={t('auth:entrada.criarConta')}
              variant="secondary"
              onPress={() => router.push('/criar-conta')}
              testID="entrada-criar-conta"
              style={styles.metade}
            />
          </View>

          <Button
            label={t('auth:entrada.esqueci')}
            variant="link"
            onPress={() => router.push('/esqueci-senha')}
            testID="entrada-esqueci"
          />

          <Button
            label={t('auth:entrada.olhada')}
            variant="soft"
            trailingIcon="chevron-forward"
            onPress={enterGuest}
            testID="entrada-olhada"
          />

          <Button
            label={t('auth:entrada.privacidade')}
            variant="ghost"
            size="sm"
            onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)}
            testID="entrada-privacidade"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
  },
  conteudo: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  chamada: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  centro: {
    textAlign: 'center',
  },
  negrito: {
    fontWeight: fontWeight.bold,
  },
  linha: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metade: {
    flex: 1,
  },
});
