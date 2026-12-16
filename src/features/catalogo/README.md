# features/catalogo

O catálogo do aluno e o que mora em volta dele na Início, na aba Cursos e no Catálogo FocaFlix:
Top 10, Minhas compras, apostilas, documentos, congressos e as ofertas do FocaFlix.

- **Quem decide é o servidor** (`docs/portas.md` do foca-app):
  - `view_catalogo_aluno`: a seção de cada curso (`no_ar`, `em_breve` ou `catalogo`), a
    estreia da semana, se é da área do aluno e se ele já tem acesso (`acesso_proprio`). O app
    pede só as colunas que usa (`COLUNAS_CATALOGO`, em `api.ts`);
  - `top_conteudos_assistidos`: o ranking (só os ids; a tela cruza com o catálogo);
  - `meus_conteudos_aba`: Minhas compras (bloco `meus`) e o que a pessoa tem liberado para a
    busca da Início (bloco `liberados`);
  - `apostilas_do_aluno` e `documentos_do_aluno`: a lista, com `ler` decidindo o cadeado;
  - `oferta_focaflix` e `popup_focaflix`: se as ofertas do FocaFlix aparecem e se o pop-up
    abre sozinho (o servidor já esconde de assinante, de cortesia e com o interruptor
    desligado);
  - `planos_seteplay` com `p_incluir_sem_certificado`: o preço do FocaFlix (o plano sem
    certificado) e o do plano que inclui os congressos.
- **O app só apresenta** (`utils.ts`): separa as seções pelo que veio pronto, põe as áreas do
  aluno primeiro, filtra pelo nome na busca e escreve datas e preços.
- **Cadeado:** curso do catálogo (`secao = 'catalogo'`) sem `acesso_proprio`. Quem assina ainda
  vê o cadeado: o aluno não tem porta para ler o plano vigente (`docs/pendencias-servidor.md`,
  item 1). A Início do assinante entra quando a porta existir.
- **Visitante:** lê o catálogo e o Top 10 (a view e o ranking respondem ao anon). As outras
  portas pedem conta, e as consultas nem rodam.
- **Plataforma da loja:** `STORE_PLATFORM` (`google_play` ou `apple`) nas portas de plano e de
  oferta, e `STORE_CHANNEL` (`play` ou `apple`) na referência dos eventos do pop-up, iguais às
  do PWA (`@/env`).
- **Toque nos cartões:** a feature diz o destino (`destinoDoCartao`: o congresso abre o sheet
  do congresso e o curso trancado, o do curso sem turma), e cada tela faz a navegação, porque
  feature não conhece rota (`docs/estrutura.md`, seção 5). Os outros cartões ficam sem toque até
  a tela do curso (Etapa 5).
- **Compra:** nenhuma nesta fase. Os botões abrem o paywall e os sheets, que só fecham. O
  `registrar_intencao_compra` fica só no PWA.
