# `__e2e__/`: testes ponta a ponta com o Maestro

Cada `.yaml` daqui é um fluxo do [Maestro](https://docs.maestro.dev): ele abre o app de verdade
num emulador ou celular Android e toca na tela como uma pessoa, achando os elementos pelo `testID`
(no Maestro, `id`).

| Fluxo              | O que confere                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `diagnostico.yaml` | Abre o "Foca (Dev)", espera a entrada ou o Início, abre o diagnóstico pelo link `foca-dev://dev/diagnostico` e espera a conexão "Ok" |

Os fluxos rodam na máquina de quem tem emulador ou celular. Ainda não rodam no GitHub.

## Instalar o Maestro (uma vez)

Siga a página oficial: <https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli>. No
Windows, em resumo:

1. O Maestro precisa do Java 17 ou mais novo, com o `JAVA_HOME` apontando para ele. O JDK que o
   build Android já usa serve. Confira com `java -version`.
2. Baixe o
   [`maestro.zip` da última versão](https://github.com/mobile-dev-inc/maestro/releases/latest/download/maestro.zip)
   e extraia numa pasta fixa, por exemplo `C:\maestro`.
3. Ponha `C:\maestro\bin` no `Path` da sua conta: menu Iniciar > "Editar as variáveis de ambiente
   para sua conta" > `Path` > Editar > Novo. Feche e abra o terminal de novo.
4. Confira com `maestro --help`.

## Rodar

1. Com o emulador aberto ou o celular ligado pelo cabo, instale o build de desenvolvimento, se
   ainda não estiver lá: `pnpm android`.
2. Suba o Metro com `pnpm start` e abra o app uma vez, até aparecer o diagnóstico. O build de
   desenvolvimento guarda esse endereço e o reabre sozinho quando o Maestro reinicia o app.
3. Em outro terminal, na raiz do projeto:

   ```bash
   maestro test __e2e__/diagnostico.yaml
   ```

O fluxo passa quando o título do diagnóstico aparece e a conexão mostra "Ok (Auth …)". Para o "Ok",
o `.env.local` precisa estar preenchido.

## Quando um fluxo falha

- **Parou na tela do build de desenvolvimento** (a lista de servidores ou "There was a problem
  loading the project"): o Metro não está rodando ou o aparelho não chega até ele. Abra o app à mão
  com o `pnpm start` rodando e rode o fluxo de novo.
- **Não achou um `id`:** `maestro hierarchy` mostra os elementos que estão na tela, com os ids.
  Confira se o `testID` do componente não mudou.

## Regras

- Ache os elementos pelo `testID`, nunca pelo texto da tela: o texto muda com o idioma e com a
  revisão dos textos. O texto só entra para conferir um resultado, como o "Ok" acima.
- Um fluxo por assunto, com o nome da tela ou da funcionalidade (`diagnostico.yaml`, `login.yaml`).
