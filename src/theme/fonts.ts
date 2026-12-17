// As fontes da marca no Android e no iOS já vêm embutidas no build, pelo plugin expo-font do
// app.config.ts: estão prontas desde a abertura do app. No navegador vale o fonts.web.ts, que
// carrega os arquivos na abertura (o Metro escolhe o arquivo pelo final do nome).
export function useFontsReady(): boolean {
  return true;
}
