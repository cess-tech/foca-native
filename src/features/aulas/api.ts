import { toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

// A tela do curso: o conteúdo, o acesso da pessoa, as aulas, os materiais e o progresso. Quem
// decide tudo é o servidor (docs/portas.md do foca-app): se a pessoa assiste, quais aulas já
// abriram (liberação por dia), quais materiais estão liberados, se o certificado está à venda e
// até quando. O app busca, mostra e grava a aula concluída.

// --- Curso (conteudos) ----------------------------------------------------------------------

export type Curso = {
  id: string;
  tipo: 'curso' | 'congresso';
  nome: string;
  categoriaId: string | null;
  categoriaNome: string | null;
  // Horas do certificado, quando o conteúdo tem.
  cargaHoraria: number | null;
  // Curso em módulos: as aulas aparecem agrupadas por módulo.
  emModulos: boolean;
};

// null: o conteúdo não existe ou não está visível para esta pessoa (RLS).
export async function fetchCurso(conteudoId: string): Promise<Curso | null> {
  const { data, error } = await supabase
    .from('conteudos')
    .select('id, tipo, nome, categoria_id, carga_horaria_horas, em_modulos, categorias(nome)')
    .eq('id', conteudoId)
    .maybeSingle();
  if (error) throw toAppError(error);
  if (!data) return null;
  return {
    id: data.id,
    tipo: data.tipo === 'congresso' ? 'congresso' : 'curso',
    nome: data.nome,
    categoriaId: data.categoria_id,
    categoriaNome: data.categorias?.nome ?? null,
    cargaHoraria: data.carga_horaria_horas,
    emModulos: data.em_modulos === true,
  };
}

// --- Acesso (rpc_acesso_conteudo) -----------------------------------------------------------

// 'turma': semana grátis. 'assinatura', 'avulso' e 'compra_turma': o que a pessoa comprou ou assina.
export type MotivoAcesso = 'turma' | 'assinatura' | 'avulso' | 'compra_turma';

export type AcessoCurso = {
  // 'encerrado': sem turma de referência e sem assinatura ou compra (a turma acabou).
  tela: 'aberta' | 'encerrado';
  temAcesso: boolean;
  motivo: MotivoAcesso | null;
  emBreve: boolean;
  ehReabertura: boolean;
  dataSemanaAula: string | null;
  // Último dia das aulas desta turma (data) e quantos dias faltam até ele.
  dataEncerramento: string | null;
  diasRestantes: number | null;
  assinante: boolean;
  avulsoVigente: boolean;
  acessoAte: string | null;
  // O certificado: comprado, emitido, à venda agora e até quando.
  certComprado: boolean;
  certificadoEmitido: boolean;
  podeComprarCertificado: boolean;
  // Plano sem certificado (o FocaFlix): quem assina compra o certificado à parte.
  certificadoAParte: boolean;
  certificadoAteEm: string | null;
};

const MOTIVOS: readonly MotivoAcesso[] = ['turma', 'assinatura', 'avulso', 'compra_turma'];

function paraMotivo(valor: string | null): MotivoAcesso | null {
  return MOTIVOS.find((motivo) => motivo === valor) ?? null;
}

// Uma linha só. Sem sessão, o servidor responde só com o acesso da turma (sem compras nem
// assinatura).
export async function fetchAcesso(conteudoId: string): Promise<AcessoCurso | null> {
  const { data, error } = await supabase.rpc('rpc_acesso_conteudo', { p_conteudo: conteudoId });
  if (error) throw toAppError(error);
  const linha = data?.[0];
  if (!linha) return null;
  return {
    tela: linha.tela === 'encerrado' ? 'encerrado' : 'aberta',
    temAcesso: linha.tem_acesso === true,
    motivo: paraMotivo(linha.motivo_acesso),
    emBreve: linha.em_breve === true,
    ehReabertura: linha.eh_reabertura === true,
    dataSemanaAula: linha.data_semana_aula,
    dataEncerramento: linha.data_encerramento,
    diasRestantes: linha.dias_restantes,
    assinante: linha.assinante === true,
    avulsoVigente: linha.avulso_vigente === true,
    acessoAte: linha.acesso_ate,
    certComprado: linha.cert_comprado === true,
    certificadoEmitido: linha.certificado_emitido === true,
    podeComprarCertificado: linha.pode_comprar_certificado === true,
    certificadoAParte: linha.certificado_a_parte === true,
    certificadoAteEm: linha.certificado_ate_em,
  };
}

// --- Aulas (rpc_aulas_liberadas) ------------------------------------------------------------

export type Aula = {
  id: string;
  nome: string;
  // O endereço do vídeo (YouTube) ou de outro conteúdo.
  link: string | null;
  tipo: string;
  ordem: number;
  moduloId: string | null;
  moduloNome: string | null;
  moduloIndice: number | null;
  moduloAbreEm: string | null;
  // A aula já abriu para esta pessoa (liberação por dia da turma, compra ou assinatura).
  liberada: boolean;
  // Quando abre, se ainda não abriu (data).
  abreEm: string | null;
  concluida: boolean;
};

// Na ordem do servidor: módulo, ordem e nome.
export async function fetchAulas(conteudoId: string): Promise<Aula[]> {
  const { data, error } = await supabase.rpc('rpc_aulas_liberadas', { p_conteudo: conteudoId });
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => ({
    id: linha.item_id,
    nome: linha.nome,
    link: linha.link,
    tipo: linha.tipo,
    ordem: linha.ordem,
    moduloId: linha.modulo_id,
    moduloNome: linha.modulo_nome,
    moduloIndice: linha.modulo_indice,
    moduloAbreEm: linha.modulo_abre_em,
    liberada: linha.liberada === true,
    abreEm: linha.abre_em,
    concluida: linha.concluida === true,
  }));
}

