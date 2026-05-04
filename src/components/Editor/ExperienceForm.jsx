import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, Briefcase, ArrowUp, ArrowDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useLanguage } from '../../context/LanguageContext';

const ExperienceForm = ({ data, onChange }) => {
    const { t } = useLanguage();
    const [items, setItems] = useState(data || []);

    useEffect(() => {
        setItems(data || []);
    }, [data]);

    const handleChange = (id, field, value) => {
        const newItems = items.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        );
        setItems(newItems);
        onChange(newItems);
    };

    const addItem = () => {
        const newItem = {
            id: uuidv4(),
            company: '',
            title: '',
            startDate: '',
            endDate: '',
            current: false,
            description: ''
        };
        const newItems = [...items, newItem];
        setItems(newItems);
        onChange(newItems);
    };

    const removeItem = (id) => {
        const newItems = items.filter(item => item.id !== id);
        setItems(newItems);
        onChange(newItems);
    };

    const moveItem = (index, direction) => {
        if (index + direction < 0 || index + direction >= items.length) return;
        const newItems = [...items];
        const temp = newItems[index];
        newItems[index] = newItems[index + direction];
        newItems[index + direction] = temp;
        setItems(newItems);
        onChange(newItems);
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                    <Briefcase className="text-indigo-600" size={20} />
                    <span>{t('form.section.experience')}</span>
                </h3>
                <button
                    onClick={addItem}
                    className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors"
                >
                    <Plus size={14} /> <span>{t('form.experience.add')}</span>
                </button>
            </div>

            {items.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
                    <p className="text-slate-400 text-sm mb-3">{t('form.experience.noExp')}</p>
                    <button onClick={addItem} className="text-indigo-600 text-sm font-medium hover:underline">
                        {t('form.experience.addFirst')}
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {items.map((item, index) => (
                        <div key={item.id} className="group bg-white border border-slate-100 rounded-lg p-5 shadow-sm hover:shadow-md transition-all relative">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                <button
                                    onClick={() => moveItem(index, -1)}
                                    disabled={index === 0}
                                    className={`p-1.5 rounded-md transition-colors ${index === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'}`}
                                    title="Move Up"
                                >
                                    <ArrowUp size={16} />
                                </button>
                                <button
                                    onClick={() => moveItem(index, 1)}
                                    disabled={index === items.length - 1}
                                    className={`p-1.5 rounded-md transition-colors ${index === items.length - 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'}`}
                                    title="Move Down"
                                >
                                    <ArrowDown size={16} />
                                </button>
                                <div className="w-px h-4 bg-slate-200 mx-1"></div>
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                    title="Remove Item"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('form.experience.jobTitle')}</label>
                                    <input
                                        type="text"
                                        value={item.title}
                                        onChange={(e) => handleChange(item.id, 'title', e.target.value)}
                                        placeholder={t('form.experience.jobTitlePlaceholder')}
                                        className="w-full p-2 bg-slate-50 border-none rounded focus:ring-1 focus:ring-indigo-500 text-sm font-medium"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('form.experience.company')}</label>
                                    <input
                                        type="text"
                                        value={item.company}
                                        onChange={(e) => handleChange(item.id, 'company', e.target.value)}
                                        placeholder={t('form.experience.companyPlaceholder')}
                                        className="w-full p-2 bg-slate-50 border-none rounded focus:ring-1 focus:ring-indigo-500 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="flex items-center gap-2">
                                    <Calendar size={14} className="text-slate-400" />
                                    <input
                                        type="text"
                                        value={item.startDate}
                                        onChange={(e) => handleChange(item.id, 'startDate', e.target.value)}
                                        placeholder={t('form.experience.startDatePlaceholder')}
                                        className="w-full p-2 bg-slate-50 border-none rounded focus:ring-1 focus:ring-indigo-500 text-sm"
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar size={14} className="text-slate-400" />
                                    {item.current ? (
                                        <div className="w-full p-2 bg-green-50 text-green-700 text-sm rounded font-medium border border-green-100 text-center">
                                            <span>{t('form.experience.present')}</span>
                                        </div>
                                    ) : (
                                        <input
                                            type="text"
                                            value={item.endDate}
                                            onChange={(e) => handleChange(item.id, 'endDate', e.target.value)}
                                            placeholder={t('form.experience.endDatePlaceholder')}
                                            className="w-full p-2 bg-slate-50 border-none rounded focus:ring-1 focus:ring-indigo-500 text-sm"
                                        />
                                    )}
                                </div>
                                <div className="md:col-span-2 flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id={`current-${item.id}`}
                                        checked={item.current || false}
                                        onChange={(e) => handleChange(item.id, 'current', e.target.checked)}
                                        className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 w-4 h-4 cursor-pointer"
                                    />
                                    <label htmlFor={`current-${item.id}`} className="text-xs text-slate-600 cursor-pointer select-none">
                                        <span>{t('form.experience.currentWork')}</span>
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('form.experience.description')}</label>
                                <textarea
                                    value={item.description}
                                    onChange={(e) => handleChange(item.id, 'description', e.target.value)}
                                    rows={3}
                                    placeholder={t('form.experience.descPlaceholder')}
                                    className="w-full p-2 bg-slate-50 border-none rounded focus:ring-1 focus:ring-indigo-500 text-sm resize-none"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ExperienceForm;
