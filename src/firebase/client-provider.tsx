
'use client';
import {
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { type FirebaseApp } from 'firebase/app';
import { type Auth } from 'firebase/auth';
import { type Firestore, doc, setDoc } from 'firebase/firestore';

import { FirebaseProviderInternal } from './provider';
import { initializeFirebase } from './index';
import { useUser } from './auth/use-user';


function UserProfileUpdater() {
    const { user, status } = useUser();
    const { firestore } = initializeFirebase();

    useEffect(() => {
        if (status === 'authenticated' && user && firestore) {
            const userRef = doc(firestore, 'users', user.uid);
            setDoc(userRef, {
                displayName: user.displayName,
                email: user.email,
            }, { merge: true });
        }
    }, [user, status, firestore]);

    return null;
}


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
      <UserProfileUpdater />
      {children}
    </FirebaseProviderInternal>
  );
}
