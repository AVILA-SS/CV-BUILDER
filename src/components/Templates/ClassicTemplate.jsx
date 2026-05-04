import React from 'react';
import { translations } from '../../utils/languages';

const ClassicTemplate = ({ data, language = 'en' }) => {
    const { personal, experience, education, skills, social } = data;
    const t = translations[language] || translations.en;

    const renderStars = (rating) => {
        return (
            <span className="ml-2 text-xs">
                {[1, 2, 3, 4, 5].map(star => (
                    <span key={star}>{star <= rating ? '★' : '☆'}</span>
                ))}
            </span>
        );
    };

    return (
        <div id="cv-template" className="w-full flex-1 bg-white text-black p-12 relative" style={{ minHeight: '297mm', width: '210mm', margin: '0 auto', fontFamily: 'Times New Roman, serif' }}>

            {/* Header */}
            <div className="border-b-2 border-black pb-6 mb-6 text-center">
                <h1 className="text-4xl font-bold uppercase mb-2 tracking-wide text-black relative z-20">{personal.fullName}</h1>
                <p className="text-xl mb-4 italic text-black">{personal.title}</p>

                <div className="flex flex-wrap justify-center text-sm text-slate-700">
                    {personal.email && <span className="mr-6 mb-2">{personal.email}</span>}
                    {personal.phone && <span className="mr-6 mb-2">{personal.phone}</span>}
                    {personal.address && <span className="mb-2">{personal.address}</span>}
                </div>

                {/* Social Media - Dynamic Array Support */}
                {(social || (Array.isArray(social) && social.length > 0)) && (
                    <div className="flex flex-wrap justify-center mt-2 text-sm text-slate-700">
                        {/* Object Format Support (Legacy) */}
                        {!Array.isArray(social) && (
                            <>
                                {social.linkedin?.visible && social.linkedin.url && (
                                    <span className="mr-6 mb-2">LinkedIn: {social.linkedin.url.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}</span>
                                )}
                                {social.instagram?.visible && social.instagram.url && (
                                    <span className="mr-6 mb-2">IG: {social.instagram.url.replace(/^https?:\/\/(www\.)?instagram\.com\//, '@')}</span>
                                )}
                                {social.facebook?.visible && social.facebook.url && (
                                    <span className="mb-2">FB: {social.facebook.url.replace(/^https?:\/\/(www\.)?facebook\.com\//, '')}</span>
                                )}
                            </>
                        )}
                        {/* Array Format Support (New Custom) */}
                        {Array.isArray(social) && social.map((item, idx) => (
                            <span key={idx} className="flex items-center mr-6 mb-2">
                                <span className="mr-1">{item.network}:</span> {item.url}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Summary */}
            {personal.summary && (
                <div className="mb-6">
                    <h3 className="text-lg font-bold uppercase leading-relaxed text-slate-800 bg-white border-b border-black pb-1 mb-2">
                        {t.summary}
                    </h3>
                    <p className="leading-relaxed text-justify whitespace-pre-line">{personal.summary}</p>
                </div>
            )}

            {/* Experience */}
            {experience && experience.length > 0 && (
                <div className="mb-6">
                    <h3 className="text-lg font-bold uppercase leading-relaxed text-slate-800 bg-white border-b border-black pb-1 mb-3">
                        {t.workExperience}
                    </h3>
                    <div className="space-y-4">
                        {experience.map((exp, index) => (
                            <div key={index} className="no-break">
                                <div className="flex justify-between font-bold">
                                    <span>{exp.title}</span>
                                    <span>{exp.startDate} - {exp.current ? t.present : exp.endDate}</span>
                                </div>
                                <div className="italic mb-1">{exp.company}</div>
                                <p className="text-sm whitespace-pre-line">{exp.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Education */}
            {education && education.length > 0 && (
                <div className="mb-6">
                    <h3 className="text-lg font-bold uppercase leading-relaxed text-slate-800 bg-white border-b border-black pb-1 mb-3">
                        {t.education}
                    </h3>
                    <div className="space-y-4">
                        {education.map((edu, index) => (
                            <div key={index} className="no-break">
                                <div className="flex justify-between font-bold">
                                    <span>{edu.school}</span>
                                    <span>{edu.startDate} - {edu.endDate}</span>
                                </div>
                                <div className="italic">{edu.degree}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Languages */}
            {data.languages && data.languages.length > 0 && (
                <div className="mb-6">
                    <h3 className="text-lg font-bold uppercase leading-relaxed text-slate-800 bg-white border-b border-black pb-1 mb-3">
                        {t.languages}
                    </h3>
                    <div className="grid grid-cols-2" style={{ columnGap: '2rem', rowGap: '0.5rem' }}>
                        {data.languages.map((lang, index) => (
                            <div key={index} className="flex justify-between items-center border-b border-dotted border-gray-300 pb-1 no-break-item">
                                <span className="font-medium">{lang.name}</span>
                                <span className="text-sm text-slate-600">{lang.level}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Skills */}
            {skills && skills.length > 0 && (
                <div className="mb-6">
                    <h3 className="text-lg font-bold uppercase leading-relaxed text-slate-800 bg-white border-b border-black pb-1 mb-3">
                        {t.skills}
                    </h3>
                    <div className="grid grid-cols-2" style={{ columnGap: '2rem', rowGap: '0.25rem' }}>
                        {skills.map((skill, index) => {
                            const name = typeof skill === 'string' ? skill : skill.name;
                            const rating = typeof skill === 'string' ? 0 : skill.rating;

                            return (
                                <div key={index} className="flex justify-between items-center border-b border-dotted border-gray-300 pb-1 no-break-item">
                                    <span>{name}</span>
                                    {rating > 0 && renderStars(rating)}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClassicTemplate;
