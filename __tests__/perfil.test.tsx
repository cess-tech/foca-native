// Teste de integração do perfil, pelo roteador de verdade: o onboarding que o servidor pede, a
// conta desativada, a aba Perfil, os dados pessoais e o pedido de exclusão.
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { fakeSession, mockRpc, mockTable, queryCalls } from '../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';
import { queryClient } from '@/lib/queryClient';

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
  perfil_tipo: null,
  categoria_interesse_id: null,
  telefone: null,
  onboarding_deve_mostrar: false,
};

const CATEGORIAS = [
  { id: 'fisio', nome: 'Fisioterapia' },
  { id: 'psico', nome: 'Psicologia' },
  { id: 'forense', nome: 'Forense' },
];

beforeEach(() => {
  jest.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: fakeSession() },
    error: null,
  });
  mockRpc('minha_exclusao', { data: { ok: true, estado: 'nenhuma' }, error: null });
  mockTable('usuarios', { data: PERFIL, error: null });
  mockTable('categorias', { data: CATEGORIAS, error: null });
  mockTable('usuario_areas', { data: [], error: null });
});

afterEach(() => {
  queryClient.clear();
});

describe('onboarding', () => {
  it('quando o servidor pede, faz os 3 passos e, concluído, leva ao Início', async () => {
    mockTable(
      'usuarios',
      { data: { ...PERFIL, onboarding_deve_mostrar: true }, error: null },
      { data: PERFIL, error: null },
    );
    mockRpc('completar_perfil', { data: { ok: true }, error: null });
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByTestId('onboarding')).toBeOnTheScreen();
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_onboarding_visto');
    expect(screen.getByTestId('onboarding-continuar')).toBeDisabled();

    await fireEvent.press(screen.getByTestId('onboarding-estudante'));
    await fireEvent.press(screen.getByTestId('onboarding-continuar'));

    await fireEvent.press(await screen.findByTestId('onboarding-area-psico'));
    await fireEvent.press(screen.getByTestId('onboarding-area-fisio'));
    expect(screen.getByRole('checkbox', { name: 'Psicologia, Principal' })).toBeChecked();
    expect(screen.getByText('Continuar · 2 escolhidas')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('onboarding-continuar'));

    expect(screen.getByTestId('onboarding-nome')).toHaveDisplayValue('Sabrina Nunes');
    await fireEvent.changeText(screen.getByTestId('onboarding-whatsapp'), '11900000000');
    await fireEvent.press(screen.getByTestId('onboarding-continuar'));

    expect(supabase.rpc).toHaveBeenCalledWith('completar_perfil', {
      p_perfil_tipo: 'estudante',
      p_categoria_ids: ['psico', 'fisio'],
      p_nome: 'Sabrina Nunes',
      p_telefone: '11900000000',
    });
    expect(await screen.findByTestId('inicio')).toBeOnTheScreen();
  });

  it('o erro do servidor aparece no passo e a pessoa continua ali', async () => {
    mockTable('usuarios', { data: { ...PERFIL, onboarding_deve_mostrar: true }, error: null });
    mockRpc('completar_perfil', { data: { ok: false, erro: 'telefone_invalido' }, error: null });
    await renderRouter('./src/app', { initialUrl: '/' });

    await fireEvent.press(await screen.findByTestId('onboarding-profissional'));
    await fireEvent.press(screen.getByTestId('onboarding-continuar'));
    await fireEvent.press(await screen.findByTestId('onboarding-area-forense'));
    await fireEvent.press(screen.getByTestId('onboarding-continuar'));
    await fireEvent.changeText(screen.getByTestId('onboarding-whatsapp'), '1133334444');
    await fireEvent.press(screen.getByTestId('onboarding-continuar'));

    expect(await screen.findByTestId('onboarding-erro')).toHaveTextContent(/WhatsApp incompleto/);
  });

  it('"Pular por enquanto" avisa o servidor e leva ao Início', async () => {
    mockTable(
      'usuarios',
      { data: { ...PERFIL, onboarding_deve_mostrar: true }, error: null },
      { data: PERFIL, error: null },
    );
    mockRpc('adiar_onboarding', { data: { ok: true, vezes: 1 }, error: null });
    await renderRouter('./src/app', { initialUrl: '/' });

    await fireEvent.press(await screen.findByTestId('onboarding-pular'));

    expect(supabase.rpc).toHaveBeenCalledWith('adiar_onboarding');
    expect(await screen.findByTestId('inicio')).toBeOnTheScreen();
  });
});

describe('conta desativada', () => {
  it('com a exclusão agendada, mostra só a tela de conta desativada e recupera a conta', async () => {
    mockRpc('minha_exclusao', {
      data: {
        ok: true,
        estado: 'agendada',
        exclusao: {
          tipo: 'aluno',
          iniciada_em: '2026-12-10T12:00:00Z',
          apagar_em: '2099-12-30T12:00:00Z',
          pode_recuperar: true,
        },
      },
      error: null,
    });
    mockRpc('recuperar_minha_conta', { data: { ok: true }, error: null });
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByTestId('conta-desativada')).toBeOnTheScreen();
    expect(screen.getByText('Você pediu a exclusão da conta em 10/12/2026.')).toBeOnTheScreen();

    // Recuperada, a minha_exclusao passa a responder que não há exclusão.
    mockRpc('minha_exclusao', { data: { ok: true, estado: 'nenhuma' }, error: null });
    await fireEvent.press(screen.getByTestId('conta-desativada-recuperar'));

    expect(supabase.rpc).toHaveBeenCalledWith('recuperar_minha_conta');
    expect(await screen.findByTestId('inicio')).toBeOnTheScreen();
  });
});

