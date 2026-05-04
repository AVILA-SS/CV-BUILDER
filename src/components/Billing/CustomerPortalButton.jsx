import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/firebase';
import { collection, addDoc, onSnapshot } from 'firebase/firestore';
import { Settings, Loader2, CreditCard } from 'lucide-react';

const CustomerPortalButton = ({ className = '' }) => {
    const { user, subscription } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleManageSubscription = async () => {
        if (!user) return;
        setLoading(true);
        setError('');

        try {
            // Document required by the standard Stripe Firebase Extension setup
            const portalRef = await addDoc(collection(db, 'customers', user.uid, 'createPortalLink'), {
                return_url: window.location.origin
            });

            const unsubscribe = onSnapshot(portalRef, (snap) => {
                const { error, url } = snap.data() || {};

                if (error) {
                    unsubscribe();
                    console.error('Stripe Portal Error:', error);
                    setError(error.message || 'Failed to open customer portal.');
                    setLoading(false);
                }

                if (url) {
                    unsubscribe();
                    window.location.assign(url);
                }
            });

            // Fallback timeout
            setTimeout(() => {
                if (loading) {
                    unsubscribe();
                    setError('Timeout waiting for customer portal generation.');
                    setLoading(false);
                }
            }, 8000);

        } catch (err) {
            console.error('Error opening Stripe portal:', err);
            setError('Failed to contact billing server.');
            setLoading(false);
        }
    };

    if (subscription === 'Standard' || !user) {
        return null; // Standard users don't have a Stripe subscription to manage
    }

    return (
        <div className="flex flex-col items-end">
            <button
                onClick={handleManageSubscription}
                disabled={loading}
                title="Manage billing & subscription in Stripe"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors shadow-sm active:scale-95 ${subscription === 'Premium'
                    ? 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                    } ${className}`}
            >
                {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                ) : (
                    <CreditCard size={16} />
                )}
                <span className="hidden sm:inline">Manage Billing</span>
            </button>
            {error && <span className="text-[10px] text-red-500 font-bold mt-1 max-w-[120px] text-right">{error}</span>}
        </div>
    );
};

export default CustomerPortalButton;
