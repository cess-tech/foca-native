# features/perfil

O perfil da pessoa (dados, áreas, foto), o onboarding em 3 passos, as ofertas de plano do Perfil
e a exclusão de conta com prazo.

- **Quem decide é o servidor:**
  - o onboarding aparece quando a coluna calculada `usuarios.onboarding_deve_mostrar` diz;
  - `completar_perfil` e `atualizar_perfil` validam o nome, o WhatsApp e as áreas;
  - a exclusão segue o que `minha_exclusao` devolve (prazo, bloqueios, segundos de espera);
  - o app só valida a forma do dado antes de enviar (`utils.ts`), para avisar mais cedo.
- **Roteamento** (`src/app/(app)/_layout.tsx`): com a exclusão agendada, só a tela de conta
  desativada; com o onboarding pedido, só o onboarding; senão, as abas. Ao concluir, pular ou
  recuperar, as consultas são lidas de novo e as rotas protegidas trocam a tela.
- **Plano atual:** não aparece. O aluno não tem porta para ler o plano vigente
  (`docs/pendencias-servidor.md`, item 1). O Perfil mostra só as ofertas (`planos_seteplay`).
- **Foto** (`avatar.ts`): bucket privado `avatares`, `<uid>/avatar.jpg`, JPEG quadrado de até
  512 px, como no foca-app. Exibição por URL assinada de 1 h (`useAvatarUrlQuery`). Os bytes da
  foto saem do `bytes.ts` (`expo-file-system`) no celular e do `bytes.web.ts` (`fetch`) no
  navegador.
- **Exclusão:** pelas RPCs novas (`minha_exclusao`, `solicitar_minha_exclusao` e
  `recuperar_minha_conta`), não pela Edge `excluir-conta`, que é só dos apps antigos.
