# Memória do projeto — histórico das rodadas

O `AGENTS.md` da raiz guarda só o que vale para qualquer tarefa. Aqui fica o histórico: o que cada
rodada fez, provas e pendências. A distribuição é a mesma do `docs/memoria/` do foca-app.

- Para achar o que já foi decidido sobre uma área: `grep -ril '<termo>' docs/memoria`.
- Portas do servidor (RPCs, funções e quem chama cada uma): `docs/portas.md` do foca-app, enquanto o
  banco e as funções morarem lá.
- Rodada nova: arquivo `AAAA-MM-DD-assunto.md` nesta pasta + uma linha neste índice, no mês certo.
- A data do arquivo é a primeira data do título da rodada; o arquivo traz também o que aconteceu depois
  (correções, pendências resolvidas).

## dezembro de 2026

- 10/12 — FASE 00: ESQUELETO DO FOCA-NATIVE (template do Expo vira a base do Foca, com o Supabase como servidor; só estrutura, sem telas de produto; branch `feat/esqueleto`; Etapa 1 commitada em 11/12 e pnpm no lugar do npm; Etapa 2, fundações do `src/`, em 11/12; Etapa 3, o app abrindo no celular, em 11/12; PR #1 na `main` em 14/12; modelo do modo escuro e Etapa 4, pastas de apoio e travas, em 14/12; Etapa 5, documentação, AGENTS.md e gatilho da memória, em 14/12) → [2026-12-10-fase-00-esqueleto.md](2026-12-10-fase-00-esqueleto.md)
- 14/12 — FASE 01: TELAS PRINCIPAIS DO NOVO DESIGN (login, onboarding, Início, Cursos, Catálogo FocaFlix, curso/aula, Certificados, Perfil e Notificações, com dados reais do foca-dev; branch `feat/fase-01-telas`; Etapa 0 em 14/12; Etapa 1, visual e peças genéricas, em 14/12; Etapa 2, login por e-mail e navegação, em 14/12; Etapa 3, onboarding, Perfil e dados da conta, em 15/12; Etapa 4, Início, Cursos e Catálogo FocaFlix, em 16/12) → [2026-12-14-fase-01-telas.md](2026-12-14-fase-01-telas.md)
