import React, { useState, useEffect } from 'react';
import { Sparkles, X, CheckCircle, AlertCircle, PlayCircle, Key } from 'lucide-react';
import { analyzeCVSuggestions } from '../../services/gemini';
import { useLanguage } from '../../context/LanguageContext';

const AIAssistantModal = ({ isOpen, onClose, cvData }) => {
    const { t } = useLanguage();
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleAnalyze = async () => {
        setLoading(true);
        setError('');
        try {
            const result = await analyzeCVSuggestions({ cvData });
            setSuggestions(result);
        } catch (err) {
            setError(err.message || t('modal.coach.error') || 'Failed to analyze CV.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="flex items-center justify-between p-5 md:px-6 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">{t('modal.coach.title')}</h2>
                            <p className="text-xs text-slate-500 font-medium">{t('modal.coach.subtitle')}</p>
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
                <div className="p-5 md:p-6 bg-slate-50 flex-1 overflow-y-auto space-y-6">
                    {!suggestions.length && !loading && !error && (
                        <div className="text-center py-6">
                            <div className="w-16 h-16 rounded-full bg-indigo-100 mx-auto flex items-center justify-center mb-4 text-indigo-500">
                                <PlayCircle size={32} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">{t('modal.coach.ready') || 'Ready to scan your CV'}</h3>
                            <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto">
                                {t('modal.coach.readyDesc') || 'Our AI will analyze your experience, skills, and summary to provide actionable feedback and help you land more interviews.'}
                            </p>
                        </div>
                    )}

                    {loading && (
                        <div className="py-12 flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                            <p className="font-semibold text-slate-700 animate-pulse">{t('modal.coach.analyzing') || 'Analyzing your profile...'}</p>
                            <p className="text-xs text-slate-400 mt-1">{t('modal.coach.analyzingDesc') || 'Checking descriptions, verbs, and structure'}</p>
                        </div>
                    )}

                    {error ? (
                        <div className="flex items-start gap-2 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 animate-fadeIn">
                            <AlertCircle size={20} className="shrink-0 mt-0.5" />
                            <p>{error}</p>
                        </div>
                    ) : null}

                    {suggestions.length > 0 && !loading && (
                        <div className="space-y-4 animate-fadeIn">
                            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
                                <CheckCircle size={16} className="text-green-500" />
                                {t('modal.coach.feedback') || 'Actionable Feedback'}
                            </h3>
                            <div className="grid gap-3">
                                {suggestions.map((sug, idx) => (
                                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-3 items-start">
                                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
                                            {idx + 1}
                                        </div>
                                        <p className="text-sm text-slate-700 font-medium leading-relaxed">{sug}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-5 md:px-6 border-t border-slate-100 bg-white flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                        {t('modal.coach.close')}
                    </button>
                    {!suggestions.length && (
                        <button
                            onClick={handleAnalyze}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm hover:shadow shadow-indigo-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            <Sparkles size={16} />
                            {t('modal.coach.analyze')}
                        </button>
                    )}
                    {suggestions.length > 0 && !loading && (
                        <button
                            onClick={handleAnalyze}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-all"
                        >
                            <Sparkles size={16} />
                            {t('modal.coach.analyze')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIAssistantModal;
