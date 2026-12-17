# AGENTS.md — foca-native

> Memória do projeto: leia inteira antes de qualquer tarefa. **Aqui fica só o que vale para
> qualquer tarefa.** O histórico de cada rodada (o que foi feito, provas e pendências) fica em
> `docs/memoria/`, um arquivo por rodada, com índice em `docs/memoria/README.md`.
> **Rodada nova:** arquivo novo `docs/memoria/AAAA-MM-DD-assunto.md` + uma linha no índice.
> O CLAUDE.md só importa este arquivo; nunca escreva nele. Se aparecer conteúdo lá, o gatilho
> `.claude/hooks/memoria-agents.mjs` traz de volta para cá ao abrir a sessão do Claude Code (na
> main ele só avisa).
> **A fonte da verdade da estrutura é o [`docs/estrutura.md`](docs/estrutura.md).** Se algo aqui
> conflitar com ele, vale o `estrutura.md`: aponte o conflito antes de agir.

## O que é o foca-native

O app nativo do **Foca — Cursos** (Android e iPhone), em React Native com Expo SDK 58, Expo Router
e TypeScript. O servidor é o Supabase (foca-dev e produção). O banco, as Edge Functions e as
migrations ainda moram no **foca-app** (pasta `supabase/` daqui inativa; ver abaixo).

## Como me comportar neste projeto (para o Claude Code)

- **Git é de quem conduz a tarefa:** o Claude edita os arquivos e mostra o que mudou; commit, push,
  merge e PR são da pessoa, com pedido explícito. Nunca direto na `main` ou na `master`.
- **Nada contra banco remoto, EAS ou lojas sem pedido explícito:** nada de `supabase link`,
  `db push`, `functions deploy` ou `start`, nem `eas init`, `build`, `submit` ou `update`. O
  `pnpm gen:types` só lê o foca-dev.
- **Pergunte antes de decidir** regra de negócio, permissão ou comportamento de produto. Desvio do
  `docs/estrutura.md` precisa de autorização.
- **A equipe está aprendendo:** explique o porquê, não só o como, quando introduzir algo novo.
  Prefira a solução padrão da documentação à "esperta".
- **Dependência nova:** diga o que é e por que é necessária antes de instalar.
- **Segredos:** não leia nem imprima o `.env.local`, e não peça chave no chat. Quem preenche é a
  pessoa, a partir do `.env.example`.
- **Antes de dar uma tarefa por concluída:** `pnpm check` verde (lint, tipos e testes).

## O Expo mudou: não confie na memória

O Expo traz mudanças que quebram código a cada SDK: APIs que você lembra podem ter mudado de nome,
de lugar ou sumido. Antes de escrever código que use uma API do Expo, do EAS ou do React Native:

1. Veja a versão principal do pacote `expo` no `package.json`.
2. Consulte a documentação dessa versão: `https://docs.expo.dev/versions/v<versão>.0.0/`.
3. Para o resto, consulte https://docs.expo.dev/llms.txt, um índice de toda a documentação do Expo
   com correções de erros comuns. Siga os links até a página certa; nunca responda de memória.

## Comandos

O gerenciador é o **pnpm** (nunca npm, yarn ou bun).

```bash
pnpm expo install <pacote>   # SEMPRE no lugar de pnpm add: escolhe a versão compatível com o SDK
pnpm expo install --fix      # corrige versões incompatíveis com o SDK
pnpm dlx expo-doctor         # diagnostica dependências e configuração
pnpm start                   # sobe o Metro (servidor de desenvolvimento)
pnpm android                 # build de desenvolvimento no emulador ou celular Android
pnpm web                     # o app no navegador do computador, só para desenvolver
pnpm check                   # lint + tipos + testes (+ teste do gatilho da memória)
pnpm format                  # Prettier em tudo
pnpm gen:types               # tipos do banco (src/types/database.ts), lidos do foca-dev
pnpm dlx eas-cli@latest <comando>   # EAS CLI, no lugar do "eas" dos exemplos da documentação
```

Passo a passo para rodar na máquina: [`docs/como-rodar.md`](docs/como-rodar.md).

## Padrão do foca-native (resumo do `docs/estrutura.md`, seção 9)

### Onde coloco isso?

| Se é…                                                    | Vai em…                                                                       |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Um endereço do app                                       | `src/app/` (arquivo fino, que só importa a tela)                              |
| Uma página inteira                                       | `src/screens/<Tela>/`                                                         |
| Peça que só uma tela usa                                 | `src/screens/<Tela>/components/`                                              |
| Dado ou exibição de um assunto do Foca                   | `src/features/<assunto>/` (`api.ts`, `queries.ts`, `components/`, `index.ts`) |
| Peça visual genérica                                     | `src/components/`                                                             |
| Cor, espaçamento, fonte                                  | `src/theme/`                                                                  |
| Texto que o usuário lê                                   | `src/locale/locales/pt-BR/<namespace>.json`                                   |
| Cliente, cache, log, tratamento de erro                  | `src/lib/`                                                                    |
| Variável de ambiente, versão, plataforma                 | `src/env/`                                                                    |
| Preferência guardada no aparelho                         | `src/storage/`                                                                |
| Tipo usado por várias features, ou gerado do banco       | `src/types/`                                                                  |
| Imagem, ícone, fonte, som                                | `assets/` (nunca Base64)                                                      |
| Mudança no banco                                         | foca-app, enquanto a `supabase/` estiver inativa                              |
| Regra de negócio (preço, acesso, prazo, permissão)       | Servidor (view, RPC ou função), nunca no app                                  |
| Teste de uma peça / de várias partes / no app de verdade | Ao lado dela (`X.test.tsx`) / `__tests__/` / `__e2e__/`                       |
| Correção numa lib de terceiros                           | `patches/` + `.patch.md` (`patches/README.md`)                                |
| Script de manutenção                                     | `scripts/` (Node, nunca bash ou PowerShell)                                   |
| Configuração nativa (permissão, manifest, Info.plist)    | `app.config.ts` ou `plugins/`, nunca `ios/` ou `android/`                     |

