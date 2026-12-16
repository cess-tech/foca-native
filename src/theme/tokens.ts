// Os valores brutos do visual (docs/estrutura.md, seção 5). Componente não usa a paleta direto:
// usa os nomes de uso do tema (themes.ts) pelo useTheme(). Espaçamento, raio, fonte e sombra
// podem ser usados direto daqui.

// Paleta oficial do CESS, com os mesmos nomes e a mesma ordem do foca-app
// (_referencia/cores.css): os 7 tons da marca.
export const palette = {
  gelo: '#edfffc',
  marinho: '#2f346a',
  amarelo: '#fac66d',
  verdeMar: '#25798f',
  magenta: '#b13e6f',
  vermelho: '#b12c47',
  laranja: '#ec8e5d',
  white: '#ffffff',
  // Os cinzas também vêm do foca-app: gray300 é a borda dos campos (--borda-input), gray500 o
  // texto apagado (--neutral-500) e gray800 o texto corrido (--text-body).
  gray300: '#cbcdda',
  gray500: '#6f7a86',
  gray800: '#353a52',
  black: '#000000',
  // Tons do novo design (PDF "Foca — Telas principais", 14/12/2026), tirados das telas. Os nomes
  // seguem o foca-mobile quando o tom já existia lá (menta, creme).
  // Marinho mais escuro: títulos e botões escuros (Entrar, Solicitar certificado, Emitir).
  marinhoEscuro: '#1c2a52',
  // Fundo dos cartões e balões (lavanda bem clara) e dos chips apagados e das abas (névoa).
  lavandaClara: '#f5f6fb',
  nevoa: '#eef1f6',
  // Bordas dos cartões e trilho das barras de progresso; o lavanda marca a opção não escolhida.
  gray200: '#d8d8e5',
  lavanda: '#aaacd2',
  // Texto secundário do design (um pouco mais frio que o gray500 do foca-app).
  gray600: '#5a5d73',
  // Faixas de sucesso: fundo menta, borda e texto verde-escuro; verde da aula concluída e do selo.
  menta: '#d6f1ea',
  mentaBorda: '#cbdedd',
  verdeEscuro: '#1f5a47',
  verdeAula: '#507b72',
  verdeSelo: '#21764d',
  // Destaques em creme (cartão do certificado, aula atual) e em rosa (prazo, "Oferta só agora").
  creme: '#fff1d4',
  cremeClaro: '#fff7ea',
  rosa: '#fbe6ec',
  vinho: '#a43b59',
  // Fundo dos cartões de documentos.
  lilas: '#e4e7f8',
  // Links (Esqueci minha senha, ver todos).
  verdeMarEscuro: '#1d6b6e',
  // Véu escuro atrás dos modais.
  veu: 'rgba(28, 42, 82, 0.55)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
} as const;

// Raios do design: campos e botões quadrados (md/lg), cartões (xl) e o topo dos sheets (2xl).
export const radius = {
  sm: 4,
  md: 8,
  lg: 14,
  xl: 20,
  '2xl': 28,
  full: 9999,
} as const;

// Fontes da marca, embutidas no build pelo plugin expo-font (app.config.ts). O nome é o mesmo no
// Android e no iOS, e o fontWeight escolhe o arquivo de cada peso.
// - display: a Uncage, só nas chamadas em caixa alta do design ("VOCÊ CHEGOU!", "MANDOU BEM!").
// - body: a Mozilla Text, em todo o resto (títulos, texto e botões), com os pesos 400 a 700.
export const fontFamily = {
  display: 'UNCAGE',
  body: 'Mozilla Text',
} as const;

// Tamanhos conferidos com as telas do design (em pontos do celular).
export const fontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  display: 34,
} as const;

export const lineHeight = {
  xs: 16,
  sm: 18,
  md: 21,
  lg: 23,
  xl: 26,
  '2xl': 30,
  '3xl': 34,
  display: 38,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

// Sombras no formato boxShadow do React Native (nova arquitetura), iguais no Android e no iOS.
// Os valores são duas sombras do foca-app (src/index.css), em tons do marinho da marca.
export const shadow = {
  sm: '0 1px 3px rgba(27, 31, 68, 0.06)',
  md: '0 4px 14px rgba(47, 52, 106, 0.12)',
  // Barra de abas, sheets e modais, que flutuam sobre a tela (novo design).
  lg: '0 8px 24px rgba(28, 42, 82, 0.16)',
  // O brilho amarelo embaixo dos botões de compra (cta).
  cta: '0 6px 16px rgba(250, 198, 109, 0.45)',
} as const;

export const opacity = {
  pressed: 0.8,
  disabled: 0.5,
} as const;

// Área mínima de toque: 48 no Android (Material) e 44 no iOS (HIG). Vale o maior.
export const touchTarget = 48;
