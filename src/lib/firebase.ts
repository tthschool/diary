// src/lib/firebase.ts
import { initializeApp } from "firebase/app";
import {
    getAuth,
    signInAnonymously,
    onAuthStateChanged,
    User,
} from "firebase/auth";
import {
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager,
} from "firebase/firestore";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

// Firestore v10+ recommended persistence (đa tab)
export const db = initializeFirestore(app, {
    localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
    }),
});

export const auth = getAuth(app);

export async function ensureSignedIn(): Promise<User> {
    if (auth.currentUser) return auth.currentUser;
    // Anonymous sign-in (đảm bảo đã ENABLE trong console)
    await signInAnonymously(auth);
    return new Promise((resolve, reject) => {
        const unsub = onAuthStateChanged(
            auth,
            (u) => {
                if (u) {
                    unsub();
                    resolve(u);
                }
            },
            (err) => {
                unsub();
                reject(err);
            }
        );
    });
}
