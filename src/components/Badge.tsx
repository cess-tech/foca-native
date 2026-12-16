import { StyleSheet, View } from 'react-native';

import { type ColorName, fontSize, fontWeight, radius, spacing, useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

// Os tons dos selos do design:
// success: "Curso comprado", "Liberado até…"; successSoft: "Ativo · renova…", "Aula concluída";
// cta: "Principal", "Certificado", "Mais escolhido"; highlight: "Novo";
// danger: "Oferta só agora", "Hoje é o último dia", prazos; neutral: "Aula 2 de 5";
// onMedia: selo branco sobre a capa ("No ar").
export type BadgeTone =
  'success' | 'successSoft' | 'cta' | 'highlight' | 'danger' | 'neutral' | 'onMedia';

export type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
  // lg: os selos maiores, sobre as capas e no topo dos modais.
  size?: 'sm' | 'lg';
  testID?: string;
};

const TONS: Record<BadgeTone, { background: ColorName; text: ColorName }> = {
  success: { background: 'successStrong', text: 'onPrimary' },
  successSoft: { background: 'surfaceSuccess', text: 'onSurfaceSuccess' },
  cta: { background: 'cta', text: 'onCta' },
  highlight: { background: 'highlight', text: 'onPrimary' },
  danger: { background: 'surfaceDanger', text: 'onSurfaceDanger' },
  neutral: { background: 'primaryStrong', text: 'onPrimary' },
  onMedia: { background: 'background', text: 'textStrong' },
};

// Selo: só mostra. O que ele diz (liberado, novo, prazo) vem do servidor.
export function Badge({ label, tone = 'neutral', icon, size = 'sm', testID }: BadgeProps) {
  const theme = useTheme();
  const cores = TONS[tone];
  const grande = size === 'lg';
  return (
    <View
      testID={testID}
      style={[
        styles.base,
        grande ? styles.lg : styles.sm,
        { backgroundColor: theme.colors[cores.background] },
      ]}
    >
      {icon ? <Icon name={icon} size={grande ? 16 : 12} color={cores.text} /> : null}
      <Text color={cores.text} style={[styles.label, grande && styles.labelLg]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    borderRadius: radius.full,
  },
  sm: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  lg: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  label: {
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs + 4,
    fontWeight: fontWeight.bold,
  },
  labelLg: {
    fontSize: fontSize.md,
    lineHeight: fontSize.md + 5,
  },
});
