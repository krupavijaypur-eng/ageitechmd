
'use client';

import { createContext, useContext, type ReactNode, useState, useEffect } from 'react';
import { type FirebaseApp } from 'firebase/app';
import { type Auth } from 'firebase/auth';
import { type Firestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { initializeFirebase, useMemoFirebase } from './index';
import { useUser } from './auth/use-user';

type FirebaseContextValue = {
  app: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
};

const FirebaseContext = createContext<FirebaseContextValue>({
  app: null,
  auth: null,
  firestore: null,
});

function UserProfileUpdater() {
    const { user, status } = useUser();
    const firestore = useFirestore();

    const userRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    useEffect(() => {
        if (status === 'authenticated' && userRef) {
            const userProfile = {
                displayName: user.displayName,
                email: user.email,
                photoURL: user.photoURL,
                lastLogin: serverTimestamp(),
            };
            setDoc(userRef, userProfile, { merge: true }).catch(err => {
                console.error("Error updating user profile:", err);
            });
        }
    }, [user, status, userRef]);

    return null;
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [firebase, setFirebase] = useState<{
    app: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
  } | null>(null);

  useEffect(() => {
    const firebaseInstances = initializeFirebase();
    // This check is important to avoid setting state on server render
    if(firebaseInstances.app) {
        setFirebase(firebaseInstances as any);
    }
  }, []);

  if (!firebase) {
    return (
        <div className="flex h-screen w-screen items-center justify-center">
            <div className="text-lg font-medium text-muted-foreground">Initializing Firebase...</div>
        </div>
    );
  }

  return (
    <FirebaseContext.Provider value={{ app: firebase.app, auth: firebase.auth, firestore: firebase.firestore }}>
      <UserProfileUpdater />
      {children}
    </FirebaseContext.Provider>
  );
}

export const useFirebaseApp = () => useContext(FirebaseContext)?.app;
export const useAuth = () => useContext(FirebaseContext)?.auth;
export const useFirestore = () => useContext(FirebaseContext)?.firestore;
