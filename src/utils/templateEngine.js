import Handlebars from 'handlebars';
import { translations } from './languages';

// Register helpers
Handlebars.registerHelper('uppercase', function (str) {
    return str ? str.toUpperCase() : '';
});

Handlebars.registerHelper('stars', function (rating) {
    const r = parseInt(rating) || 0;
    const max = 5;
    let stars = '';
    for (let i = 0; i < max; i++) {
        stars += i < r ? '★' : '☆';
    }
    return stars;
});

// Compile function
export const compileTemplate = (templateString, data) => {
    try {
        const lang = data.language || 'en';
        const labels = translations[lang] || translations['en'];

        // TRANSFORM SOCIAL DATA FOR HANDLEBARS
        // Handlebars users expect {{social.linkedin.url}}, but data.social is now an Array.
        // We create a friendly object map for the template.
        let socialMap = {};

        // 1. Try personal.social (new source) or data.social (legacy)
        const rawSocial = data.personal?.social || data.social;

        if (Array.isArray(rawSocial)) {
            rawSocial.forEach(item => {
                if (item.network && item.url) {
                    socialMap[item.network.toLowerCase()] = {
                        url: item.url,
                        visible: true
                    };
                }
            });
        } else if (rawSocial && typeof rawSocial === 'object') {
            // It's already an object (legacy), pass it through but normalise keys if needed
            socialMap = rawSocial;
        }

        const templateData = {
            ...data,
            labels,
            social: socialMap, // Legacy/Convenience Object
            socialList: Array.isArray(rawSocial) ? rawSocial : [] // Array for dynamic iteration
        };

        const template = Handlebars.compile(templateString);
        return template(templateData);
    } catch (error) {
        console.error("Template compilation failed:", error);
        return "<p>Error rendering template</p>";
    }
};
