# Estrutura do foca-native

> **O que é este arquivo:** a explicação de cada pasta do foca-native: o que entra, o que não entra e por que a distribuição é esta. É a fonte da verdade do padrão, para pessoas e para o Claude Code (o `AGENTS.md` aponta para cá).
>
> **Status:** v1.1 de 11/12/2026. A v1, de 10/12/2026, foi commitada na Etapa 1 do `docs/prompts/fase-00-esqueleto.md`; os ajustes do Miguel de 11/12 estão na seção 13. Mudou uma regra? Atualize este arquivo no mesmo PR.

## Sumário

1. Resumo em 30 segundos
2. A árvore
3. Por que esta distribuição
4. A raiz do projeto, pasta por pasta
5. Dentro do `src/`, pasta por pasta
6. Banco e servidor: a pasta `supabase/`
7. Variantes do app e ambientes
8. Tecnologias e por que cada uma
9. Regras do padrão
10. Passo a passo: funcionalidade nova
11. O que fica fora deste esqueleto
12. Pendências fora do código
13. Histórico de decisões

## 1. Resumo em 30 segundos

- **Rotas** (`src/app/`) são finas: só ligam um endereço a uma tela.
- **Telas** (`src/screens/`) montam a página com peças das features e dos components.
- **Features** (`src/features/`) guardam um assunto do Foca inteiro: busca de dados, cache, exibição e testes.
- **Components** (`src/components/`) são peças visuais genéricas, que não sabem nada do negócio.
- O resto do `src/` é infraestrutura compartilhada: `theme`, `locale`, `lib`, `env`, `storage` e `types`.
- Fora do `src/` ficam os arquivos binários (`assets/`), os testes que olham de fora (`__tests__/`, `__e2e__/`), a configuração de testes (`jest/`, `__mocks__/`), o banco (`supabase/`, inativa por enquanto), as correções de libs (`patches/`), os scripts (`scripts/`) e a documentação (`docs/`).
- As importações só andam num sentido: `app → screens → features → components → infraestrutura`. O lint barra o caminho contrário.
- Regra de negócio (preço, acesso, prazo, quem pode o quê) mora no servidor. O app busca e exibe.

## 2. A árvore

```text
foca-native/
├── __e2e__/               Testes ponta a ponta (Maestro): o app de verdade num emulador
├── __mocks__/             Imitações de pacotes externos para os testes (o Jest usa sozinho)
├── __tests__/             Testes de integração: várias partes juntas
├── .claude/               Configuração do Claude Code no projeto (plugins e o gatilho da memória)
├── .github/workflows/     Conferência automática em cada PR (lint, tipos, testes)
├── .husky/                Conferência antes de cada commit (só os arquivos alterados)
├── assets/
│   ├── app/               Ícone do app, splash e camadas do ícone adaptativo (usados pelo build)
│   └── fonts/             Arquivos de fonte (.ttf/.otf); por enquanto só o README
├── docs/
│   ├── estrutura.md       Este documento
│   ├── como-rodar.md      Preparar o PC/Mac, configurar o .env.local e abrir o app
│   ├── pendencias-servidor.md  O que as telas esperam do servidor e ainda não existe (PR no foca-app)
│   ├── memoria/           Histórico das rodadas: um .md por rodada + o índice (README.md)
│   └── prompts/           Prompts das fases para o Claude Code, um .md por fase
├── jest/                  Configuração dos testes e utilitários (render com providers)
├── patches/               Correções em libs de terceiros + explicação de cada uma
├── scripts/               Scripts de manutenção em Node (ex.: gerar os tipos do banco)
├── supabase/              Banco e funções do servidor: INATIVA até a fase de mudança
├── src/
│   ├── app/               Rotas (Expo Router): um arquivo = um endereço do app
│   ├── screens/           Telas: uma pasta por tela
│   ├── features/          Assuntos do Foca: dados + exibição + peças próprias + testes
│   ├── components/        Peças visuais genéricas e reutilizáveis
│   ├── theme/             Cores, espaçamentos e tipografia (tokens) + useTheme()
│   ├── locale/            Idiomas: configuração e textos (pt-BR)
│   ├── lib/               Infraestrutura técnica: Supabase, React Query, logger, erros
│   ├── env/               Variáveis de ambiente validadas + informações do app e do aparelho
│   ├── storage/           Dados guardados no aparelho, com tipos
│   └── types/             Tipos compartilhados e tipos gerados do banco
├── AGENTS.md              Memória do projeto para o Claude Code: o que vale para qualquer tarefa
├── CLAUDE.md              Só importa o AGENTS.md (igual ao foca-app)
├── app.config.ts          Configuração do app (nome, IDs, ícones, plugins) por variante
├── eas.json               Perfis de build: development, preview, production
├── eslint.config.js       Lint, incluindo as regras do padrão
├── package.json           Dependências e comandos (pnpm …)
└── pnpm-workspace.yaml    Configurações do pnpm (não é monorepo) e a lista de patches
```

Pastas com regra já definida, mas que só nascem com o primeiro arquivo: `assets/images/`, `assets/icons/`, `jest/mocks/`, `src/lib/hooks/`, `src/state/`, `modules/` e `plugins/` (seções 4 e 5).

## 3. Por que esta distribuição

### 3.1 A referência: o social-app do Bluesky

O social-app do Bluesky é um app grande em React Native e Expo, de código aberto, no ar em iOS, Android e web e mantido por um time profissional. Ele já resolveu em produção os problemas que o Foca vai encontrar: muitas telas, várias pessoas mexendo ao mesmo tempo, idiomas, testes e builds. Por isso serviu de base.

**O que copiamos**

| Do Bluesky | Por quê |
|---|---|
| Raiz com `__tests__`, `__mocks__`, `__e2e__`, `assets`, `docs`, `jest`, `patches` e `scripts` | Cada tipo de arquivo tem um lugar fixo fora do código do app |
| `src/` dividido em `components`, `screens`, `features`, `lib`, `locale`, `env`, `storage` e `types` | Separa o que é peça, o que é página e o que é assunto |
| Tela complexa vira pasta com `components/` próprio | O que só uma tela usa fica com ela |
| Teste ao lado do código e `README.md` dentro da feature grande | Quem mexe na feature acha tudo junto |
| Cada patch com um `.patch.md` explicando o motivo | Ninguém mantém uma correção que não entende |
| pnpm, com `nodeLinker: hoisted` e patches pelo próprio pnpm (`pnpm patch`) | Decisão do Miguel de 11/12/2026: o npm não é o gerenciador do projeto. O Bluesky usa essa configuração no mesmo SDK 58 |
| Import absoluto (lá `#/`, aqui `@/`) | Acaba o `../../../` |
| `AGENTS.md` com as regras e `CLAUDE.md` apontando para ele | O Claude Code segue o padrão sem precisar repetir no prompt |
| TanStack Query para dados do servidor e zod para validar | Ferramentas maduras, que o Bluesky usa em produção |

**O que mudamos, e por quê**

