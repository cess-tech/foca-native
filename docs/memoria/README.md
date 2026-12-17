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
- 14/12 — FASE 01: TELAS PRINCIPAIS DO NOVO DESIGN (login, onboarding, Início, Cursos, Catálogo FocaFlix, curso/aula, Certificados, Perfil e Notificações, com dados reais do foca-dev; branch `feat/fase-01-telas`; Etapa 0 em 14/12; Etapa 1, visual e peças genéricas, em 14/12; Etapa 2, login por e-mail e navegação, em 14/12; Etapa 3, onboarding, Perfil e dados da conta, em 15/12; Etapa 4, Início, Cursos e Catálogo FocaFlix, em 16/12; Etapa 5, curso, aula e player, em 16/12; Etapa 6, Certificados, em 16/12) → [2026-12-14-fase-01-telas.md](2026-12-14-fase-01-telas.md)
- 15/12 — APP ANDROID COM "CANNOT FIND NATIVE MODULE 'EXPOIMAGEMANIPULATOR'" (diagnóstico durante a Etapa 3 da Fase 01: o celular rodava o APK de 11/12 e a pasta `android/` não era gerada de novo sem `prebuild --clean`; o servidor do ADB travava e o Expo desistia da descoberta do aparelho; código e build conferidos e certos, APK novo instalado em 15/12 às 13:48; como resolver cada erro; em 16/12, o Wi-Fi: PC e celular em redes diferentes com a mesma faixa de endereços; sem mudança de código) → [2026-12-15-build-android-modulo-nativo.md](2026-12-15-build-android-modulo-nativo.md)
- 16/12 — O APP NO NAVEGADOR, SÓ PARA DESENVOLVER (pedido do Miguel depois da Etapa 6: `pnpm web` na variante de desenvolvimento, sem trocar o PWA; versões `.web.ts` do armazenamento, das fontes, do player, dos arquivos do certificado e da foto; barra de abas e cabeçalho da Entrada corrigidos; depois, a máscara do player no navegador: quadro que rolava 4 px, vídeo menor que o quadro e botão dentro de botão; em 17/12, o Miguel viu que a pílula do YouTube e a barra fora do centro continuam no navegador e no celular, e decidiu testar o Video.js numa branch nova; o Video.js usa o mesmo iframe do YouTube, e as regras do YouTube proíbem camadas na frente do player; sem pacote novo) → [2026-12-16-web-desenvolvimento.md](2026-12-16-web-desenvolvimento.md)
