# Fase 01: telas principais do novo design

> **Para o Claude Code.** Quem pede é o **Miguel** (estagiário do CESS, dev do Foca). Leia este prompt inteiro antes de qualquer ação.

## Contexto

- A Fase 00 (`docs/memoria/2026-12-10-fase-00-esqueleto.md`) deixou o esqueleto pronto na `main`: Expo SDK 58, pnpm, Supabase, React Query, i18n, tema com tokens, travas no commit e na CI. A única tela é a técnica de diagnóstico.
- **Objetivo desta fase:** as telas principais do novo design do Foca, com dados reais do foca-dev onde o servidor já tem a porta (tabela, view, RPC ou Edge Function).
- **O design:** o PDF "Foca — Telas principais" (19 telas de celular). As imagens **não entram no repositório** (resposta do Miguel na Etapa 0): a conferência é feita contra o PDF que o Miguel tem. As telas:
  1. **Login** ("Você chegou!"): Apple e Google (fora por enquanto, ver as decisões), e-mail + senha, Entrar, Criar conta, Esqueci minha senha, "Só quero dar uma olhada" e Política de privacidade.
  2. **Onboarding em 3 passos**, com "Pular por enquanto": (1) estudante ou profissional; (2) áreas de interesse em chips, em que a primeira escolhida vira a "Principal"; (3) nome completo e WhatsApp.
  3. **Início:** logo e avatar, busca, cartão do tempo da semana (ou do FocaFlix), Gratuitos desta semana, Estreiam na próxima semana, Minhas compras, Apostilas, Documentos, Catálogo FocaFlix, Novidades, Top 10, Sugestões pra você e "Tem muito mais esperando".
  4. **Catálogo FocaFlix:** grade com chips de área e faixas de venda.
  5. **Busca no Início:** procurando "certificado", mostra os certificados da pessoa e os que ela pode solicitar.
  6. **Cursos:** busca, Minhas compras (com "Continuar aula"), chips de área, Disponíveis agora · gratuitos, Congressos e Catálogo FocaFlix.
  7. **Sheet do congresso:** Comprar esta edição ou Assinar o plano Anual.
  8. **Curso/aula:** player, Concluir aula, progresso, prazo da turma, cartão do certificado de 40 h, abas Aulas/Materiais e Recomendados.
  9. **Certificados:** Consultar outros, Solicitar, Seus certificados (Ver, Baixar, Material de bônus e Nota fiscal), Cursos que você assistiu (Emitir) e Cursos da plataforma anterior.
  10. **Certificado pronto:** prévia, Baixar PDF, Compartilhar e oferta do FocaFlix.
  11. **Perfil:** cartão da pessoa, Seu plano (upgrade SetePlay), Conta, Ajuda e Sair.
  12. **Modais:** paywall FocaFlix; "Mandou bem!" (aula concluída → solicitar certificado); "Certificado confirmado" (com contagem e oferta); order bump de certificados; "Hoje é o último dia"; curso sem turma aberta (FocaFlix ou comprar só este curso).
- **Barra de abas:** Início, Cursos, Certificados, **Notificações** (a caixa de entrada) e Perfil.
- **Referências (só leitura, não altere nada lá):**
  - **foca-mobile** (`C:\Users\cesse\Documents\foca-mobile`, v2, SDK 57). Tem quase tudo isso em outro visual. Rotas em `app/`, telas em `src/telas/`, acesso ao servidor em `src/servidor/`. É a referência de lógica e de chamadas ao servidor. O código é reescrito no padrão do `docs/estrutura.md`: nada é copiado como está.
  - **foca-app** (`C:\Users\cesse\Documents\foca-app`). O `docs/portas.md` é o catálogo das RPCs e funções, e o `Foca_Estrutura_Banco.md` descreve o banco.
  - **`docs/estrutura.md`:** a especificação. Desvio precisa de autorização.

### Decisões do Miguel (14/12)