| No Bluesky | No foca-native | Por quê |
|---|---|---|
| React Navigation configurado à mão num `Navigation.tsx` de 45 KB | Expo Router: as rotas são os arquivos de `src/app/` | É o padrão atual do Expo, já veio no projeto, tem rotas tipadas e proteção de rota pronta; o Bluesky é anterior a ele |
| Pasta legada `view/` convivendo com `screens/` | Sem legado | Começamos do zero |
| `logger/`, `ageAssurance/` e outras pastas soltas no topo do `src/` | Logger dentro de `lib/` e assuntos dentro de `features/` | O próprio AGENTS.md do Bluesky diz que essas pastas deveriam estar em `lib/` e `features/` |
| Dados centralizados em `state/queries/` | Dados dentro de cada feature | O Bluesky recomenda isso para código novo: o que muda junto fica junto |
| Lingui (macros e etapa de compilação) | i18next + react-i18next | Mais exemplos na internet e nenhuma etapa extra; os textos ficam em JSON simples |
| ALF, um design system próprio publicado como pacote | `theme/` com tokens + `StyleSheet` do React Native | Um design system próprio é um projeto à parte; tokens resolvem e funcionam com qualquer exemplo da documentação |
| MMKV para guardar dados no aparelho | `expo-sqlite/kv-store` | É o mesmo motor que o guia oficial do Expo usa para a sessão do Supabase: um motor só, mantido pela Expo |
| oxlint | ESLint (via `expo lint`) | O ESLint é o padrão documentado pelo Expo |
| iOS, Android e web | iOS e Android; a web só na variante de desenvolvimento, para testar no navegador | A web do aluno continua sendo o foca-app e o admin continua web. A web daqui serve só para testar e programar com a recarga na hora (Miguel, 16/12/2026) |

### 3.2 Os princípios

1. **Cada coisa tem um lugar só.** Se um arquivo cabe em dois lugares, a regra está mal escrita: corrija a regra aqui.
2. **As dependências descem.** Rota usa tela, tela usa feature, feature usa peça e infraestrutura, nunca o contrário. Assim dá para mexer numa peça genérica sem quebrar regra de negócio, e dá para apagar uma feature sem caçar referência pelo app.
3. **O que muda junto fica junto.** Tudo de certificados mora em `features/certificados/`, e não espalhado em pastas globais de `api/`, `hooks/` e `components/`.
4. **Rotas finas.** O endereço (`/perfil`) muda sem mexer na tela, e a tela é testada sem o roteador.
5. **O servidor manda.** É regra permanente do Foca: funcionalidade nova nasce no servidor (tabela, view, RPC ou função) e a tela só exibe. Por isso uma feature tem regras de exibição, nunca de negócio.
6. **Pasta vazia não existe.** A regra de uma pasta pode estar escrita aqui antes de ela existir; a pasta nasce com o primeiro arquivo. A exceção é a `supabase/`, criada completa por decisão de 10/12/2026.

## 4. A raiz do projeto, pasta por pasta

### `assets/`

- **O que é:** arquivos binários que o app usa: imagens, ícones, fontes, sons e animações.
- **Subpastas e onde cada uma é referenciada:**

| Pasta | O que guarda | Onde é referenciada |
|---|---|---|
| `assets/app/` | Ícone do app, splash e camadas do ícone adaptativo do Android | `app.config.ts` (é o build que usa) |
| `assets/images/` | Imagens das telas (ilustrações, mascote) | No código, com `require('@/assets/images/arquivo.png')` |
| `assets/icons/` | Ícones de interface | No código, com `require(...)` |
| `assets/fonts/` | Arquivos `.ttf`/`.otf` | Plugin `expo-font` no `app.config.ts` (a fonte vai embutida no build) e nome da fonte em `src/theme/tokens.ts` |

- **Regras:**
  - **Nunca Base64 no código.** O arquivo vai para `assets/` e é referenciado. O lint barra strings `data:…;base64,`.
  - Quem adiciona um asset diz, no PR, onde ele é referenciado.
  - Nome em minúsculas com hífen: `foca-acenando.png`. Bitmap de interface vem com `@2x` e `@3x`.
- **Não entra:** capas de curso, fotos e PDFs que vêm do servidor. Eles vêm do Supabase Storage, e o `expo-image` guarda as imagens em cache no aparelho.

### `docs/`

- **O que é:** documentação geral: este arquivo, o `como-rodar.md`, a pasta `prompts/` (um `.md` por fase, que é como o Miguel organiza os prompts para o Claude Code) e a pasta `memoria/`.
- **`memoria/`** (decisão do Miguel de 11/12/2026: mesma distribuição do `docs/memoria/` do foca-app):
  - o histórico das rodadas: o que cada uma fez, provas e pendências;
  - um arquivo por rodada, `AAAA-MM-DD-assunto.md`, com a primeira data da rodada, e uma linha no índice `memoria/README.md`, no mês certo;
  - o arquivo da rodada recebe também o que aconteceu depois (correções, pendências resolvidas);
  - o `AGENTS.md` guarda só o que vale para qualquer tarefa. O resto vai para cá.
- **Não entra:** documentação de uma feature só. Ela fica no `README.md` da própria feature.

### `__tests__/`

- **O que é:** testes de integração, com várias partes juntas. Exemplo: o roteador abre `/` e mostra o diagnóstico; um endereço que não existe mostra a tela de não encontrado.
- **Não entra:** teste de uma peça só, que fica ao lado dela (`Button.test.tsx`).

### `__e2e__/`

- **O que é:** testes ponta a ponta com o Maestro. São arquivos `.yaml` que abrem o app de verdade num emulador e tocam na tela como uma pessoa, achando os elementos pelo `testID`.
- **Quando roda:** na máquina de quem tem emulador ou celular Android. Ainda não roda no GitHub.
- **Hoje:** `diagnostico.yaml`, que abre o "Foca (Dev)", vai ao diagnóstico pelo link `foca-dev://dev/diagnostico` e confere a conexão. Como instalar o Maestro e rodar: `__e2e__/README.md`.

### `jest/`

- **O que é:** a configuração e os utilitários dos testes.
  - `setup.ts`: roda antes de cada arquivo de teste (variáveis de ambiente de teste e configurações globais).
  - `test-utils.tsx`: `renderWithProviders()`, que renderiza com os mesmos providers do app (React Query, idioma, área segura).
  - `mocks/`: imitações de módulos nossos (ex.: `@/lib/supabase`), registradas no `setup.ts`. Nasce com a primeira feature que usar o banco.
- **Não entra:** arquivo de teste.

### `__mocks__/`

- **O que é:** imitações de pacotes de `node_modules`, por exemplo um `expo-sqlite/kv-store` em memória. O Jest usa sozinho quando o caminho bate com o nome do pacote.
- **Regra:** todo mock começa com um comentário dizendo por que existe.
- **Não entra:** mock de módulo nosso, que fica em `jest/mocks/`.
- **Hoje:** `expo-constants`, `expo-network`, `expo-sqlite`, `react-native-youtube-iframe` (o player, que no Jest não tem WebView; guarda as props para o teste fazer o vídeo terminar), `expo-screen-orientation` (girar a tela) e `expo-sharing` (a folha de compartilhar do sistema). O `jest/mocks/supabase.ts` imita também as Edge Functions (`mockFunction`).

### `patches/`

- **O que é:** correções em libs de terceiros, feitas com o próprio pnpm (`pnpm patch` e `pnpm patch-commit`, como no Bluesky) e aplicadas sozinhas a cada `pnpm install`. A lista fica em `patchedDependencies`, no `pnpm-workspace.yaml`.
- **Quando o patch é a primeira escolha** (decisão do Miguel de 11/12/2026): quando o erro está na lib e corrigi-lo no nosso código exigiria deixar algo fixo no código ou uma mudança específica demais, que piora o código. Exemplos: uma sequência de `if/else`, uma interface ou uma classe que só existiriam para contornar a lib, ou qualquer desvio que quebre o caminho dos dados já estabelecido. Se um patch resolve, o patch vem primeiro.
- **Nos outros casos, patch é o último recurso:** antes, tente atualizar a lib ou resolver no nosso código.
- **Regras:** cada `.patch` tem um `.patch.md` do lado dizendo o que corrige, por que o patch foi escolhido, o link da issue ou do PR oficial e quando pode ser removido.
- **Passo a passo** (gerar, documentar e remover): `patches/README.md`.

