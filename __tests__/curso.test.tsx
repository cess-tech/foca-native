// Teste de integração da tela do curso, pelo roteador de verdade: a aula no player, o prazo, o
// certificado, concluir a aula (com o "Mandou bem!"), o vídeo que termina, as abas e os avisos do
// servidor (estreia e turma encerrada).
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { ultimoPlayer } from '../__mocks__/react-native-youtube-iframe';
import { fakeSession, mockRpc, mockTable, queryCalls } from '../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';
import { queryClient } from '@/lib/queryClient';
import { storage } from '@/storage';

// Mesmo motivo do rotas.test.tsx: o primeiro render carrega todas as rotas.
jest.setTimeout(20_000);

const PERFIL = {
  id: 'usuario-1',
  nome: 'Sabrina Nunes',
  email: 'sabrina@exemplo.com',
  nome_certificado: null,
  documento_tipo: null,
  documento_numero: null,
  avatar_path: null,
  perfil_tipo: 'estudante',
  categoria_interesse_id: null,
  telefone: null,
  onboarding_deve_mostrar: false,
};

const CURSO = {
  id: 'curso-1',
  tipo: 'curso',
  nome: 'Análise Forense de Serial Killers',
  categoria_id: 'forense',
  carga_horaria_horas: 40,
  em_modulos: false,
  categorias: { nome: 'Forense' },
};

const ACESSO = {
  tela: 'aberta',
  tem_acesso: true,
  motivo_acesso: 'turma',
  em_breve: false,
  eh_reabertura: false,
  data_semana_aula: '2026-12-14',
  data_encerramento: '2026-12-20',
  dias_restantes: 3,
  assinante: false,
  avulso_vigente: false,
  acesso_ate: null,
  cert_comprado: false,
  certificado_emitido: false,
  pode_comprar_certificado: true,
  certificado_a_parte: false,
  // Segunda, 00:00 em Brasília: dá para pedir até domingo, 23:59.
  certificado_ate_em: '2026-12-21T03:00:00Z',
};

const AULA = {
  tipo: 'video',
  modulo_id: null,
  modulo_nome: null,
  modulo_indice: null,
  modulo_abre_em: null,
  modulo_aberto: true,
  abre_em: null,
  liberada: true,
  motivo: 'turma',
  concluida: false,
};

const AULAS = [
  {
    ...AULA,
    item_id: 'a1',
    nome: 'Introdução',
    ordem: 1,
    link: 'https://youtu.be/introducao01',
    concluida: true,
  },
  {
    ...AULA,
    item_id: 'a2',
    nome: 'O Psicopata e o Crime',
    ordem: 2,
    link: 'https://www.youtube.com/watch?v=psicopata02',
  },
  {
    ...AULA,
    item_id: 'a3',
    nome: 'Casos famosos',
    ordem: 3,
    link: null,
    liberada: false,
    abre_em: '2026-12-18',
    motivo: 'bloqueada',
  },
];

const MATERIAIS = [
  {
    material_id: 'm1',
    nome: 'E-book do curso',
    link: 'https://arquivos/ebook.pdf',
    tipo: 'ebook',
    ordem: 1,
    libera_no_dia: null,
    abre_em: null,
    liberado: true,
    motivo: 'turma',
  },
  {
    material_id: 'm2',
    nome: 'Bônus',
    link: null,
    tipo: 'bonus',
    ordem: 2,
    libera_no_dia: null,
    abre_em: null,
    liberado: false,
    motivo: 'bonus_sem_certificado',
  },
];

function comSessao() {
  jest.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: fakeSession() },
    error: null,
  });
  mockRpc('minha_exclusao', { data: { ok: true, estado: 'nenhuma' }, error: null });
  mockTable('usuarios', { data: PERFIL, error: null });
}

function chamadasDe(nome: string) {
  return jest.mocked(supabase.rpc).mock.calls.filter(([rpc]) => rpc === nome);
}

beforeEach(() => {
  mockTable('conteudos', { data: CURSO, error: null });
  mockRpc('rpc_acesso_conteudo', { data: [ACESSO], error: null });
  mockRpc('rpc_aulas_liberadas', { data: AULAS, error: null });
  mockRpc('rpc_materiais_liberados', { data: MATERIAIS, error: null });
  ultimoPlayer.props = null;
});

