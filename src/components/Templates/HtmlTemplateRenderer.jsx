import React, { useMemo } from 'react';
import { compileTemplate } from '../../utils/templateEngine';

const HtmlTemplateRenderer = ({ templateString, data }) => {
    const htmlContent = useMemo(() => {
        if (!templateString || !data) return '';
        // If we use an iframe, we don't need to strip tags or scope CSS.
        // The iframe provides a natural sandbox.
        return compileTemplate(templateString, data);
    }, [templateString, data]);

    return (
        <div
            id="cv-template"
            className="bg-white shadow-lg cv-custom-template"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
            style={{
                width: '210mm',
                minHeight: '297mm',
                margin: '0 auto',
                overflow: 'hidden',
                position: 'relative'
            }}
        />
    );
};

export default HtmlTemplateRenderer;