### `scripts/`

- **O que é:** scripts de manutenção, rodados com `pnpm <comando>`. Hoje:
  - `so-pnpm.mjs`: roda antes de cada instalação (`preinstall`) e faz falhar, com uma mensagem clara, a instalação feita pelo npm, yarn ou bun;
  - `gen-types.mjs` (`pnpm gen:types`): gera `src/types/database.ts` a partir do foca-dev, só lendo o banco. Precisa do `SUPABASE_PROJECT_REF` no `.env.local` e do login do Supabase CLI, feito uma vez na máquina (`pnpm exec supabase login`);
  - `teste-memoria-agents.mjs` (`pnpm test:memoria`, também dentro do `pnpm check`): testa o gatilho da memória (`.claude/hooks/`), igual ao do foca-app.
- **Regra:** script em Node (`.mjs`), nunca em bash ou PowerShell, para rodar igual no Windows e no Mac.

### `supabase/`

Ver a seção 6.

### `.github/workflows/` e `.husky/`

As travas automáticas. Ver a seção 9.8.

### Pastas previstas na raiz

- `modules/`: código nativo próprio (Swift/Kotlin) pela Expo Modules API, para quando nenhuma lib resolver (ex.: algo de notificação rica).
- `plugins/`: config plugins. É o único jeito certo de mexer em configuração nativa (permissões, manifest, Info.plist), porque as pastas `ios/` e `android/` são geradas pelo prebuild e não vão para o git.

### Arquivos da raiz

| Arquivo | Para quê |
|---|---|
| `app.config.ts` | Configuração do app em TypeScript. Lê `APP_VARIANT` e monta nome, IDs e esquema de link de cada variante (seção 7) |
| `eas.json` | Perfis de build no EAS; cada perfil define o seu `APP_VARIANT` e herda do perfil `base` as versões fixas do Node e do pnpm, as mesmas da sua máquina |
| `AGENTS.md` / `CLAUDE.md` | Iguais aos do foca-app (decisão do Miguel de 11/12/2026). O `AGENTS.md` é a memória do projeto: só o que vale para qualquer tarefa, com o histórico em `docs/memoria/`. O `CLAUDE.md` tem a nota padrão e a linha `@AGENTS.md`, e nunca recebe conteúdo. Se receber (num merge com uma branch antiga, por exemplo), o gatilho `.claude/hooks/memoria-agents.mjs` move esse conteúdo para o `AGENTS.md` ao abrir a sessão do Claude Code |
| `package.json` / `pnpm-workspace.yaml` | Dependências e comandos / configurações do pnpm: `nodeLinker: hoisted`, os pacotes que podem rodar script na instalação (`allowBuilds`), o que mais cada pacote pode fazer, como instalar skills para agentes (`permissions`), versões fixadas (`overrides`) e patches (`patchedDependencies`). O `devEngines` do `package.json` fixa a versão do pnpm |
| `.env.example` / `.env.local` | O primeiro vai para o git só com os nomes das variáveis; o segundo é seu, com os valores, e nunca vai para o git |
| `.gitattributes` / `.editorconfig` | Final de linha LF e indentação iguais no Windows e no Mac. Sem isso, o Prettier acusa arquivos inteiros como alterados no Windows |
| `.nvmrc` | Versão do Node do projeto |
| `eslint.config.js` / config do Prettier | Padrão de código e as regras do padrão (seção 9) |
| `LICENSE` | Veio do template do Expo. Pendência: ver a seção 12 |

## 5. Dentro do `src/`, pasta por pasta

### `src/app/`: rotas

- **O que é:** cada arquivo é um endereço do app (Expo Router). Um `_layout.tsx` define a navegação daquele nível (pilha, abas). Pastas entre parênteses, como `(auth)` e `(app)`, organizam sem aparecer no endereço.
- **Papel (decisão do Miguel de 11/12/2026):** `src/app/` não guarda telas nem funcionalidades finais. Ele só junta o que vem das outras pastas, o papel que no Bluesky é do `App.tsx`, do `Navigation.tsx` e do `routes.ts`. Aqui, seguindo o padrão do Expo Router:
  - o `_layout.tsx` da raiz faz o papel do `App.tsx`: providers (`GestureHandlerRootView`, React Query, idioma e tema de navegação), controle da splash e ErrorBoundary. A área segura (`SafeAreaProvider`) não entra ali, porque o Expo Router já a coloca na raiz;
  - os `_layout.tsx` dos grupos fazem o papel do `Navigation.tsx`: pilha, abas e proteção de rota;
  - o `routes.ts` não existe, porque o Expo Router gera os tipos das rotas sozinho (`typedRoutes`);
  - a splash nativa vem do plugin `expo-splash-screen` (no `app.config.ts`), e o `_layout.tsx` da raiz a esconde quando o app está pronto. Se um dia vier uma splash animada, o componente dela fica fora do `src/app/` e o `_layout.tsx` o usa.
- **O que entra:** arquivos de rota finos, que importam a tela de `src/screens/` e, no máximo, definem opções de navegação. O `_layout.tsx` da raiz é o único lugar que monta os providers globais.
- **O que não entra:** componente, hook, função ou estilo. Todo arquivo em `src/app/` vira rota, então qualquer outra coisa ali vira uma tela fantasma.
- **Nomes:** minúsculas, em português e com hífen, porque viram o endereço: `meus-conteudos.tsx` → `/meus-conteudos`.
- **Exemplo:**

  ```tsx
  // src/app/perfil.tsx
  export { PerfilScreen as default } from '@/screens/Perfil';
  ```

- **Hoje** (Fase 01, Etapas 2 a 6):
  - `_layout.tsx`: providers, `SessionProvider`, splash (espera a sessão guardada), ErrorBoundary e as rotas protegidas;
  - `(auth)/`: entrada, criar-conta e esqueci-senha;
  - `(app)/_layout.tsx`: pelo servidor, mostra a conta desativada (exclusão agendada), o `onboarding` (perfil incompleto) ou as abas, com `dados-conta`, `excluir-conta`, `catalogo-focaflix`, `curso/[id]`, `certificado/[id]`, `solicitar-certificado` e `consultar-certificados` por cima delas, o paywall `focaflix` e o "Mandou bem!" `aula-concluida` (`transparentModal`) e os sheets `congresso/[id]`, `curso-sem-turma/[id]`, `comprar-certificado/[id]` e `certificado-confirmado` (`formSheet` com `fitToContents`);
  - `(app)/(tabs)/`: as cinco abas (Início, Cursos, Certificados, Notificações e Perfil), com a barra do design feita com as abas personalizáveis do Expo Router (`expo-router/ui`);
  - `nova-senha.tsx` (link do e-mail), `+native-intent.tsx` (manda os links de login para `/`), `dev/` (diagnóstico e peças, só em development) e `+not-found.tsx`.
  - As pilhas estão sem cabeçalho: as telas do design trazem o próprio topo.
- **Rotas protegidas** (`Stack.Protected`, no `_layout.tsx` da raiz): `(auth)` sem conta; `(app)` com conta ou no modo visitante; `nova-senha` só depois do link de nova senha; `dev` fora durante a recuperação. Dentro do `(app)`, a mesma ideia com o perfil e a exclusão (`src/app/(app)/_layout.tsx`). Essa proteção é só de navegação; quem protege o dado é o RLS no banco.

### `src/screens/`: telas

