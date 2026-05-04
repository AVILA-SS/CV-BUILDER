import React from 'react';
import ModernTemplate from './ModernTemplate';
import ClassicTemplate from './ClassicTemplate';
import MinimalTemplate from './MinimalTemplate';
import HtmlTemplateRenderer from './HtmlTemplateRenderer';

const TemplateRenderer = ({ data, templateId, language = 'en' }) => {
    switch (templateId) {
        case 'classic':
            return <ClassicTemplate data={data} language={language} />;
        case 'minimal':
            return <MinimalTemplate data={data} language={language} />;
        case 'custom':
            // Ensure data.customTemplate contains the HTML string
            return <HtmlTemplateRenderer templateString={data.customHtml} data={data} />;
        case 'modern':
        default:
            return <ModernTemplate data={data} language={language} />;
    }
};

export default TemplateRenderer;
