import {
  mockFunction,
  mockRpc,
  mockStorage,
  mockTable,
  queryCalls,
} from '../../../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';

import {
  consultarCertificados,
  fetchAVenda,
  fetchBonus,
  fetchEmitiveis,
  fetchLegados,
  fetchMeusCertificados,
  gerarLegado,
  registrarDownload,
  reprocessarCertificado,
  solicitarPeloPlano,
  urlDoPdf,
} from './api';

describe('fetchMeusCertificados', () => {
  it('pede as colunas calculadas e a nota fiscal pelo nome, dos mais novos aos mais antigos', async () => {
    mockTable('certificados', {
      data: [
        {
          id: 'c1',
          codigo: 'FOCA-7K2P-MX4L-AB12',
          status: 'emitido',
          situacao: 'emitido',
          arquivo_path: 'usuario-1/FOCA.pdf',
          periodo_inicio: '2026-11-03',
          periodo_fim: '2026-11-11',
          emitido_em: '2026-11-12T10:00:00Z',
          conteudo_id: 'curso-1',
          legado_certificado_id: null,
          nome: 'Sabrina Nunes',
          produto: { dono: 'conteudo', tipo: 'curso', nome: 'Ventosaterapia', carga_horaria: 40 },
          compras: { nota_fiscal_url: 'https://nota' },
        },
      ],
      error: null,
    });

    const certificados = await fetchMeusCertificados();

    const chamada = queryCalls.find((consulta) => consulta.table === 'certificados');
    const select = String(chamada?.calls.find((call) => call.method === 'select')?.args[0]);
    expect(select).not.toContain('*');
    expect(select).toContain('situacao');
    expect(select).toContain('produto');
    expect(select).toContain('compras(nota_fiscal_url)');
    expect(chamada?.calls).toContainEqual({
      method: 'order',
      args: ['criado_em', { ascending: false }],
    });
    expect(certificados[0]).toMatchObject({
      id: 'c1',
      situacao: 'emitido',
      produtoNome: 'Ventosaterapia',
      produtoTipo: 'curso',
      cargaHoraria: 40,
      nomeAluno: 'Sabrina Nunes',
      notaFiscalUrl: 'https://nota',
    });
  });

  it('situação desconhecida vira "preparando"', async () => {
    mockTable('certificados', {
      data: [{ id: 'c', status: 'pendente', situacao: null, produto: null, compras: null }],
      error: null,
    });
    expect((await fetchMeusCertificados())[0]).toMatchObject({
      situacao: 'preparando',
      produtoNome: '',
    });
  });
});

it('fetchBonus busca só o bônus com link dos cursos e não consulta sem cursos', async () => {
  mockTable('materiais', {
    data: [{ conteudo_id: 'curso-1', nome: 'Apostila bônus', link: 'https://bonus' }],
    error: null,
  });

  expect(await fetchBonus([])).toEqual([]);
  expect(queryCalls).toHaveLength(0);

  expect(await fetchBonus(['curso-1'])).toEqual([
    { conteudoId: 'curso-1', nome: 'Apostila bônus', link: 'https://bonus' },
  ]);
  expect(queryCalls[0]?.calls).toEqual(
    expect.arrayContaining([
      { method: 'in', args: ['conteudo_id', ['curso-1']] },
      { method: 'eq', args: ['tipo', 'bonus'] },
      { method: 'not', args: ['link', 'is', null] },
    ]),
  );
});

describe('emitir pelo plano', () => {
  it('chama a RPC com o conteúdo; ok passa', async () => {
    mockRpc('solicitar_certificado_assinatura', {
      data: { ok: true, certificado_id: 'c' },
      error: null,
    });
    await solicitarPeloPlano('curso-1');
    expect(supabase.rpc).toHaveBeenCalledWith('solicitar_certificado_assinatura', {
      p_conteudo: 'curso-1',
    });
  });

  it('o erro do servidor vira AppError com o código na causa', async () => {
    mockRpc('solicitar_certificado_assinatura', {
      data: { ok: false, erro: 'sem_identidade' },
      error: null,
    });
    await expect(solicitarPeloPlano('curso-1')).rejects.toMatchObject({
      cause: { code: 'sem_identidade' },
    });
  });

  it('reprocessar devolve o erro do servidor do mesmo jeito', async () => {
    mockRpc('reprocessar_meu_certificado', {
      data: { ok: false, erro: 'nao_reprocessavel' },
      error: null,
    });
    await expect(reprocessarCertificado('c1')).rejects.toMatchObject({
      cause: { code: 'nao_reprocessavel' },
    });
  });
});

