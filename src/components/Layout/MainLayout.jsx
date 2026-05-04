import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FileText, Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const MainLayout = () => {
    const { language, setLanguage, t } = useLanguage();

    return (
        <div className="min-h-screen flex flex-col">
            <header className="bg-white border-b border-[var(--border)] sticky top-0 z-10 w-full">
                <div className="container h-16 flex items-center justify-between w-full max-w-full px-4 lg:px-8">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="flex items-center gap-2 text-[var(--primary)] font-bold text-xl hover:opacity-80 transition-opacity">
                            <img src="/logo.png" alt="CVNOW Logo" className="h-8 w-8 object-contain rounded-xl" />
                            <span className="hidden sm:inline">CVNOW</span>
                        </Link>

                        {/* Global Language Selector */}
                        <div className="flex items-center gap-1.5 ml-2 border-l border-slate-200 pl-4 py-1">
                            <Globe size={16} className="text-slate-400" />
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="bg-transparent text-slate-600 text-sm font-medium focus:outline-none cursor-pointer hover:text-indigo-600 transition-colors"
                            >
                                <option value="en">EN</option>
                                <option value="es">ES</option>
                                <option value="pt">PT</option>
                                <option value="fr">FR</option>
                                <option value="it">IT</option>
                                <option value="de">DE</option>
                            </select>
                        </div>
                    </div>
                    <nav>
                        {/* Future nav items */}
                    </nav>
                </div>
            </header>
            <main className="flex-1 container py-8">
                <Outlet />
            </main>
            <footer className="py-6 text-center text-[var(--text-muted)] text-sm flex items-center justify-center gap-2">
                <p>&copy; {new Date().getFullYear()} CVNOW.APP</p>
                <span className="text-slate-300 text-xs px-2 py-0.5 bg-slate-100 rounded-full font-medium">v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.2.1'}</span>
            </footer>
        </div>
    );
};

export default MainLayout;
