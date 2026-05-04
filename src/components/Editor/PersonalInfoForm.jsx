import React, { useState, useEffect } from 'react';
import { Camera, Linkedin, Instagram, Facebook, Eye, EyeOff, Plus, Trash2, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const PersonalInfoForm = ({ data, onChange }) => {
    const { t } = useLanguage();
    // Initialize state carefully to handle legacy data formats immediately
    const [formData, setFormData] = useState(() => {
        const initData = data || {
            fullName: '',
            email: '',
            phone: '',
            address: '',
            summary: '',
            photo: null,
            social: []
        };

        // Immediate normalization for initial render
        // If social is an object (legacy), convert to array NOW
        if (initData.social && !Array.isArray(initData.social)) {
            const normalizedSocial = [];
            if (initData.social.linkedin?.url) normalizedSocial.push({ network: 'LinkedIn', url: initData.social.linkedin.url });
            if (initData.social.instagram?.url) normalizedSocial.push({ network: 'Instagram', url: initData.social.instagram.url });
            if (initData.social.facebook?.url) normalizedSocial.push({ network: 'Facebook', url: initData.social.facebook.url });
            return { ...initData, social: normalizedSocial };
        }

        return initData;
    });

    const [newSocial, setNewSocial] = useState({ network: 'LinkedIn', url: '' });

    const socialNetworks = [
        'LinkedIn', 'GitHub', 'Behance', 'Dribbble', 'Twitter', 'Instagram', 'Facebook', 'Website', 'Portfolio', 'Other'
    ];

    useEffect(() => {
        if (data) {
            let normalizedSocial = [];

            if (Array.isArray(data.social)) {
                normalizedSocial = data.social;
            } else if (data.social && typeof data.social === 'object') {
                // Convert old object format to array
                if (data.social.linkedin?.url) normalizedSocial.push({ network: 'LinkedIn', url: data.social.linkedin.url });
                if (data.social.instagram?.url) normalizedSocial.push({ network: 'Instagram', url: data.social.instagram.url });
                if (data.social.facebook?.url) normalizedSocial.push({ network: 'Facebook', url: data.social.facebook.url });
            }

            setFormData({
                ...data,
                social: normalizedSocial
            });
        }
    }, [data]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        const newData = { ...formData, [name]: value };
        setFormData(newData);
        onChange(newData);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const newData = { ...formData, photo: reader.result };
                setFormData(newData);
                onChange(newData);
            };
            reader.readAsDataURL(file);
        }
    };

    const addSocial = () => {
        if (!newSocial.url) return;

        const updatedSocial = [...(formData.social || []), { ...newSocial }];
        const newData = { ...formData, social: updatedSocial };

        setFormData(newData);
        onChange(newData);
        setNewSocial({ network: 'LinkedIn', url: '' });
    };

    const removeSocial = (index) => {
        const updatedSocial = [...(formData.social || [])];
        updatedSocial.splice(index, 1);
        const newData = { ...formData, social: updatedSocial };
        setFormData(newData);
        onChange(newData);
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <User size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">{t('form.section.profile')}</h2>
            </div>

            {/* Profile Photo Section */}
            <div className="flex flex-col items-center sm:flex-row gap-6 p-6 bg-slate-50 rounded-xl border border-slate-100">
                <div className="relative group">
                    <div className="w-32 h-32 rounded-full bg-white border-4 border-white shadow-md overflow-hidden flex items-center justify-center">
                        {formData.photo ? (
                            <img src={formData.photo} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <Camera className="text-slate-300 w-12 h-12" />
                        )}
                    </div>
                    <label className="absolute bottom-1 right-1 bg-[var(--primary)] text-white p-2 rounded-full cursor-pointer hover:bg-[var(--primary-hover)] transition shadow-sm">
                        <Camera size={16} />
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                </div>
                <div className="text-center sm:text-left">
                    <h3 className="font-semibold text-lg text-slate-800">{t('form.personal.photo')}</h3>
                    <p className="text-sm text-slate-500 max-w-xs">{t('form.personal.photoHelp')}</p>
                </div>
            </div>

            {/* Main Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('form.personal.fullName')}</label>
                    <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full p-3 bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all placeholder:text-slate-300"
                        placeholder={t('form.personal.fullNamePlaceholder')}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('form.personal.jobTitle')}</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title || ''}
                        onChange={handleChange}
                        className="w-full p-3 bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all placeholder:text-slate-300"
                        placeholder={t('form.personal.jobTitlePlaceholder')}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('form.personal.email')}</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full p-3 bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all placeholder:text-slate-300"
                        placeholder={t('form.personal.emailPlaceholder')}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('form.personal.phone')}</label>
                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full p-3 bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all placeholder:text-slate-300"
                        placeholder={t('form.personal.phonePlaceholder')}
                    />
                </div>
                <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('form.personal.address')}</label>
                    <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full p-3 bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all placeholder:text-slate-300"
                        placeholder={t('form.personal.addressPlaceholder')}
                    />
                </div>
                <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('form.personal.summary')}</label>
                    <textarea
                        name="summary"
                        value={formData.summary}
                        onChange={handleChange}
                        rows={4}
                        className="w-full p-3 bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all placeholder:text-slate-300 resize-none"
                        placeholder={t('form.personal.summaryPlaceholder')}
                    />
                </div>
            </div>

            {/* Dynamic Social Media Section */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">{t('form.personal.socialProfiles')}</h3>

                <div className="space-y-3 mb-4">
                    {/* Safe mapping even if social is somehow invalid, though initialization should prevent it */}
                    {Array.isArray(formData.social) && formData.social.map((item, index) => (
                        <div key={index} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-slate-200 shadow-sm animate-fadeIn">
                            <div className="font-semibold text-slate-700 min-w-[80px] text-sm">{item.network}</div>
                            <div className="flex-1 text-sm text-slate-600 truncate">{item.url}</div>
                            <button
                                onClick={() => removeSocial(index)}
                                className="text-red-500 hover:bg-red-50 p-2 rounded-md transition"
                                title="Remove"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    {(!formData.social || !Array.isArray(formData.social) || formData.social.length === 0) && (
                        <div className="text-sm text-slate-400 italic text-center py-4 border border-dashed border-slate-200 rounded-lg">
                            {t('form.personal.noSocial')}
                        </div>
                    )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-end bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <div className="w-full sm:w-1/3 space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">{t('form.personal.network')}</label>
                        <select
                            value={newSocial.network}
                            onChange={(e) => setNewSocial({ ...newSocial, network: e.target.value })}
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
                        >
                            {socialNetworks.map(net => <option key={net} value={net}>{net}</option>)}
                        </select>
                    </div>
                    <div className="w-full sm:flex-1 space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">{t('form.personal.url')}</label>
                        <input
                            type="text"
                            placeholder={t('form.personal.urlPlaceholder')}
                            value={newSocial.url}
                            onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                            className="w-full p-2.5 bg-white border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
                        />
                    </div>
                    <button
                        onClick={addSocial}
                        className="w-full sm:w-auto bg-[var(--primary)] text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-[var(--primary-hover)] transition flex items-center justify-center gap-2"
                    >
                        <Plus size={16} />
                        <span>{t('form.personal.add')}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PersonalInfoForm;