// --- Materiais (rpc_materiais_liberados) ----------------------------------------------------

export type MaterialDoCurso = {
  id: string;
  nome: string;
  link: string | null;
  // ebook, apostila ou bonus.
  tipo: string;
  liberado: boolean;
  abreEm: string | null;
  // 'bonus_sem_certificado': o bônus abre com o certificado comprado ou emitido.
  motivo: string | null;
};

export async function fetchMateriais(conteudoId: string): Promise<MaterialDoCurso[]> {
  const { data, error } = await supabase.rpc('rpc_materiais_liberados', {
    p_conteudo: conteudoId,
  });
  if (error) throw toAppError(error);
  return (data ?? []).map((linha) => ({
    id: linha.material_id,
    nome: linha.nome,
    link: linha.link,
    tipo: linha.tipo,
    liberado: linha.liberado === true,
    abreEm: linha.abre_em,
    motivo: linha.motivo,
  }));
}

// --- Progresso ------------------------------------------------------------------------------

// Grava a aula como concluída, uma linha por pessoa e aula (a mesma gravação do PWA). O RLS só
// deixa a pessoa gravar o próprio progresso.
export async function concluirAula(usuarioId: string, aulaId: string): Promise<void> {
  const { error } = await supabase
    .from('progresso')
    .upsert(
      { usuario_id: usuarioId, item_id: aulaId, concluida: true },
      { onConflict: 'usuario_id,item_id' },
    );
  if (error) throw toAppError(error);
}

export type EventoDoCurso = 'curso_aberto' | 'aula_iniciada' | 'aula_concluida';

// As medidas que o Painel do foca-app usa (curso aberto, aula iniciada e concluída), iguais às do
// PWA. Só com conta; o servidor descarta a repetida em 60 s.
export async function registrarEventoDoCurso(tipo: EventoDoCurso, referencia: string) {
  const { error } = await supabase.rpc('registrar_evento', {
    p_tipo: tipo,
    p_referencia: referencia,
  });
  if (error) throw toAppError(error);
}