1. Dados reais onde o servidor já tem a porta. **O que falta no servidor fica oculto** (a seção não aparece) e entra em `docs/pendencias-servidor.md`, para virar PR no foca-app.
2. **Pagamentos: só a interface.** Os botões de assinar e comprar abrem os modais, mas não compram. A compra fica para a fase própria (`features/compras`).
3. **Visitante** ("Só quero dar uma olhada"): navega pelo Início, Cursos e Catálogo. Ao tentar agir (assistir, certificado, perfil, notificações), vai para o login.
4. **Onboarding:** aparece uma vez, depois de criar a conta ou no primeiro login. "Pular por enquanto" adia (`adiar_onboarding`), e quem decide se ele aparece é o servidor (`onboarding_deve_mostrar`).
5. **Login com o Google e com a Apple: fora por enquanto** (Miguel, 14/12, durante a Etapa 2). A entrada fica só com e-mail e senha, e os botões não aparecem.
6. **Modais desta fase:** o paywall FocaFlix, o sheet do congresso e do curso sem turma, o "Mandou bem!" e o "Certificado confirmado". **Ficam fora:** o order bump e o "Hoje é o último dia".

### O que o servidor já tem, por tela

| Tela | Portas (as mesmas que o foca-mobile usa) |
|---|---|
| Login | e-mail/senha (`signInWithIdToken` do Google e da Apple fica para depois), `resetPasswordForEmail`, `reparar_perfil_proprio` |
| Onboarding | `categorias`, `completar_perfil`, `adiar_onboarding`, `registrar_onboarding_visto` |
| Início, Cursos e Catálogo | `view_catalogo_aluno` (`secao` no_ar/em_breve/catalogo, `eh_estreia`, `dias_para_estreia`, `fim_aulas_em`, `da_area_do_aluno`, `tipo` curso/congresso…), `top_conteudos_assistidos`, `meus_conteudos_aba`, `apostilas_do_aluno`, `documentos_do_aluno`, `vitrines`/`vitrine_conteudos`, `usuario_areas`, `popup_focaflix`/`oferta_focaflix`, `planos_seteplay` |
| Curso/aula | `conteudos`, `rpc_acesso_conteudo`, `rpc_aulas_liberadas`, `rpc_materiais_liberados`, `progresso` (upsert) |
| Certificados | `certificados`, `rpc_emitiveis_pelo_plano`, `solicitar_certificado_assinatura`, `meus_certificados_legado`, as funções `consulta-certificados`, `certificados-legado` e `certificado-imagem`, o bucket `certificados` e `registrar_download_certificado` |
| Perfil | `usuarios`, `assinaturas` + `planos`, `planos_seteplay`, `atualizar_perfil` e a função `excluir-conta` |
| Notificações | `minhas_notificacoes`, `marcar_lida`, `notificacoes_nao_lidas`, `preferencias_notificacoes` |

Confira cada porta no `docs/portas.md` e nos tipos gerados (`pnpm gen:types`) antes de usar: os nomes acima vêm do foca-mobile e podem ter mudado.

### O que falta no servidor (oculto nesta fase)

- "Avisar"/"Avisado" por curso, que inscreve a pessoa no curso. Hoje só existem avisos por área.
- Novidades (cursos que acabaram de chegar).
- A regra do cartão do Início: de domingo a quarta, o tempo do certificado; de quinta a sábado, o FocaFlix. É regra de exibição por data, e por isso o servidor decide: o app não monta essa regra.
- Os certificados dentro da busca do Início. A seção de certificados só aparece se houver uma porta que busque por texto; senão, a busca do Início mostra só cursos.
- O order bump de certificados e o modal "Hoje é o último dia".

## Regras inegociáveis

1. **Git**
   - Branch `feat/fase-01-telas`, criada a partir da `main` atualizada (`git pull github-cess main`).
   - **Você não faz commit, não faz push e não abre PR.** No fim de cada etapa, pare, mostre o resumo e espere o Miguel commitar e mandar seguir.
   - Ao retomar: `git fetch github-cess` e conferir se a `main` andou.
2. **Perguntas no começo.** Faça todas as perguntas na Etapa 0. Se surgir dúvida no meio, pare e pergunte. Não decida sozinho regra de negócio, permissão ou comportamento de produto.
3. **Servidor primeiro.** O app só exibe. Liberado ou bloqueado, preço, prazo, "pode solicitar" e plano vigente vêm do servidor. Se a porta não existir, a seção fica oculta e vai para `docs/pendencias-servidor.md`. Nada de migration aqui: a `supabase/` continua inativa.
4. **Sem `select('*')`.** Sempre a lista de colunas, inclusive nas views. O foca-mobile usa `*` na `view_catalogo_aluno`: aqui, não.
5. **Sem Base64**, com os assets em `assets/`. Em cada resumo, diga onde cada asset novo é referenciado.
6. **Textos com `t()`** (namespace por feature) e **estilos com tokens.** Nada de cor, espaçamento ou fonte solta.
7. **O Expo muda a cada SDK.** Consulte https://docs.expo.dev/versions/v58.0.0/ e https://docs.expo.dev/llms.txt antes de usar uma API. Instale com `pnpm expo install` e pare o Metro antes. **Dependência nova: diga o que é e por que, e espere o OK** (ver a Etapa 0).
8. **Banco e contas.**
   - Proibido: `supabase link`, `db push`, `functions deploy` e `start`; `eas init`, `build`, `submit` e `update`.
   - O `pnpm gen:types` só lê.
   - O login de teste no foca-dev é feito pelo Miguel no aparelho: não digite senha.
