import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ErrorView } from '@/components/ErrorView';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { OptionCard } from '@/components/OptionCard';
import { SegmentedProgress, type SegmentState } from '@/components/ProgressBar';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { maskPhoneBR, PRIVACY_POLICY_URL, useSession } from '@/features/auth';
import {
  type PerfilTipo,
  isPerfilTipo,
  onlyDigits,
  perfilErrorKey,
  phoneDigitsFromStored,
  toggleArea,
  useAdiarOnboardingMutation,
  useCategoriasQuery,
  useCompletarPerfilMutation,
  usePerfilQuery,
  useRegistrarOnboardingVistoMutation,
} from '@/features/perfil';
import { fontWeight, spacing, useTheme } from '@/theme';

import { BalaoMascote } from './components/BalaoMascote';

const TOTAL_PASSOS = 3;

// O onboarding em 3 passos (designs 2 a 4): estudante ou profissional, áreas de interesse e nome
// com WhatsApp. Quem decide se ele aparece é o servidor (onboarding_deve_mostrar, lido em
// src/app/(app)/_layout.tsx); ao concluir ou pular, o perfil é lido de novo e as rotas
// protegidas levam às abas.
export function OnboardingScreen() {
  const { t } = useTranslation(['perfil', 'errors']);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const perfil = usePerfilQuery(session?.user.id ?? null);
  const categorias = useCategoriasQuery();
  const completar = useCompletarPerfilMutation();
  const adiar = useAdiarOnboardingMutation();
  const registrarVisto = useRegistrarOnboardingVistoMutation();

  const [passo, setPasso] = useState(1);
  const [tipo, setTipo] = useState<PerfilTipo | null>(() =>
    isPerfilTipo(perfil.data?.perfilTipo ?? null) ? (perfil.data?.perfilTipo as PerfilTipo) : null,
  );
  const [areas, setAreas] = useState<string[]>([]);
  const [nome, setNome] = useState(perfil.data?.nome ?? '');
  const [telefone, setTelefone] = useState(() =>
    maskPhoneBR(phoneDigitsFromStored(perfil.data?.telefone ?? null)),
  );

  // Conta para o painel da equipe quantas pessoas viram o onboarding (idempotente no servidor).
  const { mutate: marcarVisto } = registrarVisto;
  useEffect(() => {
    marcarVisto();
  }, [marcarVisto]);

  const segmentos: SegmentState[] = Array.from({ length: TOTAL_PASSOS }, (_, i) =>
    i < passo ? 'done' : 'todo',
  );
  const ocupado = completar.isPending || adiar.isPending;
  const erro = completar.isError
    ? t(perfilErrorKey(completar.error))
    : adiar.isError
      ? t(perfilErrorKey(adiar.error))
      : null;

  function avancar() {
    if (passo < TOTAL_PASSOS) {
      setPasso(passo + 1);
      return;
    }
    if (!tipo) return;
    completar.mutate({
      perfilTipo: tipo,
      categoriaIds: areas,
      nome,
      telefoneDigitos: onlyDigits(telefone),
    });
  }

  const podeAvancar =
    (passo === 1 && tipo !== null) ||
    (passo === 2 && areas.length > 0) ||
    (passo === 3 && nome.trim().length > 0 && onlyDigits(telefone).length > 0);

  const rotuloBotao =
    passo === 1
      ? t('perfil:onboarding.continuar')
      : passo === 2
        ? t('perfil:onboarding.continuarEscolhidas', { count: areas.length })
        : t('perfil:onboarding.comecar');

  return (
    <View
      style={[styles.tela, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}
      testID="onboarding"
    >
      <View style={styles.topo}>
        <View style={styles.linhaTopo}>
          <View style={styles.passo}>
            {passo > 1 ? (
              <IconButton
                icon="chevron-back"
                accessibilityLabel={t('perfil:onboarding.voltar')}
                onPress={() => setPasso(passo - 1)}
                size={20}
                testID="onboarding-voltar"
              />
            ) : null}
            <Text variant="label" style={styles.passoTexto}>
              {t('perfil:onboarding.passo', { atual: passo, total: TOTAL_PASSOS })}
            </Text>
          </View>
          <Button
            label={t('perfil:onboarding.pular')}
            variant="link"
            size="sm"
            onPress={() => adiar.mutate()}
            disabled={ocupado}
            testID="onboarding-pular"
          />
        </View>
        <SegmentedProgress
          segments={segmentos}
          accessibilityLabel={t('perfil:onboarding.passo', { atual: passo, total: TOTAL_PASSOS })}
          testID="onboarding-progresso"
        />
      </View>

      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        {passo === 1 ? (
          <>
            <BalaoMascote
              titulo={t('perfil:onboarding.tipo.titulo')}
              texto={t('perfil:onboarding.tipo.texto')}
            />
            <OptionCard
              title={t('perfil:onboarding.tipo.estudante')}
              description={t('perfil:onboarding.tipo.estudanteTexto')}
              icon="school-outline"
              selected={tipo === 'estudante'}
              onPress={() => setTipo('estudante')}
              testID="onboarding-estudante"
            />
            <OptionCard
              title={t('perfil:onboarding.tipo.profissional')}
              description={t('perfil:onboarding.tipo.profissionalTexto')}
              icon="briefcase-outline"
              selected={tipo === 'profissional'}
              onPress={() => setTipo('profissional')}
              testID="onboarding-profissional"
            />
          </>
        ) : null}

        {passo === 2 ? (
          <>
            <BalaoMascote
              titulo={t('perfil:onboarding.areas.titulo')}
              texto={t('perfil:onboarding.areas.texto')}
            />
            {categorias.isPending ? <Loading testID="onboarding-areas-carregando" /> : null}
            {categorias.isError ? (
              <ErrorView
                error={categorias.error}
                onRetry={() => void categorias.refetch()}
                testID="onboarding-areas-erro"
              />
            ) : null}
            <View style={styles.chips}>
              {categorias.data?.map((categoria) => (
                <Chip
                  key={categoria.id}
                  label={categoria.nome}
                  selected={areas.includes(categoria.id)}
                  showCheck
                  badge={areas[0] === categoria.id ? t('perfil:onboarding.principal') : undefined}
                  onPress={() => setAreas((atuais) => toggleArea(atuais, categoria.id))}
                  testID={`onboarding-area-${categoria.id}`}
                />
              ))}
            </View>
          </>
        ) : null}

        {passo === 3 ? (
          <>
            <BalaoMascote
              titulo={t('perfil:onboarding.dados.titulo')}
              texto={t('perfil:onboarding.dados.texto')}
            />
            <TextField
              label={t('perfil:onboarding.dados.nome')}
              value={nome}
              onChangeText={setNome}
              autoComplete="name"
              textContentType="name"
              testID="onboarding-nome"
            />
            <View style={styles.campo}>
              <TextField
                label={t('perfil:onboarding.dados.whatsapp')}
                placeholder={t('perfil:onboarding.dados.whatsappPlaceholder')}
                value={telefone}
                onChangeText={(valor) => setTelefone(maskPhoneBR(valor))}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                testID="onboarding-whatsapp"
              />
              <Text variant="caption">
                {t('perfil:onboarding.dados.whatsappAjudaInicio')}
                <Text
                  variant="caption"
                  color="link"
                  style={styles.link}
                  accessibilityRole="link"
                  onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)}
                  testID="onboarding-privacidade"
                >
                  {t('perfil:onboarding.dados.whatsappAjudaLink')}
                </Text>
                {t('perfil:onboarding.dados.whatsappAjudaFim')}
              </Text>
            </View>
          </>
        ) : null}

        {erro ? (
          <Text color="danger" accessibilityRole="alert" testID="onboarding-erro">
            {erro}
          </Text>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.rodape,
          { borderTopColor: theme.colors.border, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <Button
          label={rotuloBotao}
          variant="cta"
          onPress={avancar}
          disabled={!podeAvancar || adiar.isPending}
          loading={completar.isPending}
          testID="onboarding-continuar"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
  },
  topo: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  linhaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passoTexto: {
    fontWeight: fontWeight.bold,
  },
  conteudo: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  campo: {
    gap: spacing.sm,
  },
  link: {
    textDecorationLine: 'underline',
  },
  rodape: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
  },
});
