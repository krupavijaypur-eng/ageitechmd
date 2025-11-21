'use client';
import {
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { type FirebaseApp } from 'firebase/app';
import { type Auth, signInAnonymously } from 'firebase/auth';
import { type Firestore } from 'firebase/firestore';

import { FirebaseProviderInternal } from './provider';
import { initializeFirebase } from './index';

type FirebaseClientProviderProps = {
  children: ReactNode;
};

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [firebase, setFirebase] = useState<{
    app: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
  } | null>(null);

  useEffect(() => {
    const firebaseInstances = initializeFirebase();
    setFirebase(firebaseInstances);

    // Sign in the user anonymously if they are not already signed in.
    const unsubscribe = firebaseInstances.auth.onAuthStateChanged(user => {
        if (!user) {
            signInAnonymously(firebaseInstances.auth).catch(error => {
                console.error("Anonymous sign-in failed:", error);
            });
        }
    });
    
    return () => unsubscribe();
  }, []);

  if (!firebase) {
    // You can render a loading state here if needed
    return <div>Loading Firebase...</div>;
  }

  return (
    <FirebaseProviderInternal
      app={firebase.app}
      auth={firebase.auth}
      firestore={firebase.firestore}
    >
      {children}
    </FirebaseProviderInternal>
  );
}
