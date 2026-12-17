// Teste de integração do catálogo, pelo roteador de verdade: a Início com conta e como visitante,
// a busca, o pop-up do FocaFlix, a aba Cursos, o Catálogo FocaFlix e os sheets de compra.
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { fakeSession, mockRpc, mockTable } from '../jest/mocks/supabase';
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

const BASE = {
  imagem: null,
  capa_vertical: null,
  numero: null,
  codigo: null,
  eh_estreia: false,
  eh_reabertura: false,
  da_area_do_aluno: false,
  acesso_proprio: false,
  acesso_ate: null,
  dias_restantes: null,
  data_semana_aula: null,
  fim_aulas_em: null,
  total_aulas: 5,
  data_realizacao_inicio: null,
  data_realizacao_fim: null,
};

const CATALOGO = [
  {
    ...BASE,
    id: 'drenagem',
    tipo: 'curso',
    nome: 'Drenagem Linfática em Gestantes',
    categoria_id: 'fisio',
    categoria_nome: 'Fisioterapia',
    secao: 'no_ar',
    dias_restantes: 2,
    // Quinta, 00:00 em Brasília: as aulas vão até quarta.
    fim_aulas_em: '2026-12-17T03:00:00Z',
  },
  {
    ...BASE,
    id: 'harmonizacao',
    tipo: 'curso',
    nome: 'Introdução à Harmonização Facial',
    categoria_id: 'estetica',
    categoria_nome: 'Estética',
    secao: 'em_breve',
    data_semana_aula: '2026-12-21',
  },
  {
    ...BASE,
    id: 'neuro',
    tipo: 'curso',
    nome: 'Neuroplasticidade',
    categoria_id: 'bio',
    categoria_nome: 'Biológicas',
    secao: 'catalogo',
    da_area_do_aluno: true,
  },
  {
    ...BASE,
    id: 'liberacao',
    tipo: 'curso',
    nome: 'Liberação Miofascial',
    categoria_id: 'terapias',
    categoria_nome: 'Terapias Manuais',
    secao: 'catalogo',
    acesso_proprio: true,
  },
  {
    ...BASE,
    id: 'cbfono',
    tipo: 'congresso',
    nome: 'Congresso Brasileiro de Fonoaudiologia',
    numero: 2,
    codigo: 'CBFONO',
    categoria_id: 'fono',
    categoria_nome: 'Fonoaudiologia',
    secao: 'catalogo',
    data_realizacao_inicio: '2027-03-10',
    data_realizacao_fim: '2027-03-12',
  },
];

const PLANOS = [
  {
    nome: 'Anual',
    tipo_periodo: 'anual',
    preco: 349.9,
    creditos_por_periodo: null,
    inclui_congresso: true,
    certificado_incluso: true,
    link_checkout: null,
    produto_play: 'seteplay_anual',
    produto_play_parcelado: null,
  },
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
];

const MINHA_COMPRA = {
  bloco: 'meus',
  posicao: 1,
  total_bloco: 1,
  tipo: 'curso',
  item_id: 'forense',
  titulo: 'Análise Forense de Serial Killers',
  capa: null,
  categoria_id: 'forense',
  liberado: true,
  baixar: null,
  iniciado: true,
  da_area: false,
  comprado: true,
  motivo: 'avulso',
  aulas_concluidas: 1,
  total_aulas: 5,
  gratis_ate: null,
  acesso_ate: '2027-02-08',
};

function comSessao() {
  jest.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: fakeSession() },
    error: null,
  });
  mockRpc('minha_exclusao', { data: { ok: true, estado: 'nenhuma' }, error: null });
  mockTable('usuarios', { data: PERFIL, error: null });
}

// Quantas vezes o app chamou esta RPC.
function chamadasDe(nome: string) {
  return jest.mocked(supabase.rpc).mock.calls.filter(([rpc]) => rpc === nome);
}

beforeEach(() => {
  mockTable('view_catalogo_aluno', { data: CATALOGO, error: null });
  mockRpc('planos_seteplay', { data: PLANOS, error: null });
  mockRpc('top_conteudos_assistidos', {
    data: [{ conteudo_id: 'neuro', alunos: 40 }],
    error: null,
  });
});

afterEach(() => {
  queryClient.clear();
});

