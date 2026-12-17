import { IS_IOS } from '@/env';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { Json } from '@/types';

// Os certificados da pessoa, os cursos que ela pode emitir pelo plano, os da plataforma anterior,
// a consulta de outros certificados e os arquivos (PDF e imagem). Quem decide tudo é o servidor
// (docs/portas.md do foca-app): a situação de cada certificado, o que dá para emitir pelo plano,
// o que está à venda, quem pode baixar. Cada função lança AppError, e o certificadoErrorKey
// (utils.ts) escolhe o texto.

// O canal dos downloads, que o servidor guarda com cada um (o PWA manda 'site').
const CANAL = IS_IOS ? 'app_ios' : 'app_android';

// A resposta { ok: false, erro } das RPCs vira AppError, com o código do servidor na causa.
function conferirResposta(data: Json | null): void {
  if (typeof data === 'object' && data !== null && !Array.isArray(data) && data.ok === false) {
    const erro = typeof data.erro === 'string' ? data.erro : 'desconhecido';
    throw new AppError('badRequest', { message: erro, cause: { code: erro } });
  }
}

function texto(valor: Json | undefined): string | null {
  return typeof valor === 'string' ? valor : null;
}

function numero(valor: Json | undefined): number | null {
  return typeof valor === 'number' ? valor : null;
}

// --- Seus certificados (tabela certificados) ------------------------------------------------

// 'emitido', 'preparando', 'falta_identidade', 'em_analise' ou 'cancelado' (coluna calculada).
export type SituacaoCertificado =
  'emitido' | 'preparando' | 'falta_identidade' | 'em_analise' | 'cancelado';

export type Certificado = {
  id: string;
  codigo: string | null;
  // 'revogado' quando o certificado foi anulado.
  status: string;
  situacao: SituacaoCertificado;
  arquivoPath: string | null;
  // Datas do curso impressas no certificado (data, sem hora).
  periodoInicio: string | null;
  periodoFim: string | null;
  emitidoEm: string | null;
  conteudoId: string | null;
  // O certificado da plataforma anterior que este substitui.
  legadoId: string | null;
  // O nome impresso (o servidor guarda uma cópia do nome no certificado).
  nomeAluno: string | null;
  // O que o certificado certifica: o nome, o tipo (curso, congresso ou apostila) e as horas.
  produtoNome: string;
  produtoTipo: string | null;
  cargaHoraria: number | null;
  notaFiscalUrl: string | null;
};

const SITUACOES: readonly SituacaoCertificado[] = [
  'emitido',
  'preparando',
  'falta_identidade',
  'em_analise',
  'cancelado',
];

function paraSituacao(valor: string | null): SituacaoCertificado {
  return SITUACOES.find((situacao) => situacao === valor) ?? 'preparando';
}

// produto e situacao são colunas calculadas: só vêm quando pedidas pelo nome.
const COLUNAS_CERTIFICADO =
  'id, codigo, status, situacao, arquivo_path, periodo_inicio, periodo_fim, emitido_em, ' +
  'conteudo_id, legado_certificado_id, nome, produto, compras(nota_fiscal_url)';

type LinhaCertificado = {
  id: string;
  codigo: string | null;
  status: string;
  situacao: string | null;
  arquivo_path: string | null;
  periodo_inicio: string | null;
  periodo_fim: string | null;
  emitido_em: string | null;
  conteudo_id: string | null;
  legado_certificado_id: string | null;
  nome: string | null;
  produto: Json | null;
  compras: { nota_fiscal_url: string | null } | null;
};

function paraCertificado(linha: LinhaCertificado): Certificado {
  const produto =
    typeof linha.produto === 'object' && linha.produto !== null && !Array.isArray(linha.produto)
      ? linha.produto
      : {};
  return {
    id: linha.id,
    codigo: linha.codigo,
    status: linha.status,
    situacao: paraSituacao(linha.situacao),
    arquivoPath: linha.arquivo_path,
    periodoInicio: linha.periodo_inicio,
    periodoFim: linha.periodo_fim,
    emitidoEm: linha.emitido_em,
    conteudoId: linha.conteudo_id,
    legadoId: linha.legado_certificado_id,
    nomeAluno: linha.nome,
    produtoNome: texto(produto.nome) ?? '',
    produtoTipo: texto(produto.tipo),
    cargaHoraria: numero(produto.carga_horaria),
    notaFiscalUrl: linha.compras?.nota_fiscal_url ?? null,
  };
}

