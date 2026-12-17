// Teste de integração dos certificados, pelo roteador de verdade: a aba (seus certificados,
// assistidos e plataforma anterior), emitir pelo plano, ver e baixar, solicitar, comprar (só a
// interface) e consultar outros certificados.
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import * as Sharing from 'expo-sharing';

import { fakeSession, mockFunction, mockRpc, mockStorage, mockTable } from '../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';
import { queryClient } from '@/lib/queryClient';
import { storage } from '@/storage';

// Mesmo motivo do rotas.test.tsx: o primeiro render carrega todas as rotas.
jest.setTimeout(20_000);

// O download de verdade é do aparelho: aqui o File só devolve um arquivo no cache.
jest.mock('expo-file-system', () => {
  class File {
    uri: string;
    constructor(...partes: unknown[]) {
      this.uri = `file:///cache/${String(partes[partes.length - 1])}`;
    }
    static downloadFileAsync = jest.fn((_url: string, destino: { uri: string }) =>
      Promise.resolve(destino),
    );
  }
  return { File, Paths: { cache: 'cache' } };
});

const PERFIL = {
  id: 'usuario-1',
  nome: 'Sabrina Nunes',
  email: 'sabrina@exemplo.com',
  nome_certificado: 'Sabrina Nunes',
  documento_tipo: 'cpf',
  documento_numero: '12345678909',
  avatar_path: null,
  perfil_tipo: 'estudante',
  categoria_interesse_id: null,
  telefone: null,
  onboarding_deve_mostrar: false,
};

const EMITIDO = {
  id: 'cert-1',
  codigo: 'FOCA-7K2P-MX4L-AB12',
  status: 'emitido',
  situacao: 'emitido',
  arquivo_path: 'usuario-1/FOCA-7K2P-MX4L-AB12.pdf',
  periodo_inicio: '2026-11-03',
  periodo_fim: '2026-11-11',
  emitido_em: '2026-11-12T10:00:00Z',
  conteudo_id: 'ventosa',
  legado_certificado_id: null,
  nome: 'Sabrina Nunes',
  produto: { dono: 'conteudo', tipo: 'curso', nome: 'Ventosaterapia', carga_horaria: 40 },
  compras: { nota_fiscal_url: 'https://nota-fiscal' },
};

const PREPARANDO = {
  ...EMITIDO,
  id: 'cert-2',
  codigo: null,
  status: 'pendente',
  situacao: 'preparando',
  arquivo_path: null,
  conteudo_id: 'micro',
  produto: { tipo: 'curso', nome: 'Microagulhamento Facial', carga_horaria: 40 },
  compras: null,
};

const REVOGADO = {
  ...EMITIDO,
  id: 'cert-3',
  status: 'revogado',
  produto: { tipo: 'curso', nome: 'Revogado', carga_horaria: 40 },
};

const NEURO = {
  conteudo_id: 'neuro',
  nome: 'Neuroplasticidade',
  tipo: 'curso',
  imagem: null,
  categoria_id: 'bio',
  categoria_nome: 'Biológicas',
  da_area_do_aluno: true,
  criado_em: '2026-10-01T00:00:00Z',
};

const MINHA_COMPRA = {
  bloco: 'meus',
  posicao: 1,
  total_bloco: 1,
  tipo: 'curso',
  item_id: 'neuro',
  titulo: 'Neuroplasticidade',
  capa: null,
  categoria_id: 'bio',
  liberado: true,
  baixar: null,
  iniciado: true,
  da_area: true,
  comprado: false,
  motivo: 'assinatura',
  aulas_concluidas: 3,
  total_aulas: 5,
  gratis_ate: null,
  acesso_ate: null,
};

function comSessao() {
  jest.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: fakeSession() },
    error: null,
  });
  mockRpc('minha_exclusao', { data: { ok: true, estado: 'nenhuma' }, error: null });
  mockTable('usuarios', { data: PERFIL, error: null });
}

