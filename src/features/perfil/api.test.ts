import { mockRpc, mockTable, queryCalls } from '../../../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';

import {
  atualizarPerfil,
  completarPerfil,
  fetchCategorias,
  fetchPerfil,
  fetchPlanosOferta,
  paraMinhaExclusao,
  salvarDadosCertificado,
  solicitarMinhaExclusao,
} from './api';

const linha = {
  id: 'usuario-1',
  nome: 'Sabrina Nunes',
  email: 'sabrina@exemplo.com',
  nome_certificado: null,
  documento_tipo: null,
  documento_numero: null,
  avatar_path: null,
  perfil_tipo: 'estudante',
  categoria_interesse_id: 'fisio',
  telefone: '+5511900000000',
  onboarding_deve_mostrar: true,
};

describe('fetchPerfil', () => {
  it('lê só as colunas do perfil e traduz os nomes', async () => {
    mockTable('usuarios', { data: linha, error: null });

    const perfil = await fetchPerfil('usuario-1');

    expect(perfil).toMatchObject({
      nome: 'Sabrina Nunes',
      categoriaPrincipalId: 'fisio',
      onboardingDeveMostrar: true,
    });
    const select = queryCalls[0]?.calls.find((chamada) => chamada.method === 'select');
    expect(select?.args[0]).not.toContain('*');
    expect(select?.args[0]).toContain('onboarding_deve_mostrar');
  });

  it('sem a linha, pede o reparo ao servidor e lê de novo', async () => {
    mockTable('usuarios', { data: null, error: null }, { data: linha, error: null });

    const perfil = await fetchPerfil('usuario-1');

    expect(supabase.rpc).toHaveBeenCalledWith('reparar_perfil_proprio');
    expect(perfil.id).toBe('usuario-1');
  });
});

it('fetchCategorias pede só as ativas', async () => {
  mockTable('categorias', { data: [{ id: 'a', nome: 'Fisioterapia' }], error: null });
  expect(await fetchCategorias()).toEqual([{ id: 'a', nome: 'Fisioterapia' }]);
  expect(queryCalls[0]?.calls).toContainEqual({ method: 'eq', args: ['ativo', true] });
});

describe('completarPerfil', () => {
  const dados = {
    perfilTipo: 'estudante',
    categoriaIds: ['fisio', 'psico'],
    nome: ' Sabrina Nunes ',
    telefoneDigitos: '11900000000',
  };

  it('manda as áreas na ordem (a primeira é a principal)', async () => {
    mockRpc('completar_perfil', { data: { ok: true }, error: null });
    await completarPerfil(dados);
    expect(supabase.rpc).toHaveBeenCalledWith('completar_perfil', {
      p_perfil_tipo: 'estudante',
      p_categoria_ids: ['fisio', 'psico'],
      p_nome: 'Sabrina Nunes',
      p_telefone: '11900000000',
    });
  });

  it('com { ok: false }, lança o erro com o código do servidor', async () => {
    mockRpc('completar_perfil', { data: { ok: false, erro: 'telefone_invalido' }, error: null });
    await expect(completarPerfil(dados)).rejects.toMatchObject({
      cause: { code: 'telefone_invalido' },
    });
  });
});

it('atualizarPerfil manda null no nome para não mexer nele', async () => {
  mockRpc('atualizar_perfil', { data: { ok: true }, error: null });
  await atualizarPerfil({
    perfilTipo: 'profissional',
    categoriaIds: ['psico'],
    nome: null,
    telefoneDigitos: '11900000000',
  });
  expect(supabase.rpc).toHaveBeenCalledWith(
    'atualizar_perfil',
    expect.objectContaining({ p_nome: null }),
  );
});

describe('salvarDadosCertificado', () => {
  it('grava o nome nos dois campos e o CPF quando vier', async () => {
    mockTable('usuarios', { data: [{ id: 'usuario-1' }], error: null });
    await salvarDadosCertificado('usuario-1', ' Sabrina Nunes ', '52998224725');
    expect(queryCalls[0]?.calls[0]).toEqual({
      method: 'update',
      args: [
        {
          nome: 'Sabrina Nunes',
          nome_certificado: 'Sabrina Nunes',
          documento_tipo: 'cpf',
          documento_numero: '52998224725',
        },
      ],
    });
  });

  it('0 linhas gravadas não é sucesso', async () => {
    mockTable('usuarios', { data: [], error: null });
    await expect(salvarDadosCertificado('usuario-1', 'Ana Paula', null)).rejects.toMatchObject({
      cause: { code: 'zero_linhas' },
    });
  });
});

it('fetchPlanosOferta traduz os planos da loja', async () => {
  mockRpc('planos_seteplay', {
    data: [
      {
        nome: 'SetePlay Anual',
        tipo_periodo: 'anual',
        preco: 349.9,
        creditos_por_periodo: null,
        inclui_congresso: true,
        certificado_incluso: true,
        link_checkout: '',
        produto_play: '',
        produto_play_parcelado: '',
      },
    ],
    error: null,
  });
  const planos = await fetchPlanosOferta('google_play');
  expect(supabase.rpc).toHaveBeenCalledWith('planos_seteplay', { p_plataforma: 'google_play' });
  expect(planos).toEqual([
    {
      nome: 'SetePlay Anual',
      tipoPeriodo: 'anual',
      preco: 349.9,
      creditosPorPeriodo: null,
      incluiCongresso: true,
      certificadoIncluso: true,
    },
  ]);
});

describe('exclusão', () => {
  it('traduz a resposta da minha_exclusao, tolerando campos ausentes', () => {
    expect(
      paraMinhaExclusao({
        ok: true,
        estado: 'agendada',
        prazo_dias: 20,
        pode_solicitar: false,
        exclusao: { tipo: 'aluno', apagar_em: '2027-01-04T12:00:00Z', pode_recuperar: true },
        acesso_que_perde: [{ plano: 'FocaFlix', gateway: 'google_play', expira_em: '2027-01-08' }],
      }),
    ).toMatchObject({
      estado: 'agendada',
      tipo: 'aluno',
      prazoDias: 20,
      podeRecuperar: true,
      segundosConfirmacao: 10,
      acessoQuePerde: [{ plano: 'FocaFlix', gateway: 'google_play', expiraEm: '2027-01-08' }],
      assinaturasRenovando: [],
    });
    expect(paraMinhaExclusao(null).estado).toBe('nenhuma');
  });

  it('solicitarMinhaExclusao devolve a data da exclusão ou o erro do servidor', async () => {
    mockRpc(
      'solicitar_minha_exclusao',
      { data: { ok: true, apagar_em: '2027-01-04T12:00:00Z' }, error: null },
      { data: { ok: false, erro: 'assinatura_ativa' }, error: null },
    );
    await expect(solicitarMinhaExclusao()).resolves.toEqual({ apagarEm: '2027-01-04T12:00:00Z' });
    await expect(solicitarMinhaExclusao()).rejects.toMatchObject({
      cause: { code: 'assinatura_ativa' },
    });
  });
});
