import { StyleSheet } from 'react-native';

import { Text } from '@/components/Text';
import { fontFamily, fontSize, fontWeight, type ColorName } from '@/theme';

export type FocaflixMarcaProps = {
  // 'escuro': sobre o marinho (FOCA branco, FLIX amarelo). 'claro': sobre o branco (FOCA marinho,
  // FLIX magenta).
  fundo: 'escuro' | 'claro';
  tamanho?: number;
};

const CORES: Record<FocaflixMarcaProps['fundo'], { foca: ColorName; flix: ColorName }> = {
  escuro: { foca: 'onPrimary', flix: 'cta' },
  claro: { foca: 'textStrong', flix: 'highlight' },
};

// O nome FOCAFLIX em duas cores, como no design. É texto (a fonte da marca), não imagem: o
// leitor de tela lê "FOCAFLIX".
export function FocaflixMarca({ fundo, tamanho = fontSize['2xl'] }: FocaflixMarcaProps) {
  const cores = CORES[fundo];
  const estilo = { fontSize: tamanho, lineHeight: Math.round(tamanho * 1.15) };
  return (
    <Text color={cores.foca} style={[styles.marca, estilo]} accessibilityLabel="FOCAFLIX">
      FOCA
      <Text color={cores.flix} style={[styles.marca, estilo]}>
        FLIX
      </Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  marca: {
    fontFamily: fontFamily.display,
    fontWeight: fontWeight.bold,
  },
});