it('emitíveis, à venda e legados mapeiam as colunas do servidor', async () => {
  const curso = {
    conteudo_id: 'curso-1',
    nome: 'Neuro',
    tipo: 'curso',
    imagem: 'https://capa',
    categoria_nome: 'Biológicas',
  };
  mockRpc('rpc_emitiveis_pelo_plano', { data: [curso], error: null });
  mockRpc('rpc_certificados_a_venda', { data: [curso], error: null });
  mockRpc('meus_certificados_legado', {
    data: [
      {
        legado_id: 'L1',
        curso: 'Primeiros Socorros - 14/03/25',
        ebook_url: null,
        conteudo_id: null,
        codigo: null,
        status: null,
        arquivo_path: null,
        emitido_em: null,
      },
    ],
    error: null,
  });

  expect(await fetchEmitiveis()).toEqual([
    {
      conteudoId: 'curso-1',
      nome: 'Neuro',
      tipo: 'curso',
      capa: 'https://capa',
      categoriaNome: 'Biológicas',
    },
  ]);
  expect((await fetchAVenda())[0]?.conteudoId).toBe('curso-1');
  expect((await fetchLegados())[0]).toMatchObject({ legadoId: 'L1', arquivoPath: null });
});

describe('legado', () => {
  it('gera pela Edge e devolve o código', async () => {
    mockFunction('certificados-legado', { data: { ok: true, codigo: 'FOCA-1' }, error: null });
    expect(await gerarLegado('L1')).toBe('FOCA-1');
    expect(supabase.functions.invoke).toHaveBeenCalledWith('certificados-legado', {
      body: { legado_certificado_id: 'L1' },
    });
  });

  it('a recusa da Edge vira AppError com o motivo', async () => {
    mockFunction('certificados-legado', { data: { ok: false, motivo: 'sem_modelo' }, error: null });
    await expect(gerarLegado('L1')).rejects.toMatchObject({ cause: { code: 'sem_modelo' } });
  });
});

describe('arquivos e registro', () => {
  it('o PDF sai por um endereço de 1 h com o nome do arquivo', async () => {
    mockStorage('certificados', {
      createSignedUrl: { data: { signedUrl: 'https://assinado' }, error: null },
    });
    expect(await urlDoPdf('usuario-1/FOCA.pdf', 'certificado-FOCA.pdf')).toBe('https://assinado');
  });

  // O jest-expo roda como iOS: o canal é app_ios.
  it('o download é registrado com o canal do app', async () => {
    await registrarDownload('c1', 'baixar');
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_download_certificado', {
      p_certificado: 'c1',
      p_acao: 'baixar',
      p_canal: 'app_ios',
    });
  });
});

describe('consultarCertificados', () => {
  it('por CPF manda a ação da lista e junta os certificados e os do legado', async () => {
    mockFunction('consulta-certificados', {
      data: {
        certificados: [{ codigo: 'FOCA-1', curso: 'Neuro', url: 'https://pdf' }],
        legado: [{ codigo: null, curso: 'Antigo', turma_data: '2025-03-14', url: null }],
      },
      error: null,
    });

    const resultado = await consultarCertificados('cpf', '12345678909');

    expect(supabase.functions.invoke).toHaveBeenCalledWith('consulta-certificados', {
      body: { acao: 'cpf_lista', cpf: '12345678909' },
    });
    expect(resultado).toEqual({
      tipo: 'encontrados',
      certificados: [
        expect.objectContaining({ codigo: 'FOCA-1', url: 'https://pdf' }),
        expect.objectContaining({ curso: 'Antigo', turmaData: '2025-03-14' }),
      ],
    });
  });

  it('por código: encontrado, não encontrado, revogado e consulta ocupada', async () => {
    mockFunction(
      'consulta-certificados',
      {
        data: { encontrado: true, codigo: 'FOCA-1', nome: 'Sabrina', curso: 'Neuro' },
        error: null,
      },
      { data: { encontrado: false }, error: null },
      { data: { encontrado: false, revogado: true }, error: null },
      { data: { desafio: true }, error: null },
    );

    expect(await consultarCertificados('codigo', 'FOCA-1')).toMatchObject({
      tipo: 'encontrados',
      certificados: [{ nome: 'Sabrina' }],
    });
    expect(await consultarCertificados('codigo', 'x')).toEqual({ tipo: 'nenhum' });
    expect(await consultarCertificados('codigo', 'x')).toEqual({ tipo: 'revogado' });
    expect(await consultarCertificados('email', 'a@b.com')).toEqual({ tipo: 'tente_depois' });
    expect(supabase.functions.invoke).toHaveBeenLastCalledWith('consulta-certificados', {
      body: { acao: 'email_lista', email: 'a@b.com' },
    });
  });
});
