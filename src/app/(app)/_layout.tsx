import { Stack } from 'expo-router';

import { useSession } from '@/features/auth';
import { useMinhaExclusaoQuery, usePerfilQuery } from '@/features/perfil';
import { radius } from '@/theme';

// A área do app (conta ou visitante). Quem decide o que aparece é o servidor:
// - exclusão agendada (minha_exclusao): só a tela de conta desativada, porque a API recusa o
//   resto até a conta voltar;
// - onboarding_deve_mostrar (perfil): o onboarding em 3 passos, até concluir ou pular;
// - senão, as abas e as telas que abrem por cima delas.
// O visitante não tem perfil nem exclusão: vai direto às abas. Enquanto o perfil carrega, as abas
// aparecem; se o servidor pedir o onboarding, as rotas protegidas levam até ele.
export default function AppLayout() {
  const { session } = useSession();
  const usuarioId = session?.user.id ?? null;
  const exclusao = useMinhaExclusaoQuery(usuarioId);
  const perfil = usePerfilQuery(usuarioId);

  const desativada = exclusao.data !== undefined && exclusao.data.estado !== 'nenhuma';
  const onboarding = !desativada && perfil.data?.onboardingDeveMostrar === true;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={desativada}>
        <Stack.Screen name="conta-desativada" />
      </Stack.Protected>
      <Stack.Protected guard={onboarding}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={!desativada && !onboarding}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="dados-conta" />
        <Stack.Screen name="excluir-conta" />
        <Stack.Screen name="catalogo-focaflix" />
        <Stack.Screen name="curso/[id]" />
        <Stack.Screen name="certificado/[id]" />
        <Stack.Screen name="solicitar-certificado" />
        <Stack.Screen name="consultar-certificados" />
        {/* O "Mandou bem!": cartão sobre o véu, com a tela do curso visível atrás. */}
        <Stack.Screen
          name="aula-concluida"
          options={{ presentation: 'transparentModal', animation: 'fade' }}
        />
        {/* O paywall é um cartão sobre o véu: a tela de trás continua visível. */}
        <Stack.Screen
          name="focaflix"
          options={{ presentation: 'transparentModal', animation: 'fade' }}
        />
        <Stack.Screen name="congresso/[id]" options={FOLHA} />
        <Stack.Screen name="curso-sem-turma/[id]" options={FOLHA} />
        <Stack.Screen name="comprar-certificado/[id]" options={FOLHA} />
        <Stack.Screen name="certificado-confirmado" options={FOLHA} />
      </Stack.Protected>
    </Stack>
  );
}

// Os sheets de compra sobem de baixo com a altura do conteúdo. A alça é desenhada pelo Sheet
// (src/components/Sheet.tsx), igual no Android e no iOS.
const FOLHA = {
  presentation: 'formSheet',
  sheetAllowedDetents: 'fitToContents',
  sheetGrabberVisible: false,
  sheetCornerRadius: radius['2xl'],
} as const;
