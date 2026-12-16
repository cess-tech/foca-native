import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Mascot } from '@/components/Mascot';
import { Text } from '@/components/Text';
import { spacing } from '@/theme';

import { useSession } from '../session';

// O que o visitante vê numa área que pede conta (certificados, notificações, perfil): o convite
// para entrar. O botão sai do modo visitante, e as rotas protegidas levam à entrada.
export function AccountRequired({ testID = 'conta-necessaria' }: { testID?: string }) {
  const { t } = useTranslation(['auth']);
  const { leaveGuest } = useSession();
  return (
    <View style={styles.container} testID={testID}>
      <Mascot pose="celular" size={160} />
      <Text variant="heading" style={styles.centro}>
        {t('auth:visitante.titulo')}
      </Text>
      <Text color="textMuted" style={styles.centro}>
        {t('auth:visitante.texto')}
      </Text>
      <Button
        label={t('auth:visitante.entrar')}
        onPress={leaveGuest}
        testID={`${testID}-entrar`}
        style={styles.botao}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  centro: {
    textAlign: 'center',
  },
  botao: {
    alignSelf: 'stretch',
  },
});
