# Como rodar o foca-native

Do zero até o app aberto no celular ou no emulador. A estrutura do projeto está em
[`estrutura.md`](estrutura.md).

## 1. Pré-requisitos

| O quê | Para quê | Como |
|---|---|---|
| **Git** | Baixar o projeto e commitar | https://git-scm.com |
| **Node 26** | Rodar tudo | https://nodejs.org (a versão do projeto está no `.nvmrc`; o EAS usa a 26.14.0, fixada no `eas.json`) |
| **pnpm** | Gerenciador de pacotes do projeto (nunca npm, yarn ou bun) | https://pnpm.io/installation. Se a sua versão não for a do projeto (12.28.0, no `package.json`), o pnpm baixa e usa a certa sozinho |
| **Android Studio** (com o JDK que vem nele) | Fazer o build de desenvolvimento Android na sua máquina | Siga a página do Expo: https://docs.expo.dev/get-started/set-up-your-environment/ (escolha Android, "Development build" e "Build locally") |
| **Celular Android ou emulador** | Abrir o app | Celular pelo cabo USB, com a depuração USB ligada, ou um emulador criado no Android Studio |

**iPhone:** o build local do iOS só roda num Mac com Xcode. No Windows, o build do iPhone é pelo EAS,
na nuvem, e isso ainda não foi configurado (depende do Kadu: conta e custo).

**Java:** a documentação do React Native recomenda o JDK 17. Nesta máquina, o JDK 25 que vem no
Android Studio funcionou. Se um build quebrar com erro de Java, o primeiro teste é usar o 17.

## 2. Primeira vez

```bash
git clone https://github.com/cess-tech/foca-native.git
cd foca-native
pnpm install
```

O `pnpm install` também liga a trava do commit (Husky). Se em algum momento o commit não rodar o
lint, ligue de novo com `pnpm exec husky`.

### O `.env.local`

Copie o `.env.example` para `.env.local` e preencha. O `.env.example` diz onde achar cada valor no
painel do Supabase (projeto **foca-dev**):

| Variável | O que é |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | O endereço do projeto (`https://<ref>.supabase.co`) |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | A chave publishable (começa com `sb_publishable_`) |
| `SUPABASE_PROJECT_REF` | Só para o `pnpm gen:types`: o ref do projeto (ou o endereço inteiro) |

O `.env.local` é seu e nunca vai para o git. Não mande os valores no chat nem em arquivo versionado.
Tudo que começa com `EXPO_PUBLIC_` vai dentro do app: só valores públicos por natureza.

## 3. Abrir o app (build de desenvolvimento)

O app usa um **build de desenvolvimento** ("Foca (Dev)"): um app seu, instalado no aparelho, que
carrega o JavaScript do Metro da sua máquina.

1. Ligue o celular pelo cabo (ou abra o emulador) e confira que ele aparece em `adb devices`.
2. Rode:

   ```bash
   pnpm android
   ```

   O primeiro build demora (cerca de 11 minutos num PC de 8 GB). Ele instala o "Foca (Dev)", sobe o
   Metro e abre o app. Deve aparecer a tela de **Diagnóstico**, com a conexão **"Ok (Auth …)"**.

3. Nos outros dias, com o app já instalado, basta subir o Metro e abrir o app:

   ```bash
   pnpm start
   ```

**Quando fazer um build novo:** depois de instalar ou atualizar um pacote com código nativo, ou de
mudar o `app.config.ts` (plugins, fontes, permissões). Pare o Metro e gere a pasta `android/` de
novo antes do build:

```bash
pnpm exec expo prebuild --clean --platform android
pnpm android
```

Se o celular só alcança o Metro pelo cabo (ver "O celular não carrega o app", abaixo), troque o
`pnpm android` por `pnpm android --no-bundler`. Assim ele só compila e instala o app, sem subir
o Metro. Depois siga como de costume: `pnpm start --localhost`, `adb reverse tcp:8081 tcp:8081` e
abra o "Foca (Dev)".

