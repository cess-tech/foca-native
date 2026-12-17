# features/certificados

Os certificados da pessoa, a emissão pelo plano, os certificados à venda, os da plataforma
anterior, a consulta de outros certificados e os arquivos (PDF e imagem).

- **Quem decide é o servidor** (`docs/portas.md` do foca-app):
  - tabela `certificados` (o RLS só devolve os da pessoa), com as colunas calculadas `situacao`
    (emitido, preparando, falta_identidade, em_analise, cancelado) e `produto` (nome, tipo e
    horas), pedidas pelo nome; a nota fiscal vem de `compras(nota_fiscal_url)`;
  - `rpc_emitiveis_pelo_plano` e `solicitar_certificado_assinatura`: o que dá para emitir pelo
    plano e a emissão (o servidor confere a assinatura, a identidade e o crédito);
  - `rpc_certificados_a_venda`: o que está à venda agora;
  - `meus_certificados_legado` e a Edge `certificados-legado`: a plataforma anterior;
  - `reprocessar_meu_certificado`: tenta de novo depois que a pessoa completa nome e CPF;
  - a Edge `consulta-certificados` (logado, sem o desafio anti-robô) e a Edge
    `certificado-imagem` (a imagem para as redes);
  - `registrar_download_certificado`, com o canal `app_android` ou `app_ios`.
- **O app só apresenta** (`utils.ts`):
  - "Seus certificados" sem os revogados, os cancelados e os que já aparecem na plataforma
    anterior (como o PWA);
  - "Cursos que você assistiu": os emitíveis que a pessoa já começou, com o andamento de Minhas
    compras (decisão do Miguel de 16/12/2026). A lista inteira fica na tela Solicitar certificado;
  - o título do curso antigo sem a data da turma (a mesma regra do PWA e das Edges);
  - a contagem até o fim das aulas e os textos de erro pelo código do servidor.
- **Arquivos** (`arquivos.ts`): o PDF é baixado do Storage por um endereço de 1 h e a imagem, da
  Edge com o token da pessoa; os dois vão para o cache (`expo-file-system`) e abrem a folha de
  compartilhar do sistema (`expo-sharing`). No navegador (`pnpm web`, só para desenvolver), o
  `arquivos.web.ts` manda os dois para a pasta de downloads. O nome do PDF (`nomeDoPdf`) fica no
  `utils.ts`, porque as duas versões usam.
- **Compra:** nenhuma nesta fase. O certificado à venda abre um sheet de compra que só fecha.
