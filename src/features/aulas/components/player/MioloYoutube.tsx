import { forwardRef, useImperativeHandle, useRef } from 'react';
import YoutubeIframe, { type YoutubeIframeRef } from 'react-native-youtube-iframe';

import type { EstadoPlayer, MioloProps, MioloRef } from './tipos';

// O miolo do YouTube: a IFrame API oficial dentro de um WebView (react-native-youtube-iframe).
// As escolhas vêm do foca-mobile (componentes/player/MioloYoutube.tsx):
// - useLocalHTML + baseUrlOverride no site do Foca: a página do player nasce com essa origem, e
//   o YouTube recebe um Referer válido. Sem isso ele responde "Erro 153" (lição do app iOS). E o
//   player não passa por uma página de terceiros (o padrão da lib é um HTML no GitHub do autor);
// - controls: false: os controles são os nossos (PlayerFoca). O que o YouTube ainda desenha
//   (título com o link, logo, cartão da pausa) fica visível e tocável, como pedem os Termos;
// - rel: false, iv_load_policy 3 (sem anotações) e preventFullScreen (a tela cheia é nossa).
const ORIGEM_DO_PLAYER = 'https://foca-app-e2a.pages.dev/';

const ESTADOS: Record<string, EstadoPlayer> = {
  unstarted: 'inicial',
  buffering: 'carregando',
  playing: 'tocando',
  paused: 'pausado',
  ended: 'terminado',
  'video cued': 'inicial',
};

export const MioloYoutube = forwardRef<MioloRef, MioloProps>(function MioloYoutube(
  { videoId, tocando, volume, mudo, largura, altura, aoEstado, aoPronto, aoErro },
  ref,
) {
  const youtube = useRef<YoutubeIframeRef | null>(null);

  useImperativeHandle(ref, () => ({
    tempoAtual: () => youtube.current?.getCurrentTime() ?? Promise.resolve(0),
    duracao: () => youtube.current?.getDuration() ?? Promise.resolve(0),
    irPara: (segundos) => youtube.current?.seekTo(segundos, true),
  }));

  return (
    <YoutubeIframe
      ref={youtube}
      videoId={videoId}
      height={altura}
      width={largura}
      play={tocando}
      volume={volume}
      mute={mudo}
      useLocalHTML
      baseUrlOverride={ORIGEM_DO_PLAYER}
      // Alguns Androids ignoram o "tocar" da API sem um toque dentro do WebView; a lib troca o
      // user agent para destravar.
      forceAndroidAutoplay
      initialPlayerParams={{
        controls: false,
        rel: false,
        preventFullScreen: true,
        iv_load_policy: 3,
      }}
      webViewProps={{
        androidLayerType: 'hardware',
        allowsFullscreenVideo: false,
        onRenderProcessGone: () => aoErro?.('render_process_gone'),
      }}
      onReady={aoPronto}
      onError={(erro: string) => aoErro?.(String(erro))}
      onChangeState={(estado: string) => aoEstado(ESTADOS[estado] ?? 'inicial')}
    />
  );
});
