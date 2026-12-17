// Por que existe: girar a tela é do aparelho, e o Jest não tem aparelho. Esta imitação aceita os
// pedidos de giro (o player pede paisagem na tela cheia e retrato ao sair) sem fazer nada.
export enum OrientationLock {
  DEFAULT = 0,
  ALL = 1,
  PORTRAIT = 2,
  PORTRAIT_UP = 3,
  PORTRAIT_DOWN = 4,
  LANDSCAPE = 5,
  LANDSCAPE_LEFT = 6,
  LANDSCAPE_RIGHT = 7,
}

export const lockAsync = jest.fn(() => Promise.resolve());
export const unlockAsync = jest.fn(() => Promise.resolve());
