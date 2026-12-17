import type { MeuConteudo } from '@/features/catalogo';
import { AppError, toAppError } from '@/lib/errors';

import type { Certificado, CertificadoAVenda, CertificadoLegado, Emitivel } from './api';

// Helpers de APRESENTAÇÃO dos certificados: o que aparece em cada seção (pelo que o servidor
// mandou), os textos de data e de erro. Quem decide o que dá para emitir, comprar ou baixar é o
// servidor.

const FUSO = 'America/Sao_Paulo';

// --- Seções ----------------------------------------------------------------------------------

// O legado já gerado aparece na seção da plataforma anterior.
function legadoGerado(legado: CertificadoLegado): boolean {
  return legado.codigo !== null || legado.arquivoPath !== null;
}

// "Seus certificados": sem os revogados e os cancelados (como o PWA), e sem os que substituem um
// certificado da plataforma anterior já gerado, que aparece lá.
export function certificadosVisiveis(
  certificados: readonly Certificado[],
  legados: readonly CertificadoLegado[],
): Certificado[] {
  const legadosGerados = new Set(legados.filter(legadoGerado).map((legado) => legado.legadoId));
  return certificados.filter(
    (certificado) =>
      certificado.status !== 'revogado' &&
      certificado.situacao !== 'cancelado' &&
      !(certificado.legadoId && legadosGerados.has(certificado.legadoId)),
  );
}

export type EmitivelAssistido = {
  emitivel: Emitivel;
  aulasConcluidas: number;
  totalAulas: number;
};

// "Cursos que você assistiu": o que o servidor diz que dá para emitir pelo plano e que a pessoa
// já começou (Minhas compras), com o andamento (decisão do Miguel de 16/12/2026). A lista
// inteira fica na tela Solicitar certificado.
export function emitiveisAssistidos(
  emitiveis: readonly Emitivel[],
  meus: readonly MeuConteudo[],
): EmitivelAssistido[] {
  const iniciados = new Map(
    meus.filter((item) => item.iniciado).map((item) => [item.id, item] as const),
  );
  return emitiveis.flatMap((emitivel) => {
    const meu = iniciados.get(emitivel.conteudoId);
    return meu
      ? [{ emitivel, aulasConcluidas: meu.aulasConcluidas, totalAulas: meu.totalAulas }]
      : [];
  });
}

// "À venda" sem o que a pessoa já pode emitir pelo plano (o mesmo curso não aparece duas vezes).
export function aVendaSemEmitiveis(
  aVenda: readonly CertificadoAVenda[],
  emitiveis: readonly Emitivel[],
): CertificadoAVenda[] {
  const peloPlano = new Set(emitiveis.map((emitivel) => emitivel.conteudoId));
  return aVenda.filter((item) => !peloPlano.has(item.conteudoId));
}

// --- Plataforma anterior -----------------------------------------------------------------

// O nome dos cursos antigos às vezes termina com a data da turma ("Primeiros Socorros -
// 14/03/25"). Separa o título da data, só para exibir: a mesma regra do PWA
// (lib/tituloLegado.js) e das Edges. A data é a da turma, nunca a da conclusão.
const SUFIXO_DATA = /(?:(?:\s*[-–—]|\s)\s*\d{1,2}\/\d{1,2}\/(?:\d{4}|\d{2}))+\s*$/;

export function separarTituloLegado(nome: string): { titulo: string; turmaData: string | null } {
  const sufixo = SUFIXO_DATA.exec(nome)?.[0] ?? '';
  const titulo = nome.replace(SUFIXO_DATA, '').trim() || nome.trim();
  const datas = [...sufixo.matchAll(/(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})/g)];
  const ultima = datas[datas.length - 1];
  if (!ultima) return { titulo, turmaData: null };
  const dia = Number(ultima[1]);
  const mes = Number(ultima[2]);
  const ano = ultima[3]?.length === 2 ? 2000 + Number(ultima[3]) : Number(ultima[3]);
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasNoMes) return { titulo, turmaData: null };
  return {
    titulo,
    turmaData: `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
  };
}

// --- Arquivos --------------------------------------------------------------------------------

// O nome do arquivo do PDF, o mesmo que o PWA usa no download. Fica aqui, e não no arquivos.ts,
// porque as duas versões dele (a do celular e a do navegador) usam.
export function nomeDoPdf(codigo: string | null): string {
  return codigo ? `certificado-${codigo}.pdf` : 'certificado.pdf';
}

// --- Datas -----------------------------------------------------------------------------------

function diaEmBrasilia(data: string): Date {
  return new Date(`${data.slice(0, 10)}T12:00:00-03:00`);
}

// "03/11"
export function diaMes(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: FUSO,
  }).format(diaEmBrasilia(data));
}

// "14/03/2025"
export function dataCompleta(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: FUSO,
  }).format(diaEmBrasilia(data));
}

export type TempoRestante = { dias: number; horas: number; minutos: number };

// Quanto falta até um instante do servidor (o fim das aulas), para a contagem regressiva. null
// quando já passou.
export function tempoAte(instante: string, agora: number): TempoRestante | null {
  const minutos = Math.floor((new Date(instante).getTime() - agora) / 60_000);
  if (minutos <= 0) return null;
  return {
    dias: Math.floor(minutos / (60 * 24)),
    horas: Math.floor((minutos % (60 * 24)) / 60),
    minutos: minutos % 60,
  };
}

// --- Erros -----------------------------------------------------------------------------------

const ERROS = [
  'sem_identidade',
  'sem_creditos',
  'em_trial',
  'ja_emitido',
  'ja_emitido_legado',
  'assinatura_vencida',
  'sem_assinatura',
  'plano_sem_certificado',
  'congresso_fora_do_plano',
  'conteudo_invalido',
  'nao_reprocessavel',
  'compartilhar_indisponivel',
] as const;

export type CertificadoErrorKey =
  `certificados:erros.${(typeof ERROS)[number]}` | `errors:${AppError['code']}`;

// O texto do erro: o código do servidor quando a tela tem um texto para ele; senão, o erro
// genérico (sem internet, sem permissão…).
export function certificadoErrorKey(error: unknown): CertificadoErrorKey {
  const appError = toAppError(error);
  const causa = appError.cause;
  const codigo =
    typeof causa === 'object' && causa !== null && 'code' in causa ? causa.code : appError.message;
  const conhecido = ERROS.find((erro) => erro === codigo);
  return conhecido ? `certificados:erros.${conhecido}` : appError.messageKey;
}

// O servidor pediu nome e CPF antes de emitir: a tela leva aos Dados pessoais.
export function faltaIdentidade(error: unknown): boolean {
  return certificadoErrorKey(error) === 'certificados:erros.sem_identidade';
}
