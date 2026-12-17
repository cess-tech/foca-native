import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ErrorView } from '@/components/ErrorView';
import { Icon } from '@/components/Icon';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { Text } from '@/components/Text';
import { AccountRequired, useSession } from '@/features/auth';
import {
  type Aula,
  aulaAtual,
  CartaoCertificado,
  CartaoCurso,
  certificadoDoCurso,
  MaterialItem,
  numeroDaAula,
  proximaAula,
  registrarSemEsperar,
  useAcessoQuery,
  useAulasQuery,
  useConcluirAulaMutation,
  useCursoQuery,
  useMateriaisQuery,
} from '@/features/aulas';
import {
  certificadoErrorKey,
  faltaIdentidade,
  useSolicitarPeloPlanoMutation,
} from '@/features/certificados';
import { opacity, spacing } from '@/theme';

import { AreaDoPlayer } from './components/AreaDoPlayer';
import { ListaDeAulas } from './components/ListaDeAulas';
import { Recomendados } from './components/Recomendados';

type Aba = 'aulas' | 'materiais';

// A tela do curso (design 10): o player, a aula atual com "Concluir aula", o cartão do curso, o
// certificado, as abas Aulas e Materiais e os recomendados. Assistir pede conta: o visitante vê
// o convite para entrar.
export function CursoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session, isGuest } = useSession();

  if (isGuest || !session) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="curso">
        <Voltar />
        <AccountRequired />
      </Screen>
    );
  }
  return <CursoComConta conteudoId={id} usuarioId={session.user.id} />;
}

function Voltar() {
  const { t } = useTranslation(['aulas']);
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={t('aulas:voltar')}
      testID="curso-voltar"
      style={({ pressed }) => [styles.voltar, pressed && styles.pressed]}
    >
      <Icon name="chevron-back" size={20} />
      <Text variant="subtitle">{t('aulas:voltar')}</Text>
    </Pressable>
  );
}

type CursoComContaProps = { conteudoId: string; usuarioId: string };

