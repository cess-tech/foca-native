import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { type ColorName, fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

import type { Aula } from '../api';
import { diaMes } from '../utils';

export type AulaItemProps = {
  aula: Aula;
  numero: number;
  // A aula que está no player.
  atual: boolean;
  onPress: () => void;
  testID: string;
};

type Visual = { fundo: ColorName; borda: ColorName; circulo: ColorName; icone: ColorName };

const VISUAIS: Record<'concluida' | 'atual' | 'aberta' | 'fechada', Visual> = {
  concluida: {
    fundo: 'background',
    borda: 'borderInfo',
    circulo: 'successStrong',
    icone: 'onPrimary',
  },
  atual: { fundo: 'surfaceWarningSoft', borda: 'cta', circulo: 'cta', icone: 'onCta' },
  aberta: { fundo: 'background', borda: 'borderInfo', circulo: 'background', icone: 'iconMuted' },
  fechada: { fundo: 'surfaceMuted', borda: 'border', circulo: 'surfaceMuted', icone: 'iconMuted' },
};

// Uma aula na lista do curso (design 10): concluída, assistindo agora, aberta ou ainda fechada
// (com o dia em que abre, vindo do servidor). A fechada não aceita toque.
export function AulaItem({ aula, numero, atual, onPress, testID }: AulaItemProps) {
  const { t } = useTranslation(['aulas']);
  const theme = useTheme();
  const situacao = atual
    ? 'atual'
    : !aula.liberada
      ? 'fechada'
      : aula.concluida
        ? 'concluida'
        : 'aberta';
  const visual = VISUAIS[situacao];

  let legenda: string | null = null;
  let corLegenda: ColorName = 'textMuted';
  if (situacao === 'atual') {
    legenda = t('aulas:assistindoAgora');
    corLegenda = 'warning';
  } else if (situacao === 'concluida') {
    legenda = t('aulas:aula.concluida');
    corLegenda = 'successStrong';
  } else if (situacao === 'fechada') {
    legenda = aula.abreEm
      ? t('aulas:aula.liberaDia', { data: diaMes(aula.abreEm) })
      : t('aulas:aula.bloqueada');
  }

  const icone =
    situacao === 'concluida'
      ? 'checkmark'
      : situacao === 'fechada'
        ? 'lock-closed-outline'
        : 'play';
  const rotulo = t('aulas:aula.numero', { numero });

  return (
    <Pressable
      onPress={onPress}
      disabled={!aula.liberada || atual}
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !aula.liberada, selected: atual }}
      accessibilityLabel={[rotulo, aula.nome, legenda].filter(Boolean).join(', ')}
      style={({ pressed }) => [
        styles.linha,
        { backgroundColor: theme.colors[visual.fundo], borderColor: theme.colors[visual.borda] },
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.circulo,
          { backgroundColor: theme.colors[visual.circulo] },
          situacao === 'aberta' && { borderWidth: 1.5, borderColor: theme.colors.iconMuted },
        ]}
      >
        <Icon name={icone} size={18} color={visual.icone} />
      </View>
      <View style={styles.textos}>
        <Text variant="label" style={styles.numero}>
          {rotulo}
        </Text>
        <Text color="textStrong" style={styles.nome}>
          {aula.nome}
        </Text>
        {legenda ? (
          <Text color={corLegenda} style={styles.legenda}>
            {legenda}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.xl,
  },
  circulo: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: 2,
  },
  numero: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  nome: {
    fontWeight: fontWeight.bold,
  },
  legenda: {
    fontWeight: fontWeight.semibold,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
