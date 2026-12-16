import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { Json } from '@/types';

// Perfil da pessoa, áreas de interesse, onboarding e ofertas de plano. As regras (o que é nome
// completo, telefone válido, quando o onboarding aparece, quais planos existem) moram no
// servidor; aqui só se busca e se grava. Cada função lança AppError, e o perfilErrorKey
// (utils.ts) escolhe o texto.

export type Perfil = {
  id: string;
  nome: string | null;
  email: string;
  nomeCertificado: string | null;
  documentoTipo: string | null;
  documentoNumero: string | null;
  avatarPath: string | null;
  perfilTipo: string | null;
  categoriaPrincipalId: string | null;
  telefone: string | null;
  // Calculada pelo banco (coluna computada): perfil incompleto, não é equipe e a pessoa não
  // adiou há pouco. O app só obedece.
  onboardingDeveMostrar: boolean;
};

const COLUNAS_PERFIL =
  'id, nome, email, nome_certificado, documento_tipo, documento_numero, avatar_path, ' +
  'perfil_tipo, categoria_interesse_id, telefone, onboarding_deve_mostrar';

type LinhaPerfil = {
  id: string;
  nome: string | null;
  email: string;
  nome_certificado: string | null;
  documento_tipo: string | null;
  documento_numero: string | null;
  avatar_path: string | null;
  perfil_tipo: string | null;
  categoria_interesse_id: string | null;
  telefone: string | null;
  onboarding_deve_mostrar: boolean | null;
};

function paraPerfil(linha: LinhaPerfil): Perfil {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    nomeCertificado: linha.nome_certificado,
    documentoTipo: linha.documento_tipo,
    documentoNumero: linha.documento_numero,
    avatarPath: linha.avatar_path,
    perfilTipo: linha.perfil_tipo,
    categoriaPrincipalId: linha.categoria_interesse_id,
    telefone: linha.telefone,
    onboardingDeveMostrar: linha.onboarding_deve_mostrar === true,
  };
}

async function lerLinhaPerfil(usuarioId: string): Promise<LinhaPerfil | null> {
  const { data, error } = await supabase
    .from('usuarios')
    .select(COLUNAS_PERFIL)
    .eq('id', usuarioId)
    .maybeSingle<LinhaPerfil>();
  if (error) throw toAppError(error);
  return data;
}

// O perfil da conta logada. Conta sem a linha em usuarios (o gatilho do cadastro falhou, como no
// incidente de 18/08/2026 do foca-app): o servidor repara com reparar_perfil_proprio e o app lê
// de novo.
export async function fetchPerfil(usuarioId: string): Promise<Perfil> {
  const linha = await lerLinhaPerfil(usuarioId);
  if (linha) return paraPerfil(linha);

  const { error } = await supabase.rpc('reparar_perfil_proprio');
  if (error) throw toAppError(error);
  const reparada = await lerLinhaPerfil(usuarioId);
  if (!reparada)
    throw new AppError('notFound', { message: 'perfil não encontrado depois do reparo' });
  return paraPerfil(reparada);
}

export type Categoria = { id: string; nome: string };

// As áreas que a pessoa pode escolher: só as ativas, na ordem que a equipe definiu.
export async function fetchCategorias(): Promise<Categoria[]> {
  const { data, error } = await supabase
    .from('categorias')
    .select('id, nome')
    .eq('ativo', true)
    .order('ordem', { ascending: true, nullsFirst: false })
    .order('nome', { ascending: true });
  if (error) throw toAppError(error);
  return data;
}

// As áreas escolhidas pela pessoa (todas, a principal inclusive).
export async function fetchAreasDoUsuario(usuarioId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('usuario_areas')
    .select('categoria_id')
    .eq('usuario_id', usuarioId);
  if (error) throw toAppError(error);
  return data.map((linha) => linha.categoria_id);
}

// As RPCs de perfil respondem { ok: true, ... } ou { ok: false, erro: '<código>' }. O código vai
// no cause do AppError para o perfilErrorKey achar o texto.
function conferirResposta(data: Json): void {
  if (typeof data === 'object' && data !== null && !Array.isArray(data) && data.ok === false) {
    const erro = typeof data.erro === 'string' ? data.erro : 'desconhecido';
    throw new AppError('badRequest', { message: erro, cause: { code: erro } });
  }
}

