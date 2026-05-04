import React, { useState, useEffect } from 'react';
import { Plus, X, Star, Globe } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// We now accept an additional prop 'languages' and 'onLanguagesChange'
import { useLanguage } from '../../context/LanguageContext';

const SkillsForm = ({ data, onChange, languagesData, onLanguagesChange }) => {
    const { t } = useLanguage();
    // Skills State
    const [items, setItems] = useState([]);
    // Languages State
    const [languages, setLanguages] = useState([]);

    // Initialize Skills
    useEffect(() => {
        if (Array.isArray(data)) {
            const sanitized = data.map(item => {
                let newItem = { ...item };
                if (typeof item === 'string') {
                    newItem = { id: uuidv4(), name: item === '[object Object]' ? '' : item, rating: 3 };
                } else if (typeof item === 'object' && item !== null) {
                    if (item.name === '[object Object]') newItem.name = '';
                    if (!item.id) newItem.id = uuidv4();
                    if (!item.rating) newItem.rating = 3;
                }
                return newItem;
            });
            setItems(sanitized);
        } else {
            setItems([]);
        }
    }, [data]);

    // Initialize Languages
    useEffect(() => {
        if (Array.isArray(languagesData)) {
            setLanguages(languagesData);
        } else {
            setLanguages([]);
        }
    }, [languagesData]);

    // --- SKILLS HANDLERS ---
    const handleAddSkill = () => {
        const newItem = { id: uuidv4(), name: '', rating: 3 };
        const newItems = [...items, newItem];
        setItems(newItems);
        onChange(newItems);
    };

    const handleRemoveSkill = (id) => {
        const newItems = items.filter(i => i.id !== id);
        setItems(newItems);
        onChange(newItems);
    };

    const handleChangeSkill = (id, field, value) => {
        const newItems = items.map(i => i.id === id ? { ...i, [field]: value } : i);
        setItems(newItems);
        onChange(newItems);
    };

    // --- LANGUAGES HANDLERS ---
    const handleAddLanguage = () => {
        const newItem = { id: uuidv4(), name: '', level: 'B2 (Intermediate)' };
        const newItems = [...languages, newItem];
        setLanguages(newItems);
        onLanguagesChange(newItems);
    };

    const handleRemoveLanguage = (id) => {
        const newItems = languages.filter(i => i.id !== id);
        setLanguages(newItems);
        onLanguagesChange(newItems);
    };

    const handleChangeLanguage = (id, field, value) => {
        const newItems = languages.map(i => i.id === id ? { ...i, [field]: value } : i);
        setLanguages(newItems);
        onLanguagesChange(newItems);
    };

    return (
        <div className="space-y-10 animate-fadeIn">
            {/* SKILLS SECTION */}
            <div className="space-y-6">
                <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-2">
                    <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                        <Star className="text-indigo-600" size={20} />
                        {t('form.section.skills')}
                    </h3>
                    <button
                        onClick={handleAddSkill}
                        className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors"
                    >
                        <Plus size={14} /> {t('form.skills.addSkill')}
                    </button>
                </div>

                {items.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
                        <p className="text-slate-400 text-sm mb-3">{t('form.skills.noSkills')}</p>
                        <button onClick={handleAddSkill} className="text-indigo-600 text-sm font-medium hover:underline">
                            {t('form.skills.addFirstSkill')}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {items.map(item => (
                            <div key={item.id} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-slate-200 shadow-sm hover:border-indigo-200 transition-colors">
                                <input
                                    type="text"
                                    value={item.name}
                                    onChange={(e) => handleChangeSkill(item.id, 'name', e.target.value)}
                                    placeholder={t('form.skills.skillName')}
                                    className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-slate-700 placeholder:text-slate-300 min-w-0"
                                />

                                <div className="flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            key={star}
                                            onClick={() => handleChangeSkill(item.id, 'rating', star)}
                                            className={`transition-all hover:scale-110 p-0.5 ${star <= item.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`}
                                            title={`Rate ${star} stars`}
                                        >
                                            <Star size={14} />
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={() => handleRemoveSkill(item.id)}
                                    className="text-slate-300 hover:text-red-500 transition-colors ml-1 p-1"
                                    title="Remove skill"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* LANGUAGES SECTION */}
            <div className="space-y-6 pt-6 border-t border-slate-100">
                <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-2">
                    <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                        <Globe className="text-emerald-600" size={20} />
                        {t('form.section.languages')}
                    </h3>
                    <button
                        onClick={handleAddLanguage}
                        className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors"
                    >
                        <Plus size={14} /> {t('form.skills.addLanguage')}
                    </button>
                </div>

                {languages.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
                        <p className="text-slate-400 text-sm mb-3">{t('form.skills.noLanguages')}</p>
                        <button onClick={handleAddLanguage} className="text-emerald-600 text-sm font-medium hover:underline">
                            {t('form.skills.addFirstLanguage')}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3">
                        {languages.map(item => (
                            <div key={item.id} className="flex gap-3 bg-white p-3 rounded-lg border border-slate-200 shadow-sm items-center hover:border-emerald-200 transition-colors">
                                <div className="flex-1 grid grid-cols-2 gap-4">
                                    <input
                                        type="text"
                                        value={item.name}
                                        onChange={(e) => handleChangeLanguage(item.id, 'name', e.target.value)}
                                        placeholder={t('form.skills.languagePlaceholder')}
                                        className="bg-transparent border-b border-slate-100 focus:border-emerald-500 outline-none text-sm font-medium text-slate-700 placeholder:text-slate-300 py-1"
                                    />
                                    <input
                                        type="text"
                                        value={item.level}
                                        onChange={(e) => handleChangeLanguage(item.id, 'level', e.target.value)}
                                        placeholder={t('form.skills.levelPlaceholder')}
                                        className="bg-transparent border-b border-slate-100 focus:border-emerald-500 outline-none text-sm text-slate-600 placeholder:text-slate-300 py-1"
                                    />
                                </div>

                                <button
                                    onClick={() => handleRemoveLanguage(item.id)}
                                    className="text-slate-300 hover:text-red-500 transition-colors ml-2 p-1"
                                    title="Remove language"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SkillsForm;
