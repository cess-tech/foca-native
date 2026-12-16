import { useRouter } from 'expo-router';

import { destinoDoCartao, type ItemCatalogo } from '@/features/catalogo';

// O que abre ao tocar num cartão da Início: a feature diz o destino, a tela navega (feature não
// conhece rota). A aba Cursos e o Catálogo têm o mesmo hook; ele some quando a tela do curso
// chegar (Etapa 5) e todo cartão abrir alguma coisa.
export function useAbrirCartao() {
  const router = useRouter();
  return (item: ItemCatalogo): (() => void) | undefined => {
    const destino = destinoDoCartao(item);
    if (destino === 'congresso') {
      return () => router.push({ pathname: '/congresso/[id]', params: { id: item.id } });
    }
    if (destino === 'sem_turma') {
      return () => router.push({ pathname: '/curso-sem-turma/[id]', params: { id: item.id } });
    }
    return undefined;
  };
}
