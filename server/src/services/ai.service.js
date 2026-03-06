const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');
const logger = require('../utils/logger');

// ─── GEMINI CLIENT (lazy-init) ───────────────────────────
let genAI = null;

const getModel = (jsonMode = false) => {
    if (!config.gemini.apiKey) return null;
    if (!genAI) {
        genAI = new GoogleGenerativeAI(config.gemini.apiKey);
    }

    return genAI.getGenerativeModel({
        model: 'gemini-2.0-flash',
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
            ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
    });
};

/**
 * Check whether the Gemini API key is configured
 */
const isConfigured = () => Boolean(config.gemini.apiKey);

/**
 * Generic Gemini completion helper with error handling & fallback
 */
const chatCompletion = async (prompt, { temperature = 0.7, maxTokens = 1024, json = false } = {}) => {
    const model = getModel(json);
    if (!model) return null; // caller handles fallback

    try {
        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
                temperature,
                maxOutputTokens: maxTokens,
                ...(json ? { responseMimeType: 'application/json' } : {}),
            },
        });

        return result.response.text()?.trim() ?? null;
    } catch (error) {
        logger.error(`Gemini API error: ${error.message}`);
        return null; // let caller use fallback
    }
};

// ─── RESUME AI ─────────────────────────────────────

const generateBullets = async (position, company, description) => {
    const prompt = `You are an expert career coach and resume writer. Generate 5 strong, ATS-optimized resume bullet points for a ${position}${company ? ` at ${company}` : ''}.${description ? `\nContext: ${description}` : ''}

Requirements:
- Start each bullet with a strong action verb
- Include quantifiable metrics where possible (%, $, numbers)
- Focus on impact and results
- Keep each bullet 1-2 lines long
- Use industry-relevant keywords

Return ONLY a JSON object: { "bullets": ["bullet1", "bullet2", ...] }`;

    const raw = await chatCompletion(
        `You are a professional resume writer. Respond in valid JSON only.\n\n${prompt}`,
        { temperature: 0.8, maxTokens: 600, json: true }
    );

    if (raw) {
        try { return JSON.parse(raw).bullets; } catch { /* fallback below */ }
    }

    // Fallback
    return [
        `Led development of scalable ${position.toLowerCase()} solutions, improving system performance by 40%`,
        `Collaborated with cross-functional teams to deliver key features on time and under budget`,
        `Implemented best practices and code review processes, reducing bug rate by 30%`,
        `Mentored junior team members, fostering a culture of continuous learning and growth`,
        `Designed and architected solutions handling 10K+ daily active users`,
    ];
};

const generateSummary = async (name, title, experience, skills) => {
    const skillsList = (skills || []).join(', ') || 'software development';
    const prompt = `Write a compelling professional summary (3-4 sentences) for ${name || 'a professional'}, who is a ${title || 'software professional'} with expertise in ${skillsList}.${experience ? ` They have ${experience} years of experience.` : ''} The summary should be ATS-friendly, highlight key strengths, and be written in first person implied (no "I"). Return ONLY a JSON object: { "summary": "..." }`;

    const raw = await chatCompletion(
        `You are an expert resume writer. Respond in valid JSON only.\n\n${prompt}`,
        { temperature: 0.7, maxTokens: 300, json: true }
    );

    if (raw) {
        try { return JSON.parse(raw).summary; } catch { /* fallback */ }
    }

    return `Results-driven ${title || 'professional'} with expertise in ${(skills || ['technology']).slice(0, 3).join(', ')}. Proven track record of delivering high-impact solutions and driving innovation. Strong communicator with a passion for building scalable, user-centric products.`;
};

const extractKeywords = async (jobDescription) => {
    const prompt = `Analyze the following job description and extract the top 20 most important keywords/phrases that an ATS system would scan for. Categorize them as "technical" (hard skills, tools, technologies) or "soft" (soft skills, qualities).

Job Description:
${jobDescription.substring(0, 3000)}

Return ONLY a JSON object: { "keywords": [{ "keyword": "...", "category": "technical|soft", "importance": "high|medium" }] }`;

    const raw = await chatCompletion(
        `You are an ATS expert. Respond in valid JSON only.\n\n${prompt}`,
        { temperature: 0.3, maxTokens: 800, json: true }
    );

    if (raw) {
        try { return JSON.parse(raw).keywords; } catch { /* fallback */ }
    }

    // Fallback: basic word-frequency extraction
    const stopWords = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'out', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'and', 'but', 'or', 'nor', 'not', 'so', 'very', 'just', 'about', 'also', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'than', 'too', 'only', 'own', 'same', 'that', 'this', 'which', 'who', 'whom', 'what', 'when', 'where', 'why', 'how', 'all', 'any', 'every', 'no']);
    const words = jobDescription.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    const freq = {};
    words.filter(w => !stopWords.has(w)).forEach(w => { freq[w] = (freq[w] || 0) + 1; });
    return Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([keyword, count]) => ({ keyword, count, category: 'technical', importance: count > 3 ? 'high' : 'medium' }));
};

// ─── INTERVIEW AI ─────────────────────────────────────

