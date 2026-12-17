import { useRouter } from 'expo-router';

import { destinoDoCartao, type ItemCatalogo, type MeuConteudo } from '@/features/catalogo';

// O que abre ao tocar num cartão da Início: a feature diz o destino, a tela navega (feature não
// conhece rota). A aba Cursos, o Catálogo e os Recomendados do curso têm o mesmo hook, porque
// uma tela não importa de outra.
export function useAbrirCartao() {
  const router = useRouter();
  return (item: ItemCatalogo): (() => void) => {
    const destino = destinoDoCartao(item);
    if (destino === 'congresso') {
      return () => router.push({ pathname: '/congresso/[id]', params: { id: item.id } });
    }
    if (destino === 'sem_turma') {
      return () => router.push({ pathname: '/curso-sem-turma/[id]', params: { id: item.id } });
    }
    return () => router.push({ pathname: '/curso/[id]', params: { id: item.id } });
  };
}

// Um item de Minhas compras: curso e congresso abrem a tela do curso; apostila e documento ficam
// sem toque (o leitor é de outra rodada).
export function useAbrirMeuConteudo() {
  const router = useRouter();
  return (item: MeuConteudo): (() => void) | undefined =>
    item.tipo === 'curso' || item.tipo === 'congresso'
      ? () => router.push({ pathname: '/curso/[id]', params: { id: item.id } })
      : undefined;
}
