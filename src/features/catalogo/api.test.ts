import { mockRpc, mockTable, queryCalls } from '../../../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';

import {
  fetchApostilas,
  fetchCatalogo,
  fetchDocumentos,
  fetchMeusConteudos,
  fetchOfertaFocaflix,
  fetchPlanosLoja,
  fetchPopupFocaflix,
  fetchTop10,
  registrarEventoPopupFocaflix,
} from './api';

const LINHA = {
  id: 'curso-1',
  tipo: 'curso',
  nome: 'Neuroplasticidade',
  imagem: 'https://capas/horizontal.webp',
  capa_vertical: 'https://capas/vertical.webp',
  numero: null,
  codigo: null,
  categoria_id: 'bio',
  categoria_nome: 'Biológicas',
  secao: 'catalogo',
  eh_estreia: false,
  eh_reabertura: null,
  da_area_do_aluno: true,
  acesso_proprio: false,
  acesso_ate: null,
  dias_restantes: null,
  data_semana_aula: null,
  fim_aulas_em: null,
  total_aulas: 5,
  data_realizacao_inicio: null,
  data_realizacao_fim: null,
};

describe('fetchCatalogo', () => {
  it('pede as colunas pelo nome (nunca *), na ordem do PWA, e dá nomes em português', async () => {
    mockTable('view_catalogo_aluno', { data: [LINHA], error: null });

    const itens = await fetchCatalogo();

    const chamada = queryCalls.find((consulta) => consulta.table === 'view_catalogo_aluno');
    const select = chamada?.calls.find((call) => call.method === 'select');
    expect(select?.args[0]).not.toContain('*');
    expect(select?.args[0]).toContain('acesso_proprio');
    expect(chamada?.calls.filter((call) => call.method === 'order').map((c) => c.args)).toEqual([
      ['criado_em', { ascending: false }],
      ['id', { ascending: false }],
    ]);
    expect(itens).toEqual([
      expect.objectContaining({
        id: 'curso-1',
        tipo: 'curso',
        capa: 'https://capas/vertical.webp',
        secao: 'catalogo',
        daAreaDoAluno: true,
        acessoProprio: false,
        ehReabertura: false,
        totalAulas: 5,
      }),
    ]);
  });

  it('usa a capa horizontal quando falta a vertical e descarta linha sem id ou nome', async () => {
    mockTable('view_catalogo_aluno', {
      data: [
        { ...LINHA, capa_vertical: null },
        { ...LINHA, id: null },
        { ...LINHA, id: 'x', nome: null },
      ],
      error: null,
    });

    const itens = await fetchCatalogo();

    expect(itens).toHaveLength(1);
    expect(itens[0]?.capa).toBe('https://capas/horizontal.webp');
  });

  it('seção desconhecida vira catálogo e o erro do servidor vira AppError', async () => {
    mockTable(
      'view_catalogo_aluno',
      { data: [{ ...LINHA, secao: null }], error: null },
      { data: null, error: { message: 'falhou', code: '500' } },
    );

    expect((await fetchCatalogo())[0]?.secao).toBe('catalogo');
    await expect(fetchCatalogo()).rejects.toMatchObject({ name: 'AppError' });
  });
});

it('fetchTop10 pede dez e devolve só os ids, na ordem do servidor', async () => {
  mockRpc('top_conteudos_assistidos', {
    data: [
      { conteudo_id: 'b', alunos: 30 },
      { conteudo_id: 'a', alunos: 10 },
    ],
    error: null,
  });

  expect(await fetchTop10()).toEqual(['b', 'a']);
  expect(supabase.rpc).toHaveBeenCalledWith('top_conteudos_assistidos', { limite: 10 });
});

