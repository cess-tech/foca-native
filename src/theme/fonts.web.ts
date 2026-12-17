import { type FontFamilyDefinition, useFonts } from 'expo-font';

import { fontFamily } from './tokens';

// As fontes da marca no navegador (pnpm web, só para desenvolver). O plugin expo-font do
// app.config.ts embute as fontes só no build do Android e do iOS; aqui elas são carregadas na
// abertura do app, com os mesmos nomes, arquivos e pesos. Arquivo ou peso novo entra nos dois
// lugares (aqui e em FONTES, no app.config.ts).
const FAMILIAS: FontFamilyDefinition[] = [
  {
    fontFamily: fontFamily.display,
    fontDefinitions: [
      { path: require('@/assets/fonts/uncage-regular.ttf'), weight: 400 },
      { path: require('@/assets/fonts/uncage-bold.ttf'), weight: 700 },
    ],
  },
  {
    fontFamily: fontFamily.body,
    fontDefinitions: [
      { path: require('@/assets/fonts/mozilla-text-regular.ttf'), weight: 400 },
      { path: require('@/assets/fonts/mozilla-text-medium.ttf'), weight: 500 },
      { path: require('@/assets/fonts/mozilla-text-semibold.ttf'), weight: 600 },
      { path: require('@/assets/fonts/mozilla-text-bold.ttf'), weight: 700 },
    ],
  },
];

export function useFontsReady(): boolean {
  const [carregadas, erro] = useFonts(FAMILIAS);
  // Se uma fonte falhar, o app abre mesmo assim, com a fonte do sistema: melhor do que a tela em
  // branco. O Expo já mostra o erro no console do navegador.
  return carregadas || erro !== null;
}