export type DadosDoPerfil = {
  perfilTipo: string;
  // A primeira é a principal (o servidor grava em categoria_interesse_id).
  categoriaIds: string[];
  nome: string;
  // Só os dígitos, com DDD.
  telefoneDigitos: string;
};

// Passo 3 do onboarding: o servidor valida tudo (nome com nome e sobrenome, WhatsApp de celular,
// áreas ativas), grava e marca o onboarding como completo.
export async function completarPerfil(dados: DadosDoPerfil): Promise<void> {
  const { data, error } = await supabase.rpc('completar_perfil', {
    p_perfil_tipo: dados.perfilTipo,
    p_categoria_ids: dados.categoriaIds,
    p_nome: dados.nome.trim(),
    p_telefone: dados.telefoneDigitos,
  });
  if (error) throw toAppError(error);
  conferirResposta(data);
}

// "Pular por enquanto": o servidor anota o adiamento e decide quando perguntar de novo.
export async function adiarOnboarding(): Promise<void> {
  const { data, error } = await supabase.rpc('adiar_onboarding');
  if (error) throw toAppError(error);
  conferirResposta(data);
}

// O onboarding apareceu (idempotente): é o denominador da taxa de conclusão no painel.
export async function registrarOnboardingVisto(): Promise<void> {
  const { error } = await supabase.rpc('registrar_onboarding_visto');
  if (error) throw toAppError(error);
}

export type AtualizacaoDoPerfil = {
  perfilTipo: string;
  categoriaIds: string[];
  // null = não muda (a tela de perfil não edita o nome: ele é gravado pelos dados do certificado).
  nome: string | null;
  telefoneDigitos: string;
};

// O gerador de tipos marca os parâmetros da atualizar_perfil como obrigatórios, porque a função
// não tem default, mas ela trata null como "não muda" (migration 20260923180000 do foca-app).
const NAO_MUDA = null as unknown as string;

// Dados pessoais: tipo, áreas e WhatsApp, pela mesma validação do servidor.
export async function atualizarPerfil(dados: AtualizacaoDoPerfil): Promise<void> {
  const { data, error } = await supabase.rpc('atualizar_perfil', {
    p_perfil_tipo: dados.perfilTipo,
    p_categoria_ids: dados.categoriaIds,
    p_nome: dados.nome === null ? NAO_MUDA : dados.nome.trim(),
    p_telefone: dados.telefoneDigitos,
  });
  if (error) throw toAppError(error);
  conferirResposta(data);
}

// Nome no certificado e CPF. O CPF só é gravado quando a conta ainda não tem documento (a regra
// do foca-app e do foca-mobile); o banco recusa CPF repetido (23505). O .select('id') prova que
// a linha foi gravada: 0 linhas não é sucesso.
export async function salvarDadosCertificado(
  usuarioId: string,
  nome: string,
  cpfDigitos: string | null,
): Promise<void> {
  const { data, error } = await supabase
    .from('usuarios')
    .update({
      nome: nome.trim(),
      nome_certificado: nome.trim(),
      ...(cpfDigitos ? { documento_tipo: 'cpf', documento_numero: cpfDigitos } : {}),
    })
    .eq('id', usuarioId)
    .select('id');
  if (error) throw toAppError(error);
  if (data.length === 0) {
    throw new AppError('notFound', {
      message: 'nenhuma linha gravada',
      cause: { code: 'zero_linhas' },
    });
  }
}

export type PlanoOferta = {
  nome: string;
  tipoPeriodo: string;
  preco: number;
  creditosPorPeriodo: number | null;
  incluiCongresso: boolean;
  certificadoIncluso: boolean;
};

// Os nomes que o servidor usa em plano_plataformas.plataforma (STORE_PLATFORM, de @/env).
export type PlataformaLoja = 'google_play' | 'apple';

// Os planos à venda nesta loja, com o preço que o servidor guarda. Só exibe: a compra fica para
// a fase de compras.
export async function fetchPlanosOferta(plataforma: PlataformaLoja): Promise<PlanoOferta[]> {
  const { data, error } = await supabase.rpc('planos_seteplay', { p_plataforma: plataforma });
  if (error) throw toAppError(error);
  return data.map((plano) => ({
    nome: plano.nome,
    tipoPeriodo: plano.tipo_periodo,
    preco: plano.preco,
    creditosPorPeriodo: plano.creditos_por_periodo,
    incluiCongresso: plano.inclui_congresso,
    certificadoIncluso: plano.certificado_incluso,
  }));
}

