import React from 'react';
import { Linkedin, Instagram, Facebook } from 'lucide-react';
import { translations } from '../../utils/languages';

const MinimalTemplate = ({ data, language = 'en' }) => {
    const { personal, experience, education, skills, social } = data;
    const t = translations[language] || translations.en;

    const renderStars = (rating) => {
        return (
            <div className="flex text-slate-300 text-[10px] ml-auto">
                {[1, 2, 3, 4, 5].map(star => (
                    <span key={star} className={star <= rating ? 'text-slate-800' : ''}>●</span>
                ))}
            </div>
        );
    };

    return (
        <div id="cv-template" className="w-full flex-1 bg-white text-slate-800 p-16 relative" style={{ minHeight: '297mm', width: '210mm', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>

            {/* Header */}
            <div className="mb-12">
                <h1 className="text-5xl font-light mb-2 text-slate-900">{personal.fullName}</h1>
                <p className="text-xl text-slate-400 font-light mb-4">{personal.title}</p>

                <div className="flex flex-wrap text-sm text-slate-500 font-light items-center">
                    {personal.email && <span className="mr-6 mb-2">{personal.email}</span>}
                    {personal.phone && <span className="mr-6 mb-2">{personal.phone}</span>}
                    {personal.address && <span className="mb-2">{personal.address}</span>}
                </div>

                {/* Social Media */}
                {social && (
                    <div className="flex flex-wrap mt-3 text-sm text-slate-400 font-light items-center">
                        {social.linkedin?.visible && social.linkedin.url && (
                            <div className="flex items-center mr-4 mb-2">
                                <Linkedin size={14} className="mr-1" />
                                <span>{social.linkedin.url.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}</span>
                            </div>
                        )}
                        {social.instagram?.visible && social.instagram.url && (
                            <div className="flex items-center mr-4 mb-2">
                                <Instagram size={14} className="mr-1" />
                                <span>{social.instagram.url.replace(/^https?:\/\/(www\.)?instagram\.com\//, '@')}</span>
                            </div>
                        )}
                        {social.facebook?.visible && social.facebook.url && (
                            <div className="flex items-center mb-2">
                                <Facebook size={14} className="mr-1" />
                                <span>{social.facebook.url.replace(/^https?:\/\/(www\.)?facebook\.com\//, '')}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* Main Column */}
                <div className="col-span-8 space-y-10">
                    {personal.summary && (
                        <section>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">{t.profile}</h3>
                            <p className="leading-relaxed text-slate-700 whitespace-pre-line">{personal.summary}</p>
                        </section>
                    )}

                    {experience && experience.length > 0 && (
                        <section>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">{t.experience}</h3>
                            <div className="space-y-8">
                                {experience.map((exp, index) => (
                                    <div key={index} className="no-break">
                                        <h4 className="text-lg font-medium text-slate-900">{exp.title}</h4>
                                        <div className="text-slate-500 mb-2">{exp.company} | {exp.startDate} - {exp.current ? t.present : exp.endDate}</div>
                                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{exp.description}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {education && education.length > 0 && (
                        <section>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">{t.education}</h3>
                            <div className="space-y-6">
                                {education.map((edu, index) => (
                                    <div key={index} className="no-break">
                                        <h4 className="text-lg font-medium text-slate-900">{edu.school}</h4>
                                        <div className="text-slate-500">{edu.degree}</div>
                                        <div className="text-slate-400 text-sm">{edu.startDate} - {edu.endDate}</div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                {/* Side Column */}
                <div className="col-span-4 space-y-10">
                    {personal.photo && (
                        <img src={personal.photo} alt="Profile" className="w-full grayscale rounded-sm mb-6" />
                    )}

                    {skills && skills.length > 0 && (
                        <section>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">{t.skills}</h3>
                            <div className="space-y-2">
                                {skills.map((skill, index) => {
                                    const name = typeof skill === 'string' ? skill : skill.name;
                                    const rating = typeof skill === 'string' ? 0 : skill.rating;

                                    return (
                                        <div key={index} className="flex justify-between items-center text-sm text-slate-700 pb-2 border-b border-dotted border-slate-200 no-break-item">
                                            <span>{name}</span>
                                            {rating > 0 && renderStars(rating)}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {data.languages && data.languages.length > 0 && (
                        <section>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">{t.languages}</h3>
                            <div className="space-y-2">
                                {data.languages.map((lang, index) => (
                                    <div key={index} className="flex justify-between items-center text-sm text-slate-700 pb-2 border-b border-dotted border-slate-200 no-break-item">
                                        <span className="font-medium">{lang.name}</span>
                                        <span className="text-xs text-slate-500">{lang.level}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MinimalTemplate;
