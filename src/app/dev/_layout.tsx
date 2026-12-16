import { Stack } from 'expo-router';

import { APP_VARIANT } from '@/env';

// Rotas só de desenvolvimento (/dev/...). Fora da variante development, o Stack.Protected tira
// estas telas do app: o endereço não abre em preview nem em produção.
export default function DevLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={APP_VARIANT === 'development'}>
        <Stack.Screen name="pecas" />
        <Stack.Screen name="diagnostico" />
      </Stack.Protected>
    </Stack>
  );
}
