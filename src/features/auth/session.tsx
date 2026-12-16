import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, use, useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { logger } from '@/lib/logger';
import { storage } from '@/storage';

import { getCurrentSession, onAuthChange, openSessionFromLink } from './api';

export type SessionState = {
  // false enquanto o app ainda lê a sessão guardada no aparelho: a splash continua na tela.
  ready: boolean;
  session: Session | null;
  // "Só quero dar uma olhada": navega sem conta (decisão do Miguel de 14/12/2026).
  isGuest: boolean;
  // Veio do link "Esqueci minha senha" do e-mail: a tela de nova senha aparece antes de tudo.
  isRecovering: boolean;
  enterGuest: () => void;
  // Sai do modo visitante e volta para a entrada (ao tentar algo que pede conta).
  leaveGuest: () => void;
  finishRecovery: () => void;
};

const SessionContext = createContext<SessionState | null>(null);

// Estado da sessão para o app inteiro. Fica no _layout.tsx da raiz, que escolhe as rotas
// protegidas a partir dele. A sessão em si é guardada pelo cliente do Supabase; aqui só se
// acompanha o que ele avisa.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [isGuest, setIsGuest] = useState(() => storage.get('visitante') === true);
  const [isRecovering, setIsRecovering] = useState(false);

  useEffect(() => {
    let ativo = true;
    getCurrentSession()
      .then((atual) => {
        if (ativo) setSession(atual);
      })
      .catch((error: unknown) =>
        logger.warn('sessão: não deu para ler a sessão guardada', { error }),
      )
      .finally(() => {
        if (ativo) setReady(true);
      });

    const parar = onAuthChange(({ event, session: nova }) => {
      setSession(nova);
      if (event === 'PASSWORD_RECOVERY') setIsRecovering(true);
      // Entrou com uma conta: o modo visitante acaba.
      if (event === 'SIGNED_IN') {
        storage.remove('visitante');
        setIsGuest(false);
      }
    });
    return () => {
      ativo = false;
      parar();
    };
  }, []);

  // Links dos e-mails (nova senha e confirmação), com o app fechado ou aberto.
  useEffect(() => {
    let ativo = true;
    async function tratar(url: string | null | undefined) {
      try {
        const tipo = await openSessionFromLink(url);
        if (ativo && tipo === 'recovery') setIsRecovering(true);
      } catch (error) {
        logger.warn('sessão: link de e-mail recusado', { error });
      }
    }
    void Linking.getInitialURL().then(tratar);
    const inscricao = Linking.addEventListener('url', ({ url }) => void tratar(url));
    return () => {
      ativo = false;
      inscricao.remove();
    };
  }, []);

  const valor: SessionState = {
    ready,
    session,
    isGuest,
    isRecovering,
    enterGuest: () => {
      storage.set('visitante', true);
      setIsGuest(true);
    },
    leaveGuest: () => {
      storage.remove('visitante');
      setIsGuest(false);
    },
    finishRecovery: () => setIsRecovering(false),
  };

  return <SessionContext value={valor}>{children}</SessionContext>;
}

export function useSession(): SessionState {
  const contexto = use(SessionContext);
  if (!contexto) {
    throw new Error('useSession precisa estar dentro do SessionProvider (src/app/_layout.tsx).');
  }
  return contexto;
}
