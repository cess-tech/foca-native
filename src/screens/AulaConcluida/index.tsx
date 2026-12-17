import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Mascot } from '@/components/Mascot';
import { Dialog } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { useSession } from '@/features/auth';
import {
  ofereceCertificadoAoConcluir,
  ultimoMinuto,
  useAcessoQuery,
  useCursoQuery,
} from '@/features/aulas';
import { radius, spacing, useTheme } from '@/theme';

// O "Mandou bem!" (design 14), por cima da tela do curso, a cada aula concluída (decisão do
// Miguel de 16/12/2026). O convite para o certificado, com o prazo do servidor, só aparece
// quando ele está à venda e a pessoa ainda não tem. "Solicitar certificado" troca o modal pelo
// sheet de compra (só de interface nesta fase).
export function AulaConcluidaScreen() {
  const { t } = useTranslation(['aulas']);
  const theme = useTheme();
  const router = useRouter();
  const { id, numero } = useLocalSearchParams<{ id: string; numero: string }>();
  const { session } = useSession();
  const curso = useCursoQuery(id);
  const acesso = useAcessoQuery(session?.user.id ?? '', id);

  const nome = curso.data?.nome ?? '';
  const horas = curso.data?.cargaHoraria ?? null;
  const oferece = acesso.data ? ofereceCertificadoAoConcluir(acesso.data) : false;
  const prazo = acesso.data?.certificadoAteEm ?? null;

  const fechar = () => router.back();

  return (
    <Dialog onClose={fechar} onDismiss={fechar} testID="aula-concluida">
      <View style={styles.selo}>
        <Badge
          label={t('aulas:mandouBem.aulaConcluida', { numero })}
          tone="successSoft"
          icon="checkmark"
          size="lg"
        />
      </View>
      <View style={[styles.palco, { backgroundColor: theme.colors.cta }]}>
        <Mascot pose={oferece ? 'certificado' : 'graduacao'} size={180} />
      </View>
      <Text variant="display" style={styles.centro}>
        {t('aulas:mandouBem.titulo')}
      </Text>
      {oferece ? (
        <>
          <Text style={styles.centro} testID="aula-concluida-convite">
            {horas
              ? t('aulas:mandouBem.textoCertificadoHoras', { horas, curso: nome })
              : t('aulas:mandouBem.textoCertificado', { curso: nome })}
          </Text>
          {prazo ? (
            <Text variant="caption" style={styles.centro}>
              {t('aulas:mandouBem.prazo', { quando: ultimoMinuto(prazo) })}
            </Text>
          ) : null}
          <Button
            label={t('aulas:mandouBem.solicitar')}
            onPress={() =>
              router.replace({ pathname: '/comprar-certificado/[id]', params: { id } })
            }
            testID="aula-concluida-solicitar"
          />
        </>
      ) : (
        <Text style={styles.centro}>{t('aulas:mandouBem.texto', { curso: nome })}</Text>
      )}
      <Button
        label={t('aulas:mandouBem.continuar')}
        variant="ghost"
        onPress={fechar}
        testID="aula-concluida-continuar"
      />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  selo: {
    alignItems: 'center',
  },
  palco: {
    alignItems: 'center',
    borderRadius: radius.xl,
    overflow: 'hidden',
    paddingTop: spacing.sm,
  },
  centro: {
    textAlign: 'center',
  },
});
