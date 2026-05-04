const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

const options = {
    secrets: ["GEMINI_API_KEY"],
    enforceAppCheck: true // SECURITY: Enforce App Check on all requests
};

const PLAN_LIMITS = {
    'Standard': 1,
    'Plus': 10,
    'Premium': Infinity
};

async function checkUsageLimit(uid) {
    if (!uid) {
        throw new HttpsError('unauthenticated', 'You must be logged in to use AI features.');
    }

    const userRef = db.collection('users').doc(uid);
    const userSnap = await userRef.get();
    let membership = 'Standard';

    if (userSnap.exists) {
        membership = userSnap.data().membership || 'Standard';
    }

    const limit = PLAN_LIMITS[membership] !== undefined ? PLAN_LIMITS[membership] : 1;
    if (limit === Infinity) return { allowed: true, membership }; // Premium is unlimited

    const today = new Date().toISOString().split('T')[0];
    const usageRef = userRef.collection('ai_usage').doc(today);

    return db.runTransaction(async (transaction) => {
        const usageDoc = await transaction.get(usageRef);
        let currentCount = 0;

        if (usageDoc.exists) {
            currentCount = usageDoc.data().count || 0;
        }

        if (currentCount >= limit) {
            throw new HttpsError('resource-exhausted', `You have reached your daily AI usage limit (${limit}) for the ${membership} plan.`);
        }

        transaction.set(usageRef, { count: currentCount + 1 }, { merge: true });
        return { allowed: true, membership };
    });
}

// Helper to get client IP
const getClientIp = (request) => {
    return request.rawRequest.headers['x-forwarded-for']?.split(',')[0] ||
        request.rawRequest.socket.remoteAddress ||
        request.rawRequest.ip ||
        'unknown_ip';
};

