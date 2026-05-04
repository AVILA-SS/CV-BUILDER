import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCV } from '../context/CVContext';
import PersonalInfoForm from '../components/Editor/PersonalInfoForm';
import ExperienceForm from '../components/Editor/ExperienceForm';
import EducationForm from '../components/Editor/EducationForm';
import SkillsForm from '../components/Editor/SkillsForm';
import CustomHtmlForm from '../components/Editor/CustomHtmlForm';
import ImportCVModal from '../components/Editor/ImportCVModal';
import AIAssistantModal from '../components/Editor/AIAssistantModal';
import LinkedInSyncModal from '../components/Editor/LinkedInSyncModal';
import AITailorModal from '../components/Editor/AITailorModal';
import AICoverLetterModal from '../components/Editor/AICoverLetterModal';
import AIScoreModal from '../components/Editor/AIScoreModal';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

import TemplateRenderer from '../components/Templates/TemplateRenderer';
import { User, Briefcase, GraduationCap, Wrench, Download, Layout, Code, Globe, Sparkles, Zap, Linkedin, Target } from 'lucide-react';

const Editor = () => {
    const { id } = useParams();
    const { cvList, selectCV, currentCV, updateCV } = useCV();
    const { user, subscription } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('personal');
    const [showTemplateSelector, setShowTemplateSelector] = useState(false);
    // Enhanced Modal States
    const [showImportModal, setShowImportModal] = useState(false);
    const [showAIModal, setShowAIModal] = useState(false); // Used for standard AI coach
    const [showPremiumMenu, setShowPremiumMenu] = useState(false);
    const [showTailorModal, setShowTailorModal] = useState(false);
    const [showCoverLetterModal, setShowCoverLetterModal] = useState(false);
    const [showScoreModal, setShowScoreModal] = useState(false);
    const [showLinkedInModal, setShowLinkedInModal] = useState(false);

    const previewContainerRef = useRef(null);
    const [zoomParams, setZoomParams] = useState({ scale: 0.5, auto: true });

    // Page splitting state for preview
    const [pageCount, setPageCount] = useState(1);
    const contentRef = useRef(null);

    const calculateAutoFitScale = useCallback(() => {
        if (!previewContainerRef.current) return;

        // A4 Pixel Dimensions standard
        const A4_WIDTH = 794;
        const A4_HEIGHT = 1123;

        // Account for scrollbars and padding
        const paddingWidth = window.innerWidth >= 1024 ? 80 : 40;
        const paddingHeight = window.innerWidth >= 1024 ? 80 : 40;

        const containerWidth = previewContainerRef.current.clientWidth - paddingWidth;
        const containerHeight = previewContainerRef.current.clientHeight - paddingHeight;

        if (containerWidth <= 0 || containerHeight <= 0) return;

        const scaleX = containerWidth / A4_WIDTH;
        const scaleY = containerHeight / A4_HEIGHT;

        // Auto scale to fit both width and height
        let autoScale = Math.min(scaleX, scaleY);

        // Slightly constrain max upscale to avoid blurriness, but allow reasonable fit
        autoScale = Math.min(autoScale, 1.15);

        setZoomParams(prev => {
            // Only update scale if we are still in "auto" mode
            if (prev.auto) {
                // Return same object if value is identical to avoid re-renders
                if (Math.abs(prev.scale - autoScale) < 0.001) return prev;
                return { scale: autoScale, auto: true };
            }
            return prev;
        });
    }, []);

    useEffect(() => {
        calculateAutoFitScale();
        window.addEventListener('resize', calculateAutoFitScale);

        // Timeout to recalculate after layout shifts (e.g. mobile keyboard or toolbars appearing)
        const timeoutId = setTimeout(calculateAutoFitScale, 100);

        return () => {
            window.removeEventListener('resize', calculateAutoFitScale);
            clearTimeout(timeoutId);
        };
    }, [calculateAutoFitScale, activeTab]);

    // Measure content height to determine how many A4 pages to show in preview
    useEffect(() => {
        if (!contentRef.current) return;

        // Use ResizeObserver to detect changes in CV length
        const observer = new ResizeObserver((entries) => {
            for (let entry of entries) {
                // A4 Height at 96 DPI is ~1123px. We add a small buffer.
                const contentHeight = entry.contentRect.height;
                const pages = Math.max(1, Math.ceil(contentHeight / 1123));
                if (pages !== pageCount) {
                    setPageCount(pages);
                }
            }
        });

        observer.observe(contentRef.current);
        return () => observer.disconnect();
    }, [pageCount, currentCV]);

    useEffect(() => {
        if (cvList.length > 0) {
            const found = cvList.find(c => c.id === id);
            if (found) {
                selectCV(id);
            } else {
                navigate('/');
            }
        }
    }, [id, cvList, navigate, selectCV]);

    const handleUpdate = useCallback((section, data) => {
        if (!currentCV) return;
        const updatedCV = { ...currentCV, [section]: data };
        updateCV(updatedCV);
    }, [currentCV, updateCV]);

    const handleImportData = useCallback((extractedData) => {
        if (!currentCV) return;
        const updatedCV = { ...currentCV };

        if (extractedData.personal) {
            updatedCV.personal = { ...updatedCV.personal, ...extractedData.personal };
        }

        const addIds = (items) => Array.isArray(items)
            ? items.map(item => ({ ...item, id: uuidv4() }))
            : [];

        if (extractedData.experience) updatedCV.experience = addIds(extractedData.experience);
        if (extractedData.education) updatedCV.education = addIds(extractedData.education);
        if (extractedData.skills) updatedCV.skills = addIds(extractedData.skills);
        if (extractedData.languages) updatedCV.languages = addIds(extractedData.languages);

        updateCV(updatedCV);
    }, [currentCV, updateCV]);

    const handleTemplateChange = (templateId) => {
        if (!currentCV) return;
        const updatedCV = { ...currentCV, templateId };
        updateCV(updatedCV);
        setShowTemplateSelector(false);
    };

    const handleDownloadPDF = async () => {
        const element = document.getElementById('cv-template');
        if (!element) return;

        try {
            // Import dynamically to save initial bundle load
            const html2canvas = (await import('html2canvas')).default;
            const { jsPDF } = await import('jspdf');

            // 1. Clone the main element
            const clone = element.cloneNode(true);

            // Container for off-screen rendering
            // We use exact pixels (794x1123) to prevent DPI or CSS relative scaling bugs
            const container = document.createElement('div');
            container.style.position = 'absolute';
            container.style.top = '-9999px';
            container.style.left = '-9999px';
            container.style.width = '794px';
            container.style.display = 'flex';
            container.style.flexDirection = 'column';

            // Force the clone to strict pixel width
            clone.style.width = '794px';
            clone.style.minHeight = '1123px';
            clone.style.margin = '0';
            clone.style.transform = 'none';

            container.appendChild(clone);
            document.body.appendChild(container);

            // AGGRESSIVE STYLE CLEANUP
            const style = document.createElement('style');
            style.innerHTML = `
                .no-print { display: none !important; }
                * { 
                    -webkit-print-color-adjust: exact !important; 
                    print-color-adjust: exact !important; 
                    text-decoration-line: none !important; 
                    text-decoration: none !important; 
                }
            `;
            clone.appendChild(style);

            // Manual cleanup
            const textElements = clone.querySelectorAll('*');
            textElements.forEach(el => {
                if (el.style.textDecoration) el.style.textDecoration = 'none';
                const computed = window.getComputedStyle(el);
                if (computed.textDecorationLine && computed.textDecorationLine.includes('line-through')) {
                    el.style.textDecoration = 'none';
                }
            });

            // Prevent Image Squashing by using background covers
            const images = clone.querySelectorAll('img');
            images.forEach(img => {
                if (img.alt === 'Profile') {
                    const div = document.createElement('div');
                    div.style.width = '128px';
                    div.style.height = '128px';
                    div.style.borderRadius = '50%';
                    div.style.backgroundImage = `url(${img.src})`;
                    div.style.backgroundSize = 'cover';
                    div.style.backgroundPosition = 'center';
                    div.style.margin = '0 auto 1rem auto';
                    div.style.border = '4px solid #334155';
                    img.parentNode.replaceChild(div, img);
                }
            });

            // Name Truncation Fix
            const nameElements = clone.querySelectorAll('h1');
            nameElements.forEach(h1 => {
                h1.style.wordBreak = 'normal';
                h1.style.overflowWrap = 'normal';
                h1.style.whiteSpace = 'normal';
                h1.style.fontSize = '18px';
                h1.style.lineHeight = '1.2';
                h1.style.paddingBlock = '4px';
                h1.style.height = 'auto';
            });

            // *** Exact Slicing Logic (Matching UI Preview) ***
            // We capture the entire pristine DOM as it naturally flows, with NO injected spacers.
            // This guarantees 100% space utilization and perfectly matches the user's on-screen preview.

            const A4_HEIGHT_PX = 1123; // standard a4 height at 96 dpi
            const A4_WIDTH_PX = 794;

            // Finally, assure the container ends accurately at a multiple of A4 height
            const finalScrollHeight = clone.scrollHeight;
            const finalPages = Math.max(1, Math.ceil(finalScrollHeight / A4_HEIGHT_PX));
            const targetHeightPx = finalPages * A4_HEIGHT_PX;

            // USER SUGGESTION: Inject a physical empty block to force 100% page fill
            const heightDifference = targetHeightPx - finalScrollHeight;
            if (heightDifference > 0) {
                const bumper = document.createElement('div');
                bumper.style.width = '100%';
                bumper.style.height = `${heightDifference}px`;
                bumper.style.backgroundColor = 'transparent';
                bumper.style.pointerEvents = 'none';
                clone.appendChild(bumper); // Forces the clone and its absolute background strips to physically stretch!
            }

            clone.style.height = `${targetHeightPx}px`;
            clone.style.minHeight = `${targetHeightPx}px`;
            clone.style.maxHeight = `${targetHeightPx}px`;

            // ** Capture with Canvas **
            // We use standard A4 dimensions for perfect scaling mapping later
            const canvas = await html2canvas(clone, {
                scale: 2, // High resolution
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                width: A4_WIDTH_PX,
                height: finalPages * A4_HEIGHT_PX,
                windowWidth: A4_WIDTH_PX,
                windowHeight: finalPages * A4_HEIGHT_PX
            });

            // ** Slice the pristine Canvas into PDF pages **
            // Create a strictly A4 sized PDF
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4' // Force perfect 210x297mm A4 aspect ratio
            });

            // A4 dimensions in mm
            const pdfWidth = 210;
            const pdfHeight = 297;

            // Calculate exact high-res canvas slice pixels (794*2 = 1588, 1123*2 = 2246)
            const sliceWidthPx = canvas.width;
            const sliceHeightPx = canvas.height / finalPages;
            // Since we padded the DOM to exact A4 multiples, we can just slice mathematically now
            for (let i = 0; i < finalPages; i++) {
                if (i > 0) pdf.addPage();

                // Crop the canvas per page
                const pageCanvas = document.createElement('canvas');
                pageCanvas.width = sliceWidthPx;
                pageCanvas.height = sliceHeightPx;
                const ctx = pageCanvas.getContext('2d');

                ctx.drawImage(
                    canvas,
                    0, i * sliceHeightPx, sliceWidthPx, sliceHeightPx, // Source
                    0, 0, sliceWidthPx, sliceHeightPx // Destination
                );

                const pageData = pageCanvas.toDataURL('image/jpeg', 1.0);

                // Add perfectly scaled image to standard A4 sheet without stretching
                pdf.addImage(pageData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
            }

            pdf.save(`${currentCV.personal.fullName.replace(/\s+/g, '_')}_CV.pdf`);

            // Cleanup
            document.body.removeChild(container);

        } catch (error) {
            console.error('PDF Generation Error:', error);
            alert('Failed to generate PDF. Please try again or refresh the page.');
        }
    };

    const tabs = [
        { id: 'personal', label: t('editor.tab.personal'), icon: User },
        { id: 'experience', label: t('editor.tab.experience'), icon: Briefcase },
        { id: 'education', label: t('editor.tab.education'), icon: GraduationCap },
        { id: 'skills', label: t('editor.tab.skills'), icon: Wrench },
        { id: 'custom', label: t('editor.tab.html'), icon: Code },
    ];

    const templates = [
        { id: 'modern', name: 'Modern', color: 'bg-indigo-600' },
        { id: 'classic', name: 'Classic', color: 'bg-slate-800' },
        { id: 'minimal', name: 'Minimal', color: 'bg-slate-200 border border-slate-400' },
        { id: 'custom', name: 'Custom HTML', color: 'bg-orange-500' },
    ];

    if (!currentCV) return <div className="p-8 text-center">Loading editor...</div>;

    return (
        <div className="flex flex-col lg:flex-row min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] lg:overflow-hidden bg-slate-100 relative">
            {/* Editor Column - Scrollable */}
            <div className="w-full lg:w-5/12 flex flex-col min-h-[60vh] lg:h-full bg-white shadow-2xl z-20 order-1 lg:order-none lg:border-r border-slate-200">
                {/* CV Title Renamer */}
                <div className="bg-slate-50/50 border-b border-slate-200 px-4 py-3 flex items-center z-50">
                    <input
                        type="text"
                        value={currentCV.title || ''}
                        onChange={(e) => handleUpdate('title', e.target.value)}
                        placeholder={t('form.cvTitlePlaceholder')}
                        className="bg-transparent border-none text-lg font-bold text-slate-800 focus:outline-none focus:ring-0 w-full px-0 placeholder:text-slate-400"
                    />
                </div>

                {/* Toolbar - Only Tabs now */}
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center shrink-0 relative z-50">
                    <div className="overflow-x-auto flex-1 w-full no-scrollbar pb-1 -mb-1">
                        <div className="flex bg-slate-100 p-1 rounded-lg w-max min-w-full">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 rounded-md transition whitespace-nowrap text-xs font-medium ${activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    <tab.icon size={16} className="shrink-0" />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Form Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                    <div className="max-w-2xl mx-auto">
                        {activeTab === 'personal' && (
                            <PersonalInfoForm data={currentCV.personal} onChange={(data) => handleUpdate('personal', data)} />
                        )}
                        {activeTab === 'experience' && (
                            <ExperienceForm data={currentCV.experience} onChange={(data) => handleUpdate('experience', data)} />
                        )}
                        {activeTab === 'education' && (
                            <EducationForm data={currentCV.education} onChange={(data) => handleUpdate('education', data)} />
                        )}
                        {activeTab === 'skills' && (
                            <SkillsForm
                                data={currentCV.skills}
                                onChange={(data) => handleUpdate('skills', data)}
                                languagesData={currentCV.languages}
                                onLanguagesChange={(data) => handleUpdate('languages', data)}
                            />
                        )}

                        {activeTab === 'custom' && (
                            <CustomHtmlForm data={currentCV.customHtml} onChange={(data) => handleUpdate('customHtml', data)} />
                        )}
                    </div>
                </div>
            </div>

            {/* Preview Column - Visible on mobile at bottom */}
            <div className="w-full lg:flex-1 bg-slate-100 flex flex-col relative border-t lg:border-t-0 order-2 lg:order-none min-h-[80vh] lg:min-h-0 lg:h-full">

                {/* Preview Toolbar - Moved Global Actions Here */}
                <div className="min-h-[64px] py-2 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-2 lg:px-6 shrink-0 z-20 shadow-sm sticky top-0 lg:static gap-2">
                    <div className="flex items-center gap-2 text-slate-500 shrink-0">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-xs font-semibold uppercase tracking-wider hidden md:inline">{t('editor.btn.livePreview')}</span>
                    </div>

                    <div className="flex items-center gap-1.5 lg:gap-3 flex-wrap justify-end">
                        <button
                            onClick={() => setShowImportModal(true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 text-sm font-medium transition shadow-sm shrink-0"
                        >
                            <Sparkles size={16} />
                            <span className="hidden xl:inline">{t('editor.btn.aiImport')}</span>
                        </button>

                        {/* Unified AI Dropdown for Plus / Premium */}
                        {(subscription === 'Plus' || subscription === 'Premium') && (
                            <div className="relative shrink-0">
                                <button
                                    onClick={() => setShowPremiumMenu(!showPremiumMenu)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition shadow-sm ${subscription === 'Premium' ? 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700' : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'}`}
                                >
                                    <Sparkles size={16} className={subscription === 'Premium' ? "text-yellow-300" : "text-indigo-500"} />
                                    <span className="hidden xl:inline">{subscription === 'Premium' ? t('editor.btn.premiumMenu') : t('editor.btn.plusMenu')}</span>
                                </button>

                                {showPremiumMenu && (
                                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 p-2 space-y-1 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                                        <div className="px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                            {subscription === 'Premium' ? 'Premium Features' : 'Plus Features'}
                                        </div>

                                        {/* Common Plus/Premium Features */}
                                        <button
                                            onClick={() => { setShowPremiumMenu(false); setShowAIModal(true); }}
                                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition text-slate-700"
                                        >
                                            <div className="w-6 h-6 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0"><Zap size={14} /></div>
                                            <div className="font-medium text-sm">{t('editor.btn.aiCoach') || 'AI Review'}</div>
                                        </button>
                                        <button
                                            onClick={() => { setShowPremiumMenu(false); setShowCoverLetterModal(true); }}
                                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition text-slate-700"
                                        >
                                            <div className="w-6 h-6 rounded bg-rose-100 text-rose-600 flex items-center justify-center shrink-0"><Download size={14} /></div>
                                            <div className="font-medium text-sm">{t('editor.btn.aiCoverLetter') || 'Cover Letter'}</div>
                                        </button>
                                        <button
                                            onClick={() => { setShowPremiumMenu(false); setShowLinkedInModal(true); }}
                                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition text-slate-700"
                                        >
                                            <div className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center shrink-0"><Linkedin size={14} className="fill-current" /></div>
                                            <div className="font-medium text-sm">{t('editor.btn.linkedin') || 'LinkedIn Sync'}</div>
                                        </button>

                                        {/* Premium Exclusive Features */}
                                        {(subscription === 'Premium') && (
                                            <>
                                                <div className="h-px bg-slate-100 my-1"></div>
                                                <button
                                                    onClick={() => { setShowPremiumMenu(false); setShowTailorModal(true); }}
                                                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition text-slate-700"
                                                >
                                                    <div className="w-6 h-6 rounded bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0"><Layout size={14} /></div>
                                                    <div className="font-medium text-sm">{t('editor.btn.aiTailor') || 'AI Tailoring'}</div>
                                                </button>
                                                <button
                                                    onClick={() => { setShowPremiumMenu(false); setShowScoreModal(true); }}
                                                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition text-slate-700"
                                                >
                                                    <div className="w-6 h-6 rounded bg-amber-100 text-amber-600 flex items-center justify-center shrink-0"><Target size={14} /></div>
                                                    <div className="font-medium text-sm">{t('editor.btn.aiScore') || 'AI CV Score'}</div>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Language Selector */}
                        <select
                            value={currentCV.language || 'en'}
                            onChange={(e) => handleUpdate('language', e.target.value)}
                            className="bg-white hover:bg-slate-50 text-slate-700 text-sm rounded-lg px-2 py-1.5 border border-slate-200 focus:ring-1 focus:ring-indigo-500 cursor-pointer font-medium outline-none transition-colors"
                        >
                            <option value="en">🇺🇸 EN</option>
                            <option value="es">🇪🇸 ES</option>
                            <option value="pt">🇧🇷 PT</option>
                            <option value="fr">🇫🇷 FR</option>
                            <option value="it">🇮🇹 IT</option>
                            <option value="de">🇩🇪 DE</option>
                        </select>

                        {/* Zoom Controls */}
                        <div className="hidden lg:flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-inner shrink-0">
                            <button onClick={() => setZoomParams(p => ({ scale: Math.max(0.2, p.scale - 0.05), auto: false }))} className="px-2 py-1 hover:bg-white hover:shadow-sm rounded-md text-slate-500 font-bold transition-all">-</button>
                            <span className="text-xs font-mono w-10 text-center text-slate-600 font-medium select-none">{Math.round(zoomParams.scale * 100)}%</span>
                            <button onClick={() => setZoomParams(p => ({ scale: Math.min(2.0, p.scale + 0.05), auto: false }))} className="px-2 py-1 hover:bg-white hover:shadow-sm rounded-md text-slate-500 font-bold transition-all">+</button>
                            <button
                                onClick={() => { setZoomParams({ scale: zoomParams.scale, auto: true }); calculateAutoFitScale(); }}
                                className={`ml-1 px-2 py-1 text-[10px] uppercase tracking-wider font-bold rounded-md transition-all ${zoomParams.auto ? 'bg-indigo-100 text-indigo-700 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                title="Auto Fit"
                            >
                                {t('editor.btn.autoFit') || 'FIT'}
                            </button>
                        </div>

                        <div className="relative shrink-0 hidden sm:block">
                            <button
                                onClick={() => setShowTemplateSelector(!showTemplateSelector)}
                                className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 bg-white text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium transition shadow-sm"
                            >
                                <Layout size={16} className="shrink-0" />
                                <span className="hidden xl:inline">{t('editor.btn.templates')}</span>
                            </button>

                            {showTemplateSelector && (
                                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 p-2 space-y-1 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                                    <div className="px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Template</div>
                                    {templates.map(t => (
                                        <button
                                            key={t.id}
                                            onClick={() => handleTemplateChange(t.id)}
                                            className={`w-full text-left px-3 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3 transition ${currentCV.templateId === t.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600'}`}
                                        >
                                            <div className={`w-8 h-8 rounded-full ${t.color} flex-shrink-0 border-2 border-white shadow-sm`}></div>
                                            <div>
                                                <div className="font-medium text-sm">{t.name}</div>
                                                <div className="text-[10px] text-slate-400">Professional Layout</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button
                            id="btn-download-pdf"
                            onClick={handleDownloadPDF}
                            title={t('editor.btn.exportPdf')}
                            className="flex items-center justify-center p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-200 transition active:scale-95 border border-transparent shrink-0"
                        >
                            <Download size={18} className="shrink-0" />
                        </button>
                    </div>
                </div>

                {/* Canvas Area - Made Scrollable */}
                <div ref={previewContainerRef} className="flex-1 overflow-auto bg-slate-200 lg:min-h-0 w-full h-full relative scrollbar-thin scrollbar-thumb-slate-300 flex flex-col items-center py-8 gap-8">
                    {/* Fixed Background to avoid scroll jitter */}
                    <div className="absolute inset-0 bg-[radial-gradient(#d1d5db_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none z-0 fixed"></div>

                    {/* Render distinct A4 Pages visually */}
                    {Array.from({ length: pageCount }).map((_, pageIndex) => (
                        <div
                            key={pageIndex}
                            className="relative z-10 shrink-0 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-900/5 bg-white overflow-hidden"
                            style={{
                                width: `${794 * zoomParams.scale}px`,
                                height: `${1123 * zoomParams.scale}px`,
                                transition: 'width 0.2s ease-out, height 0.2s ease-out'
                            }}
                        >
                            <div className="absolute top-2 left-2 z-50 bg-slate-900/50 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px] font-medium tracking-wider pointer-events-none">
                                PAGE {pageIndex + 1} OF {pageCount}
                            </div>

                            {/* Inner Scaled Content Container */}
                            <div
                                className="absolute top-0 left-0 origin-top-left will-change-transform"
                                style={{
                                    transform: `scale(${zoomParams.scale})`,
                                    width: '794px',
                                    height: '1123px', // Clamp view to exactly 1 A4 height
                                }}
                            >
                                {/* We render the FULL CV in EVERY page block, but we translate it UPwards based on the page number. This simulates natural rendering flowing across pages, identically to print cuts. */}
                                <div style={{ transform: `translateY(-${pageIndex * 1123}px)` }}>
                                    {/* Only measure height on the first rendered instance */}
                                    <div
                                        ref={pageIndex === 0 ? contentRef : null}
                                        className="flex flex-col"
                                        style={{ minHeight: `${pageCount * 1123}px` }}
                                    >
                                        <TemplateRenderer data={currentCV} templateId={currentCV.templateId || 'modern'} language={currentCV.language || 'en'} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <ImportCVModal
                isOpen={showImportModal}
                onClose={() => setShowImportModal(false)}
                onImportData={handleImportData}
            />

            <AIAssistantModal
                isOpen={showAIModal}
                onClose={() => setShowAIModal(false)}
                cvData={currentCV}
            />

            <LinkedInSyncModal
                isOpen={showLinkedInModal}
                onClose={() => setShowLinkedInModal(false)}
            />

            <AITailorModal
                isOpen={showTailorModal}
                onClose={() => setShowTailorModal(false)}
                cvData={currentCV}
                onUpdate={handleUpdate}
            />

            <AICoverLetterModal
                isOpen={showCoverLetterModal}
                onClose={() => setShowCoverLetterModal(false)}
                cvData={currentCV}
            />

            <AIScoreModal
                isOpen={showScoreModal}
                onClose={() => setShowScoreModal(false)}
                cvData={currentCV}
            />
        </div>
    );
};

export default Editor;
