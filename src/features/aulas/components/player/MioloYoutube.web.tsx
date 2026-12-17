import { forwardRef, useEffect, useEffectEvent, useImperativeHandle, useRef } from 'react';

import type { EstadoPlayer, MioloProps, MioloRef } from './tipos';

// O miolo do YouTube no navegador (pnpm web, só para desenvolver). O do celular
// (MioloYoutube.tsx) roda a IFrame API oficial do YouTube dentro de um WebView, que não existe na
// web. Aqui a mesma IFrame API roda direto na página, com as mesmas opções: sem os controles do
// YouTube (os nossos são os do PlayerFoca), sem vídeos relacionados de outros canais e sem
// anotações. O Metro escolhe este arquivo no navegador pelo final do nome (.web.tsx).
// Referência da API: https://developers.google.com/youtube/iframe_api_reference

// Só a parte da IFrame API que o miolo usa.
type PlayerYoutube = {
  playVideo(): void;
  pauseVideo(): void;
  setVolume(volume: number): void;
  mute(): void;
  unMute(): void;
  setSize(largura: number, altura: number): void;
  seekTo(segundos: number, permitirBuscarNoServidor: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
};

type OpcoesPlayer = {
  videoId: string;
  width: number;
  height: number;
  playerVars: Record<string, string | number>;
  events: {
    onReady: (evento: { target: PlayerYoutube }) => void;
    onStateChange: (evento: { data: number }) => void;
    onError: (evento: { data: number }) => void;
  };
};

type ApiYoutube = {
  Player: new (elemento: HTMLElement, opcoes: OpcoesPlayer) => PlayerYoutube;
};

type JanelaComYoutube = Window & {
  YT?: Partial<ApiYoutube>;
  onYouTubeIframeAPIReady?: () => void;
};

// Os números do evento onStateChange da IFrame API.
const ESTADOS: Record<number, EstadoPlayer> = {
  [-1]: 'inicial',
  0: 'terminado',
  1: 'tocando',
  2: 'pausado',
  3: 'carregando',
  5: 'inicial',
};

// O script da API entra na página uma vez só, e todos os players esperam por ele.
let carregandoApi: Promise<ApiYoutube> | null = null;

function carregarApi(): Promise<ApiYoutube> {
  const janela = window as JanelaComYoutube;
  const pronta = janela.YT?.Player;
  if (pronta) return Promise.resolve({ Player: pronta });
  carregandoApi ??= new Promise((resolve, reject) => {
    // A API avisa que terminou de carregar chamando esta função global.
    const anterior = janela.onYouTubeIframeAPIReady;
    janela.onYouTubeIframeAPIReady = () => {
      anterior?.();
      const Player = janela.YT?.Player;
      if (Player) resolve({ Player });
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      carregandoApi = null;
      reject(new Error('iframe_api'));
    };
    document.head.appendChild(script);
  });
  return carregandoApi;
}

export const MioloYoutube = forwardRef<MioloRef, MioloProps>(function MioloYoutube(
  { videoId, tocando, volume, mudo, largura, altura, aoEstado, aoPronto, aoErro },
  ref,
) {
  // A caixa é do React; o iframe, da API. Por isso o iframe nasce numa div criada à mão dentro
  // da caixa: a API troca a div pelo iframe, e o React nunca perde o elemento que desenhou.
  const caixa = useRef<HTMLDivElement | null>(null);
  const player = useRef<PlayerYoutube | null>(null);

  useImperativeHandle(ref, () => ({
    tempoAtual: () => Promise.resolve(player.current?.getCurrentTime() ?? 0),
    duracao: () => Promise.resolve(player.current?.getDuration() ?? 0),
    irPara: (segundos) => player.current?.seekTo(segundos, true),
  }));

  // Os eventos do player leem sempre as props mais novas, sem recriar o player a cada mudança
  // (useEffectEvent, do React).
  const ficouPronto = useEffectEvent((novo: PlayerYoutube) => {
    player.current = novo;
    // O tamanho pode ter mudado entre criar o player e ele ficar pronto (a tela termina de medir
    // a largura depois): sem isto, o vídeo fica menor que o quadro e sobra faixa preta.
    novo.setSize(largura, altura);
    novo.setVolume(volume);
    if (mudo) novo.mute();
    if (tocando) novo.playVideo();
    aoPronto?.();
  });
  const mudouEstado = useEffectEvent((numero: number) => aoEstado(ESTADOS[numero] ?? 'inicial'));
  const falhou = useEffectEvent((motivo: string) => aoErro?.(motivo));
  const criarPlayer = useEffectEvent(
    (api: ApiYoutube, alvo: HTMLElement): PlayerYoutube =>
      new api.Player(alvo, {
        videoId,
        width: largura,
        height: altura,
        playerVars: {
          controls: 0,
          rel: 0,
          iv_load_policy: 3,
          fs: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (evento) => ficouPronto(evento.target),
          onStateChange: (evento) => mudouEstado(evento.data),
          onError: (evento) => falhou(String(evento.data)),
        },
      }),
  );

  // Um player por vídeo: trocar de aula destrói o anterior e cria outro.
  useEffect(() => {
    const elemento = caixa.current;
    if (!elemento) return;
    let ativo = true;
    let atual: PlayerYoutube | null = null;
    const alvo = document.createElement('div');
    elemento.appendChild(alvo);
    carregarApi()
      .then((api) => {
        if (!ativo) return;
        atual = criarPlayer(api, alvo);
      })
      .catch(() => {
        if (ativo) falhou('iframe_api');
      });
    return () => {
      ativo = false;
      player.current = null;
      atual?.destroy();
      elemento.replaceChildren();
    };
  }, [videoId]);

  useEffect(() => {
    if (tocando) player.current?.playVideo();
    else player.current?.pauseVideo();
  }, [tocando]);

  useEffect(() => {
    player.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (mudo) player.current?.mute();
    else player.current?.unMute();
  }, [mudo]);

  useEffect(() => {
    player.current?.setSize(largura, altura);
  }, [largura, altura]);

  return <div ref={caixa} style={{ ...estiloDaCaixa, width: largura, height: altura }} />;
});

// O iframe que a API cria é um elemento "inline", como uma letra numa linha de texto, e ganha um
// espaço embaixo (o da descida das letras). A caixa ficava 4 px mais alta que o quadro, e o clique
// no vídeo rolava o quadro: o vídeo cortava em cima, sobrava uma faixa preta embaixo e a camada de
// controles saía do lugar. Com display flex, o iframe vira bloco e ocupa a caixa exata.
const estiloDaCaixa = { display: 'flex', overflow: 'hidden' } as const;