exports.createCV = onCall(options, async (request) => {
    const clientIp = getClientIp(request);
    const uid = request.auth?.uid;

    let membership = 'Standard';

    // Get user's membership if logged in
    if (uid) {
        const userSnap = await db.collection('users').doc(uid).get();
        if (userSnap.exists) {
            membership = userSnap.data().membership || 'Standard';
        }
    }

    // Determine limit
    const MAX_FREE = 3;
    const MAX_PLUS = 5;
    let limit = MAX_FREE;

    if (membership === 'Premium') limit = Infinity;
    else if (membership === 'Plus') limit = MAX_PLUS;

    // Check IP usage
    if (limit !== Infinity) {
        const ipRef = db.collection('ip_usage').doc(clientIp);

        await db.runTransaction(async (transaction) => {
            const ipDoc = await transaction.get(ipRef);
            let currentCount = 0;

            if (ipDoc.exists) {
                currentCount = ipDoc.data().cvCount || 0;
            }

            if (currentCount >= limit) {
                if (membership === 'Standard') {
                    throw new HttpsError('resource-exhausted', `You have reached the maximum limit of ${MAX_FREE} CVs per device/IP for free accounts. Please upgrade to Plus or Premium to create more.`);
                } else {
                    throw new HttpsError('resource-exhausted', `You have reached the limit of ${MAX_PLUS} CVs for your Plus plan on this device/IP. Upgrade to Premium for unlimited CVs.`);
                }
            }

            // Increment usage
            transaction.set(ipRef, {
                cvCount: currentCount + 1,
                lastUsed: new Date().toISOString()
            }, { merge: true });
        });
    }

    // Return the initial structure of an empty CV
    return {
        id: crypto.randomUUID ? crypto.randomUUID() : `cv_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        title: 'Untitled CV',
        templateId: 'modern',
        language: 'en',
        personal: {
            fullName: '',
            title: '',
            email: '',
            phone: '',
            address: '',
            summary: '',
            photo: ''
        },
        experience: [],
        education: [],
        skills: [],
        languages: [],
        social: []
    };
});

exports.extractCVData = onCall(options, async (request) => {
    // 1. Check Limits
    await checkUsageLimit(request.auth?.uid);

    // 2. Initialize Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const { fileData, mimeType, textContent } = request.data;

    const promptText = `
You are an expert CV data extraction AI.
Extract the provided CV information into the following precise JSON structure.
IMPORTANT: Return ONLY valid JSON.
Make sure fields like "startDate" and "endDate" are short strings (e.g. "Jan 2020").
Skills rating should be a number from 1 to 5 (default 3).
Language level should be a string (e.g. "Native", "Fluent", "B2").
CRITICAL: DO NOT use any markdown formatting (like **bold** or *italic*) inside the JSON values. Return plain text only.

JSON SCHEMA:
{
  "personal": { "fullName": "", "email": "", "phone": "", "address": "", "summary": "" },
  "experience": [ { "company": "", "title": "", "startDate": "", "endDate": "", "current": false, "description": "" } ],
  "education": [ { "institution": "", "degree": "", "startDate": "", "endDate": "", "description": "" } ],
  "skills": [ { "name": "", "rating": 3 } ],
  "languages": [ { "name": "", "level": "" } ]
}

CV CONTENT:
${textContent ? textContent : 'See attached document.'}
    `.trim();

    const parts = [{ text: promptText }];

    if (fileData && mimeType) {
        parts.push({
            inlineData: {
                mimeType: mimeType,
                data: fileData
            }
        });
    }

    try {
        const result = await model.generateContent(parts);
        const responseText = result.response.text();

        // Optional: Remove possible \`\`\`json \`\`\` markdown code blocks
        let cleanText = responseText.replace(/\`\`\`json/gi, '').replace(/\`\`\`/g, '').trim();

        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Gemini Extraction Error:", error);
        throw new HttpsError('internal', 'Error procesando el CV con Gemini.');
    }
});

exports.analyzeCVSuggestions = onCall(options, async (request) => {
    // 1. Check Limits
    const { membership } = await checkUsageLimit(request.auth?.uid);
    if (membership === 'Standard') {
        throw new HttpsError('permission-denied', 'You need a Plus or Premium plan to use AI Coaching.');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const { cvData } = request.data;

    const promptText = `
You are an expert HR recruiter and career coach. Review the provided CV JSON data.
Identify up to 3 specific areas of improvement (e.g., weak action verbs, lack of metrics, bad spelling, missing key sections).
Return the result in Spanish. Keep it concise, helpful, and encouraging.
Format strictly as an array of strings in JSON. Example: ["Sugerencia 1", "Sugerencia 2"]

CV DATA:
${JSON.stringify(cvData, null, 2)}
    `.trim();

    try {
        const result = await model.generateContent(promptText);
        const responseText = result.response.text();

        // Remove code blocks
        let cleanText = responseText.replace(/\`\`\`json/gi, '').replace(/\`\`\`/g, '').trim();

        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        throw new HttpsError('internal', 'Error analizando el CV con Gemini.');
    }
});

exports.generateCustomTemplate = onCall(options, async (request) => {
    // 1. Check Limits
    const { membership } = await checkUsageLimit(request.auth?.uid);
    if (membership !== 'Premium') {
        throw new HttpsError('permission-denied', 'You need a Premium plan to use the AI Template Designer.');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Use the Pro model for complex coding/design tasks
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

    const { prompt, fileData, mimeType } = request.data;

    const systemInstruction = `
You are an expert Frontend Web Designer.
Your task is to create a SINGLE FILE HTML/CSS CV template using Handlebars syntax based on the user's request, optionally matching an uploaded image.
The output MUST be raw HTML with strict inline CSS. Do NOT use external files or <style> blocks (as they leak globally in the editor).

1. CONTAINER:
   - Use a wrapper div with: width: 210mm; min-height: 297mm; padding: 40px; box-sizing: border-box; margin: 0 auto; background: white; font-family: sans-serif;
   - Ensure it looks just like an A4 page.

2. HANDLEBARS VARIABLES TO USE:
   - Personal Info: {{personal.fullName}}, {{personal.title}}, {{personal.email}}, {{personal.phone}}, {{personal.address}}, {{personal.summary}}, {{personal.photo}}
   - Experience (Array): Use {{#each experience}} ... {{title}}, {{company}}, {{startDate}}, {{endDate}}, {{#if current}}Present{{/if}}, {{description}} ... {{/each}}
   - Education (Array): Use {{#each education}} ... {{degree}}, {{school}}, {{startDate}}, {{endDate}} ... {{/each}}
   - Skills (Array): Use {{#each skills}} ... {{#if this.name}}{{this.name}}{{else}}{{this}}{{/if}} ... {{/each}}
   - Languages (Array): Use {{#each languages}} ... {{name}}, {{level}} ... {{/each}}
   - Social: Use {{#each socialList}} ... {{network}}, {{url}} ... {{/each}}

3. SPECIAL FORMATTING RULES (CRITICAL FOR PDF EXPORT):
   - Multi-language Labels: NEVER, under any circumstance, hardcode title strings. You MUST use exactly these variables for section titles: {{labels.profile}}, {{labels.experience}}, {{labels.education}}, {{labels.skills}}, {{labels.contact}}, {{labels.languages}}.
   - Page Breaking: To prevent text from being cut in half across pages, you MUST wrap critical indivisible blocks (like an entire individual job, a degree, or a section header) with the CSS class \`no-break\`. Furthermore, you MUST apply the class \`experience-item\` to each experience block wrapper, and \`education-item\` to each education block wrapper. Example: \`<div class="experience-item no-break">...</div>\`.
   - Profile Photo: Use a div with background-image for the profile photo to avoid stretching. Example: <div style="width: 120px; height: 120px; border-radius: 50%; background-image: url('{{personal.photo}}'); background-size: cover; background-position: center;"></div>
   - Multi-Page Backgrounds: If the design has a colored sidebar (e.g., a dark left column), DO NOT put the background color on the child div. Instead, apply a \`linear-gradient\` to the main wrapper container to paint the columns infinitely downward. Example: \`background: linear-gradient(to right, #0f172a 0%, #0f172a 33.3%, #ffffff 33.3%, #ffffff 100%);\`
   - Output Format: Return ONLY the HTML code wrapped in \`\`\`html and \`\`\` blocks. No introductory text. No explanations.
`.trim();

    const parts = [
        { text: systemInstruction },
        { text: "USER REQUEST:\n" + (prompt || "Create a beautiful, modern CV template.") }
    ];

    if (fileData && mimeType) {
        parts.push({
            inlineData: {
                mimeType: mimeType,
                data: fileData
            }
        });
    }

    try {
        const result = await model.generateContent(parts);
        const responseText = result.response.text();

        // Remove possible html markdown blocks
        let cleanText = responseText.replace(/\`\`\`html/gi, '').replace(/\`\`\`/g, '').trim();

        return { html: cleanText };
    } catch (error) {
        console.error("Gemini Template Generation Error:", error);
        throw new HttpsError('internal', 'Error generando la plantilla con Gemini.');
    }
});

// Sync Stripe Subscription to Root User Document
// This ensures that our backend `checkUsageLimit` knows the user's current membership
exports.syncSubscriptionMembership = onDocumentWritten('users/{uid}/subscriptions/{subId}', async (event) => {
    const { uid } = event.params;

    // Query all active/trialing subscriptions for this user
    const subsRef = db.collection('users').doc(uid).collection('subscriptions');
    const snapshot = await subsRef.where('status', 'in', ['trialing', 'active']).get();

    let newMembership = 'Standard';

    if (!snapshot.empty) {
        let hasPremium = false;
        let hasPlus = false;

        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            const role = data.role ? data.role.toLowerCase() : null;

            if (role === 'premium') hasPremium = true;
            else if (role === 'plus') hasPlus = true;
            else {
                // If stripe role wasn't explicitly set in the extension config, 
                // we'll assume Premium to be safe, or you could check price IDs here.
                hasPremium = true;
            }
        });

        if (hasPremium) newMembership = 'Premium';
        else if (hasPlus) newMembership = 'Plus';
    }

    // Re-sync to the root document
    const userRef = db.collection('users').doc(uid);
    await userRef.set({ membership: newMembership }, { merge: true });

    console.log(`Sync complete for user ${uid}, updated membership: ${newMembership}`);
});

exports.tailorCV = onCall(options, async (request) => {
    // 1. Check Limits (Premium Only)
    const { membership } = await checkUsageLimit(request.auth?.uid);
    if (membership !== 'Premium') {
        throw new HttpsError('permission-denied', 'You need a Premium plan to use AI Tailoring.');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const { cvData, jobDescription } = request.data;

    const promptText = `
You are an expert career coach and CV writer.
I will provide you my current CV (in JSON) and a Target Job Description.
I want you to rewrite my "summary" and "description" fields within the "experience" array to better match the keywords and requirements of the Job Description without lying.
Return a partial CV JSON object containing ONLY the updated "personal.summary" and the updated "experience" array.
Format strictly as JSON.
CRITICAL: DO NOT use any markdown formatting (like **bold** or *italic*) inside the JSON values. Return plain text only.

TARGET JOB DESCRIPTION:
${jobDescription}

CURRENT CV DATA:
${JSON.stringify(cvData, null, 2)}
    `.trim();

    try {
        const result = await model.generateContent(promptText);
        let cleanText = result.response.text().replace(/\`\`\`json/gi, '').replace(/\`\`\`/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Gemini Tailoring Error:", error);
        throw new HttpsError('internal', 'Error tailoring CV with Gemini.');
    }
});

exports.generateCoverLetter = onCall(options, async (request) => {
    // 1. Check Limits (Premium Only)
    const { membership } = await checkUsageLimit(request.auth?.uid);
    if (membership !== 'Premium') {
        throw new HttpsError('permission-denied', 'You need a Premium plan to use the AI Cover Letter Generator.');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const { cvData, targetRole, targetCompany } = request.data;

    const promptText = `
You are an expert career coach.
Write a professional, persuasive, and tailored cover letter for the role of "${targetRole}" at "${targetCompany}" based on my CV data.
Do not include placeholders like "[Your Address]" or the date if they are not relevant, just format it nicely. It should be 3-4 paragraphs.
Output ONLY the letter text.

MY CV DATA:
${JSON.stringify(cvData, null, 2)}
    `.trim();

    try {
        const result = await model.generateContent(promptText);
        return { letter: result.response.text().trim() };
    } catch (error) {
        console.error("Gemini Cover Letter Error:", error);
        throw new HttpsError('internal', 'Error generating Cover Letter with Gemini.');
    }
});

exports.scoreCV = onCall(options, async (request) => {
    // 1. Check Limits (Premium Only)
    const { membership } = await checkUsageLimit(request.auth?.uid);
    if (membership !== 'Premium') {
        throw new HttpsError('permission-denied', 'You need a Premium plan to use AI CV Score.');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const { cvData } = request.data;

    const promptText = `
You are an ATS (Applicant Tracking System) simulator and expert recruiter.
Analyze the following JSON CV data. Calculate a score from 1 to 100 based on impact, action verbs, metrics, and standard CV best practices.
Provide a short summary (1-2 sentences), a list of 2-3 specific strengths, and a list of 2-3 specific improvements.
Return ONLY valid JSON matching this schema:
{
  "score": 85,
  "summary": "...",
  "strengths": ["...", "..."],
  "improvements": ["...", "..."]
}

CV DATA:
${JSON.stringify(cvData, null, 2)}
    `.trim();

    try {
        const result = await model.generateContent(promptText);
        let cleanText = result.response.text().replace(/\`\`\`json/gi, '').replace(/\`\`\`/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Gemini Score Error:", error);
        throw new HttpsError('internal', 'Error computing CV score with Gemini.');
    }
});
