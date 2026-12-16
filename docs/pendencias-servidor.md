# Pendências de servidor do foca-native

> **O que é:** o que as telas do app nativo precisam do servidor e que ainda não existe. Enquanto
> a pasta `supabase/` daqui estiver inativa, cada item vira PR no **foca-app** (migration, RPC ou
> Edge Function) e depois `pnpm gen:types` aqui. Até lá, a parte da tela que depende dele fica
> oculta: o app não inventa a regra (servidor primeiro, `AGENTS.md`).
>
> **Como manter:** item novo entra com a tela, o porquê e a proposta. Item resolvido sai daqui e
> vai para a memória da rodada que o usou.

| # | Falta | Tela que espera | Por que o app não faz sozinho | Proposta |
|---|---|---|---|---|
| 1 | **Plano vigente do aluno** | Perfil, "Seu plano" (FocaFlix ativo, renova em…). Início e Catálogo: quem assina ainda vê o cadeado nos cursos do catálogo, e a Início do assinante (sem cadeado e sem ofertas) espera esta porta (Etapa 4) | A `assinatura_vigente_de(usuario)` decide a assinatura que vale (paga antes de cortesia, confirmada antes de teste, plano maior, vence mais tarde), mas é só `service_role`. Copiar a régua no app já exigiu duas correções no foca-mobile e erra com relógio do celular (decisão do Miguel de 15/12/2026). | RPC `minha_assinatura()` para `authenticated`, que chama `assinatura_vigente_de(auth.uid())` e devolve a linha (plano, gateway, expira_em, cancelada, ilimitado, certificado_incluso) |
| 2 | **"Avisar" por curso** | Início, "Estreiam na próxima semana" (botão Avisar/Avisado) | Hoje só existem avisos por área (`turma_amanha`, `gratuitos_da_semana`, `novo_na_area`). Pelo design, quem ativa o aviso de um curso já fica inscrito nele. | Tabela de avisos por curso com RLS do dono + RPCs `avisar_curso(conteudo)` / `parar_aviso_curso(conteudo)`, e o tipo de notificação na fila |
| 3 | **Novidades** | Início, "Novidades" (cursos que acabaram de chegar) | Não há porta que diga o que é "novo" (há quanto tempo, quais tipos). | Seção na `view_catalogo_aluno` ou RPC `novidades_catalogo(limite)` com a regra no servidor |
| 4 | **Cartão que alterna no Início** | Início, cartão do tempo da semana ↔ FocaFlix | Regra por dia da semana (domingo a quarta: tempo do certificado; quinta a sábado: FocaFlix) é regra de exibição, decidida no servidor, como o `popup_focaflix`. | RPC `cartao_inicio()` → `{tipo: 'certificado' \| 'focaflix', fim_aulas_em?}` |
| 5 | **Certificados na busca do Início** | Início, busca por "certificado" (seus certificados e os que pode solicitar) | Não há porta que busque certificados e cursos emitíveis por texto numa chamada só. | RPC `buscar_certificados(termo)` ou o termo nas portas que já existem (`rpc_emitiveis_pelo_plano`) |
| 6 | **Order bump de certificados** | Modal "Leve também o certificado destes cursos" (fora da Fase 01) | Quais cursos sugerir e o preço de cada um. | A partir da `rpc_certificados_a_venda`, com a sugestão por afinidade no servidor |
| 7 | **"Hoje é o último dia"** | Modal das aulas que saem do ar à meia-noite (fora da Fase 01) | Quando mostrar e para qual curso. | RPC no padrão do `popup_focaflix` (`{mostrar, motivo, conteudo}`) |
| 8 | **Condições da compra avulsa** | Sheet do curso sem turma, "Comprar só este curso" (o design diz "Aulas por 2 meses + certificado de 40 h") | O prazo do acesso avulso e a carga do certificado são regras do servidor (`compras.acesso_expira_em`, `carga_horaria_horas`). Escrever "2 meses" no app copiaria a regra. Por enquanto o texto é genérico ("Aulas e certificado deste curso"). | O prazo do avulso (em dias) numa porta que o app já lê, por exemplo uma coluna na `view_catalogo_aluno` ou na `planos_seteplay` |

## Configuração do painel (não é migration)

| Falta | Onde | Por quê |
|---|---|---|
| `foca-dev://**` nas Redirect URLs | Supabase do foca-dev › Authentication › URL Configuration | Sem isso, os links de confirmação e de nova senha dos e-mails abrem o site em vez do app (Etapa 2 da Fase 01). Em produção, `foca://**` já está lá pelo foca-mobile |
