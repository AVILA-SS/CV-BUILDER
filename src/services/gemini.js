import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

export const extractCVData = async ({ fileData, mimeType, textContent }) => {
    const extractFunc = httpsCallable(functions, 'extractCVData');

    try {
        const result = await extractFunc({ fileData, mimeType, textContent });
        return result.data;
    } catch (error) {
        console.error("Gemini Extraction Error:", error);
        throw error;
    }
};

export const generateCustomTemplate = async ({ prompt, fileData, mimeType }) => {
    const generateFunc = httpsCallable(functions, 'generateCustomTemplate');

    try {
        const result = await generateFunc({ prompt, fileData, mimeType });
        return result.data;
    } catch (error) {
        console.error("Gemini Template Generation Error:", error);
        throw error;
    }
};

export const analyzeCVSuggestions = async ({ cvData }) => {
    const analyzeFunc = httpsCallable(functions, 'analyzeCVSuggestions');

    try {
        const result = await analyzeFunc({ cvData });
        return result.data;
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        throw error;
    }
};

export const tailorCV = async ({ cvData, jobDescription }) => {
    const tailorFunc = httpsCallable(functions, 'tailorCV');

    try {
        const result = await tailorFunc({ cvData, jobDescription });
        return result.data;
    } catch (error) {
        console.error("Gemini Tailor Error:", error);
        throw error;
    }
};

export const generateCoverLetter = async ({ cvData, targetRole, targetCompany }) => {
    const generateLetterFunc = httpsCallable(functions, 'generateCoverLetter');

    try {
        const result = await generateLetterFunc({ cvData, targetRole, targetCompany });
        return result.data;
    } catch (error) {
        console.error("Gemini Cover Letter Error:", error);
        throw error;
    }
};

export const scoreCV = async ({ cvData }) => {
    const scoreFunc = httpsCallable(functions, 'scoreCV');

    try {
        const result = await scoreFunc({ cvData });
        return result.data;
    } catch (error) {
        console.error("Gemini Score Error:", error);
        throw error;
    }
};