// Os certificados da pessoa (o RLS só devolve os dela), dos mais novos para os mais antigos.
export async function fetchMeusCertificados(): Promise<Certificado[]> {
  const { data, error } = await supabase
    .from('certificados')
    .select(COLUNAS_CERTIFICADO)
    .order('criado_em', { ascending: false })
    .overrideTypes<LinhaCertificado[], { merge: false }>();
  if (error) throw toAppError(error);
  return (data ?? []).map(paraCertificado);
}

export type Bonus = { conteudoId: string; nome: string; link: string };

// Os materiais de bônus dos cursos dos certificados (os links aparecem no cartão).
export async function fetchBonus(conteudoIds: readonly string[]): Promise<Bonus[]> {
  if (conteudoIds.length === 0) return [];
  const { data, error } = await supabase
    .from('materiais')
    .select('conteudo_id, nome, link')
    .in('conteudo_id', [...conteudoIds])
    .eq('tipo', 'bonus')
    .not('link', 'is', null);
  if (error) throw toAppError(error);
  return (data ?? []).flatMap((linha) =>
    linha.link ? [{ conteudoId: linha.conteudo_id, nome: linha.nome, link: linha.link }] : [],
  );
}

// Certificado com a identidade faltando: depois de a pessoa completar nome e CPF, o servidor
// tenta emitir de novo.
export async function reprocessarCertificado(certificadoId: string): Promise<void> {
  const { data, error } = await supabase.rpc('reprocessar_meu_certificado', {
    p_certificado: certificadoId,
  });
  if (error) throw toAppError(error);
  conferirResposta(data);
}

// --- Arquivos ---------------------------------------------------------------------------

// Endereço temporário (1 h) do PDF: o bucket é privado. Para baixar, o servidor manda o nome do
// arquivo.
export async function urlDoPdf(arquivoPath: string, nomeArquivo: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('certificados')
    .createSignedUrl(arquivoPath, 3600, { download: nomeArquivo });
  if (error) throw toAppError(error);
  return data.signedUrl;
}

// Registra que a pessoa viu ou baixou o certificado (só os dela, emitidos). É medida e tira o
// aviso "certificado pronto" da Início; se falhar, a tela segue.
export async function registrarDownload(certificadoId: string, acao: 'ver' | 'baixar') {
  const { error } = await supabase.rpc('registrar_download_certificado', {
    p_certificado: certificadoId,
    p_acao: acao,
    p_canal: CANAL,
  });
  if (error) throw toAppError(error);
}

// --- Emitir pelo plano ------------------------------------------------------------------

export type Emitivel = {
  conteudoId: string;
  nome: string;
  tipo: string;
  capa: string | null;
  categoriaNome: string | null;
};

// O que a pessoa pode emitir pelo plano agora. Vazio sem assinatura com certificado, em teste,
// sem crédito, ou quando ela já tem o certificado (a regra inteira é do servidor).
export async function fetchEmitiveis(): Promise<Emitivel[]> {
  const { data, error } = await supabase.rpc('rpc_emitiveis_pelo_plano');
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => ({
    conteudoId: linha.conteudo_id,
    nome: linha.nome,
    tipo: linha.tipo,
    capa: linha.imagem,
    categoriaNome: linha.categoria_nome,
  }));
}

// Emite o certificado pelo plano: o servidor confere tudo, gasta o crédito e manda emitir.
// Erros (na causa): sem_identidade, sem_creditos, em_trial, ja_emitido, entre outros.
export async function solicitarPeloPlano(conteudoId: string): Promise<void> {
  const { data, error } = await supabase.rpc('solicitar_certificado_assinatura', {
    p_conteudo: conteudoId,
  });
  if (error) throw toAppError(error);
  conferirResposta(data);
}

// --- À venda ----------------------------------------------------------------------------

export type CertificadoAVenda = {
  conteudoId: string;
  nome: string;
  tipo: string;
  capa: string | null;
  categoriaNome: string | null;
};

// Os certificados que a pessoa pode comprar agora (turma com o carrinho aberto e sem o
// certificado comprado). A compra fica para a fase de compras.
export async function fetchAVenda(): Promise<CertificadoAVenda[]> {
  const { data, error } = await supabase.rpc('rpc_certificados_a_venda');
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => ({
    conteudoId: linha.conteudo_id,
    nome: linha.nome,
    tipo: linha.tipo,
    capa: linha.imagem,
    categoriaNome: linha.categoria_nome,
  }));
}

// --- Plataforma anterior ----------------------------------------------------------------