// Endereço temporário (1 h) da foto: o bucket avatares é privado.
export async function fetchAvatarUrl(avatarPath: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from('avatares').createSignedUrl(avatarPath, 3600);
  if (error) throw toAppError(error);
  return data.signedUrl;
}

// --- Exclusão de conta (docs/portas.md do foca-app, "Exclusão de conta com prazo") -------------
// A conta fica desativada na hora e é apagada no fim do prazo pelo servidor. Dentro do prazo,
// entrar de novo e tocar em "Recuperar conta" desfaz. Toda a regra é do servidor: o app lê
// minha_exclusao e mostra o que ela diz.

// Uma assinatura que a pessoa deixa de usar enquanto a conta estiver desativada, ou que ainda
// renova e precisa ser cancelada antes do pedido.
export type AssinaturaAfetada = {
  plano: string | null;
  // google_play, apple, hotmart ou cortesia.
  gateway: string | null;
  expiraEm: string | null;
};

export type MinhaExclusao = {
  estado: 'nenhuma' | 'agendada' | 'pausada';
  // aluno (a própria pessoa pediu) ou equipe.
  tipo: string | null;
  iniciadaEm: string | null;
  apagarEm: string | null;
  podeRecuperar: boolean;
  appleRenovando: boolean;
  prazoDias: number | null;
  // Os segundos que o botão de confirmar espera antes de ficar ativo.
  segundosConfirmacao: number;
  podeSolicitar: boolean;
  // Por que não pode pedir agora: sem_perfil, conta_equipe ou assinatura_ativa.
  bloqueio: string | null;
  acessoQuePerde: AssinaturaAfetada[];
  assinaturasRenovando: AssinaturaAfetada[];
};

type Objeto = { [chave: string]: Json | undefined };

function objeto(valor: Json | undefined): Objeto {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor) ? valor : {};
}

function texto(valor: Json | undefined): string | null {
  return typeof valor === 'string' ? valor : null;
}

function numero(valor: Json | undefined): number | null {
  return typeof valor === 'number' ? valor : null;
}

function assinaturas(valor: Json | undefined): AssinaturaAfetada[] {
  if (!Array.isArray(valor)) return [];
  return valor.map((item) => {
    const linha = objeto(item);
    return {
      plano: texto(linha.plano),
      gateway: texto(linha.gateway),
      expiraEm: texto(linha.expira_em),
    };
  });
}

// Converte a resposta da RPC (JSON solto) num objeto com tipos, tolerando campos ausentes.
export function paraMinhaExclusao(data: Json): MinhaExclusao {
  const raiz = objeto(data);
  const exclusao = objeto(raiz.exclusao);
  const estado = texto(raiz.estado);
  return {
    estado: estado === 'agendada' || estado === 'pausada' ? estado : 'nenhuma',
    tipo: texto(exclusao.tipo),
    iniciadaEm: texto(exclusao.iniciada_em),
    apagarEm: texto(exclusao.apagar_em),
    // Sem o campo, vale recuperar (o mesmo padrão da tela do foca-app).
    podeRecuperar: exclusao.pode_recuperar !== false,
    appleRenovando: exclusao.apple_renovando === true,
    prazoDias: numero(raiz.prazo_dias),
    segundosConfirmacao: numero(raiz.segundos_confirmacao) ?? 10,
    podeSolicitar: raiz.pode_solicitar === true,
    bloqueio: texto(raiz.bloqueio),
    acessoQuePerde: assinaturas(raiz.acesso_que_perde),
    assinaturasRenovando: assinaturas(raiz.assinaturas_renovando),
  };
}

export async function fetchMinhaExclusao(): Promise<MinhaExclusao> {
  const { data, error } = await supabase.rpc('minha_exclusao');
  if (error) throw toAppError(error);
  return paraMinhaExclusao(data);
}

// Devolve a data em que a conta será apagada, para a tela de confirmação.
export async function solicitarMinhaExclusao(): Promise<{ apagarEm: string | null }> {
  const { data, error } = await supabase.rpc('solicitar_minha_exclusao');
  if (error) throw toAppError(error);
  conferirResposta(data);
  return { apagarEm: texto(objeto(data).apagar_em) };
}

export async function recuperarMinhaConta(): Promise<void> {
  const { data, error } = await supabase.rpc('recuperar_minha_conta');
  if (error) throw toAppError(error);
  conferirResposta(data);
}
