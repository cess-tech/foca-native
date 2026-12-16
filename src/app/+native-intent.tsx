// Os links dos e-mails de login (foca-dev://nova-senha#access_token=…, foca-dev://confirmado#…)
// não são telas: quem os trata é o SessionProvider (src/features/auth/session.tsx), que abre a
// sessão com os tokens. Aqui o roteador só é mandado para /, em vez de procurar uma rota com
// esse nome e cair na tela de não encontrado. A tela certa (nova senha ou início) vem das rotas
// protegidas do _layout.tsx.
// Documentação: https://docs.expo.dev/router/advanced/native-intent/
const LINKS_DE_LOGIN = /(?:^|:\/\/|\/)(nova-senha|confirmado)(?=[/?#]|$)/;

export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  // path pode chegar como a URL inteira (foca-dev://nova-senha#…) ou só o caminho (/nova-senha).
  if (path.includes('access_token=') || LINKS_DE_LOGIN.test(path)) {
    return '/';
  }
  return path;
}
