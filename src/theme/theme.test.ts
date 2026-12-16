import { DefaultTheme } from 'expo-router';

import { darkTheme, lightTheme, navigationTheme, palette, useTheme } from './index';

describe('tema', () => {
  it('guarda a paleta oficial do CESS com os nomes do foca-app (docs/estrutura.md, seção 5)', () => {
    expect(palette).toMatchObject({
      gelo: '#edfffc',
      marinho: '#2f346a',
      amarelo: '#fac66d',
      verdeMar: '#25798f',
      magenta: '#b13e6f',
      vermelho: '#b12c47',
      laranja: '#ec8e5d',
      white: '#ffffff',
    });
  });

  it('dá os nomes de uso combinados: fundo branco, primária marinho, CTA amarelo e perigo vermelho', () => {
    expect(lightTheme.colors).toMatchObject({
      background: palette.white,
      primary: palette.marinho,
      cta: palette.amarelo,
      danger: palette.vermelho,
      warning: palette.laranja,
      success: palette.verdeMar,
    });
  });

  it('segue o novo design: títulos e botões escuros no marinho escuro, Apple no preto', () => {
    expect(lightTheme.colors).toMatchObject({
      textStrong: palette.marinhoEscuro,
      primaryStrong: palette.marinhoEscuro,
      onCta: palette.marinhoEscuro,
      contrast: palette.black,
      highlight: palette.magenta,
    });
  });

  it('usa a Uncage só no display e a Mozilla Text no resto', () => {
    expect(lightTheme.text.display.fontFamily).toBe('UNCAGE');
    for (const variante of ['title', 'heading', 'subtitle', 'body', 'label', 'caption'] as const) {
      expect(lightTheme.text[variante].fontFamily).toBe('Mozilla Text');
    }
  });

  it('usa só valores da paleta nas cores do tema', () => {
    const daPaleta: string[] = Object.values(palette);
    for (const cor of Object.values(lightTheme.colors)) {
      expect(daPaleta).toContain(cor);
    }
  });

  it('useTheme devolve o tema claro', () => {
    expect(useTheme()).toBe(lightTheme);
  });

  describe('modelo do modo escuro', () => {
    it('tem os mesmos nomes de uso do tema claro', () => {
      expect(Object.keys(darkTheme.colors).sort()).toEqual(Object.keys(lightTheme.colors).sort());
    });

    it('só aceita cor da paleta ou vazio (cor ainda a escolher)', () => {
      const permitidas: string[] = ['', ...Object.values(palette)];
      for (const cor of Object.values(darkTheme.colors)) {
        expect(permitidas).toContain(cor);
      }
    });

    it('monta o texto como o tema claro, trocando só as cores', () => {
      const { color: _corClara, ...tituloClaro } = lightTheme.text.title;
      const { color: corEscura, ...tituloEscuro } = darkTheme.text.title;
      expect(tituloEscuro).toEqual(tituloClaro);
      expect(corEscura).toBe(darkTheme.colors.textStrong);
      expect(darkTheme.text.body.color).toBe(darkTheme.colors.text);
      expect(darkTheme.text.caption.color).toBe(darkTheme.colors.textMuted);
    });
  });

  it('monta o tema de navegação com as cores do tema e mantém as fontes do Expo Router', () => {
    expect(navigationTheme.colors.primary).toBe(palette.marinho);
    expect(navigationTheme.colors.background).toBe(palette.white);
    expect(navigationTheme.fonts).toBe(DefaultTheme.fonts);
    expect(navigationTheme.dark).toBe(false);
  });
});
