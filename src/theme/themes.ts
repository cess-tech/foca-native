import type { TextStyle } from 'react-native';

import { fontFamily, fontSize, fontWeight, lineHeight, palette } from './tokens';

// Os nomes de uso das cores. Componente pede "primary" ou "danger", nunca "marinho" ou "vermelho":
// assim o tema escuro troca os valores sem mexer nos componentes.
export type ColorName =
  | 'background'
  | 'surface'
  | 'surfaceMuted'
  | 'surfaceInfo'
  | 'surfaceSuccess'
  | 'surfaceWarning'
  | 'surfaceWarningSoft'
  | 'surfaceDanger'
  | 'surfaceAccent'
  | 'text'
  | 'textStrong'
  | 'textMuted'
  | 'link'
  | 'border'
  | 'borderInfo'
  | 'borderStrong'
  | 'iconMuted'
  | 'primary'
  | 'primaryStrong'
  | 'onPrimary'
  | 'cta'
  | 'onCta'
  | 'contrast'
  | 'onContrast'
  | 'highlight'
  | 'danger'
  | 'onSurfaceDanger'
  | 'warning'
  | 'success'
  | 'successStrong'
  | 'onSurfaceSuccess'
  | 'scrim';

// display: chamadas em caixa alta com a Uncage. heading: títulos de seção e de tela. label: rótulos
// de campo, de botão e de seção em caixa alta.
export type TextVariant =
  'display' | 'title' | 'heading' | 'subtitle' | 'body' | 'label' | 'caption';

export type Theme = {
  colors: Record<ColorName, string>;
  // Cada variante de texto já vem com a cor dela; o componente Text pode trocar a cor.
  text: Record<TextVariant, TextStyle>;
};

// Monta um tema a partir das cores de uso. Os dois temas saem daqui com as mesmas variantes de
// texto (fonte, tamanho e peso): só as cores mudam.
function createTheme(colors: Theme['colors']): Theme {
  return {
    colors,
    text: {
      display: {
        fontFamily: fontFamily.display,
        fontSize: fontSize.display,
        lineHeight: lineHeight.display,
        fontWeight: fontWeight.bold,
        color: colors.textStrong,
      },
      title: {
        fontFamily: fontFamily.body,
        fontSize: fontSize['3xl'],
        lineHeight: lineHeight['3xl'],
        fontWeight: fontWeight.bold,
        color: colors.textStrong,
      },
      heading: {
        fontFamily: fontFamily.body,
        fontSize: fontSize.xl,
        lineHeight: lineHeight.xl,
        fontWeight: fontWeight.bold,
        color: colors.textStrong,
      },
      subtitle: {
        fontFamily: fontFamily.body,
        fontSize: fontSize.lg,
        lineHeight: lineHeight.lg,
        fontWeight: fontWeight.semibold,
        color: colors.textStrong,
      },
      body: {
        fontFamily: fontFamily.body,
        fontSize: fontSize.md,
        lineHeight: lineHeight.md,
        fontWeight: fontWeight.regular,
        color: colors.text,
      },
      label: {
        fontFamily: fontFamily.body,
        fontSize: fontSize.sm,
        lineHeight: lineHeight.sm,
        fontWeight: fontWeight.semibold,
        color: colors.textMuted,
      },
      caption: {
        fontFamily: fontFamily.body,
        fontSize: fontSize.sm,
        lineHeight: lineHeight.sm,
        fontWeight: fontWeight.regular,
        color: colors.textMuted,
      },
    },
  };
}

