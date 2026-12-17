# features/aulas

A tela do curso: o conteúdo, o acesso da pessoa, as aulas, os materiais, o progresso e o player.

- **Quem decide é o servidor** (`docs/portas.md` do foca-app):
  - `rpc_acesso_conteudo`: se a pessoa assiste (`tem_acesso`, `motivo_acesso`), se a turma
    encerrou (`tela`), se as aulas ainda vão estrear (`em_breve`), até quando (`data_encerramento`,
    `dias_restantes`) e o certificado (comprado, emitido, à venda e até quando);
  - `rpc_aulas_liberadas`: as aulas na ordem, com `liberada` (a liberação por dia da turma, a
    compra ou a assinatura), `abre_em` e `concluida`;
  - `rpc_materiais_liberados`: os materiais, com `liberado` e o motivo (o bônus abre com o
    certificado).
- **Progresso:** a aula concluída é gravada direto na tabela `progresso` (upsert com a chave
  `usuario_id,item_id`, como no PWA; o RLS só deixa gravar a própria linha). Depois a lista de
  aulas é lida de novo, e o `concluida` dela vem do servidor.
- **Eventos de medida** (`registrar_evento`): `curso_aberto`, `aula_iniciada` e
  `aula_concluida`, iguais aos do PWA, para o Painel. Falha não segura a tela.
- **O app só apresenta** (`utils.ts`): a aula do player (a tocada, senão a primeira aberta e não
  concluída), a próxima, os módulos, os prazos escritos e qual cartão do certificado mostrar.
- **Player** (`components/player/`): reescrito do `PlayerFoca` do foca-mobile, com a camada de
  controles própria por cima do YouTube (`react-native-youtube-iframe` + `react-native-webview`) e
  a tela cheia em paisagem (`expo-screen-orientation`). O topo e o canto de baixo à direita ficam
  livres para a marca do YouTube, como pedem os Termos da API. No navegador (`pnpm web`, só para
  desenvolver), o miolo é o `MioloYoutube.web.tsx`: a mesma IFrame API, direto na página, sem
  WebView. Os controles são os mesmos.
- **Certificado** (`certificadoDoCurso`): o cartão mostra o que o servidor permite. A tela do
  curso decide o botão: quem emite pelo plano emite de verdade (`features/certificados`), quem
  compra abre o sheet de compra (só de interface), e quem já tem vai à aba Certificados. O "Mandou
  bem!" só oferece o certificado quando o servidor diz que ele está à venda e a pessoa ainda não
  tem.
