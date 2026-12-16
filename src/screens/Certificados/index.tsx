import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components/ComingSoon';
import { Screen } from '@/components/Screen';
import { AccountRequired, useSession } from '@/features/auth';

// Aba certificados: provisória até a etapa da Fase 01 que a constrói.
export function CertificadosScreen() {
  const { t } = useTranslation(['common']);
  const { isGuest } = useSession();
  return (
    <Screen edges={['top', 'left', 'right']}>
      {isGuest ? (
        <AccountRequired />
      ) : (
        <ComingSoon title={t('common:tabs.certificados')} testID="certificados" />
      )}
    </Screen>
  );
}