describe('aba Perfil', () => {
  it('mostra a pessoa e as ofertas de plano com o preço do servidor', async () => {
    mockRpc('planos_seteplay', {
      data: [
        {
          nome: 'FocaFlix',
          tipo_periodo: 'mensal',
          preco: 9.9,
          creditos_por_periodo: 0,
          inclui_congresso: false,
          certificado_incluso: false,
        },
        {
          nome: 'SetePlay Trimestral',
          tipo_periodo: 'trimestral',
          preco: 99.9,
          creditos_por_periodo: 6,
          inclui_congresso: false,
          certificado_incluso: true,
        },
        {
          nome: 'SetePlay Anual',
          tipo_periodo: 'anual',
          preco: 349.9,
          creditos_por_periodo: null,
          inclui_congresso: true,
          certificado_incluso: true,
        },
      ],
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/perfil' });

    expect(await screen.findByText('Sabrina Nunes')).toBeOnTheScreen();
    expect(await screen.findByText('SetePlay Trimestral')).toBeOnTheScreen();
    expect(screen.getByText('6 certificados por período')).toBeOnTheScreen();
    expect(screen.getByText(/R\$\s349,90\/ano/)).toBeOnTheScreen();
    expect(screen.getByText('Tudo liberado')).toBeOnTheScreen();
    // O FocaFlix não tem certificado: não é oferta de upgrade do Perfil.
    expect(screen.queryByText('FocaFlix')).not.toBeOnTheScreen();
  });
});

describe('dados pessoais', () => {
  it('confere o CPF antes de enviar e grava o perfil pela RPC', async () => {
    mockTable('usuarios', {
      data: { ...PERFIL, perfil_tipo: 'estudante', categoria_interesse_id: 'fisio' },
      error: null,
    });
    mockTable('usuario_areas', { data: [{ categoria_id: 'fisio' }], error: null });
    mockRpc('atualizar_perfil', { data: { ok: true }, error: null });
    await renderRouter('./src/app', { initialUrl: '/dados-conta' });

    await fireEvent.changeText(await screen.findByTestId('dados-certificado-cpf'), '52998224724');
    await fireEvent.press(screen.getByTestId('dados-certificado-salvar'));
    expect(await screen.findByText('CPF inválido: confira os dígitos.')).toBeOnTheScreen();
    expect(queryCalls.some((consulta) => consulta.calls.some((c) => c.method === 'update'))).toBe(
      false,
    );

    await fireEvent.press(screen.getByTestId('dados-perfil-tipo-profissional'));
    await fireEvent.press(screen.getByTestId('dados-perfil-area-psico'));
    await fireEvent.press(screen.getByTestId('dados-perfil-salvar'));

    expect(await screen.findByTestId('dados-perfil-ok')).toBeOnTheScreen();
    expect(supabase.rpc).toHaveBeenCalledWith('atualizar_perfil', {
      p_perfil_tipo: 'profissional',
      p_categoria_ids: ['fisio', 'psico'],
      p_nome: null,
      p_telefone: '',
    });
  });
});

describe('excluir a conta', () => {
  it('com assinatura renovando, explica onde cancelar e não deixa pedir', async () => {
    mockRpc('minha_exclusao', {
      data: {
        ok: true,
        estado: 'nenhuma',
        pode_solicitar: false,
        bloqueio: 'assinatura_ativa',
        assinaturas_renovando: [{ plano: 'SetePlay Anual', gateway: 'google_play' }],
      },
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/excluir-conta' });

    expect(await screen.findByTestId('exclusao-bloqueada')).toBeOnTheScreen();
    expect(screen.getByText(/SetePlay Anual: cancele no Google Play/)).toBeOnTheScreen();
  });

  it('pede EXCLUIR e espera os segundos do servidor antes de liberar o botão', async () => {
    mockRpc('minha_exclusao', {
      data: {
        ok: true,
        estado: 'nenhuma',
        pode_solicitar: true,
        prazo_dias: 20,
        segundos_confirmacao: 1,
      },
      error: null,
    });
    mockRpc('solicitar_minha_exclusao', {
      data: { ok: true, apagar_em: '2027-01-04T12:00:00Z' },
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/excluir-conta' });

    expect(await screen.findByText(/apagada definitivamente em 20 dias/)).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId('excluir-conta-palavra'), 'excluir');
    expect(screen.getByTestId('excluir-conta-confirmar')).toBeDisabled();

    await act(async () => {
      jest.advanceTimersByTime(1500);
    });
    expect(screen.getByTestId('excluir-conta-confirmar')).toBeEnabled();
    await fireEvent.press(screen.getByTestId('excluir-conta-confirmar'));

    expect(await screen.findByTestId('exclusao-pedida')).toBeOnTheScreen();
    expect(screen.getByText(/04\/01\/2027/)).toBeOnTheScreen();
  });
});
