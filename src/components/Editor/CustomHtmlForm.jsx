import React, { useState, useRef } from 'react';
import { Code, Play, Sparkles, Image as ImageIcon, Send, X, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { generateCustomTemplate } from '../../services/gemini';
import { useNavigate } from 'react-router-dom';

const AI_PROMPT = `Create a SINGLE FILE HTML/CSS CV template using Handlebars syntax.
The output must be raw HTML with strict inline CSS. No external files.

1. CONTAINER:
   - Use a wrapper div with: width: 210mm; min-height: 297mm; padding: 40px; margin: 0 auto; background: white;
   - This ensures it looks like an A4 page.

2. HANDLEBARS VARIABLES TO USE:

   A) Personal Info:
      - {{personal.fullName}}
      - {{personal.title}} (Job Title)
      - {{personal.email}}, {{personal.phone}}, {{personal.address}}
      - {{personal.summary}} (Profile/About text)
      - {{personal.photo}} (Image URL)

   B) Experience (Array):
      Use {{#each experience}} ... {{/each}} loop.
      Inside loop:
      - {{title}}
      - {{company}}
      - {{startDate}} and {{endDate}} (or check {{#if current}}Present{{/if}})
      - {{description}} (use white-space: pre-line css)

   C) Education (Array):
      Use {{#each education}} ... {{/each}} loop.
      Inside loop:
      - {{degree}}
      - {{school}}
      - {{startDate}} - {{endDate}}

   D) Skills (Array of Objects):
      Use {{#each skills}} ... {{/each}} loop.
      Inside loop you might have objects or strings. Best way to render:
      {{#if this.name}}{{this.name}}{{else}}{{this}}{{/if}}

   E) Languages (Array of Objects):
      - Use {{#each languages}} ... {{/each}} loop.
      - Properties: {{name}}, {{level}}
      - Example: <div>{{name}} - {{level}}</div>

   F) Social Media (Array - Recommended):
      - Use {{#each socialList}} ... {{/each}} loop.
      - Inside loop: {{network}} and {{url}}.

4. SPECIAL HELPERS (CRITICAL):

   A) Star Ratings (for Skills):
      - Use '{{ stars rating }}' to render 5-star characters (e.g. ★★★★☆).

   B) Multi-language Labels (for Section Headers):
      - DO NOT hardcode text like "Experience" or "Education".
      - Use {{labels.personal}}, {{labels.experience}}, {{labels.education}}, {{labels.skills}}, {{labels.contact}}, {{labels.profile}}, {{labels.languages}}.

5. CRITICAL PDF RENDERING RULES (MUST FOLLOW):
   
   A) IMAGES (Profile Photo):
      - DO NOT use simple <img> tags for profile photos if you want a perfect circle/cover fit in PDF.
      - USE A DIV with 'background-image' to prevent distortion:
        <div style="width: 120px; height: 120px; border-radius: 50%; background-image: url('{{personal.photo}}'); background-size: cover; background-position: center;"></div>
   
   B) TEXT JUSTIFICATION:
      - For large blocks of text (Profile Summary, Experience Description), ALWAYS use 'text-align: justify;' for a professional look.
   
   C) HEADERS & NAMES:
      - For the Name, use 'word-break: normal;' and 'white-space: normal;' to prevent it from being cut off or split incorrectly.
   
   D) BORDERS:
      - Avoid 'border-bottom' on text elements. Use a separate separator div:
        <div>
           <h3>Title</h3>
           <div style="height: 2px; background: black; margin-top: 5px;"></div>
        </div>

Generate 3 unique design options: Modern, Minimalist, or Creative.`;

const CustomHtmlForm = ({ data, onChange }) => {
  const { subscription } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [html, setHtml] = useState(data || '');
  const [showGuide, setShowGuide] = useState(false);

  // AI Chat State
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const isPremium = subscription === 'Premium';

  const handleChange = (e) => {
    setHtml(e.target.value);
    onChange(e.target.value);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError(t('form.html.errorSize'));
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerateTemplate = async () => {
    if (!prompt.trim() && !imageFile) return;

    setIsGenerating(true);
    setError(null);

    try {
      let fileData = null;
      let mimeType = null;

      if (imageFile) {
        // Convert to base64 removing the data url prefix
        const base64String = imagePreview.split(',')[1];
        fileData = base64String;
        mimeType = imageFile.type;
      }

      const response = await generateCustomTemplate({ prompt, fileData, mimeType });

      if (response && response.html) {
        setHtml(response.html);
        onChange(response.html);
        setPrompt('');
        removeImage();
      } else {
        throw new Error(t('form.html.errorAi'));
      }
    } catch (err) {
      console.error(err);
      setError(t('form.html.errorGen'));
    } finally {
      setIsGenerating(false);
    }
  };

  const loadSample = () => {
    const sample = `
<div style="width: 210mm; min-height: 297mm; padding: 40px; background-color: white; font-family: 'Helvetica', 'Arial', sans-serif; color: #333; box-sizing: border-box; overflow: hidden; margin: 0 auto; line-height: 1.5;">
  <!-- Header -->
  <header style="border-bottom: 3px solid #333; padding-bottom: 20px; margin-bottom: 30px; display: flex; align-items: center; gap: 30px;">
    {{#if personal.photo}}
      <!-- PDF-Safe Image Technique -->
      <div style="width: 120px; height: 120px; border-radius: 50%; background-image: url('{{personal.photo}}'); background-size: cover; background-position: center; border: 4px solid #333; flex-shrink: 0;"></div>
    {{/if}}
    <div style="flex: 1;">
      <h1 style="font-size: 32px; margin: 0; text-transform: uppercase; letter-spacing: 2px; word-break: normal;">{{personal.fullName}}</h1>
      <p style="font-size: 18px; margin: 5px 0; color: #666; font-weight: bold;">{{personal.title}}</p>
      <div style="font-size: 12px; margin-top: 10px; display: flex; gap: 15px; flex-wrap: wrap;">
        {{#if personal.email}}<span>✉ {{personal.email}}</span>{{/if}}
        {{#if personal.phone}}<span>📞 {{personal.phone}}</span>{{/if}}
      </div>
    </div>
  </header>
  <!-- More content... -->
</div>`;
    setHtml(sample);
    onChange(sample);
  };

  return (
    <div className="space-y-4">

      {/* AI Premium Chat Interface */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="text-indigo-600" size={20} />
          <h3 className="font-bold text-indigo-900 text-lg">{t('form.html.aiTitle')}</h3>
          {!isPremium && (
            <span className="ml-auto flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-bold">
              <Lock size={12} /> {t('form.html.premium')}
            </span>
          )}
        </div>

        {isPremium ? (
          <div className="space-y-3">
            <p className="text-sm text-indigo-800">{t('form.html.aiDesc')}</p>

            {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

            <div className="flex flex-col gap-3 bg-white p-3 rounded-lg border border-indigo-100 shadow-inner">
              {imagePreview && (
                <div className="relative w-max">
                  <img src={imagePreview} alt="Preview" className="h-20 w-auto rounded border" />
                  <button onClick={removeImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600">
                    <X size={12} />
                  </button>
                </div>
              )}
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('form.html.aiPlaceholder')}
                className="w-full text-sm outline-none resize-none bg-transparent"
                rows="2"
              />
              <div className="flex justify-between items-center pt-2 border-t border-indigo-50">
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-indigo-500 hover:text-indigo-700 flex items-center gap-1 text-sm font-medium transition-colors"
                  >
                    <ImageIcon size={16} /> {t('form.html.addImage')}
                  </button>
                </div>
                <button
                  onClick={handleGenerateTemplate}
                  disabled={isGenerating || (!prompt && !imageFile)}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 transition-colors shadow"
                >
                  {isGenerating ? <><Loader2 size={16} className="animate-spin" /> {t('form.html.generating')}</> : <><Send size={16} /> {t('form.html.generate')}</>}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-4 text-center">
            <p className="text-sm text-indigo-800 mb-3">{t('form.html.upgradeDesc')}</p>
            <button
              onClick={() => navigate('/?action=upgrade')}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              {t('form.html.upgradeBtn')}
            </button>
          </div>
        )}
      </div>

      {/* Manual Code Editor */}
      <div className="flex flex-wrap justify-between items-center gap-2 mt-6">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Code size={20} />
          {t('form.html.editorTitle')}
        </h3>
        <div className="flex gap-2">
          <button onClick={() => setShowGuide(!showGuide)} className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-3 py-1.5 rounded text-xs font-medium transition-colors">
            {showGuide ? t('form.html.hideGuide') : t('form.html.guideManual')}
          </button>
          <button onClick={loadSample} className="bg-slate-100 text-slate-700 hover:bg-slate-200 px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1 transition-colors">
            <Play size={12} /> {t('form.html.loadSample')}
          </button>
        </div>
      </div>

      {showGuide && (
        <div className="bg-slate-800 text-slate-200 p-6 rounded-lg text-sm space-y-6 animate-in fade-in slide-in-from-top-2 max-h-[500px] overflow-y-auto no-scrollbar border border-slate-700">
          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-bold text-white text-lg">{t('form.html.manualPrompt')}</h4>
            </div>
            <p className="mb-3 text-slate-400">{t('form.html.manualDesc')}</p>

            <div className="bg-black/80 p-4 rounded-lg font-mono text-xs text-green-400 whitespace-pre-wrap select-all cursor-text border border-slate-700 shadow-inner">
              {AI_PROMPT}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-[var(--text-muted)]">
        {t('form.html.helperText1')}<code>{`{ { personal.fullName } }`}</code>{t('form.html.helperText2')}<code>style="color: red;"</code>).
      </p>

      <textarea
        value={html}
        onChange={handleChange}
        className="w-full h-96 p-4 font-mono text-sm border rounded bg-slate-900 text-slate-100 focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none"
        placeholder="<div>Hola {{personal.fullName}}</div>"
        spellCheck="false"
      />
    </div>
  );
};

export default CustomHtmlForm;