afterEach(() => {
  queryClient.clear();
});

describe('curso com conta', () => {
  beforeEach(comSessao);

  it('mostra a aula do player, o prazo das aulas e o certificado à venda', async () => {
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    expect(await screen.findByTestId('curso-aula-atual')).toHaveTextContent(
      'O Psicopata e o Crime',
    );
    expect(screen.getByTestId('youtube-psicopata02')).toBeOnTheScreen();
    expect(screen.getByText('Aula 2 de 3 · Assistindo agora')).toBeOnTheScreen();
    expect(screen.getByText('Curso gratuito · 3 aulas · Forense')).toBeOnTheScreen();
    expect(screen.getByText('Aulas até 20/12 · faltam 3 dias')).toBeOnTheScreen();
    expect(screen.getByText('1 de 3 aulas concluídas')).toBeOnTheScreen();
    expect(screen.getByText('Solicite até domingo, 23:59')).toBeOnTheScreen();
    expect(screen.getByText('Libera dia 18/12')).toBeOnTheScreen();
    expect(screen.getByTestId('curso-aula-a3')).toBeDisabled();
    expect(screen.getByTestId('curso-certificado-destaque')).toBeOnTheScreen();

    // As medidas do Painel, como no PWA.
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_evento', {
      p_tipo: 'curso_aberto',
      p_referencia: 'curso-1',
    });
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_evento', {
      p_tipo: 'aula_iniciada',
      p_referencia: 'a2',
    });
  });

  it('"Concluir aula" grava o progresso e abre o "Mandou bem!" com o convite do certificado', async () => {
    mockRpc(
      'rpc_aulas_liberadas',
      { data: AULAS, error: null },
      {
        data: AULAS.map((aula) => (aula.item_id === 'a2' ? { ...aula, concluida: true } : aula)),
        error: null,
      },
    );
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    await fireEvent.press(await screen.findByTestId('curso-concluir'));

    expect(await screen.findByTestId('aula-concluida')).toBeOnTheScreen();
    const gravacao = queryCalls.find((consulta) => consulta.table === 'progresso');
    expect(gravacao?.calls[0]).toEqual({
      method: 'upsert',
      args: [
        { usuario_id: 'usuario-1', item_id: 'a2', concluida: true },
        { onConflict: 'usuario_id,item_id' },
      ],
    });
    expect(screen.getByText('Aula 2 concluída')).toBeOnTheScreen();
    expect(screen.getByTestId('aula-concluida-convite')).toHaveTextContent(
      /certificado de 40 h de Análise Forense de Serial Killers/,
    );
    expect(screen.getByText('Dá pra solicitar até domingo, 23:59.')).toBeOnTheScreen();
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_evento', {
      p_tipo: 'aula_concluida',
      p_referencia: 'a2',
    });

    await fireEvent.press(screen.getByTestId('aula-concluida-continuar'));
    expect(screen.queryByTestId('aula-concluida')).not.toBeOnTheScreen();
    expect(await screen.findByText('Aula concluída')).toBeOnTheScreen();
    expect(screen.getByTestId('curso-concluir')).toBeDisabled();
  });

  it('quando o vídeo termina, a aula é concluída; sem certificado à venda, o modal não oferece', async () => {
    mockRpc('rpc_acesso_conteudo', {
      data: [{ ...ACESSO, pode_comprar_certificado: false }],
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });
    await screen.findByTestId('youtube-psicopata02');

    await act(async () => {
      ultimoPlayer.props?.onChangeState?.('ended');
    });

    expect(await screen.findByTestId('aula-concluida')).toBeOnTheScreen();
    expect(screen.queryByTestId('aula-concluida-convite')).not.toBeOnTheScreen();
    expect(screen.queryByTestId('aula-concluida-solicitar')).not.toBeOnTheScreen();
    expect(queryCalls.some((consulta) => consulta.table === 'progresso')).toBe(true);
  });

  it('"Solicitar certificado" à venda abre o sheet de compra (só a interface)', async () => {
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    await fireEvent.press(await screen.findByTestId('curso-certificado-botao'));
    expect(await screen.findByTestId('comprar-certificado')).toBeOnTheScreen();
    expect(screen).toHavePathname('/comprar-certificado/curso-1');
  });

  it('quem assina emite pelo plano e vê o "Certificado confirmado"', async () => {
    mockRpc('rpc_acesso_conteudo', {
      data: [
        {
          ...ACESSO,
          assinante: true,
          motivo_acesso: 'assinatura',
          pode_comprar_certificado: false,
        },
      ],
      error: null,
    });
    mockRpc('solicitar_certificado_assinatura', {
      data: { ok: true, certificado_id: 'c' },
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    expect(await screen.findByText('Incluído no seu plano · 3 aulas · Forense')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('curso-certificado-botao'));

    expect(supabase.rpc).toHaveBeenCalledWith('solicitar_certificado_assinatura', {
      p_conteudo: 'curso-1',
    });
    expect(await screen.findByTestId('certificado-confirmado')).toBeOnTheScreen();
  });

  it('a aba Materiais abre o liberado e explica o bônus fechado', async () => {
    const abrir = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    await fireEvent.press(await screen.findByTestId('curso-abas-materiais'));
    expect(await screen.findByText('Incluso na compra do certificado')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('curso-material-m1'));
    expect(abrir).toHaveBeenCalledWith('https://arquivos/ebook.pdf');
  });

  it('aulas que ainda vão estrear: o aviso no lugar do player, sem "Concluir aula"', async () => {
    mockRpc('rpc_acesso_conteudo', {
      data: [{ ...ACESSO, em_breve: true, data_semana_aula: '2026-12-21' }],
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    expect(await screen.findByTestId('curso-em-breve')).toBeOnTheScreen();
    expect(screen.getAllByText('Estreia dia 21/12').length).toBeGreaterThan(0);
    expect(screen.queryByTestId('curso-concluir')).not.toBeOnTheScreen();
    expect(supabase.rpc).not.toHaveBeenCalledWith(
      'registrar_evento',
      expect.objectContaining({ p_tipo: 'aula_iniciada' }),
    );
  });

  it('turma encerrada: "Ver opções" abre o sheet do curso sem turma', async () => {
    mockRpc('rpc_acesso_conteudo', {
      data: [{ ...ACESSO, tela: 'encerrado', tem_acesso: false }],
      error: null,
    });
    mockTable('view_catalogo_aluno', {
      data: [
        {
          id: 'curso-1',
          tipo: 'curso',
          nome: 'Análise Forense de Serial Killers',
          imagem: null,
          capa_vertical: null,
          numero: null,
          codigo: null,
          categoria_id: 'forense',
          categoria_nome: 'Forense',
          secao: 'catalogo',
          eh_estreia: false,
          eh_reabertura: false,
          da_area_do_aluno: false,
          acesso_proprio: false,
          acesso_ate: null,
          dias_restantes: null,
          data_semana_aula: null,
          fim_aulas_em: null,
          total_aulas: 3,
          data_realizacao_inicio: null,
          data_realizacao_fim: null,
        },
      ],
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    await fireEvent.press(await screen.findByTestId('curso-ver-opcoes'));
    expect(await screen.findByTestId('sem-turma')).toBeOnTheScreen();
  });

  it('erro do servidor com "Tentar de novo"', async () => {
    mockRpc(
      'rpc_acesso_conteudo',
      { data: null, error: { message: 'proibido', code: '42501' } },
      { data: [ACESSO], error: null },
    );
    await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

    await fireEvent.press(await screen.findByTestId('curso-erro-retry'));
    expect(await screen.findByTestId('curso-aula-atual')).toBeOnTheScreen();
  });
});

it('o visitante vê o convite para entrar', async () => {
  storage.set('visitante', true);
  await renderRouter('./src/app', { initialUrl: '/curso/curso-1' });

  expect(await screen.findByTestId('conta-necessaria')).toBeOnTheScreen();
  expect(chamadasDe('rpc_acesso_conteudo')).toHaveLength(0);
});
