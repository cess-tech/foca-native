import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { ErrorView } from '@/components/ErrorView';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  perfilErrorKey,
  useAreasDoUsuarioQuery,
  useAvatarUrlQuery,
  useCategoriasQuery,
  usePerfilQuery,
  useTrocarFotoMutation,
} from '@/features/perfil';
import { spacing } from '@/theme';

import { FormCertificado } from './components/FormCertificado';
import { FormPerfil } from './components/FormPerfil';

// Dados pessoais e conta: a foto, como o nome sai no certificado (com o CPF), o perfil (tipo,
// áreas e WhatsApp), o e-mail e a exclusão da conta.
export function DadosContaScreen() {
  const { t } = useTranslation(['perfil', 'errors']);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const usuarioId = session?.user.id ?? null;
  const perfil = usePerfilQuery(usuarioId);
  const areas = useAreasDoUsuarioQuery(usuarioId);
  const categorias = useCategoriasQuery();
  const avatar = useAvatarUrlQuery(perfil.data?.avatarPath ?? null);
  const foto = useTrocarFotoMutation(usuarioId ?? '');

  const carregando = perfil.isPending || areas.isPending || categorias.isPending;
  const erro = perfil.error ?? areas.error ?? categorias.error;

  let conteudo: ReactNode;
  if (carregando) {
    conteudo = <Loading testID="dados-carregando" />;
  } else if (erro || !perfil.data || !areas.data || !categorias.data) {
    conteudo = (
      <ErrorView
        error={erro}
        onRetry={() => {
          void perfil.refetch();
          void areas.refetch();
          void categorias.refetch();
        }}
        testID="dados-erro"
      />
    );
  } else {
    const dados = perfil.data;
    const fotoResultado = foto.data?.status;
    conteudo = (
      <ScrollView
        testID="dados-conta"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <View style={styles.foto}>
          <Avatar name={dados.nome ?? dados.email} uri={avatar.data} size={96} />
          <View style={styles.linha}>
            <Button
              label={t('perfil:dados.foto.galeria')}
              icon="images-outline"
              variant="secondary"
              size="sm"
              loading={foto.isPending && foto.variables === 'galeria'}
              disabled={foto.isPending}
              onPress={() => foto.mutate('galeria')}
              testID="dados-foto-galeria"
            />
            <Button
              label={t('perfil:dados.foto.camera')}
              icon="camera-outline"
              variant="secondary"
              size="sm"
              loading={foto.isPending && foto.variables === 'camera'}
              disabled={foto.isPending}
              onPress={() => foto.mutate('camera')}
              testID="dados-foto-camera"
            />
          </View>
          {fotoResultado === 'ok' ? (
            <Text color="success" accessibilityRole="alert">
              {t('perfil:dados.foto.salva')}
            </Text>
          ) : null}
          {fotoResultado === 'semPermissao' ? (
            <Text color="danger" accessibilityRole="alert">
              {t('perfil:dados.foto.semPermissaoCamera')}
            </Text>
          ) : null}
          {fotoResultado === 'grandeDemais' ? (
            <Text color="danger" accessibilityRole="alert">
              {t('perfil:dados.foto.grandeDemais')}
            </Text>
          ) : null}
          {foto.isError ? (
            <Text color="danger" accessibilityRole="alert">
              {t(perfilErrorKey(foto.error))}
            </Text>
          ) : null}
        </View>

        <Secao titulo={t('perfil:dados.certificado.titulo')}>
          <FormCertificado perfil={dados} />
        </Secao>

        <Secao titulo={t('perfil:dados.perfil.titulo')}>
          <FormPerfil perfil={dados} areasDoUsuario={areas.data} categorias={categorias.data} />
        </Secao>

        <Secao titulo={t('perfil:dados.email')}>
          <Text testID="dados-email">{dados.email}</Text>
        </Secao>

        <Secao titulo={t('perfil:dados.zonaPerigo')}>
          <Button
            label={t('perfil:dados.excluir')}
            variant="ghost"
            onPress={() => router.push('/excluir-conta')}
            testID="dados-excluir"
          />
        </Secao>
      </ScrollView>
    );
  }

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem}>
      <View style={styles.cabecalho}>
        <IconButton
          icon="chevron-back"
          accessibilityLabel={t('perfil:dados.voltar')}
          onPress={() => router.back()}
          testID="dados-voltar"
        />
        <Text variant="heading">{t('perfil:dados.titulo')}</Text>
      </View>
      {conteudo}
    </Screen>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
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
    gap: 0,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  conteudo: {
    padding: spacing.xl,
    gap: spacing['2xl'],
  },
  foto: {
    alignItems: 'center',
    gap: spacing.md,
  },
  linha: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secao: {
    gap: spacing.md,
  },
});