O porquê: o `pnpm android` só gera a pasta `android/` quando ela não existe. Se ela já existe, o
build usa a configuração antiga, sem os plugins e as permissões novas. O app então quebra ao abrir
com `Cannot find native module '…'`. A pasta é gerada e fica fora do git, então apagar e gerar de
novo não perde nada. Mudança só em JavaScript ou TypeScript aparece sozinha no app.

**Expo Go:** não foi testado com este projeto. Use o build de desenvolvimento.

### No navegador (só para desenvolver)

Para testar e programar sem o celular, o app também abre no navegador do computador, com a mesma
recarga na hora: salvou o arquivo, a tela muda. Não precisa de build nem de cabo.

```bash
pnpm web
```

O Metro sobe e abre o app em `http://localhost:8081`. Com o Metro já de pé (`pnpm start`), dá no
mesmo apertar `w` no terminal ou abrir esse endereço. O app fala com o mesmo foca-dev do
`.env.local`. Para ver como no celular, use o modo de aparelho do navegador (F12 e depois
Ctrl+Shift+M).

**Não é a web do aluno.** A web do aluno continua sendo o foca-app (PWA). Esta existe só na
variante de desenvolvimento: nada de `expo export --platform web` nem de publicar.

**O que é diferente no navegador:**

- os sheets (compra, congresso, curso sem turma) abrem como página inteira, e não por cima da tela;
- a tela cheia do player não gira para paisagem;
- o PDF e a imagem do certificado vão para a pasta de downloads, sem a folha de compartilhar;
- a imagem do certificado depende de a Edge `certificado-imagem` aceitar o endereço
  `localhost` (CORS); se ela recusar, aparece o erro na tela;
- a câmera e a galeria do perfil viram o seletor de arquivos do navegador;
- os e-mails de confirmação e de nova senha continuam abrindo o app do celular (`foca-dev://`).

Por isso, o que depende do aparelho (girar a tela, compartilhar, câmera, notificações) se confere
no celular antes de dar a tarefa por pronta.

## 4. Comandos

| Comando | O que faz |
|---|---|
| `pnpm start` | Sobe o Metro |
| `pnpm start --localhost` | Sobe o Metro só para o próprio PC (celular pelo cabo; ver abaixo) |
| `pnpm android` | Build de desenvolvimento, instala e abre no Android |
| `pnpm web` | O app no navegador do computador, só para desenvolver (ver acima) |
| `pnpm check` | Lint + tipos + testes + teste do gatilho da memória. Rode antes de commitar |
| `pnpm lint` / `pnpm lint:fix` | ESLint (com as regras do padrão) / corrige o que der |
| `pnpm typecheck` | Checagem de tipos do TypeScript |
| `pnpm test` / `pnpm test:watch` / `pnpm test:coverage` | Testes (Jest) / reroda ao salvar / com cobertura |
| `pnpm format` / `pnpm format:check` | Prettier em tudo / só confere |
| `pnpm gen:types` | Atualiza `src/types/database.ts` a partir do foca-dev (só lê o banco) |
| `pnpm expo install <pacote>` | Instala pacote na versão compatível com o SDK |
| `pnpm dlx expo-doctor` | Diagnóstico de dependências e configuração |

**`pnpm gen:types`** precisa do `SUPABASE_PROJECT_REF` no `.env.local` e do login do Supabase CLI,
feito uma vez na máquina: `pnpm exec supabase login` (abre o navegador).

**Testes ponta a ponta (Maestro):** ver [`__e2e__/README.md`](../__e2e__/README.md).

## 5. Problemas comuns no Windows

### O `--` nos comandos

Com o pnpm, **não use `--`** para passar opções a um comando do `package.json`. O pnpm repassa o
`--` junto, e o comando pode ignorar o que vem depois sem avisar. Exemplo: `pnpm test -- --watch`
vira `jest -- --watch`, e o Jest responde "No tests found" e sai com sucesso, sem testar nada.

