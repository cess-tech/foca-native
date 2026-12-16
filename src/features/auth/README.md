# features/auth

Login por e-mail e senha no Supabase Auth, a sessão do app e o modo visitante.

- **Sessão** (`session.tsx`): o `SessionProvider` fica no `src/app/_layout.tsx`. As rotas
  protegidas (`Stack.Protected`) escolhem o grupo pelo estado dele:
  - `(auth)`: sem conta;
  - `(app)`: com conta ou visitante;
  - `nova-senha`: veio do link do e-mail.
- **Visitante:** "Só quero dar uma olhada" grava `visitante` no `src/storage`. Ao entrar com uma
  conta, a marca some. Ao tentar algo que pede conta, a tela chama `leaveGuest()` e a pessoa volta
  para a entrada.
- **Links dos e-mails:** voltam pelo esquema da variante (`foca-dev://nova-senha`,
  `foca-dev://confirmado`). Os tokens vêm no fragmento (`#access_token=…`), e o
  `openSessionFromLink` cria a sessão com eles.
  - Os endereços precisam estar nas Redirect URLs do painel do Supabase de cada ambiente
    (`foca-dev://**` no foca-dev).
  - O `src/app/+native-intent.tsx` manda esses links para `/`, para o roteador não abrir a tela
    de não encontrado.
- **Erros:** o `authErrorKey` traduz o código do Supabase Auth. O login nunca revela se o e-mail
  tem conta.
- **Fora por enquanto** (decisão do Miguel de 14/12/2026): o login com o Google e com a Apple.
