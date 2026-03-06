const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const aiService = require('../services/ai.service');

// AI-powered resume bullet point generation
const generateBullets = catchAsync(async (req, res) => {
    const { position, company, description } = req.body;
    if (!position) throw ApiError.badRequest('Position is required');

    const bullets = await aiService.generateBullets(position, company, description);

    ApiResponse.success(res, { bullets, aiPowered: aiService.isConfigured() }, 'Bullet points generated');
});

// AI-powered professional summary
const generateSummary = catchAsync(async (req, res) => {
    const { name, title, experience, skills } = req.body;

    const summary = await aiService.generateSummary(name, title, experience, skills);

    ApiResponse.success(res, { summary, aiPowered: aiService.isConfigured() }, 'Summary generated');
});

// AI-powered resume improvement suggestions
const improveResume = catchAsync(async (req, res) => {
    const { sections } = req.body;
    if (!sections) throw ApiError.badRequest('Resume sections are required');

    // Rule-based suggestions (always available)
    const suggestions = [];
    const pi = sections.personalInfo || {};
    if (!pi.summary || pi.summary.length < 50) suggestions.push({ section: 'summary', message: 'Add a detailed professional summary (100+ words recommended)', priority: 'high' });
    if (!pi.linkedin) suggestions.push({ section: 'personalInfo', message: 'Add your LinkedIn profile URL', priority: 'medium' });
    if (!(sections.experience?.length > 0)) suggestions.push({ section: 'experience', message: 'Add at least one work experience entry', priority: 'high' });
    if (!(sections.skills?.length > 0)) suggestions.push({ section: 'skills', message: 'Add a skills section with categorized skills', priority: 'high' });
    if (!(sections.projects?.length > 0)) suggestions.push({ section: 'projects', message: 'Add projects to showcase your technical abilities', priority: 'medium' });
    if (!(sections.education?.length > 0)) suggestions.push({ section: 'education', message: 'Add your education background', priority: 'medium' });

    // AI-enhanced suggestions if available
    if (aiService.isConfigured()) {
        try {
            const aiPrompt = `You are an expert resume reviewer. Respond in valid JSON only.\n\nReview this resume and provide 3-5 specific improvement suggestions. Resume sections: ${JSON.stringify(sections).substring(0, 2000)}\n\nReturn ONLY: { "suggestions": [{ "section": "...", "message": "...", "priority": "high|medium|low" }] }`;
            const aiResult = await aiService.chatCompletion(
                aiPrompt,
                { temperature: 0.5, maxTokens: 500, json: true }
            );
            if (aiResult) {
                const parsed = JSON.parse(aiResult);
                suggestions.push(...(parsed.suggestions || []));
            }
        } catch { /* keep rule-based suggestions */ }
    }

    suggestions.push({ section: 'general', message: 'Use action verbs at the start of each bullet point', priority: 'medium' });
    suggestions.push({ section: 'general', message: 'Include quantifiable achievements (numbers, percentages)', priority: 'high' });

    ApiResponse.success(res, { suggestions, count: suggestions.length, aiPowered: aiService.isConfigured() }, 'Improvement suggestions generated');
});

// Extract keywords from job description
const extractKeywords = catchAsync(async (req, res) => {
    const { jobDescription } = req.body;
    if (!jobDescription) throw ApiError.badRequest('Job description is required');

    const keywords = await aiService.extractKeywords(jobDescription);

    ApiResponse.success(res, { keywords, aiPowered: aiService.isConfigured() }, 'Keywords extracted');
});

