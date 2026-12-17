import type { AcessoCurso, Aula, MaterialDoCurso } from './api';

// Helpers de APRESENTAÇÃO da tela do curso: qual aula mostrar no player, contar as concluídas,
// agrupar por módulo e escrever os prazos que o servidor mandou. Quem decide se a aula abriu, se o
// certificado está à venda e até quando é o servidor.

const FUSO = 'America/Sao_Paulo';

// --- Vídeo -----------------------------------------------------------------------------------

// O id do vídeo do YouTube no endereço da aula (o mesmo padrão do PWA): youtu.be/ID,
// watch?v=ID, /embed/ID ou /shorts/ID. null quando a aula não é um vídeo do YouTube.
export function extrairIdYoutube(link: string | null): string | null {
  if (!link) return null;
  return /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{6,})/.exec(link)?.[1] ?? null;
}

// --- Aulas -----------------------------------------------------------------------------------

// A aula do player: a que a pessoa tocou; senão a primeira aberta e não concluída; senão a
// primeira aberta. null quando nenhuma abriu.
export function aulaAtual(aulas: readonly Aula[], escolhidaId: string | null): Aula | null {
  const escolhida = aulas.find((aula) => aula.id === escolhidaId && aula.liberada);
  if (escolhida) return escolhida;
  return (
    aulas.find((aula) => aula.liberada && !aula.concluida) ??
    aulas.find((aula) => aula.liberada) ??
    null
  );
}

// A próxima aula aberta e não concluída depois desta (para seguir quando o vídeo termina).
export function proximaAula(aulas: readonly Aula[], atualId: string): Aula | null {
  const indice = aulas.findIndex((aula) => aula.id === atualId);
  return aulas.slice(indice + 1).find((aula) => aula.liberada && !aula.concluida) ?? null;
}

export function contarConcluidas(aulas: readonly Aula[]): number {
  return aulas.filter((aula) => aula.concluida).length;
}

// A posição da aula no curso ("Aula 2 de 5"), contando a partir de 1.
export function numeroDaAula(aulas: readonly Aula[], aulaId: string): number {
  return aulas.findIndex((aula) => aula.id === aulaId) + 1;
}

export type GrupoDeAulas = {
  // null: as aulas sem módulo ("Outras aulas") ou o curso sem módulos.
  moduloId: string | null;
  moduloNome: string | null;
  moduloIndice: number | null;
  moduloAbreEm: string | null;
  aulas: Aula[];
};

// Agrupa as aulas pelo módulo, mantendo a ordem do servidor. Curso sem módulos: um grupo só.
export function agruparPorModulo(aulas: readonly Aula[], emModulos: boolean): GrupoDeAulas[] {
  if (!emModulos) {
    return [
      {
        moduloId: null,
        moduloNome: null,
        moduloIndice: null,
        moduloAbreEm: null,
        aulas: [...aulas],
      },
    ];
  }
  const grupos: GrupoDeAulas[] = [];
  for (const aula of aulas) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.moduloId === aula.moduloId) {
      ultimo.aulas.push(aula);
    } else {
      grupos.push({
        moduloId: aula.moduloId,
        moduloNome: aula.moduloNome,
        moduloIndice: aula.moduloIndice,
        moduloAbreEm: aula.moduloAbreEm,
        aulas: [aula],
      });
    }
  }
  return grupos;
}

// --- Prazos ----------------------------------------------------------------------------------

// A linha do prazo do cartão do curso, pelo que o servidor disse do acesso.
export type PrazoDoCurso =
  | { tipo: 'assinatura' }
  | { tipo: 'avulso'; ate: string | null }
  | { tipo: 'estreia'; dia: string | null; reabertura: boolean }
  | { tipo: 'turma'; ate: string; diasRestantes: number | null }
  | { tipo: 'nenhum' };

export function prazoDoCurso(acesso: AcessoCurso): PrazoDoCurso {
  if (acesso.assinante) return { tipo: 'assinatura' };
  if (acesso.avulsoVigente) return { tipo: 'avulso', ate: acesso.acessoAte };
  if (acesso.emBreve) {
    return { tipo: 'estreia', dia: acesso.dataSemanaAula, reabertura: acesso.ehReabertura };
  }
  if (acesso.dataEncerramento) {
    return { tipo: 'turma', ate: acesso.dataEncerramento, diasRestantes: acesso.diasRestantes };
  }
  return { tipo: 'nenhum' };
}

// O que o cartão do certificado mostra, pelo que o servidor disse:
// - 'tem': o certificado já foi comprado ou emitido;
// - 'pelo_plano': quem assina um plano com certificado emite pelo plano;
// - 'comprar': o certificado está à venda agora (pode_comprar_certificado);
// - null: nada a oferecer.
export type CertificadoDoCurso = 'tem' | 'pelo_plano' | 'comprar' | null;

export function certificadoDoCurso(acesso: AcessoCurso): CertificadoDoCurso {
  if (acesso.certificadoEmitido || acesso.certComprado) return 'tem';
  if (acesso.assinante && !acesso.certificadoAParte) return 'pelo_plano';
  if (acesso.podeComprarCertificado) return 'comprar';
  return null;
}

// O "Mandou bem!" só oferece o certificado quando ele está à venda e a pessoa ainda não tem
// (decisão do Miguel de 16/12/2026).
export function ofereceCertificadoAoConcluir(acesso: AcessoCurso): boolean {
  return acesso.podeComprarCertificado && !acesso.certComprado && !acesso.certificadoEmitido;
}

// --- Datas -----------------------------------------------------------------------------------

function diaEmBrasilia(data: string): Date {
  return new Date(`${data.slice(0, 10)}T12:00:00-03:00`);
}

// "15/11"
export function diaMes(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: FUSO,
  }).format(diaEmBrasilia(data));
}

// "domingo, 23:59": o último minuto para pedir o certificado. O servidor manda o primeiro
// instante fora da janela (certificado_ate_em), e o app mostra um minuto antes, como o PWA.
export function ultimoMinuto(instante: string): string {
  const ultimo = new Date(new Date(instante).getTime() - 60_000);
  const dia = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: FUSO })
    .format(ultimo)
    .replace('-feira', '');
  const hora = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: FUSO,
  }).format(ultimo);
  return `${dia}, ${hora}`;
}

// --- Materiais -------------------------------------------------------------------------------

// O bônus que abre com o certificado comprado ou emitido (motivo do servidor).
export function ehBonusDoCertificado(material: MaterialDoCurso): boolean {
  return material.motivo === 'bonus_sem_certificado';
}