export type CertificadoLegado = {
  legadoId: string;
  // O nome cru do servidor, às vezes com a data da turma no fim (separarTituloLegado).
  curso: string;
  ebookUrl: string | null;
  // Preenchidos quando o certificado já foi gerado. A RPC não devolve o id do certificado, por
  // isso o download do legado não é registrado (o PWA manda o id errado e o servidor descarta).
  status: string | null;
  codigo: string | null;
  arquivoPath: string | null;
  emitidoEm: string | null;
};

export async function fetchLegados(): Promise<CertificadoLegado[]> {
  const { data, error } = await supabase.rpc('meus_certificados_legado');
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => ({
    legadoId: linha.legado_id,
    curso: linha.curso,
    ebookUrl: linha.ebook_url,
    status: linha.status,
    codigo: linha.codigo,
    arquivoPath: linha.arquivo_path,
    emitidoEm: linha.emitido_em,
  }));
}

// Gera o certificado da plataforma anterior (Edge certificados-legado). Devolve o código.
export async function gerarLegado(legadoId: string): Promise<string | null> {
  const { data, error } = await supabase.functions.invoke('certificados-legado', {
    body: { legado_certificado_id: legadoId },
  });
  if (error) throw toAppError(error);
  const resposta = (data ?? {}) as { ok?: boolean; codigo?: string; motivo?: string };
  if (resposta.ok !== true) {
    const motivo = resposta.motivo ?? 'desconhecido';
    throw new AppError('badRequest', { message: motivo, cause: { code: motivo } });
  }
  return resposta.codigo ?? null;
}

// --- Consultar outros certificados (Edge consulta-certificados) -------------------------

export type TipoConsulta = 'cpf' | 'email' | 'codigo';

export type CertificadoConsultado = {
  codigo: string | null;
  curso: string;
  // O nome só vem na consulta por código.
  nome: string | null;
  periodoInicio: string | null;
  periodoFim: string | null;
  turmaData: string | null;
  // Endereço temporário do PDF, já assinado pelo servidor.
  url: string | null;
};

export type ResultadoConsulta =
  | { tipo: 'encontrados'; certificados: CertificadoConsultado[] }
  | { tipo: 'nenhum' }
  | { tipo: 'revogado' }
  | { tipo: 'tente_depois' };

const ACOES: Record<TipoConsulta, string> = {
  cpf: 'cpf_lista',
  email: 'email_lista',
  codigo: 'codigo',
};

type ItemConsulta = {
  codigo?: string | null;
  curso?: string | null;
  nome?: string | null;
  periodo_inicio?: string | null;
  periodo_fim?: string | null;
  turma_data?: string | null;
  url?: string | null;
};

function paraConsultado(item: ItemConsulta): CertificadoConsultado {
  return {
    codigo: item.codigo ?? null,
    curso: item.curso ?? '',
    nome: item.nome ?? null,
    periodoInicio: item.periodo_inicio ?? null,
    periodoFim: item.periodo_fim ?? null,
    turmaData: item.turma_data ?? null,
    url: item.url ?? null,
  };
}

// Consulta certificados por CPF, e-mail ou código. Logado, a Edge dispensa o desafio anti-robô.
export async function consultarCertificados(
  tipo: TipoConsulta,
  valor: string,
): Promise<ResultadoConsulta> {
  const campo = tipo === 'cpf' ? 'cpf' : tipo === 'email' ? 'email' : 'codigo';
  const { data, error } = await supabase.functions.invoke('consulta-certificados', {
    body: { acao: ACOES[tipo], [campo]: valor },
  });
  if (error) throw toAppError(error);
  const resposta = (data ?? {}) as {
    encontrado?: boolean;
    revogado?: boolean;
    desafio?: boolean;
    erro_temporario?: boolean;
    certificados?: ItemConsulta[];
    legado?: ItemConsulta[];
  } & ItemConsulta;

  if (resposta.desafio || resposta.erro_temporario) return { tipo: 'tente_depois' };
  if (tipo === 'codigo') {
    if (resposta.revogado) return { tipo: 'revogado' };
    if (!resposta.encontrado) return { tipo: 'nenhum' };
    return { tipo: 'encontrados', certificados: [paraConsultado(resposta)] };
  }
  const todos = [...(resposta.certificados ?? []), ...(resposta.legado ?? [])].map(paraConsultado);
  return todos.length > 0 ? { tipo: 'encontrados', certificados: todos } : { tipo: 'nenhum' };
}
