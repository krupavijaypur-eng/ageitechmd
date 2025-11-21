'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';

type AuthState = {
  user: User | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  error: Error | null;
};

export function useUser() {
  const auth = useAuth();
  const [state, setState] = useState<AuthState>({
    user: null,
    status: 'loading',
    error: null,
  });

  useEffect(() => {
    if (!auth) {
        // Auth might not be initialized yet, so we wait.
        // The provider will re-render when it is.
        return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setState({ user, status: user ? 'authenticated' : 'unauthenticated', error: null });
      },
      (error) => {
        setState({ user: null, status: 'unauthenticated', error });
      }
    );

    return () => unsubscribe();
  }, [auth]);

  return state;
}
