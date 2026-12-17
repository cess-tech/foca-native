import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Countdown } from '@/components/Countdown';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  FocaflixMarca,
  formatarPreco,
  planoFocaflix,
  useCatalogoQuery,
  useOfertaFocaflixQuery,
  usePlanosLojaQuery,
} from '@/features/catalogo';
import { tempoAte } from '@/features/certificados';
import { fontWeight, radius, spacing, useTheme } from '@/theme';

// "Certificado confirmado" (design 15), depois de emitir pelo plano. A contagem vai até o fim das
// aulas da turma que o servidor manda (fim_aulas_em do catálogo) e só aparece se a turma ainda
// está no ar. A oferta do FocaFlix segue a oferta_focaflix, como no resto do app.
export function CertificadoConfirmadoScreen() {
  const { t } = useTranslation(['certificados']);
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSession();
  const usuarioId = session?.user.id ?? null;
  const catalogo = useCatalogoQuery(usuarioId);
  const oferta = useOfertaFocaflixQuery(usuarioId);
  const planos = usePlanosLojaQuery();
  // A hora em que o sheet abriu: o React Compiler não deixa ler o relógio durante o desenho.
  const [agora] = useState(() => Date.now());

  const item = (catalogo.data ?? []).find((conteudo) => conteudo.id === id);
  const restante = item?.fimAulasEm ? tempoAte(item.fimAulasEm, agora) : null;
  const focaflix = oferta.data === true ? planoFocaflix(planos.data ?? []) : null;

  return (
    <Sheet testID="certificado-confirmado">
      <View style={[styles.faixa, { backgroundColor: theme.colors.surfaceSuccess }]}>
        <Icon name="checkmark" size={18} color="onSurfaceSuccess" />
        <Text color="onSurfaceSuccess" style={styles.faixaTexto}>
          {t('certificados:confirmado.titulo')}
        </Text>
      </View>

      {item && restante ? (
        <View
          style={[styles.prazo, { backgroundColor: theme.colors.surfaceWarning }]}
          testID="certificado-confirmado-prazo"
        >
          <Mascot pose="acenando" size={110} />
          <View style={styles.prazoTextos}>
            <Text color="textStrong" style={styles.forte}>
              {t('certificados:confirmado.prazo', { curso: item.nome })}
            </Text>
            <Countdown days={restante.dias} hours={restante.horas} minutes={restante.minutos} />
          </View>
        </View>
      ) : null}

      {focaflix ? (
        <View style={styles.oferta} testID="certificado-confirmado-focaflix">
          <Text variant="heading">{t('certificados:confirmado.focaflixTitulo')}</Text>
          <Text color="textMuted">
            {t('certificados:confirmado.focaflixNo')}
            <FocaflixMarca fundo="claro" tamanho={16} />
            {t('certificados:confirmado.focaflixTextoPreco', {
              preco: formatarPreco(focaflix.preco),
            })}
          </Text>
          <Button
            label={t('certificados:confirmado.assinar')}
            variant="cta"
            onPress={() => router.replace('/focaflix')}
            testID="certificado-confirmado-assinar"
          />
          <Button
            label={t('certificados:confirmado.agoraNao')}
            variant="ghost"
            onPress={() => router.back()}
            testID="certificado-confirmado-agora-nao"
          />
        </View>
      ) : (
        <Button
          label={t('certificados:confirmado.verCertificados')}
          onPress={() => router.navigate('/certificados')}
          testID="certificado-confirmado-ver"
        />
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  faixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  faixaTexto: {
    flex: 1,
    fontWeight: fontWeight.bold,
  },
  prazo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.xl,
  },
  prazoTextos: {
    flex: 1,
    gap: spacing.sm,
  },
  forte: {
    fontWeight: fontWeight.bold,
  },
  oferta: {
    gap: spacing.sm,
  },
});