// Generate interview questions
const generateQuestions = catchAsync(async (req, res) => {
    const { type, difficulty, skills, resumeContext } = req.body;
    if (!type) throw ApiError.badRequest('Interview type is required');

    // Try AI first
    const aiQuestions = await aiService.generateQuestions(type, difficulty, skills, resumeContext);

    if (aiQuestions && aiQuestions.length > 0) {
        return ApiResponse.success(res, { questions: aiQuestions, aiPowered: true }, 'Questions generated');
    }

    // Fallback to static question bank
    const questionBanks = {
        dsa: [
            'Implement a function to find two numbers in an array that add up to a target sum.',
            'Design an algorithm to detect a cycle in a linked list.',
            'Implement a binary search tree with insert, delete, and search operations.',
        ],
        technical: [
            'Explain the event loop in Node.js and how it handles asynchronous operations.',
            'What are the SOLID principles? Give examples of each.',
            'Describe the differences between REST and GraphQL APIs.',
        ],
        behavioral: [
            'Tell me about a time you disagreed with a teammate. How did you resolve it?',
            'Describe a situation where you had to learn a new technology quickly.',
            'How do you handle working under pressure with tight deadlines?',
        ],
        'system-design': [
            'Design a scalable notification system for a social media platform.',
            'How would you design a file storage service like Dropbox?',
            'Design an e-commerce checkout system that handles high traffic.',
        ],
        hr: [
            'What motivates you in your career?',
            'How do you handle constructive criticism?',
            'What are your long-term career goals?',
        ],
    };

    const questions = (questionBanks[type] || questionBanks.technical).map((q, i) => ({
        question: q, type, difficulty: difficulty || 'medium', index: i,
    }));

    ApiResponse.success(res, { questions, aiPowered: false }, 'Questions generated');
});

// Evaluate interview answer
const evaluateAnswer = catchAsync(async (req, res) => {
    const { question, answer, type } = req.body;
    if (!question || !answer) throw ApiError.badRequest('Question and answer are required');

    // Try AI evaluation
    const aiEval = await aiService.evaluateAnswer(question, answer, type);

    if (aiEval) {
        return ApiResponse.success(res, { ...aiEval, aiPowered: true }, 'Answer evaluated');
    }

    // Fallback heuristic
    const len = answer.length;
    let score = Math.min(100, Math.max(10, Math.round(len / 5)));
    if (answer.toLowerCase().includes('example')) score = Math.min(100, score + 10);
    if (answer.includes('\n') || answer.includes('1.')) score = Math.min(100, score + 10);
    const techTerms = ['algorithm', 'complexity', 'function', 'class', 'database', 'api', 'server', 'component', 'optimize', 'performance', 'scalable', 'architecture'];
    const techCount = techTerms.filter(t => answer.toLowerCase().includes(t)).length;
    score = Math.min(100, score + techCount * 5);

    ApiResponse.success(res, {
        score,
        feedback: score >= 70 ? 'Strong answer with good detail.' : score >= 50 ? 'Decent answer. Consider providing more depth and examples.' : 'Consider providing more depth and specific examples.',
        strengths: len > 100 ? ['Detailed response'] : [],
        improvements: len < 100 ? ['Add more specific examples'] : [],
        technicalAccuracy: Math.min(100, score + Math.floor(Math.random() * 10)),
        communicationScore: Math.min(100, score + Math.floor(Math.random() * 15)),
        problemSolvingScore: Math.min(100, score + Math.floor(Math.random() * 12)),
        aiPowered: false,
    }, 'Answer evaluated');
});

// Generate overall interview feedback
const generateFeedback = catchAsync(async (req, res) => {
    const { scores, interviewType, questionsAndAnswers } = req.body;
    if (!scores) throw ApiError.badRequest('Scores are required');

    // Try AI feedback
    const aiFeedback = await aiService.generateFeedback(scores, interviewType, questionsAndAnswers);

    if (aiFeedback) {
        return ApiResponse.success(res, { ...aiFeedback, aiPowered: true });
    }

    // Fallback
    const avg = scores.reduce((a, b) => a + b, 0) / (scores.length || 1);
    const feedback = avg >= 80 ? 'Excellent performance! You are well-prepared.' :
        avg >= 60 ? 'Good performance with room for improvement.' :
            'Focus on strengthening fundamentals. More practice recommended.';

    ApiResponse.success(res, { overallScore: Math.round(avg), feedback, recommendation: avg >= 80 ? 'Ready for real interviews' : 'Continue practicing', aiPowered: false });
});

module.exports = { generateBullets, generateSummary, improveResume, extractKeywords, generateQuestions, evaluateAnswer, generateFeedback };