beforeEach(() => {
  mockTable('certificados', { data: [EMITIDO, PREPARANDO, REVOGADO], error: null });
  mockTable('materiais', {
    data: [{ conteudo_id: 'ventosa', nome: 'Apostila de bônus', link: 'https://bonus' }],
    error: null,
  });
  mockRpc('meus_certificados_legado', {
    data: [
      {
        legado_id: 'L1',
        curso: 'Primeiros Socorros - 14/03/2025',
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
  mockRpc('rpc_emitiveis_pelo_plano', { data: [NEURO], error: null });
  mockRpc('meus_conteudos_aba', { data: [MINHA_COMPRA], error: null });
  mockStorage('certificados', {
    createSignedUrl: { data: { signedUrl: 'https://pdf-assinado' }, error: null },
  });
});

afterEach(() => {
  queryClient.clear();
});

describe('aba Certificados', () => {
  beforeEach(comSessao);

  it('mostra os certificados, os assistidos que dá para emitir e a plataforma anterior', async () => {
    await renderRouter('./src/app', { initialUrl: '/certificados' });

    expect(await screen.findByText('Ventosaterapia')).toBeOnTheScreen();
    expect(screen.getAllByText('Curso · 03/11 a 11/11')).toHaveLength(2);
    expect(screen.getByText('Código: FOCA-7K2P-MX4L-AB12')).toBeOnTheScreen();
    expect(screen.getByTestId('certificado-cert-1-nota')).toBeOnTheScreen();
    expect(await screen.findByText('Apostila de bônus')).toBeOnTheScreen();
    expect(screen.getByTestId('certificado-cert-2-situacao')).toBeOnTheScreen();
    expect(screen.queryByTestId('certificado-cert-2-ver')).not.toBeOnTheScreen();
    expect(screen.queryByText('Revogado')).not.toBeOnTheScreen();

    expect(await screen.findByText('3 de 5 aulas assistidas')).toBeOnTheScreen();
    expect(screen.getByText('Primeiros Socorros')).toBeOnTheScreen();
    expect(screen.getByText('Turma de 14/03/2025')).toBeOnTheScreen();
  });

  it('Emitir pelo plano chama o servidor e abre o "Certificado confirmado"', async () => {
    mockRpc('solicitar_certificado_assinatura', {
      data: { ok: true, certificado_id: 'novo' },
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/certificados' });

    await fireEvent.press(await screen.findByTestId('certificados-emitivel-neuro-botao'));

    expect(supabase.rpc).toHaveBeenCalledWith('solicitar_certificado_assinatura', {
      p_conteudo: 'neuro',
    });
    expect(await screen.findByTestId('certificado-confirmado')).toBeOnTheScreen();
    expect(
      screen.getByText('Certificado confirmado! Ele fica na aba Certificados'),
    ).toBeOnTheScreen();
  });

  it('Emitir sem nome e CPF leva aos Dados pessoais', async () => {
    mockTable('categorias', { data: [], error: null });
    mockTable('usuario_areas', { data: [], error: null });
    mockRpc('solicitar_certificado_assinatura', {
      data: { ok: false, erro: 'sem_identidade' },
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/certificados' });

    await fireEvent.press(await screen.findByTestId('certificados-emitivel-neuro-botao'));
    expect(await screen.findByTestId('dados-conta')).toBeOnTheScreen();
    expect(screen).toHavePathname('/dados-conta');
  });

  it('Baixar abre a folha do sistema com o PDF e registra o download', async () => {
    await renderRouter('./src/app', { initialUrl: '/certificados' });

    await fireEvent.press(await screen.findByTestId('certificado-cert-1-baixar'));

    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      'file:///cache/certificado-FOCA-7K2P-MX4L-AB12.pdf',
      { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' },
    );
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_download_certificado', {
      p_certificado: 'cert-1',
      p_acao: 'baixar',
      p_canal: 'app_ios',
    });
  });

  it('Ver abre o "Certificado pronto" com a prévia e o compartilhar', async () => {
    await renderRouter('./src/app', { initialUrl: '/certificados' });

    await fireEvent.press(await screen.findByTestId('certificado-cert-1-ver'));

    expect(await screen.findByTestId('certificado-pronto')).toBeOnTheScreen();
    expect(screen.getByText('Seu certificado está pronto')).toBeOnTheScreen();
    expect(screen.getByText('Ventosaterapia · 40 h')).toBeOnTheScreen();
    expect(screen.getByTestId('previa')).toBeOnTheScreen();
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_download_certificado', {
      p_certificado: 'cert-1',
      p_acao: 'ver',
      p_canal: 'app_ios',
    });

    await fireEvent.press(screen.getByTestId('certificado-pronto-compartilhar'));
    expect(Sharing.shareAsync).toHaveBeenCalledWith('file:///cache/certificado-cert-1.png', {
      mimeType: 'image/png',
      UTI: 'public.png',
    });
  });

  it('Acessar o certificado antigo ainda não gerado chama a Edge', async () => {
    mockFunction('certificados-legado', { data: { ok: true, codigo: 'FOCA-1' }, error: null });
    await renderRouter('./src/app', { initialUrl: '/certificados' });

    await fireEvent.press(await screen.findByTestId('certificados-legado-L1-acessar'));
    expect(supabase.functions.invoke).toHaveBeenCalledWith('certificados-legado', {
      body: { legado_certificado_id: 'L1' },
    });
  });

  it('sem certificados: o estado vazio', async () => {
    mockTable('certificados', { data: [], error: null });
    await renderRouter('./src/app', { initialUrl: '/certificados' });

    expect(await screen.findByTestId('certificados-vazio')).toBeOnTheScreen();
  });
});

describe('solicitar, comprar e consultar', () => {
  beforeEach(comSessao);

  it('Solicitar lista o que emite pelo plano e o que está à venda, sem repetir', async () => {
    mockRpc('rpc_certificados_a_venda', {
      data: [
        { ...NEURO, turma_id: 't1', turma_estado: 'no_ar', preco_certificado: 49.9 },
        {
          ...NEURO,
          conteudo_id: 'drenagem',
          nome: 'Drenagem Linfática',
          turma_id: 't2',
          turma_estado: 'no_ar',
          preco_certificado: 49.9,
        },
      ],
      error: null,
    });
    mockTable('view_catalogo_aluno', {
      data: [
        {
          id: 'drenagem',
          tipo: 'curso',
          nome: 'Drenagem Linfática',
          imagem: null,
          capa_vertical: null,
          numero: null,
          codigo: null,
          categoria_id: 'fisio',
          categoria_nome: 'Fisioterapia',
          secao: 'no_ar',
          eh_estreia: false,
          eh_reabertura: false,
          da_area_do_aluno: false,
          acesso_proprio: false,
          acesso_ate: null,
          dias_restantes: 2,
          data_semana_aula: '2026-12-14',
          fim_aulas_em: '2026-12-17T03:00:00Z',
          total_aulas: 5,
          data_realizacao_inicio: null,
          data_realizacao_fim: null,
        },
      ],
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/solicitar-certificado' });

    expect(await screen.findByTestId('solicitar-emitivel-neuro')).toBeOnTheScreen();
    expect(screen.getByTestId('solicitar-venda-drenagem')).toBeOnTheScreen();
    expect(screen.queryByTestId('solicitar-venda-neuro')).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('solicitar-venda-drenagem-botao'));
    expect(await screen.findByTestId('comprar-certificado')).toBeOnTheScreen();

    await fireEvent.press(await screen.findByTestId('comprar-certificado-comprar'));
    expect(await screen.findByTestId('solicitar')).toBeOnTheScreen();
    expect(screen.queryByTestId('comprar-certificado')).not.toBeOnTheScreen();
  });

  it('Consultar por CPF chama a Edge e mostra o resultado', async () => {
    mockFunction('consulta-certificados', {
      data: { certificados: [{ codigo: 'FOCA-9', curso: 'Psicofármacos', url: 'https://pdf' }] },
      error: null,
    });
    await renderRouter('./src/app', { initialUrl: '/consultar-certificados' });

    expect(await screen.findByTestId('consultar-buscar')).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId('consultar-campo'), '123.456.789-09');
    await fireEvent.press(screen.getByTestId('consultar-buscar'));

    expect(supabase.functions.invoke).toHaveBeenCalledWith('consulta-certificados', {
      body: { acao: 'cpf_lista', cpf: '12345678909' },
    });
    expect(await screen.findByText('Psicofármacos')).toBeOnTheScreen();
    expect(screen.getByTestId('consultar-resultado-0-abrir')).toBeOnTheScreen();
  });
});

it('o visitante vê o convite para entrar', async () => {
  storage.set('visitante', true);
  await renderRouter('./src/app', { initialUrl: '/certificados' });

  expect(await screen.findByTestId('conta-necessaria')).toBeOnTheScreen();
});
