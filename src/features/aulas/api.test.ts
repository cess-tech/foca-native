import { mockRpc, mockTable, queryCalls } from '../../../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';

import {
  concluirAula,
  fetchAcesso,
  fetchAulas,
  fetchCurso,
  fetchMateriais,
  registrarEventoDoCurso,
} from './api';

describe('fetchCurso', () => {
  it('pede as colunas pelo nome, com a área, e dá nomes em português', async () => {
    mockTable('conteudos', {
      data: {
        id: 'curso-1',
        tipo: 'curso',
        nome: 'Análise Forense',
        categoria_id: 'forense',
        carga_horaria_horas: 40,
        em_modulos: false,
        categorias: { nome: 'Forense' },
      },
      error: null,
    });

    const curso = await fetchCurso('curso-1');

    const chamada = queryCalls.find((consulta) => consulta.table === 'conteudos');
    const select = chamada?.calls.find((call) => call.method === 'select');
    expect(select?.args[0]).not.toContain('*');
    expect(chamada?.calls).toContainEqual({ method: 'eq', args: ['id', 'curso-1'] });
    expect(curso).toEqual({
      id: 'curso-1',
      tipo: 'curso',
      nome: 'Análise Forense',
      categoriaId: 'forense',
      categoriaNome: 'Forense',
      cargaHoraria: 40,
      emModulos: false,
    });
  });

  it('conteúdo que não existe é null', async () => {
    mockTable('conteudos', { data: null, error: null });
    expect(await fetchCurso('x')).toBeNull();
  });
});

describe('fetchAcesso', () => {
  it('lê a única linha e dá nomes em português', async () => {
    mockRpc('rpc_acesso_conteudo', {
      data: [
        {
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
          certificado_ate_em: '2026-12-21T03:00:00Z',
        },
      ],
      error: null,
    });

    const acesso = await fetchAcesso('curso-1');

    expect(supabase.rpc).toHaveBeenCalledWith('rpc_acesso_conteudo', { p_conteudo: 'curso-1' });
    expect(acesso).toMatchObject({
      tela: 'aberta',
      temAcesso: true,
      motivo: 'turma',
      diasRestantes: 3,
      podeComprarCertificado: true,
      certificadoAteEm: '2026-12-21T03:00:00Z',
    });
  });

  it('sem linha é null; turma encerrada e motivo desconhecido', async () => {
    mockRpc(
      'rpc_acesso_conteudo',
      { data: [], error: null },
      { data: [{ tela: 'encerrado', motivo_acesso: 'outro' }], error: null },
    );
    expect(await fetchAcesso('x')).toBeNull();
    expect(await fetchAcesso('x')).toMatchObject({ tela: 'encerrado', motivo: null });
  });
});

it('fetchAulas e fetchMateriais mapeiam as colunas do servidor', async () => {
  mockRpc('rpc_aulas_liberadas', {
    data: [
      {
        item_id: 'a1',
        nome: 'Introdução',
        link: 'https://youtu.be/abc123XYZ',
        tipo: 'video',
        ordem: 1,
        modulo_id: null,
        modulo_nome: null,
        modulo_indice: null,
        modulo_abre_em: null,
        modulo_aberto: true,
        abre_em: null,
        liberada: true,
        motivo: 'turma',
        concluida: true,
      },
    ],
    error: null,
  });
  mockRpc('rpc_materiais_liberados', {
    data: [
      {
        material_id: 'm1',
        nome: 'Apostila',
        link: null,
        tipo: 'bonus',
        ordem: 1,
        libera_no_dia: null,
        abre_em: null,
        liberado: false,
        motivo: 'bonus_sem_certificado',
      },
    ],
    error: null,
  });

  expect(await fetchAulas('curso-1')).toEqual([
    expect.objectContaining({ id: 'a1', liberada: true, concluida: true }),
  ]);
  expect(await fetchMateriais('curso-1')).toEqual([
    expect.objectContaining({ id: 'm1', liberado: false, motivo: 'bonus_sem_certificado' }),
  ]);
  expect(supabase.rpc).toHaveBeenCalledWith('rpc_aulas_liberadas', { p_conteudo: 'curso-1' });
  expect(supabase.rpc).toHaveBeenCalledWith('rpc_materiais_liberados', { p_conteudo: 'curso-1' });
});

describe('progresso', () => {
  it('grava a aula concluída com a chave de pessoa e aula, como o PWA', async () => {
    await concluirAula('usuario-1', 'a1');

    const chamada = queryCalls.find((consulta) => consulta.table === 'progresso');
    expect(chamada?.calls).toEqual([
      {
        method: 'upsert',
        args: [
          { usuario_id: 'usuario-1', item_id: 'a1', concluida: true },
          { onConflict: 'usuario_id,item_id' },
        ],
      },
    ]);
  });

  it('o erro da gravação vira AppError', async () => {
    mockTable('progresso', { data: null, error: { message: 'proibido', code: '42501' } });
    await expect(concluirAula('usuario-1', 'a1')).rejects.toMatchObject({ name: 'AppError' });
  });

  it('o evento leva o tipo e a referência', async () => {
    await registrarEventoDoCurso('aula_iniciada', 'a1');
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_evento', {
      p_tipo: 'aula_iniciada',
      p_referencia: 'a1',
    });
  });
});
