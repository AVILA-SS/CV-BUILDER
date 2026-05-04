import { openDB } from 'idb';
import { v4 as uuidv4 } from 'uuid';
import { auth, db } from './firebase';
import { collection, doc, getDocs, getDoc as getFirestoreDoc, setDoc, deleteDoc } from 'firebase/firestore';

const DB_NAME = 'cv-builder-db';
const STORE_NAME = 'cvs';

const initDB = async () => {
    return openDB(DB_NAME, 1, {
        upgrade(db) {
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        },
    });
};

const isUserLoggedIn = () => auth.currentUser !== null;

const getUserCVsRef = () => {
    if (!auth.currentUser) return null;
    return collection(db, 'users', auth.currentUser.uid, 'cvs');
};

export const getCVs = async () => {
    if (isUserLoggedIn()) {
        const querySnapshot = await getDocs(getUserCVsRef());
        const cvs = [];
        querySnapshot.forEach((doc) => {
            cvs.push(doc.data());
        });
        return cvs;
    } else {
        const localDb = await initDB();
        return localDb.getAll(STORE_NAME);
    }
};

export const getCV = async (id) => {
    let cv = null;
    if (isUserLoggedIn()) {
        const docRef = doc(getUserCVsRef(), id);
        const docSnap = await getFirestoreDoc(docRef);
        if (docSnap.exists()) {
            cv = docSnap.data();
        }
    } else {
        const localDb = await initDB();
        cv = await localDb.get(STORE_NAME, id);
    }

    // Migration logic
    if (cv && cv.social && !Array.isArray(cv.social)) {
        const newSocial = [];
        if (cv.social.linkedin?.url) newSocial.push({ network: 'LinkedIn', url: cv.social.linkedin.url });
        if (cv.social.instagram?.url) newSocial.push({ network: 'Instagram', url: cv.social.instagram.url });
        if (cv.social.facebook?.url) newSocial.push({ network: 'Facebook', url: cv.social.facebook.url });
        cv.social = newSocial;
    }

    if (cv && !cv.social) {
        cv.social = [];
    }
    return cv;
};

export const saveCV = async (cv) => {
    const cvToSave = {
        ...cv,
        id: cv.id || uuidv4(),
        lastUpdated: new Date().toISOString(),
    };

    if (isUserLoggedIn()) {
        const docRef = doc(getUserCVsRef(), cvToSave.id);
        await setDoc(docRef, cvToSave);
    } else {
        const localDb = await initDB();
        await localDb.put(STORE_NAME, cvToSave);
    }
    return cvToSave;
};

export const deleteCV = async (id) => {
    if (isUserLoggedIn()) {
        const docRef = doc(getUserCVsRef(), id);
        await deleteDoc(docRef);
    } else {
        const localDb = await initDB();
        await localDb.delete(STORE_NAME, id);
    }
};

export const createEmptyCV = async () => {
    try {
        const { httpsCallable } = await import('firebase/functions');
        const { functions } = await import('./firebase');
        const createCVFn = httpsCallable(functions, 'createCV');
        const result = await createCVFn();
        return result.data;
    } catch (error) {
        console.error("Error creating CV securely:", error);
        throw error; // Let the UI handle the resource-exhausted error
    }
};
