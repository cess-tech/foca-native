import { Stack } from 'expo-router';

// As telas de quem ainda não entrou. A entrada vem primeiro: é para onde as rotas protegidas
// mandam quem não tem conta nem está olhando como visitante.
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="entrada" />
      <Stack.Screen name="criar-conta" />
      <Stack.Screen name="esqueci-senha" />
    </Stack>
  );
}
