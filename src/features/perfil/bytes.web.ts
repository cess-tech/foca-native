import type * as NoCelular from './bytes';

// Os bytes da foto no navegador (pnpm web, só para desenvolver). O expo-file-system não funciona
// na web; lá a foto editada é um endereço blob: ou data:, que o fetch lê.
export const lerBytes: typeof NoCelular.lerBytes = async (uri) => {
  const resposta = await fetch(uri);
  return resposta.arrayBuffer();
};
