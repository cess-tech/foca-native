import { toAppError } from '@/lib/errors';

// Funções puras de exibição do perfil. A validação aqui é só para avisar a pessoa antes de enviar;
// quem aceita ou recusa é o servidor (completar_perfil, atualizar_perfil e as constraints).

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

// CPF com os dois dígitos verificadores (a mesma conta do foca-app e do foca-mobile).
export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11) return false;
  // 000.000.000-00, 111.111.111-11 etc. passam nos dígitos mas não são CPFs.
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  const digito = (fatia: string) => {
    const soma = fatia
      .split('')
      .reduce((total, numero, i) => total + Number(numero) * (fatia.length + 1 - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(cpf.slice(0, 9)) === Number(cpf[9]) && digito(cpf.slice(0, 10)) === Number(cpf[10]);
}

// Máscara progressiva do CPF: 123 → 123 · 1234 → 123.4 · … → 123.456.789-09.
export function maskCpf(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

// CPF guardado, com os 3 primeiros e os 2 últimos escondidos: ***.456.789-**.
export function maskStoredCpf(value: string): string {
  const d = onlyDigits(value);
  if (d.length !== 11) return value;
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

// Nome e sobrenome: o aviso antes de enviar. O servidor confere de novo (nome_incompleto).
export function isFullName(nome: string): boolean {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  return partes.length >= 2 && (partes[0]?.length ?? 0) >= 2;
}

// O telefone vem do banco em E.164 (+5511900000000). Para o campo, só os dígitos do Brasil.
export function phoneDigitsFromStored(telefone: string | null): string {
  if (!telefone) return '';
  const digitos = onlyDigits(telefone);
  return digitos.startsWith('55') && digitos.length > 11 ? digitos.slice(2) : digitos;
}

// A principal primeiro, depois as outras na ordem em que vieram.
export function orderAreas(principalId: string | null, areaIds: readonly string[]): string[] {
  const outras = areaIds.filter((id) => id !== principalId);
  return principalId ? [principalId, ...outras] : [...outras];
}

// Escolher ou tirar uma área. A primeira da lista é a principal: quem toca primeiro define.
export function toggleArea(areaIds: readonly string[], id: string): string[] {
  return areaIds.includes(id) ? areaIds.filter((atual) => atual !== id) : [...areaIds, id];
}

// --- Erros --------------------------------------------------------------------------------

export type PerfilErrorKey =
  | 'perfil:erros.tipo'
  | 'perfil:erros.areas'
  | 'perfil:erros.nome'
  | 'perfil:erros.telefone'
  | 'perfil:erros.cpfEmUso'
  | 'perfil:erros.semPerfil'
  | 'perfil:erros.generico'
  | 'errors:network';

// Os códigos que as RPCs de perfil devolvem em { ok: false, erro } (docs/portas.md do foca-app)
// e o do CPF repetido (23505, unique do Postgres).
const POR_CODIGO: Record<string, PerfilErrorKey> = {
  tipo_invalido: 'perfil:erros.tipo',
  categoria_invalida: 'perfil:erros.areas',
  nome_incompleto: 'perfil:erros.nome',
  telefone_invalido: 'perfil:erros.telefone',
  '23505': 'perfil:erros.cpfEmUso',
  sem_perfil: 'perfil:erros.semPerfil',
  zero_linhas: 'perfil:erros.semPerfil',
};

function codigoDoErro(error: unknown): string | undefined {
  const causa = error instanceof Error && error.cause !== undefined ? error.cause : error;
  if (typeof causa === 'object' && causa !== null && 'code' in causa) {
    const { code } = causa as { code: unknown };
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export function perfilErrorKey(error: unknown): PerfilErrorKey {
  const codigo = codigoDoErro(error);
  if (codigo && POR_CODIGO[codigo]) return POR_CODIGO[codigo];
  if (toAppError(error).code === 'network') return 'errors:network';
  return 'perfil:erros.generico';
}

// --- Exclusão de conta --------------------------------------------------------------------

export type ExclusaoErrorKey =
  | 'perfil:exclusao.erros.jaAgendada'
  | 'perfil:exclusao.erros.assinaturaAtiva'
  | 'perfil:exclusao.erros.contaEquipe'
  | 'perfil:exclusao.erros.emAndamento'
  | 'perfil:exclusao.erros.naoAutenticado'
  | 'perfil:exclusao.erros.generico'
  | 'errors:network';

const EXCLUSAO_POR_CODIGO: Record<string, ExclusaoErrorKey> = {
  ja_agendada: 'perfil:exclusao.erros.jaAgendada',
  assinatura_ativa: 'perfil:exclusao.erros.assinaturaAtiva',
  conta_equipe: 'perfil:exclusao.erros.contaEquipe',
  exclusao_em_andamento: 'perfil:exclusao.erros.emAndamento',
  nao_autenticado: 'perfil:exclusao.erros.naoAutenticado',
};

// Aceita o erro lançado pela API ou o código direto (o bloqueio que minha_exclusao devolve).
export function exclusaoErrorKey(errorOuCodigo: unknown): ExclusaoErrorKey {
  const codigo = typeof errorOuCodigo === 'string' ? errorOuCodigo : codigoDoErro(errorOuCodigo);
  if (codigo && EXCLUSAO_POR_CODIGO[codigo]) return EXCLUSAO_POR_CODIGO[codigo];
  if (typeof errorOuCodigo !== 'string' && toAppError(errorOuCodigo).code === 'network') {
    return 'errors:network';
  }
  return 'perfil:exclusao.erros.generico';
}

// Os prazos da exclusão são mostrados no horário de Brasília, como nos e-mails do servidor.
const FUSO = 'America/Sao_Paulo';

// "10/12/2026"
export function formatDateBR(iso: string | null): string {
  if (!iso) return '';
  const data = new Date(iso);
  if (!Number.isFinite(data.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(data);
}

// "14h40", "9h" (o jeito dos e-mails da exclusão).
export function formatHourBR(iso: string | null): string {
  if (!iso) return '';
  const data = new Date(iso);
  if (!Number.isFinite(data.getTime())) return '';
  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(data);
  const hora = Number(partes.find((parte) => parte.type === 'hour')?.value ?? 0);
  const minuto = partes.find((parte) => parte.type === 'minute')?.value ?? '00';
  return minuto === '00' ? `${hora}h` : `${hora}h${minuto}`;
}

// A Central de Ajuda do site (a mesma do foca-mobile; resposta do Miguel de 14/12/2026). A tela
// dentro do app pode vir numa rodada separada.
export const HELP_CENTER_URL = 'https://foca-app-e2a.pages.dev/#ajuda';

// Os dois tipos de perfil que o servidor aceita (completar_perfil: tipo_invalido no resto).
export const PERFIL_TIPOS = ['estudante', 'profissional'] as const;
export type PerfilTipo = (typeof PERFIL_TIPOS)[number];

export function isPerfilTipo(valor: string | null): valor is PerfilTipo {
  return valor === 'estudante' || valor === 'profissional';
}