it('fetchMeusConteudos pede o bloco e devolve os itens com o total do bloco', async () => {
  mockRpc('meus_conteudos_aba', {
    data: [
      {
        bloco: 'meus',
        posicao: 1,
        total_bloco: 12,
        tipo: 'curso',
        item_id: 'curso-1',
        titulo: 'Análise Forense',
        capa: 'https://capa',
        categoria_id: 'forense',
        liberado: true,
        baixar: null,
        iniciado: true,
        da_area: true,
        comprado: true,
        motivo: 'avulso',
        aulas_concluidas: 2,
        total_aulas: 5,
        gratis_ate: null,
        acesso_ate: '2027-02-08',
      },
    ],
    error: null,
  });

  const meus = await fetchMeusConteudos('meus');

  expect(supabase.rpc).toHaveBeenCalledWith('meus_conteudos_aba', { p_bloco: 'meus' });
  expect(meus.total).toBe(12);
  expect(meus.itens).toEqual([
    expect.objectContaining({ id: 'curso-1', comprado: true, acessoAte: '2027-02-08' }),
  ]);
});

it('fetchMeusConteudos sem linhas tem total zero', async () => {
  mockRpc('meus_conteudos_aba', { data: [], error: null });
  expect(await fetchMeusConteudos('liberados')).toEqual({ itens: [], total: 0 });
});

it('apostilas e documentos ficam liberados pelo "ler" do servidor', async () => {
  const material = { id: 'm', titulo: 'Anatomia', area: 'Biológicas', capa: null };
  mockRpc('apostilas_do_aluno', { data: [{ ...material, ler: true }], error: null });
  mockRpc('documentos_do_aluno', { data: [{ ...material, ler: false }], error: null });

  expect(await fetchApostilas()).toEqual([
    {
      id: 'm',
      tipo: 'apostila',
      titulo: 'Anatomia',
      area: 'Biológicas',
      capa: null,
      liberado: true,
    },
  ]);
  expect((await fetchDocumentos())[0]).toMatchObject({ tipo: 'documento', liberado: false });
});

describe('FocaFlix', () => {
  // O jest-expo roda como iOS: a loja é a App Store.
  it('a oferta e o pop-up mandam a loja do aparelho e leem o "mostrar" do servidor', async () => {
    mockRpc('oferta_focaflix', {
      data: { mostrar: true, produto: 'focaflix_mensal' },
      error: null,
    });
    mockRpc('popup_focaflix', { data: { mostrar: false, motivo: 'limite_do_dia' }, error: null });

    expect(await fetchOfertaFocaflix()).toBe(true);
    expect(await fetchPopupFocaflix()).toBe(false);
    expect(supabase.rpc).toHaveBeenCalledWith('oferta_focaflix', { p_plataforma: 'apple' });
    expect(supabase.rpc).toHaveBeenCalledWith('popup_focaflix', { p_plataforma: 'apple' });
  });

  it('resposta sem "mostrar" é não mostrar', async () => {
    mockRpc('oferta_focaflix', { data: null, error: null });
    expect(await fetchOfertaFocaflix()).toBe(false);
  });

  it('o evento do pop-up leva a loja na referência', async () => {
    await registrarEventoPopupFocaflix('popup_focaflix_visto');
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_evento', {
      p_tipo: 'popup_focaflix_visto',
      p_referencia: 'apple',
    });
  });

  it('os planos incluem o sem certificado (o FocaFlix)', async () => {
    mockRpc('planos_seteplay', {
      data: [
        {
          nome: 'FocaFlix',
          tipo_periodo: 'mensal',
          preco: 9.9,
          creditos_por_periodo: 0,
          inclui_congresso: false,
          certificado_incluso: false,
          link_checkout: null,
          produto_play: 'focaflix_mensal',
          produto_play_parcelado: null,
        },
      ],
      error: null,
    });

    expect(await fetchPlanosLoja()).toEqual([
      {
        nome: 'FocaFlix',
        tipoPeriodo: 'mensal',
        preco: 9.9,
        incluiCongresso: false,
        certificadoIncluso: false,
      },
    ]);
    expect(supabase.rpc).toHaveBeenCalledWith('planos_seteplay', {
      p_plataforma: 'apple',
      p_incluir_sem_certificado: true,
    });
  });
});