describe('Início com conta', () => {
  beforeEach(() => {
    comSessao();
    mockRpc('oferta_focaflix', {
      data: { mostrar: true, produto: 'focaflix_mensal' },
      error: null,
    });
    mockRpc('meus_conteudos_aba', { data: [MINHA_COMPRA], error: null });
    mockRpc('apostilas_do_aluno', {
      data: [
        { id: 'anatomia', titulo: 'Anatomia Humana', area: 'Biológicas', capa: null, ler: false },
      ],
      error: null,
    });
  });

  it('mostra as seções do design com o que o servidor mandou', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByTestId('inicio-conteudo')).toBeOnTheScreen();
    expect(await screen.findByTestId('inicio-focaflix')).toBeOnTheScreen();
    expect(await screen.findByText('R$ 9,90 por mês · cancele quando quiser')).toBeOnTheScreen();

    expect(screen.getByTestId('inicio-gratuitos')).toBeOnTheScreen();
    expect(screen.getByText('Fisioterapia · aulas até quarta')).toBeOnTheScreen();
    expect(screen.getByText('Estreia seg, 21/12')).toBeOnTheScreen();
    expect(await screen.findByText('Liberado até 08/02')).toBeOnTheScreen();
    expect(screen.getByText('Curso comprado')).toBeOnTheScreen();
    expect(await screen.findByTestId('inicio-apostila-anatomia-locked')).toBeOnTheScreen();

    // Cadeado só no curso do catálogo sem acesso próprio.
    expect(screen.getByTestId('inicio-catalogo-neuro-locked')).toBeOnTheScreen();
    expect(screen.queryByTestId('inicio-catalogo-liberacao-locked')).not.toBeOnTheScreen();
    expect(await screen.findByTestId('inicio-top10')).toBeOnTheScreen();
    expect(screen.getByTestId('inicio-sugestao-neuro')).toBeOnTheScreen();

    // Sem documentos, a seção não aparece; seções sem porta no servidor também não.
    expect(screen.queryByTestId('inicio-documentos')).not.toBeOnTheScreen();
    expect(supabase.rpc).toHaveBeenCalledWith('meus_conteudos_aba', { p_bloco: 'meus' });
  });

  it('"Assinar o FocaFlix" abre o paywall com o preço, e "Agora não" fecha sem evento', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    await fireEvent.press(await screen.findByTestId('inicio-focaflix-assinar'));
    expect(await screen.findByTestId('paywall')).toBeOnTheScreen();
    expect(screen.getByText('Sem esperar a turma abrir. Por R$ 9,90 por mês.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('paywall-agora-nao'));
    expect(await screen.findByTestId('inicio-conteudo')).toBeOnTheScreen();
    expect(screen.queryByTestId('paywall')).not.toBeOnTheScreen();
    expect(chamadasDe('registrar_evento')).toHaveLength(0);
  });

  it('o pop-up abre sozinho quando o servidor manda e registra visto e fechado', async () => {
    mockRpc('popup_focaflix', { data: { mostrar: true, produto: 'focaflix_mensal' }, error: null });
    await renderRouter('./src/app', { initialUrl: '/' });
    await screen.findByTestId('inicio-conteudo');
    expect(chamadasDe('popup_focaflix')).toHaveLength(0);

    await act(async () => {
      jest.advanceTimersByTime(1500);
    });

    expect(await screen.findByTestId('paywall')).toBeOnTheScreen();
    expect(supabase.rpc).toHaveBeenCalledWith('popup_focaflix', { p_plataforma: 'apple' });
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_evento', {
      p_tipo: 'popup_focaflix_visto',
      p_referencia: 'apple',
    });

    await fireEvent.press(screen.getByTestId('paywall-agora-nao'));
    expect(supabase.rpc).toHaveBeenCalledWith('registrar_evento', {
      p_tipo: 'popup_focaflix_fechado',
      p_referencia: 'apple',
    });
  });

  it('a busca filtra pelo nome, com o que a pessoa tem liberado em cima', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await screen.findByTestId('inicio-conteudo');

    await fireEvent.changeText(screen.getByTestId('inicio-busca'), 'neuro');
    expect(await screen.findByTestId('inicio-busca-curso-neuro')).toBeOnTheScreen();
    expect(screen.queryByTestId('inicio-busca-curso-drenagem')).not.toBeOnTheScreen();
    expect(supabase.rpc).toHaveBeenCalledWith('meus_conteudos_aba', { p_bloco: 'liberados' });

    await fireEvent.changeText(screen.getByTestId('inicio-busca'), 'análise');
    expect(await screen.findByTestId('inicio-busca-meu-forense')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByTestId('inicio-busca'), 'xyz');
    expect(await screen.findByTestId('inicio-busca-vazia')).toBeOnTheScreen();
  });

  it('o curso trancado abre o sheet do curso sem turma, com o FocaFlix oferecido', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    await fireEvent.press(await screen.findByTestId('inicio-catalogo-neuro'));
    expect(await screen.findByTestId('sem-turma')).toBeOnTheScreen();
    expect(screen.getByText('Biológicas · 5 aulas')).toBeOnTheScreen();
    expect(screen.getByTestId('sem-turma-focaflix')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('sem-turma-comprar'));
    expect(await screen.findByTestId('inicio-conteudo')).toBeOnTheScreen();
  });
});