const lightColors: Theme['colors'] = {
  background: palette.white,
  // Cartões, balões da mascote e a opção escolhida.
  surface: palette.lavandaClara,
  // Chips não escolhidos, abas (Aulas/Materiais) e fundos apagados.
  surfaceMuted: palette.nevoa,
  // Faixas claras da marca ("Só quero dar uma olhada", cartões dos certificados).
  surfaceInfo: palette.gelo,
  // Faixas de sucesso ("Concluir aula", "Aula concluída", "Certificado confirmado").
  surfaceSuccess: palette.menta,
  // Destaques em creme: cartão do certificado de 40 h e fundo dos ícones das opções.
  surfaceWarning: palette.creme,
  // A aula que está tocando agora.
  surfaceWarningSoft: palette.cremeClaro,
  // Prazos e "Oferta só agora".
  surfaceDanger: palette.rosa,
  // Cartões de documentos.
  surfaceAccent: palette.lilas,
  text: palette.gray800,
  // Títulos, no marinho mais escuro do design.
  textStrong: palette.marinhoEscuro,
  textMuted: palette.gray600,
  link: palette.verdeMarEscuro,
  border: palette.gray200,
  // Borda dos campos e das faixas claras.
  borderInfo: palette.mentaBorda,
  // Borda dos botões e das opções escolhidas.
  borderStrong: palette.marinho,
  // Opção não escolhida (círculo vazio, caixa vazia).
  iconMuted: palette.lavanda,
  primary: palette.marinho,
  // Botões escuros (Entrar, Solicitar certificado, Emitir).
  primaryStrong: palette.marinhoEscuro,
  onPrimary: palette.white,
  // Botões de compra.
  cta: palette.amarelo,
  onCta: palette.marinhoEscuro,
  // Botão "Continuar com a Apple" (as regras da Apple pedem o preto).
  contrast: palette.black,
  onContrast: palette.white,
  // Selos "Novo" e o FLIX do FocaFlix.
  highlight: palette.magenta,
  // Avisos e confirmações, com as mesmas cores do foca-app (--danger, --warning e --success).
  danger: palette.vermelho,
  onSurfaceDanger: palette.vinho,
  warning: palette.laranja,
  success: palette.verdeMar,
  // Aula concluída e selos "Curso comprado".
  successStrong: palette.verdeSelo,
  onSurfaceSuccess: palette.verdeEscuro,
  // Véu atrás dos modais.
  scrim: palette.veu,
};

// O tema em uso: o app é claro (docs/estrutura.md, seção 5).
export const lightTheme = createTheme(lightColors);

// MODELO DO MODO ESCURO
// - Este tema ainda não é usado: o useTheme() (index.ts) devolve sempre o claro. Ligar o modo
//   escuro é outro passo, descrito na seção 5 do docs/estrutura.md.
const darkColors: Theme['colors'] = {
  background: '', // claro: palette.white, o fundo das telas
  surface: '', // claro: palette.lavandaClara, os cartões e balões
  surfaceMuted: '', // claro: palette.nevoa, os chips e abas apagados
  surfaceInfo: '', // claro: palette.gelo, as faixas claras da marca
  surfaceSuccess: '', // claro: palette.menta, as faixas de sucesso
  surfaceWarning: '', // claro: palette.creme, o cartão do certificado
  surfaceWarningSoft: '', // claro: palette.cremeClaro, a aula atual
  surfaceDanger: '', // claro: palette.rosa, os prazos
  surfaceAccent: '', // claro: palette.lilas, os documentos
  text: '', // claro: palette.gray800, o texto corrido
  textStrong: '', // claro: palette.marinhoEscuro, os títulos
  textMuted: '', // claro: palette.gray600, o texto secundário
  link: '', // claro: palette.verdeMarEscuro, os links
  border: '', // claro: palette.gray200, as bordas e divisórias
  borderInfo: '', // claro: palette.mentaBorda, a borda dos campos
  borderStrong: '', // claro: palette.marinho, a borda das opções escolhidas
  iconMuted: '', // claro: palette.lavanda, a opção não escolhida
  primary: '', // claro: palette.marinho, o botão principal
  primaryStrong: '', // claro: palette.marinhoEscuro, os botões escuros
  onPrimary: '', // claro: palette.white, o texto sobre o primary
  cta: '', // claro: palette.amarelo, os botões de compra
  onCta: '', // claro: palette.marinhoEscuro, o texto sobre o cta
  contrast: '', // claro: palette.black, o botão da Apple
  onContrast: '', // claro: palette.white, o texto sobre o contrast
  highlight: '', // claro: palette.magenta, os selos "Novo"
  danger: '', // claro: palette.vermelho, os erros
  onSurfaceDanger: '', // claro: palette.vinho, o texto dos prazos
  warning: '', // claro: palette.laranja, os avisos
  success: '', // claro: palette.verdeMar, as confirmações
  successStrong: '', // claro: palette.verdeSelo, a aula concluída
  onSurfaceSuccess: '', // claro: palette.verdeEscuro, o texto nas faixas de sucesso
  scrim: '', // claro: palette.veu, o véu atrás dos modais
};

export const darkTheme = createTheme(darkColors);
