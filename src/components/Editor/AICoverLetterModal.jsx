import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { X, Download, Sparkles, FileText } from 'lucide-react';
import { generateCoverLetter } from '../../services/gemini';
import { Document, Packer, Paragraph, TextRun, AlignmentType } from 'docx';

export default function AICoverLetterModal({ isOpen, onClose, cvData }) {
    const { t } = useLanguage();
    const [targetRole, setTargetRole] = useState('');
    const [targetCompany, setTargetCompany] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState('');

    if (!isOpen) return null;

    const handleGenerate = async () => {
        if (!targetRole.trim() || !targetCompany.trim()) return;
        setLoading(true);
        try {
            const resultData = await generateCoverLetter({ cvData, targetRole, targetCompany });
            if (resultData && resultData.letter) {
                // Prepend and append standard cover letter structure
                const date = new Date().toLocaleDateString(t('locale') || 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                const name = cvData?.personal?.fullName || '';
                const email = cvData?.personal?.email || '';
                const phone = cvData?.personal?.phone || '';

                const contactLine = [email, phone].filter(Boolean).join(' | ');

                let formattedLetter = '';
                if (name) formattedLetter += `${name}\n`;
                if (contactLine) formattedLetter += `${contactLine}\n`;
                formattedLetter += `\n${date}\n\n`;
                formattedLetter += resultData.letter;

                // Add sign-off if not already present
                if (!resultData.letter.toLowerCase().includes('sincerely') && !resultData.letter.toLowerCase().includes('atentamente')) {
                    formattedLetter += `\n\nSincerely,\n${name}`;
                }

                setResult(formattedLetter);
            }
        } catch (error) {
            console.error(error);
            alert(error.message || "Failed to generate cover letter. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const downloadWord = async () => {
        if (!result) return;

        const paragraphs = result.split('\n').map((paraText, paraIndex) => {
            if (!paraText.trim()) {
                return new Paragraph({ text: "", spacing: { after: 200 } });
            }

            const runs = [];
            const isHeader = paraIndex < 2 && (cvData?.personal?.fullName && paraText.includes(cvData.personal.fullName) || paraText.includes('@'));

            // Highlight company name in bold
            if (targetCompany && paraText.includes(targetCompany) && !isHeader) {
                const parts = paraText.split(targetCompany);
                parts.forEach((part, index) => {
                    if (part) runs.push(new TextRun(part));
                    if (index < parts.length - 1) {
                        runs.push(new TextRun({ text: targetCompany, bold: true }));
                    }
                });
            } else {
                runs.push(new TextRun({
                    text: paraText,
                    bold: paraIndex === 0 && Boolean(cvData?.personal?.fullName && paraText.includes(cvData.personal.fullName)),
                    size: paraIndex === 0 && Boolean(cvData?.personal?.fullName && paraText.includes(cvData.personal.fullName)) ? 32 : 24, // 16pt for name, 12pt for body
                }));
            }

            return new Paragraph({
                children: runs,
                alignment: isHeader ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
                spacing: { after: isHeader ? 100 : 200 }
            });
        });

        const doc = new Document({
            sections: [
                {
                    properties: {},
                    children: paragraphs
                }
            ]
        });

        const blob = await Packer.toBlob(doc);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `CoverLetter_${targetCompany || 'Application'}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">

                <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-rose-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                            <Download size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg">{t('editor.btn.aiCoverLetter') || 'AI Cover Letter'}</h3>
                            <p className="text-xs text-slate-500">{t('modal.cover.subtitle') || 'Generate a custom letter for your application'}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-4">
                    {!result ? (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('modal.cover.targetRole') || 'Target Job Role'}</label>
                                    <input
                                        type="text"
                                        value={targetRole}
                                        onChange={(e) => setTargetRole(e.target.value)}
                                        placeholder={t('modal.cover.targetRolePlaceholder') || "e.g. Frontend Developer"}
                                        className="w-full p-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('modal.cover.targetCompany') || 'Target Company'}</label>
                                    <input
                                        type="text"
                                        value={targetCompany}
                                        onChange={(e) => setTargetCompany(e.target.value)}
                                        placeholder={t('modal.cover.targetCompanyPlaceholder') || "e.g. Google"}
                                        className="w-full p-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl mt-4">
                                <p className="text-sm text-slate-600 flex items-start gap-2">
                                    <Sparkles size={16} className="text-rose-500 shrink-0 mt-0.5" />
                                    <span>{t('modal.cover.descPart1') || 'Gemini will dynamically read your'} <strong>{cvData?.personal?.jobTitle || (t('modal.cover.currentCV') || 'current CV')}</strong> {t('modal.cover.descPart2') || 'and write a persuasive cover letter highlighting your most relevant experience for'} <strong>{targetCompany || (t('modal.cover.theCompany') || 'the company')}</strong>.</span>
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col h-full gap-2">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                <span className="text-sm font-medium text-slate-700">{t('modal.cover.generated') || 'Generated Letter:'}</span>
                                <div className="flex items-center gap-2">
                                    <button onClick={downloadWord} className="text-xs font-medium text-white flex items-center gap-1.5 hover:bg-slate-800 bg-slate-900 px-3 py-1.5 rounded-lg transition shadow-sm">
                                        <FileText size={14} /> Word (.docx)
                                    </button>
                                    <button onClick={() => navigator.clipboard.writeText(result)} className="text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg transition">
                                        {t('modal.cover.copy') || 'Copy to Clipboard'}
                                    </button>
                                </div>
                            </div>
                            <textarea
                                value={result}
                                onChange={(e) => setResult(e.target.value)}
                                className="w-full flex-1 min-h-[300px] p-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none resize-none"
                            />
                        </div>
                    )}
                </div>

                <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                    >
                        {result ? (t('modal.coach.close') || 'Close') : (t('modal.import.cancel') || 'Cancel')}
                    </button>
                    {!result && (
                        <button
                            onClick={handleGenerate}
                            disabled={loading || !targetRole.trim() || !targetCompany.trim()}
                            className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                        >
                            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles size={16} />}
                            {loading ? (t('modal.cover.drafting') || 'Drafting...') : (t('modal.cover.generateBtn') || 'Generate Letter')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
