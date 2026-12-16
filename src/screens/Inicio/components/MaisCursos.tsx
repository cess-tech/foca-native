import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { radius, spacing } from '@/theme';

export type MaisCursosProps = {
  // Capas que aparecem desfocadas no fundo.
  capas: readonly string[];
  // Quantos cursos o catálogo tem (contados da lista do servidor).
  total: number;
  onVerTodos: () => void;
};

// O fim da Início (design 3): capas desfocadas e o convite para ver o catálogo inteiro.
export function MaisCursos({ capas, total, onVerTodos }: MaisCursosProps) {
  const { t } = useTranslation(['catalogo']);
  return (
    <View style={styles.bloco} testID="inicio-mais">
      <View
        style={styles.capas}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {capas.slice(0, 3).map((uri) => (
          <Image
            key={uri}
            source={{ uri }}
            style={styles.capa}
            blurRadius={18}
            contentFit="cover"
          />
        ))}
      </View>
      <View style={styles.textos}>
        <Text variant="heading" style={styles.centro}>
          {t('catalogo:inicio.maisTitulo')}
        </Text>
        <Text color="textMuted" style={styles.centro}>
          {t('catalogo:inicio.maisTexto', { count: total })}
        </Text>
        <Button
          label={t('catalogo:inicio.verTodosBotao')}
          variant="primary"
          trailingIcon="chevron-forward"
          onPress={onVerTodos}
          testID="inicio-mais-ver-todos"
          style={styles.botao}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloco: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  capas: {
    flexDirection: 'row',
    gap: spacing.md,
    opacity: 0.5,
  },
  capa: {
    flex: 1,
    aspectRatio: 2 / 3,
    borderRadius: radius.lg,
  },
  textos: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  centro: {
    textAlign: 'center',
  },
  botao: {
    marginTop: spacing.sm,
  },
});
