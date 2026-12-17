import { useTranslation } from 'react-i18next';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

import type { MaterialDoCurso } from '../api';
import { diaMes, ehBonusDoCertificado } from '../utils';

export type MaterialItemProps = {
  material: MaterialDoCurso;
  testID: string;
};

// Um material do curso (e-book, apostila ou bônus). Liberado: "Abrir" leva ao arquivo. Fechado:
// o motivo do servidor (o dia em que abre ou o bônus que vem com o certificado).
export function MaterialItem({ material, testID }: MaterialItemProps) {
  const { t } = useTranslation(['aulas']);
  const theme = useTheme();
  const abrir = material.liberado && material.link ? material.link : null;

  let situacao: string;
  if (abrir) situacao = t('aulas:material.abrir');
  else if (ehBonusDoCertificado(material)) situacao = t('aulas:material.bonusDoCertificado');
  else if (material.abreEm)
    situacao = t('aulas:material.liberaDia', { data: diaMes(material.abreEm) });
  else situacao = t('aulas:material.bloqueado');

  return (
    <Pressable
      onPress={abrir ? () => void Linking.openURL(abrir) : undefined}
      disabled={!abrir}
      testID={testID}
      accessibilityRole={abrir ? 'link' : undefined}
      accessibilityLabel={`${material.nome}, ${situacao}`}
      style={({ pressed }) => [
        styles.linha,
        { backgroundColor: theme.colors.background, borderColor: theme.colors.borderInfo },
        pressed && styles.pressed,
      ]}
    >
      <Icon
        name={abrir ? 'document-text-outline' : 'lock-closed-outline'}
        size={24}
        color={abrir ? 'textStrong' : 'iconMuted'}
      />
      <Text color="textStrong" style={styles.nome}>
        {material.nome}
      </Text>
      <View>
        <Text color={abrir ? 'link' : 'textMuted'} style={styles.situacao}>
          {situacao}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.xl,
  },
  nome: {
    flex: 1,
    fontWeight: fontWeight.bold,
  },
  situacao: {
    fontWeight: fontWeight.semibold,
    textAlign: 'right',
    maxWidth: 140,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