const generateQuestions = async (type, difficulty, skills, resumeContext, totalQuestions = 5) => {
    const count = totalQuestions || 5;
    const isMixed = type === 'mixed';
    const typeInstruction = isMixed
        ? 'mixed interview questions spanning dsa, system-design, behavioral, technical, and hr categories. Each question must have its own specific type from: dsa, system-design, behavioral, technical, hr'
        : `${type} interview questions`;
    const typeField = isMixed
        ? '"type": "<one of: dsa, system-design, behavioral, technical, hr>"'
        : `"type": "${type}"`;

    const prompt = `Generate EXACTLY ${count} unique ${difficulty || 'medium'}-difficulty ${typeInstruction}. You MUST return exactly ${count} questions — no more, no fewer.${skills?.length ? `\nCandidate skills: ${skills.join(', ')}` : ''}${resumeContext ? `\nResume context: ${resumeContext.substring(0, 500)}` : ''}

For DSA questions, include one that requires coding.
For system design, focus on scalable architectures.
For behavioral, use STAR-method prompts.

IMPORTANT: The "questions" array MUST contain exactly ${count} items.
Return ONLY a JSON object: { "questions": [{ "question": "...", ${typeField}, "difficulty": "${difficulty || 'medium'}", "codeRequired": true/false, "timeLimit": 300 }] }`;

    const raw = await chatCompletion(
        `You are a senior technical interviewer. Respond in valid JSON only.\n\n${prompt}`,
        { temperature: 0.8, maxTokens: Math.max(1500, count * 250), json: true }
    );

    if (raw) {
        try { return JSON.parse(raw).questions; } catch { /* fallback */ }
    }
    return null; // caller uses static bank
};

const evaluateAnswer = async (question, answer, type) => {
    const prompt = `You are a senior technical interviewer evaluating a SPOKEN answer from a mock interview.
The answer below was transcribed from the candidate speaking out loud. Evaluate it as a verbal response.

Question: ${question}
Spoken Answer (transcribed): ${answer.substring(0, 2000)}
Interview Type: ${type || 'technical'}

Evaluate based on:
1. Technical accuracy (0-100) — correctness and depth of knowledge
2. Communication clarity (0-100) — how clearly and articulately the candidate expressed ideas verbally. Consider:
   - Sentence structure and flow
   - Whether ideas are explained logically
   - Use of filler words (um, uh, like, basically, you know)
   - Conciseness vs rambling
3. Problem-solving approach (0-100) — structured thinking, methodology
4. Confidence & delivery (0-100) — assertiveness, conviction in the answer
5. Overall score (0-100) — weighted: 35% technical, 30% communication, 20% problem-solving, 15% confidence

Also provide a specific "communicationTip" — one actionable tip for improving their verbal delivery.

Return ONLY a JSON object:
{
  "score": <number>,
  "feedback": "<2-3 sentence feedback focusing on spoken delivery quality>",
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "technicalAccuracy": <number>,
  "communicationScore": <number>,
  "problemSolvingScore": <number>,
  "confidenceScore": <number>,
  "communicationTip": "<one specific actionable tip for better verbal communication>",
  "fillerWordsDetected": ["word1", "word2"]
}`;

    const raw = await chatCompletion(
        `You are an expert interviewer. Be fair but rigorous. Respond in valid JSON only.\n\n${prompt}`,
        { temperature: 0.4, maxTokens: 500, json: true }
    );

    if (raw) {
        try { return JSON.parse(raw); } catch { /* fallback */ }
    }
    return null; // caller uses heuristic
};

const generateFeedback = async (scores, interviewType, questionsAndAnswers) => {
    const avg = scores.reduce((a, b) => a + b, 0) / (scores.length || 1);
    const summary = questionsAndAnswers
        ? questionsAndAnswers.map((qa, i) => `Q${i + 1}: ${qa.question}\nA: ${qa.answer?.substring(0, 200)}\nScore: ${scores[i]}`).join('\n\n')
        : `Scores: ${scores.join(', ')}`;

    const prompt = `You are a career coach. Provide overall interview feedback.

Interview Type: ${interviewType || 'technical'}
Average Score: ${Math.round(avg)}%
${summary}

Return ONLY a JSON object:
{
  "overallScore": ${Math.round(avg)},
  "feedback": "<comprehensive 3-4 sentence feedback>",
  "recommendation": "<one-line recommendation>",
  "topStrength": "<key strength>",
  "topImprovement": "<key area to improve>"
}`;

    const raw = await chatCompletion(
        `You are an expert career coach. Respond in valid JSON only.\n\n${prompt}`,
        { temperature: 0.5, maxTokens: 400, json: true }
    );

    if (raw) {
        try { return JSON.parse(raw); } catch { /* fallback */ }
    }
    return null;
};

// ─── VOICE TRANSCRIPTION (Gemini multimodal) ─────────────────

const transcribeAudio = async (audioBuffer, mimeType = 'audio/webm') => {
    const model = getModel(false);
    if (!model) return null;

    try {
        const audioBase64 = audioBuffer.toString('base64');
        const result = await model.generateContent({
            contents: [{
                role: 'user',
                parts: [
                    { inlineData: { mimeType, data: audioBase64 } },
                    { text: 'Transcribe this audio accurately. Return ONLY the transcribed text, nothing else.' },
                ],
            }],
        });
        return result.response.text()?.trim() || null;
    } catch (error) {
        logger.error(`Audio transcription error: ${error.message}`);
        return null;
    }
};

module.exports = {
    isConfigured,
    chatCompletion,
    generateBullets,
    generateSummary,
    extractKeywords,
    generateQuestions,
    evaluateAnswer,
    generateFeedback,
    transcribeAudio,
};
