import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { Mascot, type MascotPose } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { spacing } from '@/theme';

export type AuthFrameProps = {
  title: string;
  subtitle?: string;
  pose?: MascotPose;
  children: ReactNode;
  testID: string;
};

// A moldura das telas de conta (criar conta, esqueci a senha, nova senha): a foca, o título e o
// formulário, com o teclado empurrando o conteúdo para cima.
export function AuthFrame({
  title,
  subtitle,
  pose = 'acenando',
  children,
  testID,
}: AuthFrameProps) {
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen scroll testID={testID} contentStyle={styles.conteudo}>
        <View style={styles.topo}>
          <Mascot pose={pose} size={120} />
          <Text variant="title" style={styles.centro}>
            {title}
          </Text>
          {subtitle ? (
            <Text color="textMuted" style={styles.centro}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {children}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  conteudo: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  topo: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  centro: {
    textAlign: 'center',
  },
});
