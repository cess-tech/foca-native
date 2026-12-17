import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBarButton } from '@/components/TabBarButton';
import { radius, shadow, spacing, useTheme } from '@/theme';

// As cinco abas do app, com a barra do design (pílula branca com a aba ativa em marinho).
// Usa as abas personalizáveis do Expo Router (expo-router/ui): o TabTrigger cuida da navegação
// e entrega o isFocused ao TabBarButton.
export default function TabsLayout() {
  const { t } = useTranslation(['common']);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot style={styles.conteudo} />
      <TabList
        style={[
          styles.barra,
          {
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            marginBottom: insets.bottom + spacing.sm,
          },
        ]}
      >
        <TabTrigger name="index" href="/" asChild>
          <TabBarButton icon="home-outline" label={t('common:tabs.inicio')} testID="aba-inicio" />
        </TabTrigger>
        <TabTrigger name="cursos" href="/cursos" asChild>
          <TabBarButton
            icon="play-circle-outline"
            label={t('common:tabs.cursos')}
            testID="aba-cursos"
          />
        </TabTrigger>
        <TabTrigger name="certificados" href="/certificados" asChild>
          <TabBarButton
            icon="ribbon-outline"
            label={t('common:tabs.certificados')}
            testID="aba-certificados"
          />
        </TabTrigger>
        <TabTrigger name="notificacoes" href="/notificacoes" asChild>
          <TabBarButton
            icon="file-tray-outline"
            label={t('common:tabs.notificacoes')}
            testID="aba-notificacoes"
          />
        </TabTrigger>
        <TabTrigger name="perfil" href="/perfil" asChild>
          <TabBarButton icon="person-outline" label={t('common:tabs.perfil')} testID="aba-perfil" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  // O TabSlot vem sem poder encolher (flexShrink 0). No celular não faz diferença, porque a
  // rolagem da tela não empurra a altura dele; no navegador (pnpm web), a área da aba crescia até
  // a altura do conteúdo e empurrava a barra para fora da tela.
  conteudo: {
    flexShrink: 1,
  },
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.full,
    boxShadow: shadow.lg,
  },
});