- **O que é:** a página inteira de uma rota. Junta peças das features e dos components, cuida do layout, dos estados (carregando, erro, vazio) e da navegação.
- **Estrutura:** uma pasta por tela, com `index.tsx` exportando `XxxScreen`. Peças que só aquela tela usa ficam em `screens/Xxx/components/`.
- **O que não entra:** chamada direta ao Supabase (a tela usa os hooks da feature), regra de negócio e texto solto (a tela usa `t()`).
- **Nomes:** PascalCase em português: `screens/Perfil/`, `screens/MeusConteudos/`.
- **Hoje:** `Entrada/` (com `components/Cabecalho.tsx`), `CriarConta/`, `EsqueciSenha/` e `NovaSenha/`; `Onboarding/`, `Perfil/` (com `components/CartaoPlanos.tsx`), `DadosConta/` (com os formulários do certificado e do perfil), `ExcluirConta/` e `ContaDesativada/`; as abas `Inicio/` (com o cabeçalho, a busca e o fim "Tem muito mais") e `Cursos/`, o `CatalogoFocaflix/`, o `PaywallFocaflix/` e os sheets `CongressoSheet/` e `CursoSemTurmaSheet/`; o `Curso/` (com o player, a lista de aulas e os recomendados) e o `AulaConcluida/`; a aba `Certificados/`, o `CertificadoPronto/`, o `SolicitarCertificado/`, o `ConsultarCertificados/` e os sheets `ComprarCertificadoSheet/` e `CertificadoConfirmado/`; `Notificacoes/`, provisória até a Etapa 7; e as técnicas `Diagnostico/`, `Pecas/` e `NaoEncontrado/`.

### `src/features/`: assuntos do Foca

- **O que é:** tudo de um assunto (cursos, certificados, compras, notificações…) num lugar só: como buscar os dados, como guardá-los em cache, como exibi-los, e os testes.
- **Anatomia** (detalhes na seção 9.4):

  ```text
  features/certificados/
  ├── index.ts        a porta da frente: o que outras partes do app podem usar
  ├── api.ts          funções que falam com o Supabase (sem React)
  ├── queries.ts      hooks do React Query + chaves de cache
  ├── types.ts        tipos do assunto (derivados de src/types/database.ts)
  ├── utils.ts        funções puras de exibição (formatar, ordenar, agrupar)
  ├── components/     peças visuais do assunto (CertificadoCard…)
  ├── api.test.ts     testes ao lado do código
  └── README.md       opcional: quando a feature tiver regras que valem explicação
  ```

- **Regras:**
  - De fora, só pela porta da frente: `@/features/certificados`. O lint barra `@/features/certificados/api`.
  - Dentro da feature, import relativo (`./api`).
  - Uma feature pode usar outra pela porta da frente. Se duas se usam mutuamente, a parte comum vira uma terceira feature (ou vai para `lib/`, se for técnica).
  - Feature não importa tela nem rota.
  - Só as features importam o cliente do Supabase (`@/lib/supabase`). O lint barra nos outros lugares.
  - Regra de negócio (preço, acesso, janela da turma, quem pode o quê) não mora aqui, e sim no servidor. A feature busca e exibe.
- **Hoje:** `auth/` (login por e-mail, sessão, modo visitante e links dos e-mails), `perfil/` (perfil, onboarding, foto, ofertas de plano e exclusão de conta), `catalogo/` (catálogo do aluno, Top 10, Minhas compras, apostilas, documentos e as ofertas do FocaFlix), `aulas/` (acesso, aulas, materiais, progresso e o player do YouTube), `certificados/` (os da pessoa, emitir pelo plano, à venda, plataforma anterior, consulta, PDF e imagem) e `diagnostico/`, a feature técnica que confere a conexão com o Supabase.

### `src/components/`: peças genéricas

- **O que é:** peças visuais que serviriam em qualquer app.
- **Regras:**
  - Não sabem do negócio. Um `CursoCard` não fica aqui: fica em `features/cursos/components/`.
  - Não chamam o Supabase e recebem tudo por props.
  - Usam os tokens do `theme/`, sem cor ou espaçamento solto.
  - Todo elemento tocável tem `accessibilityLabel` e `testID`.
  - Um arquivo quando cabe num arquivo (`Button.tsx` + `Button.test.tsx`). Vira pasta (`Button/index.tsx`, `Button/index.ios.tsx`) só quando crescer ou tiver versão por plataforma.
  - Antes de criar uma peça, procure se já existe.
- **Hoje** (Fase 01, Etapas 1 a 6): as peças do novo design.
  - Base: `Text` (display, title, heading, subtitle, body, label e caption), `Button` (primary, secondary, cta, contrast, soft e ghost; tamanhos md e sm; ícones), `Icon` (Ionicons, do `@expo/vector-icons`), `Screen`, `Loading` e `ErrorView`.
  - Campos e escolhas: `TextField` (com `trailing`), `SearchField`, `Chip`, `Badge`, `SegmentedTabs`, `OptionCard`, `ActionCard` (as opções dos sheets de compra) e `IconButton`.
  - Navegação: `TabBarButton` (botão da barra de abas) e `ComingSoon` (aba provisória).
  - Conteúdo: `Card`, `PosterCard`, `HorizontalList`, `SectionHeader`, `ListItem`, `Avatar`, `ProgressBar`/`SegmentedProgress`, `Countdown` e `Mascot`.
  - Modais: `Sheet` e `Dialog` desenham só a moldura; quem apresenta é a rota (`presentation: 'formSheet'` ou `'transparentModal'` do Expo Router), sem lib de bottom sheet. O `Sheet` é uma `View` (a folha usa `sheetAllowedDetents: 'fitToContents'` e mede o conteúdo), e o `Dialog` tem o tom `brand` (o paywall marinho).
  - Para conferir no aparelho: a rota `/dev/pecas`, que só existe na variante `development` (`Stack.Protected` em `src/app/dev/_layout.tsx`).

### `src/theme/`: visual

- `tokens.ts`: os valores brutos.
  - Paleta oficial do CESS, com os mesmos nomes do foca-app (`_referencia/cores.css`, decisão do Miguel de 11/12/2026): Gelo `#edfffc`, Marinho `#2f346a`, Amarelo `#fac66d`, Verde-mar `#25798f`, Magenta `#b13e6f`, Vermelho `#b12c47` e Laranja `#ec8e5d`.
  - Os tons do novo design (Fase 01), tirados das telas: o marinho escuro dos títulos e botões, a lavanda e a névoa dos cartões e chips, a menta e os verdes dos selos, o creme, o rosa e o vinho dos destaques, o lilás dos documentos e o véu dos modais.
  - Também branco, preto e cinzas, espaçamentos (`xs` a `3xl`), raios (até `2xl` e `full`), fontes, tamanhos de fonte e sombras.