9. **Segredos.** Não leia o `.env.local`. Variável nova vai para o `.env.example` (só o nome), e o Miguel preenche.
10. **Escopo.** Nada de compra real, push de notificação, order bump nem "último dia".

## Formato de cada parada

O mesmo da Fase 00:

```text
⏸️ PARADA: Etapa N de 7, <nome>

Feito:
- ...
Decisões tomadas (só escolhas técnicas dentro do docs/estrutura.md):
- ... (e por quê)
Arquivos:
- criados: ...
- alterados: ...
- removidos: ...
Assets e onde são referenciados: ... (ou "nenhum")
Pendências de servidor encontradas: ... (ou "nenhuma")
Conferência: lint ✓/✗ · typecheck ✓/✗ · testes ✓/✗ (N testes) · format ✓/✗ · expo-doctor ✓/✗ (quando rodar)
No aparelho: o que foi conferido contra o design (ou "não rodou")
Riscos ou pendências: ... (ou "nenhum")
Commit sugerido: <mensagem em português>
Próxima: Etapa N+1, <nome>

Aguardando você commitar e mandar seguir.
```

A memória da rodada (`docs/memoria/2026-12-14-fase-01-telas.md`) é atualizada em toda parada, como na Fase 00.

## Etapa 0: leitura e perguntas (sem código)

1. Leia o `AGENTS.md`, o `docs/estrutura.md`, a memória da Fase 00, este prompt e o `docs/portas.md` do foca-app.
2. Leia no foca-mobile: as rotas (`app/`), as telas (`src/telas/`), o acesso ao servidor (`src/servidor/`), os tokens (`src/estilo/tokens.ts`), o `Mascote.tsx` e o `PlayerFoca.tsx`.
3. Confira os tipos do banco: rode o `pnpm gen:types` (autorizado, só leitura) e veja se as portas da tabela acima existem com esses nomes e parâmetros.
4. Crie a memória da rodada e a linha no índice.
5. Faça **todas** as perguntas de uma vez. No mínimo:
   - As imagens do design entram no git (`docs/design/fase-01/`, um PNG por tela)?
   - As dependências novas, com o motivo de cada uma. Previsão: `@expo/vector-icons`, `@react-native-google-signin/google-signin`, `expo-apple-authentication`, `expo-crypto`, `expo-file-system`, `expo-sharing` e o player de vídeo (o mesmo do foca-mobile?).
   - Login com Google: os IDs de cliente (web, Android e iOS) do foca-dev vão no `.env.local`. O pacote de desenvolvimento `br.com.cessetembro.foca.dev` já está cadastrado no Google Cloud com o SHA-1 do build de desenvolvimento?
   - Apple: entra agora (só iOS, sem Mac para testar) ou fica a interface com o botão oculto no Android?
   - Fontes Uncage e Mozilla Text: podem vir do foca-mobile (`assets/fontes/`)?
   - Política de privacidade e Central de ajuda: abrem o mesmo endereço do foca-mobile?
   - O que muda em relação ao foca-mobile e não está no design (ex.: medalhas, teste grátis, Instagram)? Fica fora?
6. Espere as respostas.

## Etapa 1: visual e peças genéricas

1. **Fontes:** Uncage nos títulos e Mozilla Text no texto, em `assets/fonts/`, com o plugin `expo-font` no `app.config.ts` e os nomes em `src/theme/tokens.ts`. O build é novo.
2. **Imagens:** a mascote (acenando, com cronômetro, com o diploma, espiando), o logo do CESS e a onda do login em `assets/images/`, com nomes em minúsculas e hífen e `@2x`/`@3x` quando houver.
3. **Tokens conferidos com o design:**
   - o marinho escuro dos botões e títulos;
   - o amarelo do CTA;
   - o verde dos selos "Concluída" e "Curso comprado", o magenta do "Novo" e o rosa dos avisos;
   - os cinzas de borda e de fundo;
   - raios (cartão, pílula), sombras e tamanhos de texto.

   Cor nova entra primeiro na paleta. O modelo do tema escuro ganha os nomes novos, vazios.
