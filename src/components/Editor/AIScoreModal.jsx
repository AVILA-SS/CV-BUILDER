import { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { X, Target, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { scoreCV } from '../../services/gemini';

export default function AIScoreModal({ isOpen, onClose, cvData }) {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [scoreData, setScoreData] = useState(null);

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            setScoreData(null);

            scoreCV({ cvData })
                .then(data => {
                    if (data && data.score) {
                        setScoreData(data);
                    }
                })
                .catch(error => {
                    console.error("Score Error:", error);
                    alert(error.message || t('modal.score.error') || "Failed to analyze CV. Please try again.");
                    onClose();
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [isOpen, cvData, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">

                <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                            <Target size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg">{t('modal.score.title') || 'AI Resume Review'}</h3>
                            <p className="text-xs text-slate-500">{t('modal.score.subtitle') || 'Automated ATS & Recruiter Scoring'}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 sm:p-8 overflow-y-auto flex-1 bg-slate-50/50">
                    {loading ? (
                        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="relative w-20 h-20">
                                <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Sparkles className="text-indigo-500" size={24} />
                                </div>
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-800">{t('modal.score.analyzing') || 'Analyzing your CV...'}</h4>
                                <p className="text-sm text-slate-500 max-w-xs mt-1">{t('modal.score.analyzingDesc') || 'Gemini is scanning for ATS keywords, action verbs, and structural impact.'}</p>
                            </div>
                        </div>
                    ) : scoreData ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

                            {/* Score Header */}
                            <div className="flex flex-col sm:flex-row items-center gap-6 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="relative shrink-0 flex items-center justify-center w-32 h-32">
                                    <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                                        <path
                                            className="text-slate-100"
                                            strokeWidth="3"
                                            stroke="currentColor"
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                        <path
                                            className={`${scoreData.score >= 80 ? 'text-emerald-500' : scoreData.score >= 60 ? 'text-amber-500' : 'text-rose-500'} transition-all duration-1000 ease-out`}
                                            strokeDasharray={`${scoreData.score}, 100`}
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            stroke="currentColor"
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className={`text-4xl font-black ${scoreData.score >= 80 ? 'text-emerald-600' : scoreData.score >= 60 ? 'text-amber-600' : 'text-rose-600'}`}>
                                            {scoreData.score}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">/ 100</span>
                                    </div>
                                </div>

                                <div className="text-center sm:text-left">
                                    <h4 className="text-xl font-bold text-slate-800 mb-2">
                                        {scoreData.score >= 80 ? (t('modal.score.excellent') || 'Excellent Resume!') : scoreData.score >= 60 ? (t('modal.score.tuning') || 'Needs some tuning') : (t('modal.score.major') || 'Requires major updates')}
                                    </h4>
                                    <p className="text-sm text-slate-600 leading-relaxed">{scoreData.summary}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Strengths */}
                                <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100">
                                    <h5 className="font-semibold text-emerald-800 flex items-center gap-2 mb-3">
                                        <CheckCircle2 size={16} className="text-emerald-500" />
                                        {t('modal.score.strengths') || 'What you did well'}
                                    </h5>
                                    <ul className="space-y-3">
                                        {scoreData.strengths.map((s, i) => (
                                            <li key={i} className="text-sm text-emerald-700/80 flex items-start gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5"></span>
                                                <span className="leading-snug">{s}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Improvements */}
                                <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-100">
                                    <h5 className="font-semibold text-amber-800 flex items-center gap-2 mb-3">
                                        <AlertCircle size={16} className="text-amber-500" />
                                        {t('modal.score.improvements') || 'Areas for Improvement'}
                                    </h5>
                                    <ul className="space-y-3">
                                        {scoreData.improvements.map((s, i) => (
                                            <li key={i} className="text-sm text-amber-700/80 flex items-start gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5"></span>
                                                <span className="leading-snug">{s}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
