// As chaves guardadas no aparelho, cada uma com o tipo do valor. Ler ou gravar uma chave que não
// está aqui é erro de TypeScript. No aparelho, cada uma ganha o prefixo foca. (foca.<chave>).
//
// Só preferências e marcações locais. Dado que vem do servidor fica no cache do React Query, e a
// sessão de login é cuidada pelo cliente do Supabase (docs/estrutura.md, seção 5).
export type StorageSchema = {
  // A pessoa tocou em "Só quero dar uma olhada" e navega sem conta (features/auth). O app lembra
  // a escolha ao reabrir, até ela entrar ou criar a conta.
  visitante: boolean;
};