4. **Peças em `src/components/`**, cada uma com tokens, `accessibilityLabel`, `testID` e teste quando tiver comportamento:
   - `Text`: variantes novas (display, para a Uncage; heading; label);
   - `Button`: variantes do design (primary marinho, cta amarelo, outline, ghost, dark para a Apple), ícone à esquerda;
   - `TextField` (com rótulo e erro), `SearchField`, `Chip` (selecionável, com selo opcional), `Badge`;
   - `Avatar` (iniciais), `ProgressBar` e `SegmentedProgress` (os passos e as aulas);
   - `Countdown` (só exibe os dias, horas e minutos que receber), `SectionHeader` (título, subtítulo e "ver todos →");
   - `HorizontalList`, `PosterCard` (capa com `expo-image`, cadeado e selo), `ListItem` (linha com seta);
   - `SegmentedTabs` (Aulas/Materiais) e `Mascot` (imagem da mascote por nome);
   - `Sheet` e `Dialog` como layout. A apresentação usa `presentation: 'formSheet'` e `'transparentModal'` do Expo Router, conforme a documentação v58: sem lib de bottom sheet.
5. **Ícones:** `@expo/vector-icons` (se aprovado), num wrapper `Icon` com os nomes usados.
6. Uma rota só de desenvolvimento (`/dev/pecas`), que mostra as peças para conferir no aparelho.
7. **Conferência:** `pnpm check`, `pnpm format:check` e `pnpm dlx expo-doctor`; build novo no celular.

⏸️ **PARADA 1.**

## Etapa 2: login e navegação

1. **`features/auth`:**
   - `api.ts`: e-mail/senha, criar conta (nome e telefone nos metadados, como no foca-mobile), esqueci a senha, nova senha e sair. Google e Apple ficam fora por enquanto; o `reparar_perfil_proprio` vai para a Etapa 3, junto com o perfil;
   - `SessionProvider` + `useSession()`, que ouve o `onAuthStateChange`;
   - modo visitante numa chave do `src/storage` (`foca.visitante`).
2. **Rotas:** grupos `(auth)` (entrada, criar-conta, esqueci-senha) e `(app)` com `Stack.Protected`, mais `nova-senha` pelo link `foca-dev://nova-senha`.
   - Dentro de `(app)`, as abas `(tabs)` com Início, Cursos, Certificados, Notificações e Perfil, e a barra do design (pílula marinho com o rótulo na aba ativa).
   - O visitante entra no `(app)`. As rotas que pedem conta o mandam para a entrada.
3. **O diagnóstico** sai do `/` e vira `/dev/diagnostico`, só na variante `development`. O teste das rotas e o fluxo do Maestro acompanham.
4. **Telas:**
   - `Entrada`: o design 1, com a onda e a mascote;
   - `CriarConta`, `EsqueciSenha` e `NovaSenha`, no visual do design;
   - erros que nunca revelam se o e-mail existe.
5. **Abas** com telas provisórias ("em construção"), que as próximas etapas substituem.
6. **Testes:** `api.test.ts` com o Supabase imitado (`jest/mocks/supabase.ts`); as telas de entrada; e o roteador (sem sessão vai para a entrada, visitante vai para as abas, com sessão vai para as abas).
7. **No aparelho:** entrar com e-mail e como visitante, e sair.

⏸️ **PARADA 2.**

## Etapa 3: onboarding e Perfil

> Ajustada em 15/12/2026 com as decisões do Miguel durante a etapa: o plano atual fica oculto
> (o aluno não tem porta para ler o plano vigente); a exclusão segue o fluxo novo do servidor; a
> foto do perfil entra; a Central de ajuda abre a página do site.

