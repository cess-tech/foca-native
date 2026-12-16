import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { fontWeight, useTheme } from '@/theme';

import { Text } from './Text';

export type AvatarProps = {
  // Nome da pessoa: dá as iniciais e o nome lido pelo leitor de tela.
  name: string;
  // Foto, quando houver (URL já pronta para exibir).
  uri?: string | null;
  size?: number;
  testID?: string;
};

// As iniciais: a primeira letra do primeiro e do último nome ("Sabrina Nunes" → "SN").
export function initialsOf(name: string): string {
  const partes = name.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) {
    return '';
  }
  const primeira = partes[0]?.[0] ?? '';
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : '';
  return (primeira + ultima).toLocaleUpperCase('pt-BR');
}

// Círculo com a foto ou com as iniciais da pessoa.
export function Avatar({ name, uri, size = 48, testID }: AvatarProps) {
  const theme = useTheme();
  const forma = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={forma}
        testID={testID}
        accessibilityLabel={name}
        contentFit="cover"
      />
    );
  }
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={name}
      style={[styles.circulo, forma, { backgroundColor: theme.colors.highlight }]}
    >
      <Text color="onPrimary" style={[styles.iniciais, { fontSize: size * 0.38 }]}>
        {initialsOf(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circulo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iniciais: {
    fontWeight: fontWeight.bold,
    lineHeight: undefined,
  },
});
