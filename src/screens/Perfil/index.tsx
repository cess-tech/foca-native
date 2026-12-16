import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListItem } from '@/components/ListItem';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { APP_VARIANT } from '@/env';
import { AccountRequired, authErrorKey, useSession, useSignOutMutation } from '@/features/auth';
import { HELP_CENTER_URL, usePerfilQuery, useAvatarUrlQuery } from '@/features/perfil';
import { spacing } from '@/theme';

import { CartaoPlanos } from './components/CartaoPlanos';

// A aba Perfil (design 12): a pessoa, as ofertas de plano, a conta e a ajuda.
// O cartão do plano atual (FocaFlix ativo, renova em…) fica escondido até o foca-app ter uma
// porta para o aluno ler o plano vigente (docs/pendencias-servidor.md; decisão do Miguel de
// 15/12/2026): o app não decide qual assinatura vale.
export function PerfilScreen() {
  const { t } = useTranslation(['perfil', 'dev', 'auth', 'errors']);
  const { session, isGuest } = useSession();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const perfil = usePerfilQuery(session?.user.id ?? null);
  const avatar = useAvatarUrlQuery(perfil.data?.avatarPath ?? null);
  const sair = useSignOutMutation();

  if (isGuest) {
    return (
      <Screen edges={['top', 'left', 'right']}>
        <AccountRequired />
      </Screen>
    );
  }

  const nome = perfil.data?.nome ?? '';
  const email = perfil.data?.email ?? session?.user.email ?? '';

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem}>
      <ScrollView
        testID="perfil"
        contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <Text variant="title">{t('perfil:tela.titulo')}</Text>

        <Card tone="outline" elevated style={styles.pessoa}>
          <Avatar name={nome || email} uri={avatar.data} size={72} testID="perfil-avatar" />
          <View style={styles.pessoaTextos}>
            <Text variant="subtitle" numberOfLines={2} testID="perfil-nome">
              {nome}
            </Text>
            <Text color="textMuted" numberOfLines={1}>
              {email}
            </Text>
          </View>
        </Card>

        <Secao titulo={t('perfil:tela.seuPlano')}>
          <CartaoPlanos />
        </Secao>

        <Secao titulo={t('perfil:tela.conta')}>
          <ListItem
            label={t('perfil:tela.minhasCompras')}
            icon="bag-handle-outline"
            onPress={() => router.push('/cursos')}
            testID="perfil-minhas-compras"
          />
          <ListItem
            label={t('perfil:tela.dadosPessoais')}
            onPress={() => router.push('/dados-conta')}
            testID="perfil-dados"
          />
        </Secao>

        <Secao titulo={t('perfil:tela.ajuda')}>
          <ListItem
            label={t('perfil:tela.centralAjuda')}
            onPress={() => void Linking.openURL(HELP_CENTER_URL)}
            testID="perfil-ajuda"
          />
          <ListItem
            label={t('perfil:tela.notificacoes')}
            onPress={() => router.push('/notificacoes')}
            testID="perfil-notificacoes"
          />
          {sair.isError ? (
            <Text color="danger" accessibilityRole="alert" testID="perfil-sair-erro">
              {t(authErrorKey(sair.error))}
            </Text>
          ) : null}
          <ListItem
            label={t('perfil:sair')}
            tone="danger"
            onPress={() => sair.mutate()}
            testID="perfil-sair"
          />
        </Secao>

        {APP_VARIANT === 'development' ? (
          <View style={styles.dev}>
            <Button
              label={t('perfil:diagnostico')}
              variant="ghost"
              size="sm"
              onPress={() => router.push('/dev/diagnostico')}
              testID="perfil-diagnostico"
            />
            <Button
              label={t('dev:pecas.abrir')}
              variant="ghost"
              size="sm"
              onPress={() => router.push('/dev/pecas')}
              testID="perfil-pecas"
            />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <View style={styles.secao}>
      <Text variant="label">{titulo}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  semMargem: {
    padding: 0,
  },
  conteudo: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  pessoa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  pessoaTextos: {
    flex: 1,
    gap: 2,
  },
  secao: {
    gap: spacing.md,
  },
  dev: {
    alignItems: 'center',
  },
});
