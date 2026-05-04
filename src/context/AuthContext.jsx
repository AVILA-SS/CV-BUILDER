import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, loginWithGoogle, logout as firebaseLogout, initFirebase } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, onSnapshot, getDoc, collection, query, where } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [subscription, setSubscription] = useState('Standard'); // Standard, Plus, Premium
    const [loading, setLoading] = useState(true);
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        let profileUnsubscribe = null;
        let authUnsubscribe = null;
        let subUnsubscribe = null;

        const initialize = async () => {
            await initFirebase();

            authUnsubscribe = onAuthStateChanged(auth, async (currentUser) => {
                if (currentUser) {
                    const userRef = doc(db, 'users', currentUser.uid);

                    // Fetch the initial doc immediately to prevent flashes if snapshot delays
                    const docSnap = await getDoc(userRef);

                    if (!docSnap.exists()) {
                        // Create initial profile
                        await setDoc(userRef, {
                            email: currentUser.email,
                            name: currentUser.displayName,
                            photoURL: currentUser.photoURL,
                            membership: 'Standard',
                            createdAt: new Date().toISOString()
                        });
                        setUser(currentUser);
                        setSubscription('Standard');
                    } else {
                        const data = docSnap.data();
                        setUser({ ...currentUser, ...data });
                        setSubscription(data.membership || 'Standard');
                    }

                    // Listen for membership changes in realtime
                    profileUnsubscribe = onSnapshot(userRef, (snapshot) => {
                        if (snapshot.exists()) {
                            const data = snapshot.data();
                            setUser(prev => prev ? { ...prev, ...data } : null);
                            // We still set subscription from root as a fallback
                            setSubscription(prev => prev === 'Standard' ? (data.membership || 'Standard') : prev);
                        }
                    });

                    // Listen directly to Stripe Subscriptions subcollection for INSTANT UI updates
                    const subsRef = collection(db, 'users', currentUser.uid, 'subscriptions');
                    const subsQuery = query(subsRef, where('status', 'in', ['trialing', 'active']));

                    subUnsubscribe = onSnapshot(subsQuery, (snap) => {
                        if (snap.empty) {
                            // Only downgrade to Standard if the user doesn't genuinely have Premium from root doc (rare edge case)
                            setSubscription('Standard');
                        } else {
                            // Find highest tier
                            let highestTier = 'Standard';
                            snap.forEach(docSnap => {
                                const role = docSnap.data().role?.toLowerCase();
                                if (role === 'premium') highestTier = 'Premium';
                                else if (role === 'plus' && highestTier !== 'Premium') highestTier = 'Plus';
                                else if (!role) highestTier = 'Premium'; // Fallback mapping if role is not configured in stripe
                            });
                            setSubscription(highestTier);
                        }
                    });

                    setInitialLoad(false);
                    setLoading(false);
                } else {
                    setUser(null);
                    setSubscription('Standard');
                    setInitialLoad(false);
                    setLoading(false);
                    if (profileUnsubscribe) {
                        profileUnsubscribe();
                        profileUnsubscribe = null;
                    }
                    if (subUnsubscribe) {
                        subUnsubscribe();
                        subUnsubscribe = null;
                    }
                }
            });
        };

        initialize();

        return () => {
            if (authUnsubscribe) authUnsubscribe();
            if (profileUnsubscribe) profileUnsubscribe();
            if (subUnsubscribe) subUnsubscribe();
        };
    }, []);

    const login = async () => {
        setLoading(true);
        try {
            await loginWithGoogle();
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        setLoading(true);
        try {
            await firebaseLogout();
        } finally {
            setLoading(false);
        }
    };

    const value = {
        user,
        subscription,
        loading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!initialLoad && children}
        </AuthContext.Provider>
    );
};
