import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, Sparkles, AlertCircle, Key } from 'lucide-react';
import { extractCVData } from '../../services/gemini';
import { useLanguage } from '../../context/LanguageContext';

const ImportCVModal = ({ isOpen, onClose, onImportData }) => {
    const { t } = useLanguage();
    const [mode, setMode] = useState('file'); // 'file' or 'text'
    const [file, setFile] = useState(null);
    const [textContent, setTextContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setError('');
        }
    };

    const convertFileToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const base64String = reader.result.split(',')[1];
                const mimeType = file.type;
                resolve({ base64String, mimeType });
            };
            reader.onerror = (error) => reject(error);
        });
    };

    const handleSubmit = async () => {
        setError('');

        if (mode === 'file' && !file) {
            setError('Please select a file to upload.');
            return;
        }

        if (mode === 'text' && !textContent.trim()) {
            setError('Please paste the CV text.');
            return;
        }

        setLoading(true);
        try {
            let extractedData;

            if (mode === 'file') {
                const { base64String, mimeType } = await convertFileToBase64(file);
                extractedData = await extractCVData({
                    fileData: base64String,
                    mimeType,
                    textContent: null
                });
            } else {
                extractedData = await extractCVData({
                    fileData: null,
                    mimeType: null,
                    textContent: textContent.trim()
                });
            }

            onImportData(extractedData);
            handleClose();
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to extract CV data. Please check your API key and file.');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFile(null);
        setTextContent('');
        setError('');
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="flex items-center justify-between p-5 md:px-6 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">{t('modal.import.title')}</h2>
                            <p className="text-xs text-slate-500 font-medium">{t('modal.import.subtitle')}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-5 md:p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin scrollbar-thumb-slate-200">

                    {/* Mode Selector */}
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        <button
                            onClick={() => { setMode('file'); setError(''); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${mode === 'file' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <Upload size={16} /> <span>{t('modal.import.file')}</span>
                        </button>
                        <button
                            onClick={() => { setMode('text'); setError(''); }}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${mode === 'text' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <FileText size={16} /> <span>{t('modal.import.text')}</span>
                        </button>
                    </div>

                    {/* File Upload Mode */}
                    {mode === 'file' && (
                        <div className="space-y-3 animate-fadeIn">
                            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 hover:bg-slate-50 transition-colors relative group">
                                <input
                                    type="file"
                                    accept=".pdf,image/png,image/jpeg,image/webp"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="flex flex-col items-center justify-center text-center space-y-3">
                                    <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
                                        <Upload size={24} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-700">
                                            <span>{file ? file.name : t('modal.import.drop')}</span>
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            <span>{t('modal.import.support')}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Text Paste Mode */}
                    {mode === 'text' && (
                        <div className="space-y-3 animate-fadeIn">
                            <textarea
                                value={textContent}
                                onChange={(e) => setTextContent(e.target.value)}
                                placeholder={t('modal.import.paste')}
                                rows={8}
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm text-slate-700 resize-none font-medium"
                            />
                        </div>
                    )}

                    {/* Error Message */}
                    {error ? (
                        <div className="flex items-start gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium animate-fadeIn">
                            <AlertCircle size={18} className="shrink-0 mt-0.5" />
                            <p>{error}</p>
                        </div>
                    ) : null}
                </div>

                {/* Footer */}
                <div className="p-5 md:px-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <button
                        onClick={handleClose}
                        disabled={loading}
                        className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-50"
                    >
                        {t('modal.import.cancel')}
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm hover:shadow shadow-purple-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>{t('modal.import.extracting')}</span>
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} />
                                <span>{t('modal.import.extract')}</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImportCVModal;
