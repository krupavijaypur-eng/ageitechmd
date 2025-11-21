
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';
import { useMemo, type DependencyList } from 'react';
import type { Query, DocumentReference } from 'firebase/firestore';


// Re-export hooks and providers
export * from './provider';
export { useUser } from './auth/use-user';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';


let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

// Custom hook to memoize Firebase queries and document references.
// This is a performance optimization to prevent unnecessary re-renders.
export function useMemoFirebase<T extends Query | DocumentReference | null>(
  factory: () => T,
  deps: DependencyList
): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo<T>(factory, deps);
}

export function initializeFirebase() {
    if (typeof window !== "undefined") {
        if (getApps().length === 0) {
            firebaseApp = initializeApp(firebaseConfig);
        } else {
            firebaseApp = getApp();
        }
        auth = getAuth(firebaseApp);
        firestore = getFirestore(firebaseApp);
    }


    return { app: firebaseApp, auth, firestore };
}
