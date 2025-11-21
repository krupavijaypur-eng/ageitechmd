import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, type Firestore, connectFirestoreEmulator } from 'firebase/firestore';
import { firebaseConfig } from './config';

// Re-export hooks and providers
export * from './provider';
export * from './client-provider';
export { useUser } from './auth/use-user';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';


let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

export function initializeFirebase() {
    if (getApps().length === 0) {
        firebaseApp = initializeApp(firebaseConfig);
    } else {
        firebaseApp = getApp();
    }
    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
    
    // The following code is for running the app locally with the Firebase Emulator Suite.
    // It will be removed when the app is deployed.
    if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
        try {
            console.log("Connecting to Firebase Emulators");
            connectAuthEmulator(auth, 'http://localhost:9099');
            connectFirestoreEmulator(firestore, 'localhost', 8080);
        } catch (e) {
            console.warn("Could not connect to emulators, this is expected if they are not running.", e);
        }
    }

    return { app: firebaseApp, auth, firestore };
}
