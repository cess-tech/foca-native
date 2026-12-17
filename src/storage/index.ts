import { logger } from '@/lib/logger';

import { kv } from './kv';
import type { StorageSchema } from './schema';

export type { StorageSchema } from './schema';

export const STORAGE_PREFIX = 'foca.';

// Valor que dá para guardar: o que o JSON representa.
type Storable = string | number | boolean | null | Storable[] | { [key: string]: Storable };

export type Storage<Schema> = {
  get<Key extends keyof Schema & string>(key: Key): Schema[Key] | undefined;
  set<Key extends keyof Schema & string>(key: Key, value: Schema[Key]): void;
  remove<Key extends keyof Schema & string>(key: Key): void;
};

// Camada com tipos sobre o expo-sqlite/kv-store (docs/estrutura.md, seção 5); no navegador, sobre
// o localStorage (kv.web.ts). Usa as funções síncronas: preferência é valor pequeno, lido na hora
// de desenhar a tela, e assim ninguém precisa esperar uma Promise para saber se já viu o
// onboarding.
export function createStorage<Schema extends Record<string, Storable>>(): Storage<Schema> {
  return {
    get(key) {
      const raw = kv.getItemSync(STORAGE_PREFIX + key);
      if (raw === null) {
        return undefined;
      }
      try {
        return JSON.parse(raw) as Schema[typeof key];
      } catch (error) {
        // Valor corrompido (ou gravado fora desta camada): apaga e segue como se não existisse.
        logger.warn('storage: valor ilegível apagado', { key, error });
        kv.removeItemSync(STORAGE_PREFIX + key);
        return undefined;
      }
    },
    set(key, value) {
      kv.setItemSync(STORAGE_PREFIX + key, JSON.stringify(value));
    },
    remove(key) {
      kv.removeItemSync(STORAGE_PREFIX + key);
    },
  };
}

// O armazenamento do app. Para uma chave nova, declare-a em schema.ts.
export const storage = createStorage<StorageSchema>();
