import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { fontSize, fontWeight, radius, spacing, useTheme } from '@/theme';

import { MioloYoutube } from './MioloYoutube';
import type { EstadoPlayer, MioloRef } from './tipos';

// O player das aulas: a camada de controles própria (tocar e pausar, barra de progresso, tempo,
// volume e tela cheia) por cima do miolo do YouTube. Reescrito do PlayerFoca do foca-mobile
// (decisão do Miguel de 16/12/2026).
// Os Termos da API do YouTube pedem que a marca dele fique visível e tocável. A camada cobre só a
// faixa do meio e a barra de baixo à esquerda: o topo (título com o link do vídeo) e o canto de
// baixo à direita (logo do YouTube) ficam livres.
// Tela cheia: um Modal em paisagem (expo-screen-orientation) com um segundo miolo, que retoma do
// mesmo segundo. O WebView não sobrevive à troca de lugar, então o tempo viaja por inicioEm.

const OCULTAR_APOS_MS = 3000;
const RELOGIO_MS = 500;
// Fração do topo que fica para o YouTube (título com o link).
const TOPO_LIVRE = 0.2;
// Largura livre à direita da barra: o logo do YouTube.
const CANTO_LIVRE = 96;
const ALTURA_BARRA = 44;
const LARGURA_VOLUME = 120;

function formatarTempo(segundos: number): string {
  const s = Number.isFinite(segundos) && segundos > 0 ? segundos : 0;
  const minutos = Math.floor(s / 60);
  const resto = Math.floor(s % 60);
  return `${minutos}:${String(resto).padStart(2, '0')}`;
}

export type PlayerFocaProps = {
  videoId: string;
  // Largura do quadro em pé; o padrão é a da janela.
  largura?: number;
  aoTerminar?: () => void;
  aoErro?: (mensagem: string) => void;
  testID: string;
};

export function PlayerFoca(props: PlayerFocaProps) {
  const theme = useTheme();
  const [telaCheia, setTelaCheia] = useState(false);
  // O tempo e se tocava, levados de um quadro para o outro na troca de tela cheia.
  const [retomada, setRetomada] = useState<{ tempo: number; tocava: boolean } | null>(null);

  const trocarTelaCheia = async (entrar: boolean, tempo: number, tocava: boolean) => {
    setRetomada({ tempo, tocava });
    setTelaCheia(entrar);
    try {
      await ScreenOrientation.lockAsync(
        entrar
          ? ScreenOrientation.OrientationLock.LANDSCAPE
          : ScreenOrientation.OrientationLock.PORTRAIT_UP,
      );
    } catch {
      // Aparelho que não gira (ou iPhone com o app só em retrato): o vídeo fica em pé mesmo.
    }
  };

  // Ao sair da tela do curso, o app volta para retrato.
  useEffect(() => {
    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {
        // Sem rotação no aparelho: nada a desfazer.
      });
    };
  }, []);

  return (
    <>
      {telaCheia ? (
        <View style={[styles.reserva, { backgroundColor: theme.colors.contrast }]} />
      ) : (
        <Quadro
          {...props}
          inicioEm={retomada?.tempo}
          autoTocar={retomada?.tocava ?? false}
          telaCheia={false}
          aoTelaCheia={(tempo, tocava) => void trocarTelaCheia(true, tempo, tocava)}
        />
      )}
      <Modal
        visible={telaCheia}
        animationType="fade"
        presentationStyle="fullScreen"
        statusBarTranslucent
        navigationBarTranslucent
        supportedOrientations={['landscape', 'portrait']}
        onRequestClose={() =>
          void trocarTelaCheia(false, retomada?.tempo ?? 0, retomada?.tocava ?? false)
        }
      >
        <StatusBar hidden />
        <View style={[styles.cheia, { backgroundColor: theme.colors.contrast }]}>
          {telaCheia ? (
            <Quadro
              {...props}
              testID={`${props.testID}-cheia`}
              inicioEm={retomada?.tempo}
              autoTocar={retomada?.tocava ?? false}
              telaCheia
              aoTelaCheia={(tempo, tocava) => void trocarTelaCheia(false, tempo, tocava)}
            />
          ) : null}
        </View>
      </Modal>
    </>
  );
}

