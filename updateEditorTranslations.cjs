const fs = require('fs');
const path = require('path');

const contextPath = path.join(__dirname, 'src', 'context', 'LanguageContext.jsx');
let content = fs.readFileSync(contextPath, 'utf8');

const additions = {
    en: `        'editor.btn.livePreview': 'Live Preview',
        'editor.btn.linkedin': 'LinkedIn Sync',
        'editor.btn.aiCoach': 'AI Coach',
        'editor.btn.aiImport': 'AI Import',
        'editor.btn.templates': 'Templates',
        'editor.btn.exportPdf': 'Export PDF',
        'editor.tab.personal': 'Personal',
        'editor.tab.experience': 'Experience',
        'editor.tab.education': 'Education',
        'editor.tab.skills': 'Skills',
        'editor.tab.html': '</> HTML'`,
    es: `        'editor.btn.livePreview': 'Vista Previa en Vivo',
        'editor.btn.linkedin': 'LinkedIn',
        'editor.btn.aiCoach': 'Coach IA',
        'editor.btn.aiImport': 'Importar IA',
        'editor.btn.templates': 'Plantillas',
        'editor.btn.exportPdf': 'Exportar PDF',
        'editor.tab.personal': 'Personal',
        'editor.tab.experience': 'Experiencia',
        'editor.tab.education': 'Educación',
        'editor.tab.skills': 'Habilidades',
        'editor.tab.html': '</> HTML'`,
    it: `        'editor.btn.livePreview': 'Anteprima dal Vivo',
        'editor.btn.linkedin': 'LinkedIn',
        'editor.btn.aiCoach': 'Coach IA',
        'editor.btn.aiImport': 'Importa IA',
        'editor.btn.templates': 'Modelli',
        'editor.btn.exportPdf': 'Esporta PDF',
        'editor.tab.personal': 'Personale',
        'editor.tab.experience': 'Esperienza',
        'editor.tab.education': 'Istruzione',
        'editor.tab.skills': 'Competenze',
        'editor.tab.html': '</> HTML'`,
    fr: `        'editor.btn.livePreview': 'Aperçu en Direct',
        'editor.btn.linkedin': 'LinkedIn',
        'editor.btn.aiCoach': 'Coach IA',
        'editor.btn.aiImport': 'Import IA',
        'editor.btn.templates': 'Modèles',
        'editor.btn.exportPdf': 'Exporter PDF',
        'editor.tab.personal': 'Personnel',
        'editor.tab.experience': 'Expérience',
        'editor.tab.education': 'Éducation',
        'editor.tab.skills': 'Compétences',
        'editor.tab.html': '</> HTML'`,
    pt: `        'editor.btn.livePreview': 'Prévia ao Vivo',
        'editor.btn.linkedin': 'LinkedIn',
        'editor.btn.aiCoach': 'Coach IA',
        'editor.btn.aiImport': 'Importar IA',
        'editor.btn.templates': 'Modelos',
        'editor.btn.exportPdf': 'Exportar PDF',
        'editor.tab.personal': 'Pessoal',
        'editor.tab.experience': 'Experiência',
        'editor.tab.education': 'Educação',
        'editor.tab.skills': 'Habilidades',
        'editor.tab.html': '</> HTML'`,
    de: `        'editor.btn.livePreview': 'Live-Vorschau',
        'editor.btn.linkedin': 'LinkedIn',
        'editor.btn.aiCoach': 'KI-Coach',
        'editor.btn.aiImport': 'KI-Import',
        'editor.btn.templates': 'Vorlagen',
        'editor.btn.exportPdf': 'Als PDF exp.',
        'editor.tab.personal': 'Persönliches',
        'editor.tab.experience': 'Erfahrung',
        'editor.tab.education': 'Bildung',
        'editor.tab.skills': 'Fähigkeiten',
        'editor.tab.html': '</> HTML'`
};

content = content.replace(/'form\.cvTitlePlaceholder': '.*?'/g, (match) => {
    if (match.includes('Untitled CV')) return match + ',\n' + additions.en;
    if (match.includes('CV sin título')) return match + ',\n' + additions.es;
    if (match.includes('CV senza titolo')) return match + ',\n' + additions.it;
    if (match.includes('CV sans titre')) return match + ',\n' + additions.fr;
    if (match.includes('CV sem título')) return match + ',\n' + additions.pt;
    if (match.includes('Unbenannter Lebenslauf')) return match + ',\n' + additions.de;
    return match;
});

fs.writeFileSync(contextPath, content);
console.log('LanguageContext.jsx updated with Editor tab/btn translations successfully.');
