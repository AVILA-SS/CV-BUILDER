import React from 'react';
import { useCV } from '../context/CVContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, Calendar, LogIn, LogOut, ShieldAlert, Zap, Sparkles } from 'lucide-react';
import TemplateRenderer from '../components/Templates/TemplateRenderer';
import { useLanguage } from '../context/LanguageContext';
import PricingSection from '../components/Billing/PricingSection';
import CustomerPortalButton from '../components/Billing/CustomerPortalButton';

const Dashboard = () => {
    const { cvList, createNewCV, selectCV, removeCV, loading: cvLoading } = useCV();
    const { user, subscription, login, logout, loading: authLoading } = useAuth();
    const { t } = useLanguage();
    const [agreedToTerms, setAgreedToTerms] = React.useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Reference to Pricing section for smooth scrolling
    const pricingRef = React.useRef(null);

    React.useEffect(() => {
        if (location.search.includes('action=upgrade') && pricingRef.current) {
            setTimeout(() => {
                pricingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 300);
        }
    }, [location, authLoading, cvLoading]);

    const scrollToPricing = () => {
        if (pricingRef.current) {
            pricingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleLoginClick = () => {
        if (!agreedToTerms) {
            alert('Por favor, acepta la Política de Privacidad y Términos de Servicio antes de iniciar sesión.');
            return;
        }
        login();
    };

    const handleCreate = async () => {
        if (!user) {
            handleLoginClick();
            return;
        }

        const maxCVs = subscription === 'Premium' ? Infinity : (subscription === 'Plus' ? 5 : 3);

        if (subscription !== 'Premium' && cvList.length >= maxCVs) {
            alert(`Your ${subscription} plan is limited to ${maxCVs} active CVs. Please upgrade to create more!`);
            return;
        }

        try {
            const newCV = await createNewCV();
            navigate(`/editor/${newCV.id}`);
        } catch (error) {
            console.error("Failed to create CV:", error);
            if (error.code === 'functions/resource-exhausted' || error.message?.includes('limit')) {
                alert(error.message);
            } else {
                alert("Failed to create a new CV. Please try again later.");
            }
        }
    };

    const handleEdit = (id) => {
        selectCV(id);
        navigate(`/editor/${id}`);
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this CV?')) {
            await removeCV(id);
        }
    };

    if (cvLoading || authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">{t('nav.dashboard')}</h1>

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                        {user ? (
                            <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                                <div className="text-right hidden md:flex flex-col items-end justify-center px-2">
                                    <p className="text-sm font-semibold text-slate-800 leading-tight">{user.name || user.email}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <button
                                            onClick={scrollToPricing}
                                            className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors hover:opacity-70 cursor-pointer ${subscription === 'Premium' ? 'text-purple-600' : 'text-indigo-600'}`}
                                            title="View Precios / Subscriptions"
                                        >
                                            {subscription === 'Premium' ? <Sparkles size={10} className="fill-purple-600" /> : subscription === 'Plus' ? <Zap size={10} className="fill-indigo-600" /> : null}
                                            {subscription} Plan
                                        </button>
                                    </div>
                                    <CustomerPortalButton className="!py-1 !px-2 !text-[10px] !mt-1" />
                                </div>
                                {user.photoURL ? (
                                    <img src={user.photoURL} alt="Profile" className="w-10 h-10 rounded-full border-2 border-indigo-100" />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                                        {user.email?.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="h-8 w-px bg-slate-200 mx-1"></div>
                                <button
                                    onClick={logout}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Sign Out"
                                >
                                    <LogOut size={20} />
                                </button>
                                {user && (
                                    <button
                                        onClick={scrollToPricing}
                                        className="bg-purple-50 text-purple-700 px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-purple-100 shadow-sm transition-all active:scale-95 ml-1 border border-purple-200"
                                    >
                                        <Sparkles size={16} className="hidden sm:block" />
                                        <span className="font-bold text-sm">Ver Precios</span>
                                    </button>
                                )}
                                <button
                                    onClick={handleCreate}
                                    className="bg-indigo-600 text-white px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 shadow-sm transition-all active:scale-95 ml-1"
                                >
                                    <Plus size={18} />
                                    <span className="font-medium hidden sm:inline text-sm">Create New</span>
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleLoginClick}
                                className="bg-white text-indigo-600 border border-indigo-200 px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-indigo-50 shadow-sm transition-all active:scale-95"
                            >
                                <LogIn size={20} />
                                <span className="font-medium">{t('nav.login')}</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Not Logged In State */}
                {!user ? (
                    <div className="bg-white border text-center border-slate-200 rounded-2xl p-12 shadow-sm animate-fadeIn">
                        <ShieldAlert size={56} className="mx-auto text-indigo-300 mb-6" />
                        <h2 className="text-2xl font-bold text-slate-800 mb-3">{t('dashboard.signin.title')}</h2>
                        <p className="text-slate-500 max-w-md mx-auto mb-6 text-lg">
                            {t('dashboard.signin.desc')}
                        </p>

                        <div className="flex items-start gap-3 max-w-sm mx-auto mb-8 text-left bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={agreedToTerms}
                                onChange={(e) => setAgreedToTerms(e.target.checked)}
                                className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                            />
                            <label htmlFor="terms" className="text-sm text-slate-600 cursor-pointer">
                                {t('dashboard.signin.agree')} <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-medium">{t('dashboard.signin.privacy')}</a> {t('dashboard.signin.and')} <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-medium">{t('dashboard.signin.terms')}</a>{t('dashboard.signin.consent')}
                            </label>
                        </div>

                        <button
                            onClick={handleLoginClick}
                            className={`px-8 py-3.5 rounded-xl font-medium transition-all text-lg ${agreedToTerms ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                        >
                            {t('dashboard.signin.button')}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Create New Card (Visual) */}
                        <div
                            onClick={handleCreate}
                            className="group relative bg-white border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-indigo-500 hover:bg-slate-50 transition-all h-[400px]"
                        >
                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                                <Plus size={32} className="text-slate-400 group-hover:text-indigo-600" />
                            </div>
                            <p className="text-slate-500 font-medium group-hover:text-indigo-600">Create New CV</p>
                            <p className="text-xs text-slate-400">
                                ({cvList.length}/{subscription === 'Premium' ? 10 : subscription === 'Plus' ? 5 : 3} used)
                            </p>
                        </div>

                        {/* CV List */}
                        {cvList.map(cv => (
                            <div
                                key={cv.id}
                                onClick={() => handleEdit(cv.id)}
                                className="group bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-[400px] flex flex-col"
                            >
                                <div className="relative flex-1 bg-slate-100 overflow-hidden group-hover:bg-slate-200 transition-colors">
                                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[210mm] h-[297mm] transform scale-[0.25] origin-top bg-white shadow-md pointer-events-none select-none overflow-hidden border border-slate-200">
                                        <TemplateRenderer data={cv} templateId={cv.templateId || 'modern'} language={cv.language || 'en'} />
                                    </div>
                                    <div className="absolute inset-0 bg-indigo-900/0 group-hover:bg-indigo-900/5 transition-colors"></div>

                                    <button
                                        onClick={(e) => handleDelete(e, cv.id)}
                                        className="absolute top-3 right-3 p-2 bg-white/90 text-red-500 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
                                        title="Delete CV"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                <div className="p-4 border-t border-slate-100 bg-white">
                                    <h3 className="font-semibold text-slate-800 truncate mb-1 cursor-text" title={cv.title || cv.personal?.fullName || 'Untitled CV'}>
                                        {cv.title || cv.personal?.fullName || 'Untitled CV'}
                                    </h3>
                                    <div className="flex items-center gap-4 text-xs text-slate-500">
                                        <p className="flex items-center gap-1">
                                            <Calendar size={12} />
                                            Updated: {new Date(cv.lastUpdated).toLocaleDateString()}
                                        </p>
                                        <p className="px-2 py-0.5 bg-slate-100 rounded text-[10px] items-center font-medium uppercase tracking-wider text-slate-600">
                                            {cv.templateId || 'Modern'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Show Pricing to logged-in users */}
                {user && (
                    <div ref={pricingRef} className="mt-16 mb-8 max-w-5xl mx-auto scroll-mt-24">
                        <PricingSection />
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