type QuadroProps = PlayerFocaProps & {
  inicioEm?: number;
  autoTocar: boolean;
  telaCheia: boolean;
  aoTelaCheia: (tempo: number, tocava: boolean) => void;
};

function Quadro({
  videoId,
  largura,
  aoTerminar,
  aoErro,
  testID,
  inicioEm,
  autoTocar,
  telaCheia,
  aoTelaCheia,
}: QuadroProps) {
  const { t } = useTranslation(['aulas']);
  const theme = useTheme();
  const janela = useWindowDimensions();
  const miolo = useRef<MioloRef | null>(null);
  const [tocando, setTocando] = useState(autoTocar);
  const [estado, setEstado] = useState<EstadoPlayer>('inicial');
  const [pronto, setPronto] = useState(false);
  const [tempo, setTempo] = useState(inicioEm ?? 0);
  const [duracao, setDuracao] = useState(0);
  const [volume, setVolume] = useState(100);
  const [mudo, setMudo] = useState(false);
  const [mostrarVolume, setMostrarVolume] = useState(false);
  const [controlesVisiveis, setControlesVisiveis] = useState(true);
  // A largura do trilho, medida na tela, para o toque virar posição no vídeo.
  const [larguraTrilho, setLarguraTrilho] = useState(0);
  const timerOcultar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const terminou = useRef(false);

  // 16:9 em pé; na tela cheia, o maior 16:9 que cabe.
  let w = largura ?? janela.width;
  let h = Math.round((w * 9) / 16);
  if (telaCheia) {
    h = janela.height;
    w = Math.round((h * 16) / 9);
    if (w > janela.width) {
      w = janela.width;
      h = Math.round((w * 9) / 16);
    }
  }

  const agendarOcultar = () => {
    if (timerOcultar.current) clearTimeout(timerOcultar.current);
    timerOcultar.current = setTimeout(() => setControlesVisiveis(false), OCULTAR_APOS_MS);
  };
  const mostrarControles = () => {
    setControlesVisiveis(true);
    agendarOcultar();
  };

  useEffect(
    () => () => {
      if (timerOcultar.current) clearTimeout(timerOcultar.current);
    },
    [],
  );

  // O relógio da barra: a cada meio segundo enquanto toca (o tempo vem do WebView, assíncrono).
  useEffect(() => {
    if (estado !== 'tocando') return;
    let vivo = true;
    const relogio = setInterval(async () => {
      const atual = miolo.current;
      if (!atual) return;
      const [agora, total] = await Promise.all([atual.tempoAtual(), atual.duracao()]);
      if (!vivo) return;
      setTempo(agora);
      if (total > 0) setDuracao(total);
    }, RELOGIO_MS);
    return () => {
      vivo = false;
      clearInterval(relogio);
    };
  }, [estado]);

  const aoEstadoDoMiolo = (novo: EstadoPlayer) => {
    setEstado(novo);
    if (novo === 'tocando') {
      setTocando(true);
      agendarOcultar();
    }
    if (novo === 'pausado') {
      if (timerOcultar.current) clearTimeout(timerOcultar.current);
      setTocando(false);
      setControlesVisiveis(true);
    }
    if (novo === 'terminado' && !terminou.current) {
      if (timerOcultar.current) clearTimeout(timerOcultar.current);
      terminou.current = true;
      setTocando(false);
      setControlesVisiveis(true);
      aoTerminar?.();
    }
  };

  const alternar = () => {
    if (estado === 'terminado') {
      terminou.current = false;
      miolo.current?.irPara(0);
    }
    setTocando((valor) => !valor);
    mostrarControles();
  };

  const larguraBarra = w - CANTO_LIVRE;
  const irPara = (posicaoX: number) => {
    if (!duracao || larguraTrilho === 0) return;
    const proporcao = posicaoX / larguraTrilho;
    const alvo = Math.max(0, Math.min(duracao, proporcao * duracao));
    miolo.current?.irPara(alvo);
    setTempo(alvo);
    mostrarControles();
  };

  // A faixa do meio: entre o topo, que fica com o YouTube, e a barra de baixo.
  const faixa = { top: Math.round(h * TOPO_LIVRE), bottom: ALTURA_BARRA };
  const parte = duracao ? Math.min(1, tempo / duracao) : 0;
  const tocandoOuCarregando = estado === 'tocando' || estado === 'carregando';
  // Antes do primeiro toque, a faixa do meio deixa o toque passar: o botão grande do YouTube é o
  // gesto dentro do WebView que o Android exige para começar a tocar.
  const antesDoPrimeiroToque = estado === 'inicial' && !tocando;
  const iconeVolume =
    mudo || volume === 0 ? 'volume-mute' : volume < 50 ? 'volume-low' : 'volume-high';

  return (
    <View
      testID={testID}
      style={[styles.quadro, { width: w, height: h, backgroundColor: theme.colors.contrast }]}
    >
      <MioloYoutube
        ref={miolo}
        videoId={videoId}
        tocando={tocando}
        volume={volume}
        mudo={mudo}
        largura={w}
        altura={h}
        aoEstado={aoEstadoDoMiolo}
        aoPronto={async () => {
          setPronto(true);
          // Retoma de onde estava (troca de tela cheia), se a posição cabe no vídeo.
          if (inicioEm && inicioEm > 1) {
            const total = (await miolo.current?.duracao()) ?? 0;
            if (total === 0 || inicioEm < total - 5) miolo.current?.irPara(inicioEm);
          }
        }}
        aoErro={aoErro}
      />

      {!pronto ? (
        <View style={styles.carregando} pointerEvents="none">
          <ActivityIndicator color={theme.colors.cta} />
        </View>
      ) : null}

      <Pressable
        pointerEvents={antesDoPrimeiroToque ? 'none' : 'auto'}
        style={[styles.faixaMeio, faixa]}
        onPress={() => (controlesVisiveis ? setControlesVisiveis(false) : mostrarControles())}
        accessibilityRole="button"
        accessibilityLabel={t('aulas:player.mostrarControles')}
      />

      {/* O botão do centro fica por cima da faixa, e não dentro dela: botão dentro de botão é
          HTML inválido no navegador (o clique podia ir para a faixa) e confunde o leitor de
          tela. A caixa deixa passar o toque fora do botão (box-none), e a faixa continua
          escondendo os controles. */}
      {controlesVisiveis && !antesDoPrimeiroToque ? (
        <View pointerEvents="box-none" style={[styles.faixaMeio, faixa]}>
          <Pressable
            onPress={alternar}
            hitSlop={spacing.sm}
            accessibilityRole="button"
            accessibilityLabel={
              tocandoOuCarregando ? t('aulas:player.pausar') : t('aulas:player.tocar')
            }
            testID={`${testID}-alternar`}
            style={[styles.botaoCentro, { backgroundColor: theme.colors.cta }]}
          >
            <Icon
              name={estado === 'terminado' ? 'refresh' : tocandoOuCarregando ? 'pause' : 'play'}
              size={30}
              color="onCta"
            />
          </Pressable>
        </View>
      ) : null}

      {controlesVisiveis ? (
        <View style={[styles.barra, { width: larguraBarra, backgroundColor: theme.colors.scrim }]}>
          <Pressable
            onPress={alternar}
            hitSlop={spacing.sm}
            accessibilityRole="button"
            accessibilityLabel={
              tocandoOuCarregando ? t('aulas:player.pausar') : t('aulas:player.tocar')
            }
          >
            <Icon name={tocandoOuCarregando ? 'pause' : 'play'} size={20} color="onPrimary" />
          </Pressable>
          <Pressable
            style={styles.trilho}
            onLayout={(evento) => setLarguraTrilho(evento.nativeEvent.layout.width)}
            onPress={(evento) => irPara(evento.nativeEvent.locationX)}
            accessibilityRole="adjustable"
            accessibilityLabel={t('aulas:player.posicao')}
          >
            <View style={[styles.trilhoFundo, { backgroundColor: theme.colors.iconMuted }]} />
            <View
              style={[
                styles.trilhoCheio,
                { width: `${parte * 100}%`, backgroundColor: theme.colors.cta },
              ]}
            />
            <View
              style={[
                styles.bolinha,
                { left: `${parte * 100}%`, backgroundColor: theme.colors.cta },
              ]}
            />
          </Pressable>
          <Text color="onPrimary" style={styles.tempo}>
            {`${formatarTempo(tempo)} / ${formatarTempo(duracao)}`}
          </Text>
          <Pressable
            onPress={() => setMostrarVolume((valor) => !valor)}
            onLongPress={() => setMudo((valor) => !valor)}
            hitSlop={spacing.sm}
            accessibilityRole="button"
            accessibilityLabel={t('aulas:player.volume')}
          >
            <Icon name={iconeVolume} size={20} color="onPrimary" />
          </Pressable>
          <Pressable
            onPress={async () => aoTelaCheia((await miolo.current?.tempoAtual()) ?? tempo, tocando)}
            hitSlop={spacing.sm}
            accessibilityRole="button"
            accessibilityLabel={
              telaCheia ? t('aulas:player.sairTelaCheia') : t('aulas:player.telaCheia')
            }
            testID={`${testID}-tela-cheia`}
          >
            <Icon name={telaCheia ? 'contract' : 'expand'} size={20} color="onPrimary" />
          </Pressable>
        </View>
      ) : null}

      {controlesVisiveis && mostrarVolume ? (
        <View style={[styles.volume, { backgroundColor: theme.colors.scrim }]}>
          <Pressable
            onPress={() => setMudo((valor) => !valor)}
            hitSlop={spacing.sm}
            accessibilityRole="button"
            accessibilityLabel={t('aulas:player.mudo')}
          >
            <Icon name={mudo ? 'volume-mute' : 'volume-high'} size={18} color="onPrimary" />
          </Pressable>
          <Pressable
            style={styles.volumeTrilho}
            onPress={(evento) => {
              setMudo(false);
              const proporcao = evento.nativeEvent.locationX / LARGURA_VOLUME;
              setVolume(Math.round(Math.max(0, Math.min(1, proporcao)) * 100));
            }}
            accessibilityRole="adjustable"
            accessibilityLabel={t('aulas:player.volume')}
          >
            <View style={[styles.trilhoFundo, { backgroundColor: theme.colors.iconMuted }]} />
            <View
              style={[
                styles.trilhoCheio,
                { width: `${mudo ? 0 : volume}%`, backgroundColor: theme.colors.cta },
              ]}
            />
          </Pressable>
          <Text color="onPrimary" style={styles.tempo}>
            {String(mudo ? 0 : volume)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  quadro: {
    overflow: 'hidden',
    alignSelf: 'center',
  },
  reserva: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  cheia: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carregando: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faixaMeio: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoCentro: {
    width: 58,
    height: 58,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  barra: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: ALTURA_BARRA,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderTopRightRadius: radius.lg,
  },
  trilho: {
    flex: 1,
    height: 24,
    justifyContent: 'center',
  },
  trilhoFundo: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    borderRadius: radius.sm,
  },
  trilhoCheio: {
    position: 'absolute',
    left: 0,
    height: 4,
    borderRadius: radius.sm,
  },
  bolinha: {
    position: 'absolute',
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: radius.full,
  },
  tempo: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    fontVariant: ['tabular-nums'],
  },
  volume: {
    position: 'absolute',
    left: spacing.md,
    bottom: ALTURA_BARRA + spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  volumeTrilho: {
    width: LARGURA_VOLUME,
    height: 24,
    justifyContent: 'center',
  },
});