```bash
pnpm test --watch          # certo
pnpm test -- --watch       # errado: a opção não chega ao Jest
```

A exceção é o `pnpm expo install <pacote> -- --save-dev`: ali o `--` é do próprio Expo, que repassa
as opções ao pnpm.

### Finais de linha

O `.gitattributes` faz o Git usar LF (o final de linha do Mac e do Linux) no repositório e na pasta de
trabalho, também no Windows. Se o Prettier acusar arquivos inteiros como alterados logo depois de
baixar o projeto, o Git estava com uma configuração antiga: rode `git add --renormalize .` e confira
com `git status` (não deve sobrar mudança de conteúdo).

Nos scripts do projeto, nada de `>` para gerar arquivo: no PowerShell, o `>` grava em UTF-16, e o
arquivo fica ilegível para as ferramentas. Por isso os scripts são em Node (`scripts/`).

### O hook do commit

- Cada commit roda o lint e o Prettier só nos arquivos do commit (`.husky/pre-commit`). Se falhar,
  o commit não acontece: a mensagem mostra o arquivo e a linha. Corrija, rode `pnpm check` e commite
  de novo.
- O hook também roda quando o commit é feito pelo VS Code.
- Se o commit passar sem rodar o lint, o hook está desligado: `pnpm exec husky` liga de novo.
- Não pule o hook (`--no-verify`): a CI do GitHub confere as mesmas coisas e fica vermelha.

### O pnpm falha com "Acesso negado" ou "concurrent package import did not settle"

O Metro (`pnpm start` ou `pnpm android`) estava rodando. Ele vigia as pastas do `node_modules`, e o
Windows não deixa o pnpm movê-las. Pare o Metro (Ctrl+C no terminal dele) e instale de novo.

### O celular não carrega o app ("Host unreachable" ou "There was a problem loading the project")

O celular não alcança o Metro pelo Wi-Fi. Duas saídas:

1. **Pelo cabo (mais simples):** suba o Metro com `pnpm start --localhost` e ligue o redirecionamento
   da porta pelo cabo com `adb reverse tcp:8081 tcp:8081`. Depois abra o "Foca (Dev)" e escolha o
   servidor `http://localhost:8081` (se não aparecer na lista, digite o endereço à mão). O `pnpm android` já faz o `adb reverse` sozinho; refaça quando
   desconectar o cabo.
2. **Pelo Wi-Fi:** o PC e o celular precisam estar na mesma rede, e o Firewall do Windows precisa
   deixar o Node.js receber conexões na rede privada (Segurança do Windows > Firewall e proteção de
   rede > Permitir um aplicativo pelo firewall > Node.js, marcado em "Privada").
   - **Mesma rede é o mesmo nome de Wi-Fi nos dois.** Redes diferentes podem usar os mesmos
     endereços (192.168.1.x), e aí o celular acha outro aparelho no endereço do PC: "Connection
     refused" ou "Host unreachable". Foi o caso de 16/12/2026: o PC no Wi-Fi "Anderson" e o celular
     no "CESSETEMBRO 5G", cada um com o seu roteador.
   - Suba o Metro sem o `--localhost` (`pnpm start`), que com ele só o próprio PC alcança o Metro.
   - Para conferir com o celular no cabo: `adb shell ip neigh show <IP do PC>` mostra o endereço
     físico (MAC) que o celular acha naquele IP. Ele tem de ser o do Wi-Fi do PC (`getmac /v` ou
     `netsh wlan show interfaces`, "Endereço físico").

### Emulador num PC de 8 GB

O emulador pode travar ou fechar sozinho durante o build. Se for usar:

- feche o que não precisa (navegador com muitas abas, Android Studio aberto à toa);
- inicie com cold boot e a placa de vídeo: no Device Manager do Android Studio, "Cold Boot Now", ou
  `emulator -avd <nome> -no-snapshot-load -gpu host`;
- se travar mesmo assim, use o celular pelo cabo, que é mais leve.