- `themes.ts`: o tema claro, que dá nome de uso aos valores: `background` (branco), `text`, `textStrong` (marinho escuro), `primary` (Marinho), `primaryStrong` (os botões escuros), `cta` (Amarelo, dos botões de compra), `surface*` (os fundos dos cartões e faixas), `danger` (Vermelho), `warning` (Laranja), `success` (Verde-mar) etc. Também o modelo do tema escuro (ver as regras abaixo).
- `index.ts`: `useTheme()` e o tema de navegação que o Expo Router usa nas barras.
- **Regras:**
  - Nenhuma cor, espaçamento ou tamanho de fonte solto em componente: sempre token.
  - Estilo com `StyleSheet.create` mais os tokens.
  - O app usa só o tema claro, que é como o Foca é hoje.
  - **Modo escuro** (pedido do Miguel de 14/12/2026): o `themes.ts` tem o modelo do tema escuro (`darkTheme`), com os mesmos nomes de uso do claro e as cores ainda a escolher. Os dois temas saem da mesma função (`createTheme`): só as cores mudam. Cada cor vazia (`''`) espera a escolha, sempre com um nome da paleta (cor nova entra primeiro no `tokens.ts`); o teste do tema confere.
  - **Ligar o modo escuro** é outro passo, depois das cores:
    1. decidir quando ele vale: seguindo o sistema do aparelho ou por uma escolha no app (decisão de produto);
    2. o `useTheme()` escolhe o tema pelo `useColorScheme()` do React Native;
    3. o tema de navegação ganha a versão escura, a partir do `DarkTheme` do Expo Router, e a `StatusBar` acompanha o tema;
    4. o `userInterfaceStyle` do `app.config.ts` passa de `light` para `automatic`. No Android, isso depende do `expo-system-ui`, que já está instalado. É configuração nativa: pede build novo.
  - **Fontes da marca** (Fase 01): Uncage (família `UNCAGE`) só nas chamadas em caixa alta (variante `display`) e Mozilla Text no resto, embutidas pelo plugin `expo-font` com o mesmo nome no Android e no iOS. Ver `assets/fonts/README.md`. No navegador (`pnpm web`), o plugin não vale: o `fonts.web.ts` carrega os mesmos arquivos na abertura (`useFontsReady`, que o layout da raiz espera). Arquivo ou peso novo entra nos dois lugares.
  - Os tokens foram conferidos com as telas do novo design (PDF "Foca — Telas principais") na Fase 01.

### `src/locale/`: idiomas e textos

- `index.ts`: configura o i18next. Usa o idioma do aparelho (via `expo-localization`) e cai no pt-BR quando o idioma não é suportado.
- `resources.ts`: junta os arquivos de texto de cada idioma. Idioma novo é registrado aqui.
- `locales/pt-BR/<namespace>.json`: um arquivo por assunto, com o mesmo nome da feature: `common.json` (palavras e botões gerais), `errors.json` (mensagens de erro) e `diagnostico.json`.
- `i18next.d.ts`: tipos que fazem o editor completar as chaves e o TypeScript acusar chave inexistente.
- **Regras:**
  - Todo texto que o usuário lê sai de `t('namespace:chave')`. Nada de texto solto no JSX.
  - Datas, números e dinheiro são formatados com `Intl`, nunca montados à mão.
  - Idioma novo (ex.: `es-MX` para o México) = uma pasta nova com os mesmos arquivos.

### `src/lib/`: infraestrutura técnica

| Arquivo | O que faz |
|---|---|
| `supabase.ts` | O cliente único do Supabase. Guarda a sessão no aparelho via `expo-sqlite` e liga ou desliga a renovação do token conforme o app vai para o fundo, no padrão do guia oficial do Expo |
| `queryClient.ts` | O React Query: tempos de cache padrão (`STALE`), sem repetir erro 4xx, e busca de novo quando o app volta para a frente e quando a internet volta |
| `logger.ts` | Log com níveis. Em desenvolvimento vai para o console; em produção é o ponto único para plugar monitoramento (ex.: Sentry) no futuro |
| `errors.ts` | Transforma qualquer erro (Supabase, rede, inesperado) num `AppError` com código e chave de mensagem traduzível |
| `hooks/` | Hooks técnicos genéricos, sem negócio (nasce com o primeiro) |

- **Regras:** não importa `features/`, `screens/` nem `components/`; nada de domínio; nada de um `utils.ts` gigante, porque cada arquivo tem um assunto técnico.

### `src/env/`: ambiente

