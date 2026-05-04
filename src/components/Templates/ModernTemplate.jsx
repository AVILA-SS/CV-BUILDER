import React from 'react';
import { MapPin, Phone, Mail, Linkedin, Instagram, Facebook } from 'lucide-react';
import { translations } from '../../utils/languages';
import AutoFitText from '../UI/AutoFitText';

const ModernTemplate = ({ data, language = 'en' }) => {
    const { personal, experience, education, skills } = data;
    // Handle social data normalization
    // Handle social data normalization
    // Prioritize personal.social (new structure from form) over data.social (legacy root)
    let social = personal.social || data.social;

    // NOTE: In the new migration, social is an ARRAY. 
    // In the old format, it was an OBJECT.
    // We need to handle both OR prefer the array.
    // The previous code coerced array to null, which hid legacy arrays.
    // Now we want to SUPPORT arrays as the primary format.

    const t = translations[language] || translations.en;

    // Helper to render stars
    const renderStars = (rating) => {
        return (
            <div className="flex text-yellow-500 text-xs">
                {[1, 2, 3, 4, 5].map(star => (
                    <span key={star}>{star <= rating ? '★' : '☆'}</span>
                ))}
            </div>
        );
    };

    return (
        <div id="cv-template" className="w-full flex-1 text-[var(--text-main)] shadow-lg relative bg-white" style={{
            minHeight: '297mm',
            width: '210mm',
            margin: '0 auto',
            overflow: 'hidden'
        }}>
            {/* 100% reliable absolute background strips for PDF captures */}
            <div className="absolute inset-y-0 left-0 w-1/3 bg-[#0f172a] z-0 pointer-events-none"></div>
            <div className="absolute inset-y-0 right-0 w-2/3 bg-[#f8fafc] z-0 pointer-events-none"></div>

            <div className="flex min-h-[297mm] items-stretch h-full relative z-10">
                {/* Left Sidebar - 15mm padding */}
                <div className="w-1/3 text-white p-[15mm] space-y-8 h-full">
                    <div className="text-center">
                        {personal.photo && (
                            <img
                                src={personal.photo}
                                alt="Profile"
                                className="w-32 h-32 rounded-full mx-auto mb-4 object-cover border-4 border-slate-700"
                            />
                        )}
                        <h1 className="text-2xl font-bold uppercase tracking-wider mb-2 block break-words leading-tight text-white">
                            {personal.fullName}
                        </h1>
                        <AutoFitText
                            text={personal.title}
                            tag="p"
                            className="text-slate-400 block"
                            maxFontSize={16}
                            minFontSize={10}
                        />
                    </div>

                    <div className="space-y-4 text-sm">
                        <div className="pt-4 border-t border-slate-700">
                            {/* Flex-col fix for PDF strikethrough */}
                            <div className="flex flex-col mb-4 no-break">
                                <h3 className="text-lg font-bold uppercase tracking-widest text-white leading-none">{t.contact}</h3>
                                <div className="h-0.5 w-12 bg-[var(--secondary)] mt-1 opacity-70"></div>
                            </div>
                        </div>
                        {personal.email && (
                            <div className="flex items-center gap-3">
                                <Mail size={16} className="text-[var(--secondary)] flex-shrink-0" />
                                <span className="break-all">{personal.email}</span>
                            </div>
                        )}
                        {personal.phone && (
                            <div className="flex items-center gap-3">
                                <Phone size={16} className="text-[var(--secondary)] flex-shrink-0" />
                                <span>{personal.phone}</span>
                            </div>
                        )}
                        {personal.address && (
                            <div className="flex items-center gap-3">
                                <MapPin size={16} className="text-[var(--secondary)] flex-shrink-0" />
                                <span className="text-xs break-words">{personal.address}</span>
                            </div>
                        )}

                        {/* Social Media - supports both Array and Object */}
                        {(social || (Array.isArray(social) && social.length > 0)) && (
                            <div className="pt-4 space-y-3 border-t border-slate-700">
                                {/* Object Format (Legacy) */}
                                {(!Array.isArray(social) && social) && (
                                    <>
                                        {social.linkedin?.visible && social.linkedin.url && (
                                            <div className="flex items-center gap-3">
                                                <Linkedin size={16} className="text-[var(--secondary)] flex-shrink-0" />
                                                <span className="text-xs break-all">{social.linkedin.url.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}</span>
                                            </div>
                                        )}
                                        {social.instagram?.visible && social.instagram.url && (
                                            <div className="flex items-center gap-3">
                                                <Instagram size={16} className="text-[var(--secondary)] flex-shrink-0" />
                                                <span className="text-xs break-all">{social.instagram.url.replace(/^https?:\/\/(www\.)?instagram\.com\//, '@')}</span>
                                            </div>
                                        )}
                                        {social.facebook?.visible && social.facebook.url && (
                                            <div className="flex items-center gap-3">
                                                <Facebook size={16} className="text-[var(--secondary)] flex-shrink-0" />
                                                <span className="text-xs break-all">{social.facebook.url.replace(/^https?:\/\/(www\.)?facebook\.com\//, '')}</span>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* Array Format (New) */}
                                {Array.isArray(social) && social.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3">
                                        {item.network.toLowerCase().includes('linkedin') && <Linkedin size={16} className="text-[var(--secondary)] flex-shrink-0" />}
                                        {item.network.toLowerCase().includes('instagram') && <Instagram size={16} className="text-[var(--secondary)] flex-shrink-0" />}
                                        {item.network.toLowerCase().includes('facebook') && <Facebook size={16} className="text-[var(--secondary)] flex-shrink-0" />}
                                        {!['linkedin', 'instagram', 'facebook'].some(n => item.network.toLowerCase().includes(n)) && (
                                            <div className="w-4 h-4 bg-[var(--secondary)] rounded-full flex-shrink-0 text-[10px] flex items-center justify-center font-bold text-slate-900">
                                                {item.network.charAt(0)}
                                            </div>
                                        )}
                                        <span className="text-xs break-all">{item.url.replace(/^https?:\/\//, '')}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="pt-8 border-t border-slate-700">
                        <div className="flex flex-col mb-4 no-break">
                            <h3 className="text-lg font-bold uppercase tracking-widest text-white leading-none">{t.skills}</h3>
                            <div className="h-0.5 w-12 bg-[var(--secondary)] mt-1 opacity-70"></div>
                        </div>
                        <div className="space-y-3">
                            {skills && skills.map((skill, index) => {
                                const name = typeof skill === 'string' ? skill : skill.name;
                                const rating = typeof skill === 'string' ? 0 : skill.rating;

                                return (
                                    <div key={index} className="no-break-item">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-medium">{name}</span>
                                            {rating > 0 && renderStars(rating)}
                                        </div>
                                        {rating === 0 && <div className="h-1 bg-slate-700 mt-1 rounded overlow-hidden"><div className="h-full bg-[var(--secondary)] w-3/4"></div></div>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {data.languages && data.languages.length > 0 && (
                        <div className="pt-8 border-t border-slate-700">
                            <div className="flex flex-col mb-4 no-break">
                                <h3 className="text-lg font-bold uppercase tracking-widest text-white leading-none">{t.languages}</h3>
                                <div className="h-0.5 w-12 bg-[var(--secondary)] mt-1 opacity-70"></div>
                            </div>
                            <div className="space-y-3">
                                {data.languages.map((lang, index) => (
                                    <div key={index} className="flex justify-between items-center no-break-item">
                                        <span className="text-sm font-medium text-slate-200">{lang.name}</span>
                                        <span className="text-xs text-slate-400">{lang.level}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Content */}
                <div className="w-2/3 text-slate-800 p-[15mm] space-y-8 z-10 relative">
                    {personal.summary && (
                        <div className="mb-8 no-break">
                            <div className="flex flex-col mb-6 relative">
                                <h2 className="text-3xl font-bold text-slate-800 leading-tight relative z-20">{t.profile}</h2>
                                <div className="w-16 h-1.5 bg-indigo-600 rounded-full mt-2 relative z-10"></div>
                            </div>
                            <p className="text-slate-600 leading-relaxed whitespace-pre-line text-justify">
                                {personal.summary}
                            </p>
                        </div>
                    )}

                    {experience && experience.length > 0 && (
                        <div>
                            <div className="no-break mb-6">
                                <div className="flex flex-col relative">
                                    <h2 className="text-3xl font-bold text-slate-800 leading-tight relative z-20">{t.experience}</h2>
                                    <div className="w-16 h-1.5 bg-indigo-600 rounded-full mt-2 relative z-10"></div>
                                </div>
                            </div>
                            <div className="space-y-6">
                                {experience.map((exp, index) => (
                                    <div key={index} className="relative pl-6 border-l-2 border-slate-200 no-break experience-item">
                                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-600"></div>
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="text-xl font-bold text-slate-800 break-words w-full mr-4">{exp.title}</h3>
                                            <span className="text-sm font-semibold text-indigo-600 whitespace-nowrap flex-shrink-0 mt-1">{exp.startDate} - {exp.current ? t.present : exp.endDate}</span>
                                        </div>
                                        <h4 className="text-lg text-slate-600 mb-2">{exp.company}</h4>
                                        <ul className="text-slate-500 text-sm list-disc ml-4 space-y-1 text-justify">
                                            {exp.description.split('\n').map((line, i) => (
                                                <li key={i}>{line.replace(/^-/, '').trim()}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {education && education.length > 0 && (
                        <div>
                            <div className="no-break mb-6">
                                <div className="flex flex-col relative">
                                    <h2 className="text-3xl font-bold text-slate-800 leading-tight relative z-20">{t.education}</h2>
                                    <div className="w-16 h-1.5 bg-indigo-600 rounded-full mt-2 relative z-10"></div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-6">
                                {education.map((edu, index) => (
                                    <div key={index} className="relative pl-6 border-l-2 border-slate-200 no-break education-item text-justify">
                                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-600"></div>
                                        <h3 className="text-xl font-bold text-slate-800">{edu.degree}</h3>
                                        <h4 className="text-lg text-slate-600">{edu.school}</h4>
                                        <span className="text-sm font-semibold text-indigo-600 block mt-1">{edu.startDate} - {edu.endDate}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ModernTemplate;
