import { Image, type ImageStyle } from 'expo-image';
import type { StyleProp } from 'react-native';

// A mascote do Foca (a foca de moletom verde com o logo do CESS), nas artes do novo design.
// Todas ficam em assets/images/mascote/, quadradas (1080x1080, fundo transparente).
// A pose com o cronômetro (cartão do tempo da semana) ainda não tem arte: entra aqui quando o
// arquivo chegar.
const POSES = {
  acenando: require('@/assets/images/mascote/foca-acenando.png'),
  bravo: require('@/assets/images/mascote/foca-bravo.png'),
  celular: require('@/assets/images/mascote/foca-celular.png'),
  certificado: require('@/assets/images/mascote/foca-certificado.png'),
  controle: require('@/assets/images/mascote/foca-controle.png'),
  duvida: require('@/assets/images/mascote/foca-duvida.png'),
  graduacao: require('@/assets/images/mascote/foca-graduacao.png'),
  lendo: require('@/assets/images/mascote/foca-lendo.png'),
  lista: require('@/assets/images/mascote/foca-lista.png'),
  triste: require('@/assets/images/mascote/foca-triste.png'),
} as const;

export type MascotPose = keyof typeof POSES;

export const MASCOT_POSES = Object.keys(POSES) as MascotPose[];

export type MascotProps = {
  pose: MascotPose;
  // Lado do quadrado da arte.
  size: number;
  style?: StyleProp<ImageStyle>;
  testID?: string;
};

// A mascote é decoração: o leitor de tela pula a imagem.
export function Mascot({ pose, size, style, testID }: MascotProps) {
  return (
    <Image
      source={POSES[pose]}
      style={[{ width: size, height: size }, style]}
      contentFit="contain"
      testID={testID}
      accessible={false}
    />
  );
}
