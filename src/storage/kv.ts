import KvStore from 'expo-sqlite/kv-store';

// Onde as preferências ficam guardadas. No Android e no iOS, no kv-store do expo-sqlite, um banco
// SQLite do aparelho. No navegador vale o kv.web.ts: o Metro escolhe o arquivo pelo final do nome
// (.web.ts), e o resto do app importa sempre ./kv.

// Só o que a camada de cima (index.ts) usa. As duas versões seguem este tipo.
export type Kv = {
  getItemSync(key: string): string | null;
  setItemSync(key: string, value: string): void;
  removeItemSync(key: string): void;
};

export const kv: Kv = KvStore;
