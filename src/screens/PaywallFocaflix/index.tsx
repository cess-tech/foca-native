import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Dialog } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  catalogoFocaflix,
  FocaflixMarca,
  formatarPreco,
  planoFocaflix,
  useCatalogoQuery,
  usePlanosLojaQuery,
  useRegistrarEventoPopupMutation,
} from '@/features/catalogo';
import { fontWeight, opacity, radius, spacing, useTheme } from '@/theme';

type Beneficio = { titulo: string; texto: string };

// O paywall do FocaFlix (design 13), por cima da tela. Abre pelos botões de assinar ou sozinho,
// quando o servidor manda (popup_focaflix; a Início passa origem=popup). Só o automático
// registra os eventos visto, fechado e clicado, que o servidor usa para contar as aparições
// (docs/portas.md do foca-app). Nesta fase não há compra: Assinar só fecha.
export function PaywallFocaflixScreen() {
  const { t } = useTranslation(['catalogo']);
  const theme = useTheme();
  const router = useRouter();
  const { origem } = useLocalSearchParams<{ origem?: string }>();
  const automatico = origem === 'popup';
  const { session } = useSession();
  const catalogo = useCatalogoQuery(session?.user.id ?? null);
  const planos = usePlanosLojaQuery();
  const { mutate: registrar } = useRegistrarEventoPopupMutation();
  const vistoRegistrado = useRef(false);

  // Um "visto" por abertura: o servidor conta as aparições do dia por ele.
  useEffect(() => {
    if (automatico && !vistoRegistrado.current) {
      vistoRegistrado.current = true;
      registrar('popup_focaflix_visto');
    }
  }, [automatico, registrar]);

  const focaflix = planoFocaflix(planos.data ?? []);
  const capas = catalogoFocaflix(catalogo.data ?? [])
    .flatMap((item) => item.capa ?? [])
    .slice(0, 6);
  const beneficios: Beneficio[] = [
    { titulo: t('catalogo:paywall.beneficio1'), texto: t('catalogo:paywall.beneficio1Texto') },
    { titulo: t('catalogo:paywall.beneficio2'), texto: t('catalogo:paywall.beneficio2Texto') },
    { titulo: t('catalogo:paywall.beneficio3'), texto: t('catalogo:paywall.beneficio3Texto') },
  ];

  const fechar = () => {
    if (automatico) registrar('popup_focaflix_fechado');
    router.back();
  };
  const assinar = () => {
    if (automatico) registrar('popup_focaflix_clicado');
    router.back();
  };

  return (
    <Dialog tone="brand" onClose={fechar} onDismiss={fechar} testID="paywall">
      {capas.length > 0 ? (
        <View
          style={styles.capas}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {capas.map((uri) => (
            <Image key={uri} source={{ uri }} style={styles.capa} contentFit="cover" />
          ))}
        </View>
      ) : null}
      <FocaflixMarca fundo="escuro" tamanho={32} />
      <View style={styles.textos}>
        <Text variant="heading" color="onPrimary">
          {t('catalogo:paywall.titulo')}
        </Text>
        <Text color="onPrimary" style={styles.suave}>
          {focaflix
            ? t('catalogo:paywall.textoPreco', { preco: formatarPreco(focaflix.preco) })
            : t('catalogo:paywall.texto')}
        </Text>
      </View>
      <View style={styles.beneficios}>
        {beneficios.map((beneficio) => (
          <View key={beneficio.titulo} style={styles.beneficio}>
            <View style={[styles.check, { backgroundColor: theme.colors.cta }]}>
              <Icon name="checkmark" size={16} color="onCta" />
            </View>
            <View style={styles.beneficioTextos}>
              <Text color="onPrimary" style={styles.forte}>
                {beneficio.titulo}
              </Text>
              <Text color="onPrimary" style={styles.suave}>
                {beneficio.texto}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <Button
        label={t('catalogo:paywall.assinar')}
        variant="cta"
        onPress={assinar}
        testID="paywall-assinar"
      />
      <Pressable
        onPress={fechar}
        accessibilityRole="button"
        testID="paywall-agora-nao"
        style={({ pressed }) => [styles.agoraNao, pressed && styles.pressed]}
      >
        <Text color="onPrimary" style={styles.forte}>
          {t('catalogo:paywall.agoraNao')}
        </Text>
      </Pressable>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  capas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: -spacing.md,
    marginHorizontal: -spacing.md,
  },
  capa: {
    width: '31%',
    aspectRatio: 3 / 4,
    borderRadius: radius.lg,
  },
  textos: {
    gap: spacing.xs,
  },
  suave: {
    opacity: 0.85,
  },
  beneficios: {
    gap: spacing.md,
  },
  beneficio: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  beneficioTextos: {
    flex: 1,
  },
  forte: {
    fontWeight: fontWeight.bold,
  },
  agoraNao: {
    alignSelf: 'center',
    padding: spacing.sm,
  },
  pressed: {
    opacity: opacity.pressed,
  },
});