### Direção das importações

```text
app ──► screens ──► features ──► components ──► theme · locale · lib · env · storage · types
```

- Cada camada só importa as que estão à direita dela (o ESLint barra o contrário).
- Entre pastas, `@/…`; dentro da mesma pasta, relativo (`./api`).
- Feature de fora só pela porta da frente (`@/features/x`), nunca `@/features/x/api`.
- O cliente do Supabase (`@/lib/supabase`) só é importado dentro de `src/features/`.

### Nomes

- Estrutura e peças genéricas em inglês (`Button`, `logger`, `useTheme`); assuntos do Foca, telas,
  rotas e textos em português, como as tabelas do banco (`features/certificados`,
  `screens/MeusConteudos`). A mistura segue "técnico + negócio": `useCertificadosQuery`.
- Sem acento nem ç em nome de arquivo, pasta ou código. Comentários em português, explicando o porquê.

### Regras de código

- **Servidor primeiro:** a regra de negócio nasce no servidor (tabela, view, RPC ou Edge Function);
  a tela só exibe. O app pode ter helper de apresentação (formatar data, textos, ordenação visual),
  nunca de decisão (liberado ou bloqueado, pode comprar, vigente, saldo).
- **Sem `select('*')`:** sempre as colunas. Cada coluna a mais é tráfego pago.
- **Sem Base64** para embutir imagem, fonte ou qualquer arquivo: arquivo entra em `assets/`.
- **Sem `console.log`** (use o `logger` de `src/lib/logger.ts`) e sem `any`.
- **Nenhum texto solto** na tela (`t()`) e **nenhuma cor, espaçamento ou fonte solta** (tokens do
  `src/theme/`).
- Tela trata os quatro estados (carregando, erro com "Tentar de novo", vazio e conteúdo), com
  `testID` nos elementos que os testes tocam.
- React Compiler ligado: `useMemo` e `useCallback` só com motivo.

## Projeto nativo

- As pastas `android/` e `ios/` são geradas (Continuous Native Generation) e ficam fora do git.
  Nunca crie nem edite essas pastas à mão: configure no `app.config.ts` e em config plugins.
- O Expo Go não tem os módulos nativos do projeto: depois de acrescentar uma biblioteca com código
  nativo, faça um build de desenvolvimento novo (`pnpm android`).
- Prefira os módulos recomendados do Expo a bibliotecas de terceiros.

## Regras permanentes

- **Só pnpm.** O `scripts/so-pnpm.mjs` faz falhar a instalação por outro gerenciador.
- **Patch** (`pnpm patch`) vem primeiro quando corrigir no nosso código exigiria deixar algo fixo
  ou específico demais; nos outros casos, é o último recurso (`patches/README.md`).
- **`supabase/` inativa** até a fase de mudança combinada com o Kadu. A variável do `gen:types` se
  chama `SUPABASE_PROJECT_REF`: com o nome `SUPABASE_PROJECT_ID`, o Supabase CLI trata a pasta
  como ligada ao projeto, como depois de um `supabase link`.
- **Porta que falta no servidor:** a parte da tela que depende dela fica oculta e entra em
  `docs/pendencias-servidor.md` (vira PR no foca-app). O app não copia regra do servidor, nem
  "por enquanto".
- **Pacote novo pela pessoa, no terminal:** o pnpm 12 pergunta antes de instalar as skills que
  vêm em alguns pacotes, e sem terminal (como no Claude Code) a pergunta fica esperando para
  sempre. O Claude passa o comando (`pnpm expo install …` ou `pnpm add …`) e a pessoa roda.
- **Windows:** pare o Metro antes de instalar pacote. Com ele rodando, o pnpm falha com "Acesso
  negado" ou "concurrent package import did not settle".
- **Web só para desenvolver** (Miguel, 16/12/2026): o `pnpm web` abre a variante de
  desenvolvimento no navegador, para testar e programar com a recarga na hora. Não é a web do
  aluno, que continua sendo o foca-app (PWA): nada de `expo export --platform web` nem de publicar.
  Peça que usa módulo sem suporte na web ganha uma versão `X.web.ts` ao lado, com a mesma
  assinatura (`docs/estrutura.md`, seção 9.6). O que só o celular faz (rotação da tela, folha de
  compartilhar, câmera) se confere no celular.
- **Memória:** regra que vale para sempre entra aqui; o registro da rodada, em `docs/memoria/`.

## Onde está o histórico

- `docs/memoria/README.md` lista as rodadas, com o arquivo de cada uma.
- Para achar o que já foi decidido sobre uma área: `grep -ril '<termo>' docs/memoria`.
- Decisões de estrutura, com data e autor: `docs/estrutura.md`, seção 13.