- Lê `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e valida com zod ao abrir o app. Se faltar uma variável, o erro diz qual é e onde configurar. A validação fica em `schema.ts`, em funções puras que os testes conferem, e o `index.ts` só as chama.
- Expõe também a variante (`development`, `preview` ou `production`), a versão e o build do app, e a plataforma. A loja do aparelho vem com os nomes do servidor: `STORE_PLATFORM` (`google_play` ou `apple`, para os planos e as ofertas) e `STORE_CHANNEL` (`play` ou `apple`, para a referência dos eventos).
- **Regras:**
  - `process.env` só é lido aqui; o resto do app importa de `@/env`.
  - Tudo que começa com `EXPO_PUBLIC_` vai dentro do app, e qualquer pessoa consegue ler. Por isso nunca é segredo: chave secret ou `service_role`, senha do banco e tokens só existem no servidor.

### `src/storage/`: dados no aparelho

- Armazenamento chave-valor com tipos, em cima do `expo-sqlite/kv-store` (`kv.ts`). No navegador (`pnpm web`), em cima do `localStorage` (`kv.web.ts`): o kv-store do expo-sqlite pediria os cabeçalhos COOP e COEP, que bloqueiam o iframe do YouTube.
- Cada chave é declarada num esquema (`schema.ts`) com o seu tipo; ler ou gravar uma chave não declarada é erro de TypeScript. As chaves têm o prefixo `foca.`.
- **Regras:** só preferências e marcações locais (ex.: "já viu o onboarding"). Dado que vem do servidor vai para o cache do React Query, e a sessão de login é cuidada pelo próprio cliente do Supabase.

### `src/types/`: tipos compartilhados

- `database.ts`: gerado a partir do banco com `pnpm gen:types`. Não se edita à mão.
- `index.ts`: atalhos (`Tables<'cursos'>`, `Enums<…>`) e tipos usados por várias features.
- **Não entra:** tipo de uma feature só, que fica em `features/x/types.ts`.

### `src/state/` (prevista)

Estado global do app que não vem do servidor e não pertence a nenhuma feature. Hoje não existe nada assim. Quando aparecer, veja primeiro se não é de uma feature; se for global mesmo, avalie o Zustand (simples e bem documentado) antes de criar um Context.

## 6. Banco e servidor: a pasta `supabase/`

> **Estado: INATIVA.** Decisão de 10/12/2026: as migrations do Foca vão passar para o foca-native numa fase própria, combinada com o Kadu. Até lá, o banco (foca-dev e produção), as Edge Functions e a subida noturna continuam no foca-app.

```text
supabase/
├── README.md     aviso de pasta inativa + o que a fase de mudança precisa resolver
├── config.jsonc  configuração do Supabase local (gerada pelo supabase init do Supabase CLI 3)
├── .gitignore    gerado pelo supabase init: deixa o estado local do CLI (.temp/) fora do git
├── migrations/   (vazia) mudanças no banco, um arquivo por mudança, em ordem de data
├── functions/    (vazia) Edge Functions (Deno)
├── tests/        (vazia) testes do banco (pgTAP, rodados com supabase test db)
└── seed.sql      (vazio) dados de exemplo para o banco local
```

**Enquanto estiver inativa**

- Não crie migration nem função aqui. Mudança no banco continua sendo PR no foca-app.
- Não rode `supabase link`, `supabase db push` nem `supabase functions deploy` a partir deste repositório.
- Os tipos (`src/types/database.ts`) vêm do foca-dev, com `pnpm gen:types` (só leitura).

**Por que esperar:** se os dois repositórios tiverem migrations do mesmo banco, o banco fica com duas histórias e o `supabase db push` quebra. A mudança tem que acontecer de uma vez só.

**O que a fase de mudança precisa resolver** (lista para a conversa com o Kadu, não é decisão tomada):

1. Trazer as migrations do foca-app mantendo os nomes, porque a data no nome é a história do banco, e conferir com `supabase migration list` que a história bate com a do foca-dev e a de produção.
2. Trazer as Edge Functions e conferir a lista de secrets (só os nomes; os valores ficam no painel do Supabase).
3. Trazer a subida noturna (GitHub Actions) com os acessos dela.
4. Congelar a pasta `supabase/` do foca-app no mesmo dia e avisar o time.
5. Decidir onde fica o contrato dos clientes (`docs/portas.md`), já que o foca-app (web e admin) passa a consumir o banco daqui.

Mesmo depois da mudança, vale a regra do Foca: funcionalidade nova nasce no servidor e a tela só exibe.

## 7. Variantes do app e ambientes

| Variante | Quando é usada | Nome no aparelho | ID Android e iOS | Supabase |
|---|---|---|---|---|
| `development` | `pnpm start`, `pnpm web` (navegador) e build de desenvolvimento | Foca (Dev) | `br.com.cessetembro.foca.dev` | foca-dev |
| `preview` | Build de teste interno (EAS) | Foca (Preview) | `br.com.cessetembro.foca.preview` | A definir na fase de publicação |
| `production` | Build das lojas | Foca | `br.com.cessetembro.foca` | Produção |

- **IDs diferentes por variante:** assim o mesmo celular tem o Foca da loja e o de desenvolvimento instalados lado a lado. Com o mesmo ID, o Android recusa instalar o build de desenvolvimento por cima do app da loja, porque as assinaturas são diferentes.
- **Produção com o mesmo ID do app atual, de propósito:** o nativo chega às lojas como atualização do Foca que já existe, como está no plano do app nativo. A versão e o número de build de produção serão definidos na fase de publicação, e precisam ser maiores que os do app que está nas lojas hoje.
- **De onde vem a variante:** da variável de build `APP_VARIANT`, definida em cada perfil do `eas.json`. Na sua máquina, o padrão é `development`. O app recebe a variante pelo `extra` do `app.config.ts`.
- **Valores do Supabase:** na sua máquina, no `.env.local` (copiado do `.env.example`); nos builds do EAS, nas variáveis de ambiente do EAS, no painel da Expo. Nada disso vai para o git.

## 8. Tecnologias e por que cada uma

Critério para entrar: ser a opção recomendada pela documentação oficial ou a mais usada, com documentação boa e muitos exemplos na internet.

| Tecnologia | Para quê | Por que esta | Documentação |
|---|---|---|---|
| Expo SDK 58 (React Native 0.88, React 19.3, TypeScript) | Base do app | Já veio no projeto; a Expo mantém o build e as libs nativas | https://docs.expo.dev |
| Expo Router | Navegação por arquivos | Padrão do Expo, com rotas tipadas e proteção de rota pronta | https://docs.expo.dev/router/introduction/ |
| `@supabase/supabase-js` + `expo-sqlite` | Banco, login e arquivos | É a configuração do guia oficial "Using Supabase" do Expo | https://docs.expo.dev/guides/using-supabase/ |
| TanStack Query (React Query) | Buscar dados do servidor e guardar em cache | Carregando, erro, cache e nova tentativa já prontos; usado pelo Bluesky | https://tanstack.com/query |
| i18next + react-i18next + `expo-localization` | Textos e idiomas | A combinação com mais exemplos em React Native | https://react.i18next.com |
| zod | Validar ambiente, formulários e respostas | Tipo e validação na mesma declaração | https://zod.dev |
| `StyleSheet` + tokens | Estilos | Nativo do React Native; todo exemplo da documentação funciona | https://reactnative.dev/docs/stylesheet |
| `expo-image` | Imagens com cache em disco | Biblioteca de imagens do Expo; resolve o cache das capas no aparelho | https://docs.expo.dev/versions/latest/sdk/image/ |
| Jest + jest-expo + Testing Library | Testes | Configuração oficial de testes do Expo | https://docs.expo.dev/develop/unit-testing/ |
| Maestro | Testes ponta a ponta | Testes em YAML simples; usado pelo Bluesky | https://maestro.dev |
| ESLint (`expo lint`) + Prettier | Padrão de código | Configuração oficial do Expo | https://docs.expo.dev/guides/using-eslint/ |
| Husky + lint-staged | Conferência no commit | As duas ferramentas mais usadas para isso | https://typicode.github.io/husky/ |
| pnpm | Gerenciador de pacotes e correções em libs (`pnpm patch`) | Decisão do Miguel de 11/12/2026; o Bluesky usa no mesmo SDK, e o patch vem no próprio pnpm, sem pacote extra | https://pnpm.io |
| Supabase CLI | Gerar os tipos; no futuro, as migrations | Ferramenta oficial | https://supabase.com/docs/guides/local-development |
| EAS (Build e Submit) | Builds na nuvem e envio às lojas | Serviço oficial da Expo; por enquanto o projeto só tem o `eas.json` | https://docs.expo.dev/eas/ |

Entram depois, com a primeira tela que precisar: react-hook-form (formulários, junto com o zod) e as libs de cada fase (notificações, compras, player).

## 9. Regras do padrão

### 9.1 Onde coloco isso?

| Se é… | Vai em… |
|---|---|
| Um endereço do app | `src/app/` (arquivo fino) |
| Uma página inteira | `src/screens/<Tela>/` |
| Peça que só uma tela usa | `src/screens/<Tela>/components/` |
| Dado ou exibição de um assunto do Foca | `src/features/<assunto>/` |
| Peça visual genérica | `src/components/` |
| Cor, espaçamento, fonte | `src/theme/` |
| Texto que o usuário lê | `src/locale/locales/pt-BR/<namespace>.json` |
| Cliente, cache, log, tratamento de erro | `src/lib/` |
| Hook técnico genérico (sem negócio) | `src/lib/hooks/` |
| Hook de um assunto | `src/features/<assunto>/` |
| Constante | No arquivo que a usa (da feature ou da lib); nada de `constants.ts` global |
| Variável de ambiente, versão, plataforma | `src/env/` |
| Preferência guardada no aparelho | `src/storage/` |
| Tipo usado por várias features, ou gerado do banco | `src/types/` |
| Imagem, ícone, fonte, som | `assets/` (nunca Base64) |
| Mudança no banco | foca-app, enquanto a `supabase/` estiver inativa; o que uma tela espera e ainda não existe vai antes para `docs/pendencias-servidor.md` |
| Regra de negócio (preço, acesso, prazo, permissão) | Servidor (view, RPC ou função), nunca no app |
| Teste de uma peça | Ao lado dela: `X.test.ts(x)` |
| Teste de várias partes juntas | `__tests__/` |
| Teste no app de verdade | `__e2e__/` |
| Correção numa lib de terceiros | `patches/` + `.patch.md` (seção 4, `patches/`: quando o patch vem primeiro) |
| Script de manutenção | `scripts/` (Node) |
| Histórico de uma rodada (o que foi feito, provas, pendências) | `docs/memoria/AAAA-MM-DD-assunto.md` + uma linha no índice |
| Regra que vale para qualquer tarefa | `AGENTS.md` (nunca no `CLAUDE.md`) |
| Configuração nativa (permissão, manifest, Info.plist) | `app.config.ts` ou `plugins/`, nunca `ios/` ou `android/` |

### 9.2 Direção das importações

```text
app ──► screens ──► features ──► components ──► theme · locale · lib · env · storage · types
```

- Cada camada só importa as que estão à direita dela. O ESLint (`import/no-restricted-paths`) barra o caminho contrário.
- Entre pastas diferentes, sempre `@/…`. Dentro da mesma feature ou pasta, import relativo (`./api`).
- Feature de fora só pela porta da frente (`@/features/x`), nunca `@/features/x/api`.
- O cliente do Supabase (`@/lib/supabase`) só é importado dentro de `src/features/`.

### 9.3 Nomes (decisão de 10/12/2026: misto)

1. **Estrutura e peças genéricas, que existem em qualquer app, ficam em inglês.** `components/Button.tsx`, `lib/logger.ts`, `useTheme`, `queryClient`, os tokens `background` e `primary`, `features/auth`.
2. **O que o time chama pelo nome no dia a dia (assuntos do Foca, telas, rotas, textos) fica em português, igual às tabelas do banco.** `features/certificados`, `screens/MeusConteudos`, a rota `meus-conteudos.tsx`, `certificados.json`.
3. **A mistura segue "técnico + negócio".** `useCertificadosQuery`, `fetchCursos`, `CertificadoCard`, `cursosKeys`.
4. **Sem acento nem ç** em nome de arquivo, pasta ou código: `Inicio`, `NaoEncontrado`, `notificacoes`.
5. **Formato:** componentes e telas em PascalCase (`Button.tsx`, `screens/Perfil/`); hooks como `useAlgo`; pastas de feature e demais arquivos em camelCase (`features/meusConteudos`, `queryClient.ts`); rotas e assets em minúsculas com hífen.
6. **Comentários em português**, explicando o porquê, e não o quê.

### 9.4 Anatomia de uma feature

- **`api.ts`:** funções assíncronas, sem React, que chamam o Supabase e devolvem dados tipados. Em caso de erro, lançam `AppError` (de `lib/errors`).

  ```ts
  // Exemplo ilustrativo: nomes de tabela e colunas são só para mostrar o formato
  export async function fetchCertificados(usuarioId: string) {
    const { data, error } = await supabase
      .from('certificados')
      .select('id, codigo, emitido_em') // sempre as colunas, nunca '*'
      .eq('usuario_id', usuarioId);
    if (error) throw toAppError(error);
    return data;
  }
  ```

- **`queries.ts`:** as chaves de cache e os hooks.

  ```ts
  export const certificadosKeys = {
    all: ['certificados'] as const,
    lista: (usuarioId: string) => [...certificadosKeys.all, 'lista', usuarioId] as const,
  };

  export function useCertificadosQuery(usuarioId: string) {
    return useQuery({
      queryKey: certificadosKeys.lista(usuarioId),
      queryFn: () => fetchCertificados(usuarioId),
      staleTime: STALE.MINUTES.FIVE,
    });
  }
  ```

  Mutation se chama `useAlgoMutation` e, no `onSuccess`, invalida as chaves que mudaram.
- **`index.ts`:** exporta só o que as outras partes usam (hooks, componentes, tipos).
- **`components/`:** peças do assunto, que recebem os dados por props.
- **Testes ao lado:** `api.test.ts` (com o Supabase imitado), e `.test.tsx` para os componentes que têm comportamento.

### 9.5 Anatomia de uma tela

- Usa `Screen` (área segura, fundo e rolagem) e os hooks das features.
- Trata os quatro estados: carregando (`Loading`), erro (`ErrorView` com "Tentar de novo"), vazio e conteúdo.
- Textos com `t()`, estilos com tokens e `testID` nos elementos que os testes tocam.

### 9.6 Código

- **React Compiler ligado:** não use `useMemo` nem `useCallback` por hábito, só com motivo (dependência de efeito, lib externa que exige referência estável).
- Componente declarado como `function`, com as props desestruturadas na assinatura.
- Sem `any`, sem `console.log` (use o `logger`) e sem `select('*')`. O motivo do último é custo: cada coluna a mais é tráfego pago, e o Foca já estourou a cota de tráfego (egress) do Supabase.
- Erro de rede: avise a pessoa, não registre como erro. Erro inesperado: `logger.error`.
- Mensagem de erro de login nunca revela se o e-mail existe (regra que já vale no foca-app).
- **Versão para o navegador** (decisão de 16/12/2026): a web serve só para desenvolver (`pnpm web`, variante de desenvolvimento). Quando uma peça usa um módulo que não existe na web, a versão web fica ao lado, com o mesmo nome e o final `.web.ts` ou `.web.tsx`; o Metro escolhe o arquivo pelo final do nome, e quem importa não muda. A versão web segue a assinatura da do celular (`typeof` da do celular, como em `arquivos.web.ts`), e o que as duas usam fica num terceiro arquivo, porque no navegador `./arquivos` já é a própria versão web. Em `src/app/`, só com a versão comum ao lado (regra do Expo Router). Hoje são: `storage/kv`, `theme/fonts`, o miolo do player (`MioloYoutube`), os arquivos do certificado e os bytes da foto do perfil.

### 9.7 Testes

- Toda função de `api.ts`, `utils.ts`, `lib/`, `env/` e `storage/` tem teste. Componente com comportamento (estado, toque) tem teste.
- Teste não acessa rede nem banco: o Supabase e o `fetch` são imitados.
- Telas e componentes são renderizados com `renderWithProviders` (`jest/test-utils.tsx`).
- Comandos: `pnpm test`, `pnpm test:watch` e `pnpm test:coverage`.

### 9.8 Travas automáticas (decisão de 10/12/2026: no commit e no GitHub)

- **Antes de cada commit** (Husky + lint-staged): formata e roda o lint só nos arquivos do commit. O `.husky/pre-commit` roda `pnpm exec lint-staged`, configurado no `package.json`: ESLint `--fix` e Prettier nos `.ts`, `.tsx`, `.js` e `.mjs`; Prettier nos `.json`, `.md`, `.yml` e `.yaml`. Se falhar, o commit não acontece: corrija e commite de novo. A primeira instalação de um clone liga o hook sozinha (script `prepare`). O pnpm 12 pula esse script quando o `node_modules` já está em dia, então, se o hook não rodar, ligue com `pnpm exec husky`.
- **Em cada PR** (GitHub Actions, `.github/workflows/ci.yml`): `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm test:memoria`. Também roda em push na `main` (ou `master`) e à mão, pela aba Actions. Se ficar vermelho, não dá merge.
- **Na sua máquina, tudo de uma vez:** `pnpm check` (as mesmas quatro conferências).
- O repositório está na organização cess-tech (`cess-tech/foca-native`), onde o workflow roda.

### 9.9 Segredos

- O `.env.local` nunca vai para o git (já está no `.gitignore`). O `.env.example` lista os nomes, sem valores.
- `EXPO_PUBLIC_*` vai dentro do app: só valores públicos por natureza (a URL e a chave publishable do Supabase).
- Chave secret ou `service_role`, senha do banco e tokens: nunca no app, nunca no chat e nunca em arquivo versionado.

## 10. Passo a passo: funcionalidade nova (exemplo: Certificados)

1. **Servidor primeiro.** A tabela, view ou RPC existe e tem RLS? Se não, a migration vai para o foca-app (enquanto a `supabase/` estiver inativa).
2. **Tipos.** `pnpm gen:types` atualiza o `src/types/database.ts`.
3. **Feature.** Em `src/features/certificados/`: `api.ts` → `queries.ts` → `components/` → `index.ts`, com os testes.
4. **Textos.** `src/locale/locales/pt-BR/certificados.json`.
5. **Tela.** `src/screens/Certificados/`, usando os hooks e as peças da feature.
6. **Rota.** Arquivo fino em `src/app/` (ex.: `certificados.tsx`).
7. **Assets.** Imagens e ícones novos em `assets/` (sem Base64), dizendo no PR onde são referenciados.
8. **Conferência.** `pnpm check` verde → commit → PR.

## 11. O que fica fora deste esqueleto (e onde entra)

| Assunto | Onde vai morar | Quando |
|---|---|---|
| Login com o Google e com a Apple | `features/auth` | Fora por enquanto (decisão do Miguel de 14/12/2026) |
| Telas da v2 (foca-mobile) | `screens/` e `features/`; tokens conferidos com o `theme/` | Fase de migração |
| Formulários longos | react-hook-form, com as regras de cada campo vindas das funções testadas da feature (`rules.validate`); o zod entra quando um formulário pedir um esquema inteiro. Os do login e o onboarding (passo a passo) usam estado simples. Em uso nos dados pessoais (Fase 01, Etapa 3) | Já em uso |
| Notificações push | `features/notificacoes` + `expo-notifications`; o que for nativo, em `plugins/` ou `modules/` | Fase própria |
| Compras nas lojas (Google Play e Apple) | `features/compras` | Fase própria |
| Player das aulas | `features/aulas/components/player` (`react-native-youtube-iframe` + `react-native-webview`, com a camada de controles do foca-mobile e a tela cheia com `expo-screen-orientation`) | Em uso desde a Fase 01, Etapa 5 |
| Fontes e ícones definitivos da marca | `assets/fonts/` e `assets/app/` | Quando os arquivos chegarem |
| Monitoramento de erros (ex.: Sentry) | `lib/logger.ts`, já preparado | Decisão futura (conta e custo) |
| Atualização pelo ar (EAS Update) | `app.config.ts` + `eas.json` | Decisão futura |
| Migrations e funções do banco | `supabase/` | Fase de mudança com o Kadu |

## 12. Pendências fora do código

- **LICENSE:** veio do template do Expo (MIT, em nome da Expo). Num app privado da empresa, isso precisa ser decidido com o Kadu.
- **Projeto no EAS:** depende do Kadu (conta e custo do EAS). O repositório já está na organização cess-tech (`cess-tech/foca-native`).
- **Supabase do build de preview:** foca-dev ou produção, a definir na fase de publicação.
- **Telas da v2 no foca-mobile:** comparar tokens e componentes quando a migração começar.

## 13. Histórico de decisões

- **10/12/2026, v1 (Miguel):** distribuição inspirada no social-app do Bluesky; esqueleto só com a estrutura (sem telas de produto); pasta `supabase/` criada completa e inativa, com a mudança das migrations numa fase própria com o Kadu; travas no commit e no GitHub; nomes mistos (estrutura em inglês, negócio em português).
- **11/12/2026, v1.1 (Miguel, depois da Etapa 1):**
  - pnpm no lugar do npm (o bun era a alternativa; o npm não pode ser o gerenciador do projeto);
  - patches pelo próprio pnpm (`pnpm patch`) e uma regra nova: o patch vem primeiro quando a alternativa seria deixar algo fixo ou específico demais no nosso código;
  - memória em `docs/memoria/`, com a mesma distribuição do foca-app;
  - `AGENTS.md` e `CLAUDE.md` iguais aos do foca-app, com o gatilho da memória (entram na Etapa 5).
  - **Esclarecimento sobre `src/app/`:** ele não guarda telas nem funcionalidades finais, só junta o que vem das outras pastas, como o `App.tsx`, o `Navigation.tsx` e o `routes.ts` do Bluesky, e pode guardar a splash.
- **11/12/2026 (Miguel, antes da Etapa 2):**
  - `src/app/` no padrão do Expo Router (opção A): os `_layout.tsx` fazem o papel do `App.tsx` e do `Navigation.tsx`, sem `routes.ts`. A outra opção, mudar a pasta das rotas com a opção `root` do plugin, foi descartada porque o próprio Expo Router recomenda não usá-la (seção 5);
  - Node 26.14.0 e pnpm 12.28.0 fixados no `eas.json`, num perfil `base` que os outros herdam;
  - a pasta `docs/` fica fora do Prettier (`.prettierignore`).
- **11/12/2026 (Miguel, depois da Etapa 2):**
  - paleta com os nomes do foca-app (gelo, marinho, amarelo, verde-mar, magenta, vermelho e laranja), no lugar dos nomes da v1 (turquesa claro, laranja pastel, carmim, azure e azul). O laranja `#ec8e5d`, que faltava, entrou como `warning`;
  - o pnpm não instala as skills para agentes que vêm nos pacotes (a do `expo-sqlite` foi negada em `permissions`, no `pnpm-workspace.yaml`).
