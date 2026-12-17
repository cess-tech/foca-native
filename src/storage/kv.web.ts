import type { Kv } from './kv';

// As preferências no navegador (pnpm web, só para desenvolver): o localStorage do próprio
// navegador, que é síncrono como o kv-store. O kv-store do expo-sqlite até roda na web, mas pede
// os cabeçalhos de isolamento COOP e COEP, e eles bloqueariam o player do YouTube (um iframe de
// outro site).
export const kv: Kv = {
  getItemSync: (key) => localStorage.getItem(key),
  setItemSync: (key, value) => localStorage.setItem(key, value),
  removeItemSync: (key) => localStorage.removeItem(key),
};