describe('Início: estados', () => {
  beforeEach(comSessao);

  it('erro do catálogo com "Tentar de novo"', async () => {
    mockTable(
      'view_catalogo_aluno',
      { data: null, error: { message: 'proibido', code: '42501' } },
      { data: CATALOGO, error: null },
    );
    await renderRouter('./src/app', { initialUrl: '/' });

    await fireEvent.press(await screen.findByTestId('inicio-erro-retry'));
    expect(await screen.findByTestId('inicio-conteudo')).toBeOnTheScreen();
  });

  it('catálogo vazio', async () => {
    mockTable('view_catalogo_aluno', { data: [], error: null });
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByTestId('inicio-vazio')).toBeOnTheScreen();
  });
});

describe('visitante', () => {
  beforeEach(() => {
    storage.set('visitante', true);
  });

  it('vê o catálogo sem as portas que pedem conta', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByTestId('inicio-conteudo')).toBeOnTheScreen();
    expect(screen.getByTestId('inicio-entrar')).toBeOnTheScreen();
    expect(await screen.findByTestId('inicio-top10')).toBeOnTheScreen();
    expect(screen.queryByTestId('inicio-minhas')).not.toBeOnTheScreen();
    expect(screen.queryByTestId('inicio-focaflix')).not.toBeOnTheScreen();
    for (const rpc of ['meus_conteudos_aba', 'apostilas_do_aluno', 'oferta_focaflix']) {
      expect(chamadasDe(rpc)).toHaveLength(0);
    }
  });

  it('no congresso, comprar leva à entrada', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByTestId('aba-cursos'));

    await fireEvent.press(await screen.findByTestId('cursos-congresso-cbfono'));
    expect(await screen.findByTestId('congresso')).toBeOnTheScreen();
    expect(
      screen.getByText('2º CBFONO · Congresso Brasileiro de Fonoaudiologia'),
    ).toBeOnTheScreen();
    expect(await screen.findByText(/R\$ 349,90\/ano/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('congresso-comprar'));
    expect(await screen.findByTestId('entrada')).toBeOnTheScreen();
    expect(storage.get('visitante')).toBeUndefined();
  });
});

describe('aba Cursos', () => {
  beforeEach(() => {
    comSessao();
    mockRpc('meus_conteudos_aba', { data: [MINHA_COMPRA], error: null });
  });

  it('Minhas compras com o total e os chips de área filtrando as seções', async () => {
    await renderRouter('./src/app', { initialUrl: '/cursos' });

    expect(await screen.findByText('1 item')).toBeOnTheScreen();
    expect(screen.getByTestId('cursos-gratuito-drenagem')).toBeOnTheScreen();
    expect(screen.getByTestId('cursos-congresso-cbfono')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('cursos-chip-bio'));
    expect(screen.queryByTestId('cursos-gratuito-drenagem')).not.toBeOnTheScreen();
    expect(screen.queryByTestId('cursos-congresso-cbfono')).not.toBeOnTheScreen();
    expect(screen.getByTestId('cursos-catalogo-neuro')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('cursos-chip-todos'));
    expect(screen.getByTestId('cursos-gratuito-drenagem')).toBeOnTheScreen();
  });
});

describe('Catálogo FocaFlix', () => {
  beforeEach(comSessao);

  it('com a oferta, mostra a barra que abre o paywall', async () => {
    mockRpc('oferta_focaflix', { data: { mostrar: true }, error: null });
    await renderRouter('./src/app', { initialUrl: '/catalogo-focaflix' });

    expect(await screen.findByTestId('catalogo-curso-neuro')).toBeOnTheScreen();
    expect(await screen.findByTestId('catalogo-barra')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('catalogo-barra-assinar'));
    expect(await screen.findByTestId('paywall')).toBeOnTheScreen();
  });

  it('o curso que a pessoa comprou abre a tela do curso', async () => {
    await renderRouter('./src/app', { initialUrl: '/catalogo-focaflix' });

    await fireEvent.press(await screen.findByTestId('catalogo-curso-liberacao'));
    expect(await screen.findByTestId('curso')).toBeOnTheScreen();
    expect(screen).toHavePathname('/curso/liberacao');
  });

  it('sem a oferta, nem faixa nem barra', async () => {
    mockRpc('oferta_focaflix', { data: { mostrar: false, motivo: 'desligado' }, error: null });
    await renderRouter('./src/app', { initialUrl: '/catalogo-focaflix' });

    expect(await screen.findByTestId('catalogo-curso-neuro')).toBeOnTheScreen();
    expect(screen.queryByTestId('catalogo-barra')).not.toBeOnTheScreen();
  });
});
