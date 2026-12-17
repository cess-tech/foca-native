// Por que existe: o player do YouTube roda numa página da web dentro de um WebView, que não existe
// no Jest. Esta imitação desenha uma View e guarda as props do último player, para o teste fazer o
// vídeo "terminar" (ultimoPlayer.onChangeState('ended')) e conferir o id do vídeo.
import { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';

type Props = {
  videoId: string;
  play?: boolean;
  onReady?: () => void;
  onChangeState?: (estado: string) => void;
  onError?: (erro: string) => void;
};

export type YoutubeIframeRef = {
  getCurrentTime: () => Promise<number>;
  getDuration: () => Promise<number>;
  seekTo: (segundos: number, permitirAvanco: boolean) => void;
};

export const ultimoPlayer: { props: Props | null } = { props: null };

const YoutubeIframe = forwardRef<YoutubeIframeRef, Props>(function YoutubeIframe(props, ref) {
  ultimoPlayer.props = props;
  useImperativeHandle(ref, () => ({
    getCurrentTime: () => Promise.resolve(0),
    getDuration: () => Promise.resolve(0),
    seekTo: () => undefined,
  }));
  return <View testID={`youtube-${props.videoId}`} />;
});

export default YoutubeIframe;