1. **`features/perfil`:**
   - perfil da sessão (`onboarding_deve_mostrar`, nome, e-mail, documento e avatar), com
     `reparar_perfil_proprio` quando a linha falta;
   - `categorias` e `usuario_areas`;
   - `completar_perfil`, `adiar_onboarding`, `registrar_onboarding_visto` e `atualizar_perfil`;
   - nome no certificado e CPF (gravados em `usuarios`, o CPF só quando ainda não há documento);
   - planos à venda (`planos_seteplay`). **O plano atual não**: a `assinatura_vigente_de` é só
     `service_role`, e a porta do aluno vai para `docs/pendencias-servidor.md`;
   - foto (`expo-image-picker`, `expo-image-manipulator` e `expo-file-system`, bucket `avatares`);
   - exclusão de conta com prazo (`minha_exclusao`, `solicitar_minha_exclusao` e
     `recuperar_minha_conta`), e não a Edge `excluir-conta`, que é só dos apps antigos.
2. **Onboarding (`screens/Onboarding`)** com os 3 passos do design:
   - aparece quando o servidor diz `onboarding_deve_mostrar` (`src/app/(app)/_layout.tsx`);
   - passo a passo com estado simples; máscara do WhatsApp só na exibição.
3. **Perfil (`screens/Perfil`):**
   - cartão com avatar, nome e e-mail;
   - ofertas de plano com certificado, com o preço do servidor (só exibe);
   - Conta: Minhas compras (por enquanto, a aba Cursos) e Dados pessoais e conta;
   - Ajuda: Central de ajuda (página do site), Notificações e Sair da conta.
4. **Dados pessoais (`screens/DadosConta`):** foto, nome no certificado e CPF, tipo, áreas e
   WhatsApp (react-hook-form), e-mail e o caminho para excluir a conta.
5. **Exclusão:** `screens/ExcluirConta` (bloqueios, o que se perde, EXCLUIR e a espera do servidor)
   e `screens/ContaDesativada` (recuperar ou sair).
6. **Testes** de api e utils, e o fluxo pelo roteador (onboarding concluir, errar e pular; conta
   desativada; Perfil; dados; exclusão).

⏸️ **PARADA 3.**

## Etapa 4: Início, Cursos e Catálogo

> Ajustada em 16/12/2026 com as decisões do Miguel durante a etapa:
>
> - uma Início só até a `minha_assinatura()` existir: o cadeado sai só com `acesso_proprio`;
> - as ofertas do FocaFlix (cartão, faixas, barra e a opção do curso sem turma) seguem a
>   `oferta_focaflix`;
> - o pop-up automático segue a `popup_focaflix` e registra visto, fechado e clicado, como no PWA;
> - até a Etapa 5, os cartões só abrem o sheet do congresso e o do curso sem turma.
>
> O foca-mobile não tem o FocaFlix: a referência é o PWA (`foca-app/src/lib/*.js`).

1. **`features/catalogo`:**
   - catálogo do aluno pela `view_catalogo_aluno`, com as colunas listadas, agrupado por `secao`;
   - Top 10, Minhas compras (`meus_conteudos_aba`), Apostilas, Documentos e Congressos (`tipo='congresso'`);
   - Sugestões pela `da_area_do_aluno` e os chips de área.
   - Componentes: `CursoPoster`, `CursoCompraCard`, `CongressoCard`, `MaterialCard` (apostila/documento), `Top10Item`, `CartaoSemana` e `FocaflixCard`.
2. **Início (`screens/Inicio`):** as seções do design na ordem dele.
   - Seção sem dado ou sem porta fica oculta: Novidades, Avisar e os certificados da busca.
   - Visitante vê o mesmo, sem Minhas compras.
3. **Busca:** filtra os cursos pelo nome. Se houver porta para isso, filtra no servidor (`meus_conteudos_aba` tem busca); senão, na lista já carregada. Vale para o Início e para os Cursos.
4. **Cursos (`screens/Cursos`)** e **Catálogo FocaFlix (`screens/CatalogoFocaflix`)**, com os chips de área e as faixas de oferta.
5. **Modais:**
   - paywall FocaFlix (design 13), com o preço do servidor;
   - sheet do congresso (design 9) e do curso sem turma (design 19).

   Os botões não compram e só fecham o modal. O `registrar_intencao_compra` fica só no PWA (foca-app): foi criado para um cenário de lá e não se aplica ao app nativo (resposta do Miguel na Etapa 0).
6. **Testes** de api e utils, das telas nos 4 estados e do visitante.

⏸️ **PARADA 4.**

## Etapa 5: curso e aula