function CursoComConta({ conteudoId, usuarioId }: CursoComContaProps) {
  const { t } = useTranslation(['aulas', 'certificados', 'errors']);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const curso = useCursoQuery(conteudoId);
  const acesso = useAcessoQuery(usuarioId, conteudoId);
  const aulas = useAulasQuery(usuarioId, conteudoId);
  const materiais = useMateriaisQuery(usuarioId, conteudoId);
  const concluir = useConcluirAulaMutation(usuarioId, conteudoId);
  const emitir = useSolicitarPeloPlanoMutation();
  const [escolhidaId, setEscolhidaId] = useState<string | null>(null);
  const [aba, setAba] = useState<Aba>('aulas');

  const lista = aulas.data ?? [];
  const atual = aulaAtual(lista, escolhidaId);
  const podeAssistir = acesso.data?.temAcesso === true && acesso.data.emBreve === false;

  // As medidas do Painel, como no PWA: o curso aberto e cada aula que entra no player.
  useEffect(() => {
    registrarSemEsperar('curso_aberto', conteudoId);
  }, [conteudoId]);
  const atualId = atual?.id ?? null;
  useEffect(() => {
    if (podeAssistir && atualId) registrarSemEsperar('aula_iniciada', atualId);
  }, [podeAssistir, atualId]);

  if (curso.isPending || acesso.isPending || aulas.isPending) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="curso">
        <Voltar />
        <Loading testID="curso-carregando" />
      </Screen>
    );
  }
  const falha = curso.error ?? acesso.error ?? aulas.error;
  if (falha) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="curso">
        <Voltar />
        <ErrorView
          error={falha}
          onRetry={() => {
            void curso.refetch();
            void acesso.refetch();
            void aulas.refetch();
          }}
          testID="curso-erro"
        />
      </Screen>
    );
  }
  if (!curso.data || !acesso.data) {
    return (
      <Screen edges={['top', 'left', 'right']} testID="curso">
        <Voltar />
        <Text color="textMuted" testID="curso-nao-encontrado">
          {t('aulas:naoEncontrado')}
        </Text>
      </Screen>
    );
  }

  const dadosCurso = curso.data;
  const dadosAcesso = acesso.data;
  const certificado = certificadoDoCurso(dadosAcesso);
  // O botão do certificado, pelo que o servidor disse: já tem (vai à aba), emite pelo plano
  // (emissão de verdade, com o "Certificado confirmado") ou compra (o sheet só de interface).
  const aoCertificado = () => {
    if (certificado === 'tem') {
      router.navigate('/certificados');
    } else if (certificado === 'pelo_plano') {
      emitir.mutate(conteudoId, {
        onSuccess: () =>
          router.push({ pathname: '/certificado-confirmado', params: { id: conteudoId } }),
        onError: (error) => {
          if (faltaIdentidade(error)) router.push('/dados-conta');
        },
      });
    } else {
      router.push({ pathname: '/comprar-certificado/[id]', params: { id: conteudoId } });
    }
  };

  const marcarConcluida = (aula: Aula) => {
    const seguinte = proximaAula(lista, aula.id);
    concluir.mutate(aula.id, {
      onSuccess: () => {
        if (seguinte) setEscolhidaId(seguinte.id);
        router.push({
          pathname: '/aula-concluida',
          params: { id: conteudoId, numero: String(numeroDaAula(lista, aula.id)) },
        });
      },
    });
  };
  // O vídeo terminou: conclui a aula (com o "Mandou bem!") ou, se já estava concluída, segue.
  const aoTerminar = () => {
    if (!atual) return;
    if (!atual.concluida) {
      marcarConcluida(atual);
      return;
    }
    const seguinte = proximaAula(lista, atual.id);
    if (seguinte) setEscolhidaId(seguinte.id);
  };
  const verOpcoes = () =>
    router.push({
      pathname: dadosCurso.tipo === 'congresso' ? '/congresso/[id]' : '/curso-sem-turma/[id]',
      params: { id: conteudoId },
    });

  return (
    <Screen edges={['top', 'left', 'right']} contentStyle={styles.semMargem} testID="curso">
      <ScrollView
        testID="curso-conteudo"
        contentContainerStyle={[styles.rolagem, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <Voltar />
        <AreaDoPlayer
          acesso={dadosAcesso}
          aula={podeAssistir ? atual : null}
          aoTerminar={aoTerminar}
          aoVerOpcoes={verOpcoes}
        />

        {podeAssistir && atual ? (
          <View style={styles.atual}>
            <View style={styles.atualTextos}>
              <Text variant="label" style={styles.rotulo}>
                {`${t('aulas:aulaDe', { numero: numeroDaAula(lista, atual.id), total: lista.length })} · ${t('aulas:assistindoAgora')}`}
              </Text>
              <Text variant="subtitle" testID="curso-aula-atual">
                {atual.nome}
              </Text>
            </View>
            <Button
              label={atual.concluida ? t('aulas:aulaConcluida') : t('aulas:concluirAula')}
              variant="soft"
              size="sm"
              icon="checkmark"
              disabled={atual.concluida}
              loading={concluir.isPending}
              onPress={() => marcarConcluida(atual)}
              testID="curso-concluir"
            />
          </View>
        ) : null}
        {concluir.isError ? (
          <Text color="danger" accessibilityRole="alert" testID="curso-concluir-erro">
            {t('aulas:concluirErro')}
          </Text>
        ) : null}
        {emitir.isError ? (
          <Text color="danger" accessibilityRole="alert" testID="curso-emitir-erro">
            {t(certificadoErrorKey(emitir.error))}
          </Text>
        ) : null}

        <CartaoCurso
          curso={dadosCurso}
          acesso={dadosAcesso}
          aulas={lista}
          aulaAtualId={podeAssistir ? atualId : null}
        />

        {certificado ? (
          <CartaoCertificado
            estado={certificado}
            cargaHoraria={dadosCurso.cargaHoraria}
            certificadoAteEm={dadosAcesso.certificadoAteEm}
            formato="compacto"
            onPress={aoCertificado}
            carregando={emitir.isPending}
            testID="curso-certificado"
          />
        ) : null}

        <SegmentedTabs
          options={[
            { key: 'aulas', label: t('aulas:abas.aulas') },
            { key: 'materiais', label: t('aulas:abas.materiais') },
          ]}
          value={aba}
          onChange={setAba}
          testID="curso-abas"
        />

        {aba === 'aulas' ? (
          <ListaDeAulas
            aulas={lista}
            emModulos={dadosCurso.emModulos}
            aulaAtualId={podeAssistir ? atualId : null}
            aoEscolher={(aula) => setEscolhidaId(aula.id)}
          />
        ) : (
          <View style={styles.lista} testID="curso-materiais">
            {materiais.isPending ? <Loading testID="curso-materiais-carregando" /> : null}
            {materiais.isError ? (
              <ErrorView
                error={materiais.error}
                onRetry={() => void materiais.refetch()}
                testID="curso-materiais-erro"
              />
            ) : null}
            {materiais.data?.length === 0 ? (
              <Text color="textMuted">{t('aulas:material.semMateriais')}</Text>
            ) : null}
            {materiais.data?.map((material) => (
              <MaterialItem
                key={material.id}
                material={material}
                testID={`curso-material-${material.id}`}
              />
            ))}
          </View>
        )}

        {certificado === 'comprar' ? (
          <View style={styles.lista}>
            <CartaoCertificado
              estado={certificado}
              cargaHoraria={dadosCurso.cargaHoraria}
              certificadoAteEm={dadosAcesso.certificadoAteEm}
              formato="destaque"
              onPress={aoCertificado}
              carregando={emitir.isPending}
              testID="curso-certificado-destaque"
            />
            <Text variant="caption">{t('aulas:certificado.aviso')}</Text>
          </View>
        ) : null}

        <Recomendados
          usuarioId={usuarioId}
          conteudoId={conteudoId}
          categoriaId={dadosCurso.categoriaId}
          categoriaNome={dadosCurso.categoriaNome}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  semMargem: {
    padding: 0,
  },
  rolagem: {
    gap: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  voltar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: opacity.pressed,
  },
  atual: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  atualTextos: {
    flex: 1,
    gap: 2,
  },
  rotulo: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  lista: {
    gap: spacing.md,
  },
});
