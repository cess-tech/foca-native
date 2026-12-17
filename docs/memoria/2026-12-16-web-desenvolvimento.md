# 16/12/2026 — O app no navegador, só para desenvolver

> Pedido do Miguel depois da Etapa 6 da Fase 01 (commit `2b925e2`): "habilite a opção de abrir o
> expo na versão web", sem trocar o PWA, "unicamente para poder realizar melhor os testes e
> programar as mudanças em tempo real". Rodada principal:
> [2026-12-14-fase-01-telas.md](2026-12-14-fase-01-telas.md).

## O que mudou

- **`app.config.ts`:** a variante de desenvolvimento ganha a web em `platforms`. Preview e produção
  continuam só com iOS e Android, e com elas o `expo start` se recusa a abrir a web
  (`WebSupportProjectPrerequisite` do `@expo/cli`). O teste do `app.config` confere as três.
- **`package.json`:** o script `pnpm web` (`expo start --web`).
- **Sem pacote novo:** `react-dom`, `react-native-web` e `@expo/metro-runtime` (o que a página
  "Develop websites with Expo" pede) já estavam instalados. O `@expo/cli` só exige os dois primeiros.
- **Versões web, ao lado da do celular (`.web.ts`):**
  - `src/storage/kv.web.ts`: as preferências no `localStorage`. O kv-store do expo-sqlite roda na
    web, mas pede o `.wasm` no Metro e os cabeçalhos COOP/COEP, que bloqueiam o iframe do YouTube
    (referência de web do próprio expo-sqlite). A sessão do Supabase já usava o `localStorage` do
    navegador: o `expo-sqlite/localStorage/install` não faz nada na web;
  - `src/theme/fonts.web.ts`: o plugin `expo-font` só embute as fontes no Android e no iOS; na web,
    o `useFonts` com as famílias e os pesos (o layout da raiz espera o `useFontsReady`);
  - `MioloYoutube.web.tsx`: a IFrame API do YouTube direto na página. O `react-native-youtube-iframe`
    pede o `react-native-web-webview` na web, que não está instalado;
  - `features/certificados/arquivos.web.ts`: PDF e imagem para a pasta de downloads. O `nomeDoPdf`
    foi para o `utils.ts`, porque no navegador `./arquivos` é a própria versão web;
  - `features/perfil/bytes.web.ts`: os bytes da foto pelo `fetch`, no lugar do `File` do
    expo-file-system.
- **Dois achados que a web mostrou, corrigidos para todas as plataformas:**
  - o `TabSlot` do `expo-router/ui` vem com `flexShrink: 0`; no navegador a área da aba crescia até
    a altura do conteúdo e a barra de abas sumia para baixo da tela. O layout das abas passa
    `flexShrink: 1` (no celular não muda nada, porque a rolagem não empurra a altura);
  - o topo da Entrada tinha cabeçalho dentro de cabeçalho (a `View` e o pedaço colorido do título).
    No navegador isso é `h1` dentro de `h1`, HTML inválido. Ficou um cabeçalho só.
- **`.claude/launch.json`:** a configuração `web` (Metro na porta 8081, sem abrir o navegador
  sozinho), para o painel de preview do Claude Code.

## Provas

- `pnpm check` verde (ver abaixo os números).
- No navegador do painel, em 375 × 812: a Entrada com as fontes da marca, o modo visitante, a
  Início e a aba Cursos com os dados do foca-dev, o Catálogo FocaFlix, o sheet do curso sem turma e
  a tela "Entre para continuar". A correção da barra de abas chegou sem recarregar a página (a
  recarga na hora funciona).
- O bundle da web leva as cinco versões `.web` e não leva o `react-native-youtube-iframe` nem o
  `react-native-webview`.
- A IFrame API, com as mesmas opções do miolo, rodou em `localhost`: estados
  -1 → 3 → 1 → 2 (inicial, carregando, tocando, pausado), `getCurrentTime`, `getDuration` e
  `seekTo` funcionando, sem o "Erro 153".

## A máscara do player no navegador (16/12, depois)

O Miguel avisou que a máscara do player não funcionava direito e entrou com uma conta de teste no
navegador do painel (o Claude não digita senha). Três defeitos, corrigidos:

- **O quadro rolava 4 px:** o iframe que a IFrame API cria é `inline` e ganha o espaço da descida
  das letras. A caixa ficava com 188 px num quadro de 184, e o clique no vídeo rolava o quadro
  (`scrollTop` 4): vídeo cortado em cima, faixa preta embaixo e a camada fora do lugar. A caixa do
  `MioloYoutube.web.tsx` passou a `display: flex` (o iframe vira bloco) com `overflow: hidden`.
- **O vídeo menor que o quadro:** o tamanho era fixado ao criar o player, antes de a tela terminar
  de medir a largura (iframe de 496 px num quadro de 600). Agora o `onReady` aplica o tamanho de
  novo (`setSize`).
- **Botão dentro de botão:** no `PlayerFoca`, o botão do centro (tocar e pausar) ficava dentro da
  faixa que mostra e esconde os controles. No navegador, isso vira `<button>` dentro de `<button>`,
  e o clique no botão ia para a faixa (pausar pelo centro não funcionava). O botão passou a ficar
  por cima da faixa, numa caixa `box-none`; no celular o comportamento é o mesmo, e o leitor de
  tela deixa de ter um botão dentro do outro.

**Prova:** em 375 × 812, tocar pela barra, mostrar os controles pela faixa e pausar pelo botão do
centro funcionaram, com o quadro sem rolagem (`scrollTop` 0). Na largura do painel (544 px), o
iframe ficou do tamanho exato do quadro (496 × 279).

**Ficou como está (é o YouTube):** no navegador, a tela inicial e a pausa do YouTube de computador
mostram o botão de compartilhar embaixo à esquerda e a pílula "Assista no YouTube" embaixo à
direita, e as duas aparecem por trás das pontas da nossa barra. No celular, o WebView abre o
player do YouTube para celular, que ainda não foi conferido com estas mudanças. Sem decisão do
Miguel, a barra continua como no foca-mobile.

**17/12, o Miguel conferiu:** o app abre certo no celular, mas o player continua igual no
navegador e no celular: a pílula "Assista no YouTube" aparece e a nossa barra fica fora do
centro. As três correções acima ficam (são defeitos reais do navegador), mas não resolveram o que
ele via. Próximo passo, decisão dele: uma branch nova para testar o Video.js na máscara.

O que já se sabe antes do teste (conferido pelo Claude em 17/12):

- O Video.js só toca YouTube com o plugin `videojs-youtube` (última versão 3.0.1, de 26/04/2023).
  O plugin carrega a mesma IFrame API (`https://www.youtube.com/iframe_api`) e cria o mesmo
  `new YT.Player` com `controls: 0` que o `MioloYoutube.web.tsx` já usa. A pílula, o título e o
  compartilhar são desenhados dentro do iframe do YouTube, que é de outro domínio: nenhuma página
  alcança o que está lá dentro, com ou sem Video.js. O Video.js também é só para a web; no celular,
  precisaria de WebView ou de componente DOM do Expo.
- As regras do YouTube para quem incorpora o player ("Required Minimum Functionality", seção
  "Overlays and frames", em https://developers.google.com/youtube/terms/required-minimum-functionality)
  proíbem pôr camadas, molduras ou outros elementos na frente de qualquer parte do player,
  controles incluídos. A máscara do foca-mobile, que o foca-native repete, faz isso. Esconder a
  interface do YouTube de vez só seria possível com o vídeo hospedado fora do YouTube (arquivo ou
  HLS, tocado pelo `expo-video` no celular). Decisão de produto, a levar ao Kadu.

## Não conferido

- Os certificados e a foto do perfil no navegador, com login.
- A Edge `certificado-imagem` aceitar `localhost` (CORS).
- Por que a nossa barra fica fora do centro (relato do Miguel em 17/12, ainda sem print).

## Diferenças da web (também no `docs/como-rodar.md`)

Sheets como página inteira, tela cheia sem girar, downloads no lugar da folha de compartilhar,
seletor de arquivos no lugar da câmera e da galeria, e os links dos e-mails abrindo o app do
celular (`foca-dev://`).