- **14/12/2026 (Miguel, depois da Etapa 3):** modelo do tema escuro em `src/theme/themes.ts`, com os mesmos nomes de uso do claro e as cores vazias para o Miguel escolher. O app continua só claro até as cores serem escolhidas e o modo escuro ser ligado (seção 5).
- **14/12/2026 (Fase 01, Etapa 1):** tokens e peças do novo design; fontes da marca embutidas; `@expo/vector-icons` para os ícones; rota `/dev/pecas` só em development; modais desenhados por `Sheet`/`Dialog` e apresentados pelo Expo Router, sem lib de bottom sheet.
- **14/12/2026 (Fase 01, Etapa 2):** login por e-mail com `features/auth`, modo visitante, rotas protegidas `(auth)`/`(app)`/`nova-senha` e abas com `expo-router/ui`; o diagnóstico saiu do `/` para `/dev/diagnostico`. O login com o Google e com a Apple ficou fora por enquanto (Miguel).
- **15/12/2026 (Fase 01, Etapa 3):** `features/perfil` (onboarding pelo `onboarding_deve_mostrar`, dados pessoais com react-hook-form, foto com `expo-image-picker` + `expo-image-manipulator` + `expo-file-system`, exclusão de conta com prazo); o plano atual fica oculto até o foca-app ter a porta do aluno (Miguel); `docs/pendencias-servidor.md` criado.
- **16/12/2026 (Fase 01, Etapa 4):** `features/catalogo` (Início, aba Cursos, Catálogo FocaFlix, paywall e sheets de compra, só com a interface). Uma Início só até a `minha_assinatura()` existir; as ofertas do FocaFlix seguem a `oferta_focaflix`; o pop-up automático segue a `popup_focaflix`, como no PWA; os cartões só abrem os sheets até a tela do curso (Miguel). A navegação dos cartões mora nas telas, porque feature não conhece rota.
- **16/12/2026 (Fase 01, Etapa 5):** `features/aulas` e a tela do curso. O player é o do foca-mobile reescrito (camada de controles própria e tela cheia em paisagem); "Solicitar certificado" leva à aba Certificados até a Etapa 6; o "Mandou bem!" aparece a cada aula concluída e só oferece o certificado à venda; os Recomendados são cursos da mesma área, do catálogo (Miguel).
- **16/12/2026 (Fase 01, Etapa 6):** `features/certificados` e as telas dos certificados. Emitir pelo plano é de verdade (`solicitar_certificado_assinatura`), com o "Certificado confirmado"; "Cursos que você assistiu" são os emitíveis que a pessoa começou; a compra do certificado é um sheet só de interface; "Ver" abre o "Certificado pronto" (Miguel). PDF e imagem vão para a folha de compartilhar do sistema (`expo-file-system` + `expo-sharing`).
- **16/12/2026 (Miguel, depois da Etapa 6):** web só para desenvolver. A variante de desenvolvimento ganha a web (`platforms` no `app.config.ts`) e o comando `pnpm web`, para testar e programar no navegador com a recarga na hora. As de preview e produção continuam só com iOS e Android, e o foca-app continua sendo a web do aluno. As peças com módulo nativo ganham a versão `.web.ts` ao lado (seção 9.6). Sem pacote novo: `react-dom`, `react-native-web` e `@expo/metro-runtime` já estavam instalados.
