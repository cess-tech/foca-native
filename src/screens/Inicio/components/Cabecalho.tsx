import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import { useAvatarUrlQuery, usePerfilQuery } from '@/features/perfil';
import { fontFamily, fontSize, opacity, spacing } from '@/theme';

// O topo da Início: o símbolo do CESS com "FOCA CURSOS" e, à direita, a foto da pessoa (abre o
// Perfil) ou, para o visitante, o botão Entrar.
export function Cabecalho() {
  const { t } = useTranslation(['catalogo']);
  const router = useRouter();
  const { session, isGuest, leaveGuest } = useSession();
  const perfil = usePerfilQuery(session?.user.id ?? null);
  const avatar = useAvatarUrlQuery(perfil.data?.avatarPath ?? null);
  const nome = perfil.data?.nome || session?.user.email || '';

  return (
    <View style={styles.linha}>
      <View style={styles.marca}>
        <Image
          source={require('@/assets/images/marca/cess-symbol-gold.png')}
          style={styles.simbolo}
          contentFit="contain"
          accessible={false}
        />
        <Text color="textStrong" style={styles.nome} accessibilityRole="header">
          {t('catalogo:marca')}
        </Text>
      </View>
      {isGuest ? (
        <Button
          label={t('catalogo:entrar')}
          variant="secondary"
          size="sm"
          onPress={leaveGuest}
          testID="inicio-entrar"
        />
      ) : (
        <Pressable
          onPress={() => router.push('/perfil')}
          accessibilityRole="button"
          accessibilityLabel={t('catalogo:abrirPerfil')}
          testID="inicio-avatar"
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Avatar name={nome} uri={avatar.data} size={48} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  simbolo: {
    width: 40,
    height: 40,
  },
  nome: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.xl,
    letterSpacing: 1,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
