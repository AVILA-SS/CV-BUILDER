import React, { useState } from 'react';
import { Linkedin, X, CheckCircle, RefreshCcw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const LinkedInSyncModal = ({ isOpen, onClose }) => {
    const { t } = useLanguage();
    const [status, setStatus] = useState('idle'); // idle, connecting, success

    if (!isOpen) return null;

    const handleConnect = () => {
        setStatus('connecting');
        // Simulate OAuth / Scraping delay
        setTimeout(() => {
            setStatus('success');
            // Here in the future we would actually parse data and update the CVContext
        }, 2500);
    };

    const handleApplyMockData = () => {
        alert(t('modal.linkedin.mockAlert') || 'En esta versión técnica de prueba, la sincronización simula la conexión. \nPara extraer datos reales de LinkedIn en producción se requerirá registrar una App OAuth oficial de LinkedIn o usar un API scraper de terceros.');
        onClose();
        setStatus('idle');
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">

                {/* Header */}
                <div className="flex items-center justify-between p-5 md:px-6 border-b border-slate-100 bg-[#f3f9ff]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#0a66c2] flex items-center justify-center text-white shadow">
                            <Linkedin size={20} className="fill-current" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">{t('editor.btn.linkedin') ? `${t('editor.btn.linkedin')} (Premium)` : 'LinkedIn Sync (Premium)'}</h2>
                            <p className="text-xs text-slate-500 font-medium">{t('modal.linkedin.subtitle') || 'Auto-update your profile'}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-5 md:p-6 bg-slate-50 flex-1 overflow-y-auto">
                    {status === 'idle' && (
                        <div className="text-center py-6">
                            <h3 className="text-lg font-bold text-slate-800 mb-2">{t('modal.linkedin.connect') || 'Connect your account'}</h3>
                            <p className="text-sm text-slate-500 mb-8 max-w-sm mx-auto">
                                {t('modal.linkedin.connectDesc') || 'Automatically pull your latest work experience, education, and skills directly from your LinkedIn profile.'}
                            </p>
                            <button
                                onClick={handleConnect}
                                className="w-full flex justify-center items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#0a66c2] hover:bg-[#004182] rounded-xl shadow-lg shadow-blue-200 transition-all hover:-translate-y-0.5"
                            >
                                <Linkedin size={18} className="fill-current" />
                                {t('modal.linkedin.btn') || 'Connect with LinkedIn'}
                            </button>
                        </div>
                    )}

                    {status === 'connecting' && (
                        <div className="py-12 flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 border-4 border-[#e1e9f1] border-t-[#0a66c2] rounded-full animate-spin mb-4"></div>
                            <p className="font-semibold text-slate-700 animate-pulse">{t('modal.linkedin.authenticating') || 'Authenticating...'}</p>
                            <p className="text-xs text-slate-400 mt-1">{t('modal.linkedin.authDesc') || 'Requesting permissions from LinkedIn'}</p>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="py-6 text-center animate-fadeIn space-y-4">
                            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-2">
                                <CheckCircle size={32} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">{t('modal.linkedin.success') || 'Linked Successfully'}</h3>
                            <p
                                className="text-sm text-slate-500 bg-white p-3 rounded-xl border border-slate-200 text-left"
                                dangerouslySetInnerHTML={{ __html: t('modal.linkedin.successDesc') || 'Found <strong>3</strong> new experiences and <strong>1</strong> new education entry.' }}
                            />
                            <button
                                onClick={handleApplyMockData}
                                className="w-full flex justify-center items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-green-600 hover:bg-green-700 rounded-xl shadow-lg shadow-green-200 transition-all"
                            >
                                <RefreshCcw size={16} />
                                {t('modal.linkedin.syncBtn') || 'Sync Data to Canvas'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LinkedInSyncModal;
