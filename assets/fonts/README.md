# Fontes do app

As fontes da marca estão aqui desde a Fase 01 (14/12/2026), copiadas do foca-mobile:

| Arquivo                                                     | Família        | Peso               | Onde aparece                                                    |
| ----------------------------------------------------------- | -------------- | ------------------ | --------------------------------------------------------------- |
| `uncage-regular.ttf`, `uncage-bold.ttf`                     | `UNCAGE`       | 400, 700           | Chamadas em caixa alta (variante `display` do `Text`, contagem) |
| `mozilla-text-regular.ttf`, `-medium`, `-semibold`, `-bold` | `Mozilla Text` | 400, 500, 600, 700 | Todo o resto (títulos, texto, botões)                           |

## Como funciona

- **Plugin `expo-font` no `app.config.ts`:** embute os arquivos no build. O app não carrega
  nada ao abrir, e a splash não precisa esperar.
- **O nome da família é o mesmo no Android e no iOS.**
  - No iOS, o nome vem de dentro do arquivo: "UNCAGE" e "Mozilla Text".
  - No Android, o plugin registra a família com o nome dado no `app.config.ts`, e lá usamos o
    mesmo nome.
  - Por isso o `src/theme/tokens.ts` (`fontFamily`) não precisa de `Platform.select`.
- **O peso escolhe o arquivo:** `fontWeight: '700'` com `fontFamily: 'Mozilla Text'` usa o
  `mozilla-text-bold.ttf`.

## Como adicionar uma fonte

1. **O arquivo:** `.ttf` ou `.otf` nesta pasta, com o nome em minúsculas e com hífen. Nunca em
   Base64 no código.
2. **O plugin:** acrescente o caminho e o peso em `FONTES`, no `app.config.ts`. Para saber o nome
   da família que o iOS vai usar, leia o nome de dentro do arquivo: abra-o no visualizador de
   fontes do sistema, ou use um leitor da tabela `name`. Use esse mesmo nome no Android.
3. **O nome:** em `src/theme/tokens.ts`, acrescente a família em `fontFamily`.
4. **Build novo** (`pnpm android` ou `pnpm ios`): o plugin só age no build.
5. **Conferência:** o teste do `app.config.test.ts` confere que os arquivos existem e que o
   Android e o iOS recebem os mesmos.

Documentação: https://docs.expo.dev/versions/v58.0.0/sdk/font/ e
https://docs.expo.dev/develop/user-interface/fonts/
