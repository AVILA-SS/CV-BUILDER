import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { X, Layout, Sparkles } from 'lucide-react';
import { tailorCV } from '../../services/gemini';

export default function AITailorModal({ isOpen, onClose, cvData, onUpdate }) {
    const { t } = useLanguage();
    const [jobDescription, setJobDescription] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleTailor = async () => {
        if (!jobDescription.trim()) return;
        setLoading(true);
        try {
            const resultData = await tailorCV({ cvData, jobDescription });
            if (resultData && onUpdate) {
                if (resultData.personal?.summary) {
                    onUpdate('personal', { ...cvData.personal, summary: resultData.personal.summary });
                }
                if (resultData.experience) {
                    onUpdate('experience', resultData.experience);
                }
            }
            onClose();
        } catch (error) {
            console.error(error);
            alert(error.message || t('modal.tailor.error') || "Failed to tailor CV. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <Layout size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg">{t('editor.btn.aiTailor') || 'AI CV Tailoring'}</h3>
                            <p className="text-xs text-slate-500">{t('modal.tailor.subtitle') || 'Adapt your CV for a specific job'}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 sm:p-6 overflow-y-auto">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        {t('modal.tailor.pasteJob') || 'Paste the Job Description'}
                    </label>
                    <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder={t('modal.tailor.placeholder') || "e.g. We are looking for a Senior React Developer with experience in Firebase and Tailwind..."}
                        className="w-full h-40 p-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
                    />
                    <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
                        <Sparkles size={12} className="text-emerald-500" />
                        {t('modal.tailor.desc') || 'Gemini AI will rewrite your summary and experience to match the top keywords.'}
                    </p>
                </div>

                <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                    >
                        {t('modal.import.cancel') || 'Cancel'}
                    </button>
                    <button
                        onClick={handleTailor}
                        disabled={loading || !jobDescription.trim()}
                        className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                    >
                        {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles size={16} />}
                        {loading ? (t('modal.tailor.tailoring') || 'Tailoring...') : (t('modal.tailor.optimize') || 'Optimize CV')}
                    </button>
                </div>
            </div>
        </div>
    );
}
