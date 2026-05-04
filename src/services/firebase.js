import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const googleProvider = new GoogleAuthProvider();

let appCheckInstance = null;
let initializationPromise = null;

// Call this from AuthContext when the app mounts, so it doesn't block the raw JS parsing/rendering
export const initFirebase = async () => {
    if (initializationPromise) return initializationPromise;

    initializationPromise = new Promise((resolve) => {
        try {
            appCheckInstance = initializeAppCheck(app, {
                provider: new ReCaptchaV3Provider(import.meta.env.VITE_RECAPTCHA_SITE_KEY || 'SITE_KEY_PENDING'),
                isTokenAutoRefreshEnabled: true
            });
            resolve(true);
        } catch (e) {
            console.error("Firebase AppCheck init failed:", e);
            resolve(false);
        }
    });

    return initializationPromise;
};

export const loginWithGoogle = async () => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
    } catch (error) {
        if (error.code === 'auth/popup-blocked' || error.message.includes('initial state')) {
            console.warn("Popup blocked or state inaccessible. Falling back to redirect...");
            await signInWithRedirect(auth, googleProvider);
            // signInWithRedirect won't return a user immediately, it will redirect the page.
            // The AuthContext onAuthStateChanged will catch the user when they return.
        } else {
            console.error("Error signing in with Google", error);
            throw error;
        }
    }
};

export const logout = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Error signing out", error);
        throw error;
    }
};
