import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/firebase';
import { collection, addDoc, onSnapshot } from 'firebase/firestore';
import { Check, Loader2, Sparkles, Zap, Star } from 'lucide-react';

const PricingSection = () => {
    const { user, subscription } = useAuth();
    const [loadingPlan, setLoadingPlan] = useState(null);
    const [isAnnual, setIsAnnual] = useState(true);
    const [error, setError] = useState('');

    const PLANS = [
        {
            name: 'Standard',
            monthlyPrice: 'Free',
            annualPrice: 'Free',
            monthlySubtitle: '',
            annualSubtitle: '',
            icon: Star,
            features: [
                'Create up to 3 CVs',
                'Basic CV Templates',
                'PDF Exports',
                '1 AI Suggestion per day'
            ],
            monthlyPriceId: null,
            annualPriceId: null,
            color: 'slate'
        },
        {
            name: 'Plus',
            monthlyPrice: '2€',
            annualPrice: '1.50€',
            monthlySubtitle: '/ mo',
            annualSubtitle: '/ mo (18€/yr)',
            icon: Zap,
            features: [
                'Create up to 5 CVs',
                'All Plus Templates',
                '10 AI Suggestions per day',
                'AI Profile Summary Generator',
                'Priority Support'
            ],
            monthlyPriceId: import.meta.env.VITE_STRIPE_PLUS_MONTHLY_ID,
            annualPriceId: import.meta.env.VITE_STRIPE_PLUS_YEARLY_ID,
            color: 'indigo'
        },
        {
            name: 'Premium',
            monthlyPrice: '8€',
            annualPrice: '4.16€',
            monthlySubtitle: '/ mo',
            annualSubtitle: '/ mo (50€/yr)',
            icon: Sparkles,
            features: [
                'Create up to 10 CVs',
                'All Custom Templates',
                'Unlimited AI Suggestions',
                'AI Template Designer Chat',
                'LinkedIn Profile Auto-sync'
            ],
            monthlyPriceId: import.meta.env.VITE_STRIPE_PREMIUM_MONTHLY_ID,
            annualPriceId: import.meta.env.VITE_STRIPE_PREMIUM_YEARLY_ID,
            color: 'purple'
        }
    ];

    const loadingPlanRef = React.useRef(null);

    const handleSubscribe = async (priceId, planName) => {
        if (!user) {
            alert('Please sign in to upgrade your plan.');
            return;
        }

        if (!priceId) return;

        setLoadingPlan(planName);
        loadingPlanRef.current = planName;
        setError('');

        try {
            // Create a checkout session document using the Run Payments with Stripe Extension format
            const checkoutRef = await addDoc(collection(db, 'users', user.uid, 'checkout_sessions'), {
                price: priceId,
                success_url: window.location.origin + '/?success=true',
                cancel_url: window.location.origin + '/?canceled=true',
            });

            console.log('Checkout session created at:', checkoutRef.path);

            // Wait for the Stripe Extension to populate the checkout session URL
            const unsubscribe = onSnapshot(checkoutRef, (snap) => {
                const { error, url } = snap.data() || {};
                console.log('Stripe snap updated:', snap.data());

                if (error) {
                    unsubscribe();
                    console.error('Stripe Checkout Error:', error);
                    setError(error.message || `An error occurred initializing the checkout for ${planName}.`);
                    setLoadingPlan(null);
                }

                if (url) {
                    unsubscribe();
                    window.location.assign(url);
                }
            });

            // Timeout in case the extension fails to respond
            setTimeout(() => {
                if (loadingPlanRef.current === planName) {
                    unsubscribe();
                    setError(`Timeout de Stripe. Verifica que la extensión de Firebase escuche la colección 'users' y no 'customers'.`);
                    setLoadingPlan(null);
                    loadingPlanRef.current = null;
                }
            }, 8000);

        } catch (err) {
            console.error('AddDoc error:', err);
            setError(err.message || 'Failed to initiate checkout. Please try again.');
            setLoadingPlan(null);
            loadingPlanRef.current = null;
        }
    };

    return (
        <div className="py-12 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Upgrade Your Career Journey</h2>
                <p className="text-slate-500 max-w-2xl mx-auto mb-8">
                    Unlock advanced AI features, premium templates, and priority tools to stand out to employers. Prices exclude tax.
                </p>

                {/* Billing Toggle */}
                <div className="flex items-center justify-center gap-3">
                    <span className={`text-sm font-medium ${!isAnnual ? 'text-slate-900' : 'text-slate-500'}`}>Monthly</span>
                    <button
                        onClick={() => setIsAnnual(!isAnnual)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${isAnnual ? 'bg-indigo-600' : 'bg-slate-300'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAnnual ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className={`text-sm font-medium flex items-center gap-1.5 ${isAnnual ? 'text-slate-900' : 'text-slate-500'}`}>
                        Annually <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">Save ~15-40%</span>
                    </span>
                </div>

                {error ? (
                    <div className="mt-6 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium inline-block flex items-center justify-center">
                        {error}
                    </div>
                ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {PLANS.map((plan) => {
                    const isCurrent = subscription === plan.name;
                    const isPlus = plan.name === 'Plus';
                    const isPremium = plan.name === 'Premium';

                    const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
                    const subtitle = isAnnual ? plan.annualSubtitle : plan.monthlySubtitle;
                    const priceId = isAnnual ? plan.annualPriceId : plan.monthlyPriceId;

                    return (
                        <div
                            key={plan.name}
                            className={`relative flex flex-col p-6 rounded-2xl border-2 transition-all ${isPremium ? 'border-purple-500 shadow-xl shadow-purple-100 transform md:-translate-y-4' :
                                isCurrent ? 'border-slate-300 bg-slate-50 opacity-80' : 'border-slate-200 hover:border-indigo-300'
                                }`}
                        >
                            {isPremium && (
                                <div className="absolute top-0 right-0 transform translate-x-2 -translate-y-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded-full shadow-md">
                                    Most Popular
                                </div>
                            )}

                            <div className="flex items-center gap-3 mb-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPremium ? 'bg-purple-100 text-purple-600' :
                                    isPlus ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'
                                    }`}>
                                    <plan.icon size={20} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800">{plan.name}</h3>
                                {isCurrent && (
                                    <span className="ml-auto bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                                        <Check size={12} /> Actual
                                    </span>
                                )}
                            </div>

                            <div className="mb-6 min-h-[60px]">
                                <span className="text-4xl font-extrabold text-slate-900">{price}</span>
                                <span className="text-slate-500 font-medium ml-1">{subtitle.split(' (')[0]}</span>
                                {subtitle.includes('(') && (
                                    <p className="text-xs text-slate-500 mt-1 font-medium italic">{subtitle.split(' (')[1].replace(')', '')}</p>
                                )}
                            </div>

                            <div className="flex-1 space-y-3 mb-8">
                                {plan.features.map((feature, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <Check size={18} className={isPremium ? 'text-purple-500 shrink-0' : isPlus ? 'text-indigo-500 shrink-0' : 'text-slate-400 shrink-0'} />
                                        <span className={`text-sm ${isCurrent ? 'text-slate-500' : 'text-slate-600 font-medium'}`}>{feature}</span>
                                    </div>
                                ))}
                            </div>

                            {isCurrent ? (
                                <button disabled className="w-full py-2.5 rounded-xl font-bold text-slate-600 bg-slate-200 cursor-not-allowed border border-slate-300">
                                    Plan Actual
                                </button>
                            ) : priceId ? (
                                <button
                                    onClick={() => handleSubscribe(priceId, plan.name)}
                                    disabled={loadingPlan === plan.name}
                                    className={`w-full py-2.5 rounded-xl font-bold transition-all flex justify-center items-center gap-2 ${isPremium ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg hover:-translate-y-0.5' :
                                        'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                        }`}
                                >
                                    {loadingPlan === plan.name ? (
                                        <><Loader2 size={18} className="animate-spin" /> Preparando...</>
                                    ) : (
                                        <>{subscription === 'Premium' && plan.name === 'Plus' ? 'Cambiar a Plus' : `Mejorar a ${plan.name}`}</>
                                    )}
                                </button>
                            ) : null}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PricingSection;