> Ajustada em 16/12/2026 com as decisões do Miguel durante a etapa:
>
> - "Solicitar certificado" leva à aba Certificados (a solicitação é da Etapa 6);
> - o "Mandou bem!" aparece a cada aula concluída e só oferece o certificado à venda;
> - Recomendados: cursos da mesma área, do catálogo;
> - o player é o do foca-mobile reescrito, com a camada de controles e a tela cheia
>   (`expo-screen-orientation`).
>
> O contrato da tela vem do PWA (`foca-app/src/Curso.jsx`).

1. **`features/aulas`:** acesso (`rpc_acesso_conteudo`), aulas, materiais, progresso (upsert com chave `usuario_id,item_id`), com mutation que invalida o progresso e o catálogo.
2. **Player:** o mesmo do foca-mobile, se aprovado na Etapa 0, num componente da feature.
3. **Curso (`screens/Curso`, rota `curso/[id]`):**
   - player, "Aula X de Y", Concluir aula, cartão do curso (prazo e progresso vindos do servidor), cartão do certificado de 40 h (só quando o servidor disser que pode), abas Aulas/Materiais e Recomendados;
   - visitante vai para a entrada.
4. **Modal "Mandou bem!"** ao concluir a aula, com "Solicitar certificado" se o servidor permitir.
5. **Testes** de api e da tela (concluir aula, trocar de aba, sem acesso).

⏸️ **PARADA 5.**

## Etapa 6: Certificados

> Ajustada em 16/12/2026 com as decisões do Miguel durante a etapa:
>
> - emitir pelo plano é de verdade (`solicitar_certificado_assinatura`), com o "Certificado
>   confirmado" depois;
> - "Cursos que você assistiu": os emitíveis que a pessoa começou;
> - a compra do certificado é um sheet só de interface (`comprar-certificado/[id]`);
> - "Ver" abre o "Certificado pronto" (prévia, Baixar PDF e Compartilhar).
>
> A referência é o PWA (`foca-app/src/Certificados.jsx` e as Edges).

1. **`features/certificados`:**
   - seus certificados (com a nota fiscal e o bônus);
   - cursos que pode emitir (`rpc_emitiveis_pelo_plano`) e solicitar (`solicitar_certificado_assinatura`);
   - plataforma anterior (`meus_certificados_legado` e `certificados-legado`);
   - Ver/Baixar (URL assinada do bucket `certificados` + `registrar_download_certificado`) e Compartilhar (`certificado-imagem`), com `expo-file-system` e `expo-sharing`, se aprovados;
   - consultar outros (`consulta-certificados`).
2. **Telas:** `Certificados` (design 11), `CertificadoPronto` (design 17), `ConsultarCertificados` e `SolicitarCertificado`.
3. **Modal "Certificado confirmado"** (design 15). A contagem usa o fim das aulas vindo do servidor.
4. **Testes** de api e das telas.

⏸️ **PARADA 6.**

## Etapa 7: Notificações e entrega

1. **`features/notificacoes`:** lista (`minhas_notificacoes`), marcar como lida, contador na aba (`notificacoes_nao_lidas`) e as preferências usadas pelo Perfil. O push fica para a fase própria.
2. **Tela `Notificacoes`** (a 4ª aba), com os 4 estados.
3. **Maestro:** fluxos `login.yaml`, `visitante.yaml` e `certificado.yaml`. Rodar, se o Maestro estiver instalado.
4. **Documentação:**
   - `docs/pendencias-servidor.md` com o que faltou no foca-app (porta, para quê, qual tela);
   - `docs/estrutura.md`, seções 5, 11 e 13;
   - `AGENTS.md`, se surgiu regra permanente;
   - a memória da rodada fechada.
5. **Conferência final:** `pnpm check`, `pnpm format:check`, `pnpm dlx expo-doctor` e `git status` (sem `.env.local`, `android/` nem `ios/`).

⏸️ **PARADA FINAL**, com o resumo geral, as pendências e o texto sugerido para o PR.

## Critérios de pronto

- [ ] As telas do design abrem no Android (build de desenvolvimento), com dados do foca-dev e conferidas contra as imagens.
- [ ] Login com e-mail, modo visitante, onboarding e sair funcionando.
- [ ] Nenhuma decisão de negócio no app; o que faltou no servidor está em `docs/pendencias-servidor.md`.
- [ ] Nenhum `select('*')`, Base64, texto solto ou cor solta.
- [ ] `pnpm check`, `pnpm format:check` e `pnpm dlx expo-doctor` verdes.
- [ ] Memória, `estrutura.md` e `AGENTS.md` atualizados.
