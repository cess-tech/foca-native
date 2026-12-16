import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { type ColorName, fontFamily, fontSize, fontWeight, spacing } from '@/theme';

import { Text } from './Text';

export type CountdownProps = {
  days: number;
  hours: number;
  minutes: number;
  color?: ColorName;
  testID?: string;
};

// Mostra dias, horas e minutos em dois dígitos ("02 : 00 : 20"). Só exibe: o prazo vem do
// servidor, e quem chama faz a conta do tempo que falta.
export function Countdown({ days, hours, minutes, color = 'textStrong', testID }: CountdownProps) {
  const { t } = useTranslation(['common']);
  const partes = [
    { valor: days, rotulo: t('common:countdown.days') },
    { valor: hours, rotulo: t('common:countdown.hours') },
    { valor: minutes, rotulo: t('common:countdown.minutes') },
  ];
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={t('common:countdown.accessibility', { days, hours, minutes })}
      style={styles.linha}
    >
      {partes.map((parte, indice) => (
        <View key={parte.rotulo} style={styles.linha}>
          {indice > 0 ? (
            <Text color={color} style={styles.separador}>
              :
            </Text>
          ) : null}
          <View style={styles.parte}>
            <Text color={color} style={styles.numero}>
              {String(Math.max(0, parte.valor)).padStart(2, '0')}
            </Text>
            <Text variant="caption" color={color}>
              {parte.rotulo}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  parte: {
    alignItems: 'center',
  },
  numero: {
    fontFamily: fontFamily.display,
    fontSize: fontSize['3xl'],
    lineHeight: fontSize['3xl'] + 6,
    fontWeight: fontWeight.bold,
  },
  separador: {
    fontFamily: fontFamily.display,
    fontSize: fontSize['2xl'],
    lineHeight: fontSize['3xl'] + 6,
  },
});
