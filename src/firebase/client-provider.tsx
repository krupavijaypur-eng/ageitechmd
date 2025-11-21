
'use client';
import {
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { type FirebaseApp } from 'firebase/app';
import { type Auth } from 'firebase/auth';
import { type Firestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';

import { FirebaseProviderInternal, useFirestore } from './provider';
import { initializeFirebase } from './index';
import { useUser } from './auth/use-user';


function UserProfileUpdater() {
    const { user, status } = useUser();
    const firestore = useFirestore(); // Get firestore instance from the provider

    useEffect(() => {
        if (status === 'authenticated' && user && firestore) {
            const userRef = doc(firestore, 'users', user.uid);
            // Use serverTimestamp for when the profile was created or last updated
            const userProfile = {
                displayName: user.displayName,
                email: user.email,
                photoURL: user.photoURL,
                lastLogin: serverTimestamp(),
            };
            // setDoc with merge: true will create the doc if it doesn't exist,
            // or update it if it does.
            setDoc(userRef, userProfile, { merge: true }).catch(err => {
                console.error("Error updating user profile:", err);
            });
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
    // Render a loading state until Firebase is initialized
    return (
        <div className="flex h-screen w-screen items-center justify-center">
            <div className="text-lg font-medium text-muted-foreground">Initializing Firebase...</div>
        </div>
    );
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
