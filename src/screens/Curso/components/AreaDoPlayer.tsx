import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import {
  type AcessoCurso,
  type Aula,
  diaMes,
  extrairIdYoutube,
  PlayerFoca,
} from '@/features/aulas';
import { radius, shadow, spacing, useTheme } from '@/theme';

export type AreaDoPlayerProps = {
  acesso: AcessoCurso;
  aula: Aula | null;
  aoTerminar: () => void;
  // A turma encerrou: abre as opções para continuar (o sheet do curso sem turma ou do congresso).
  aoVerOpcoes: () => void;
};

// O topo da tela do curso: o player da aula, ou o aviso do servidor (as aulas ainda não
// estrearam, a turma encerrou, a aula não tem vídeo).
export function AreaDoPlayer({ acesso, aula, aoTerminar, aoVerOpcoes }: AreaDoPlayerProps) {
  const { t } = useTranslation(['aulas']);
  const { width } = useWindowDimensions();
  const [erro, setErro] = useState(false);
  // Um player novo a cada "Tentar de novo" (o WebView recomeça do zero).
  const [tentativa, setTentativa] = useState(0);
  const largura = width - spacing.xl * 2;

  if (acesso.tela === 'encerrado') {
    return (
      <Aviso
        icone="hourglass-outline"
        titulo={t('aulas:fechado.encerradoTitulo')}
        testID="curso-encerrado"
      >
        <Text color="onPrimary" style={styles.centro}>
          {t('aulas:fechado.encerradoTexto')}
        </Text>
        <Button
          label={t('aulas:fechado.verOpcoes')}
          variant="cta"
          size="sm"
          onPress={aoVerOpcoes}
          testID="curso-ver-opcoes"
        />
      </Aviso>
    );
  }

  if (acesso.emBreve) {
    const dia = acesso.dataSemanaAula ? diaMes(acesso.dataSemanaAula) : null;
    return (
      <Aviso
        icone="lock-closed-outline"
        titulo={t('aulas:fechado.estreiaTitulo')}
        testID="curso-em-breve"
      >
        {dia ? (
          <Text color="onPrimary">
            {acesso.ehReabertura
              ? t('aulas:curso.reabre', { data: dia })
              : t('aulas:curso.estreia', { data: dia })}
          </Text>
        ) : null}
      </Aviso>
    );
  }

  if (!aula) {
    return (
      <Aviso icone="film-outline" titulo={t('aulas:aula.semAulas')} testID="curso-sem-aulas" />
    );
  }

  const videoId = extrairIdYoutube(aula.link);
  if (!videoId) {
    const link = aula.link;
    return (
      <Aviso
        icone="document-text-outline"
        titulo={link ? aula.nome : t('aulas:player.semVideo')}
        testID="curso-sem-video"
      >
        {link ? (
          <Button
            label={t('aulas:player.abrirConteudo')}
            variant="cta"
            size="sm"
            onPress={() => void Linking.openURL(link)}
            testID="curso-abrir-conteudo"
          />
        ) : null}
      </Aviso>
    );
  }

  if (erro) {
    return (
      <Aviso
        icone="cloud-offline-outline"
        titulo={t('aulas:player.erro')}
        testID="curso-player-erro"
      >
        <Button
          label={t('aulas:player.tentarDeNovo')}
          variant="cta"
          size="sm"
          onPress={() => {
            setErro(false);
            setTentativa((valor) => valor + 1);
          }}
          testID="curso-player-tentar"
        />
      </Aviso>
    );
  }

  return (
    <View style={styles.moldura}>
      <PlayerFoca
        key={`${aula.id}-${tentativa}`}
        videoId={videoId}
        largura={largura}
        aoTerminar={aoTerminar}
        aoErro={() => setErro(true)}
        testID="curso-player"
      />
    </View>
  );
}

type AvisoProps = {
  icone:
    | 'hourglass-outline'
    | 'lock-closed-outline'
    | 'film-outline'
    | 'document-text-outline'
    | 'cloud-offline-outline';
  titulo: string;
  children?: React.ReactNode;
  testID: string;
};

// O quadro do tamanho do vídeo, em marinho, com um aviso no lugar do player.
function Aviso({ icone, titulo, children, testID }: AvisoProps) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      style={[styles.moldura, styles.aviso, { backgroundColor: theme.colors.primary }]}
    >
      <Icon name={icone} size={32} color="cta" />
      <Text variant="subtitle" color="onPrimary" style={styles.centro}>
        {titulo}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  moldura: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    boxShadow: shadow.md,
  },
  aviso: {
    aspectRatio: 16 / 9,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  centro: {
    textAlign: 'center',
  },
});
