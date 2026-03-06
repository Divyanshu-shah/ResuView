const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const Analytics = require('../models/Analytics');
const logger = require('../utils/logger');
const aiService = require('../services/ai.service');

// ─── SESSION MANAGEMENT ────────────────────────────────────

const createInterview = catchAsync(async (req, res) => {
    const { interviewType, mode, persona, difficulty, resumeId, title, totalQuestions } = req.body;

    const interviewData = {
        userId: req.user._id,
        interviewType: interviewType || 'technical',
        mode: mode || 'text',
        persona: persona || 'friendly',
        difficulty: difficulty || 'medium',
        title: title || `${interviewType || 'Technical'} Interview`,
        totalQuestions: totalQuestions || 5,
        status: 'pending',
    };

    if (resumeId) {
        const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
        if (!resume) {
            throw ApiError.notFound('Resume not found');
        }
        interviewData.resumeId = resumeId;
    }

    const interview = await Interview.create(interviewData);

    ApiResponse.created(res, { interview }, 'Interview session created');
});

const getInterviews = catchAsync(async (req, res) => {
    const { status, type, page = 1, limit = 10 } = req.query;
    const filter = { userId: req.user._id };

    if (status) filter.status = status;
    if (type) filter.interviewType = type;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Interview.countDocuments(filter);

    const interviews = await Interview.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-transcript -answers -evaluations')
        .populate('resumeId', 'title templateType');

    ApiResponse.paginated(
        res,
        { interviews },
        { page: parseInt(page), limit: parseInt(limit), total }
    );
});

const getInterviewById = catchAsync(async (req, res) => {
    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
    }).populate('resumeId', 'title sections');

    if (!interview) {
        throw ApiError.notFound('Interview not found');
    }

    ApiResponse.success(res, { interview });
});

const deleteInterview = catchAsync(async (req, res) => {
    const interview = await Interview.findOneAndDelete({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!interview) {
        throw ApiError.notFound('Interview not found');
    }

    ApiResponse.success(res, null, 'Interview deleted successfully');
});

// ─── INTERVIEW FLOW ────────────────────────────────────

const startInterview = catchAsync(async (req, res) => {
    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
    }).populate('resumeId', 'sections');

    if (!interview) {
        throw ApiError.notFound('Interview not found');
    }

    if (interview.status !== 'pending') {
        throw ApiError.badRequest('Interview has already been started');
    }

    // Generate initial questions — try AI first, fallback to static bank
    let questions;
    const resumeContext = interview.resumeId?.sections
        ? JSON.stringify(interview.resumeId.sections).substring(0, 500)
        : undefined;

    const requestedCount = interview.totalQuestions || 5;

    const aiQuestions = await aiService.generateQuestions(
        interview.interviewType,
        interview.difficulty,
        null,
        resumeContext,
        requestedCount
    );

    if (aiQuestions && aiQuestions.length >= requestedCount) {
        questions = aiQuestions.slice(0, requestedCount).map((q) => ({
            ...q,
            followUp: false,
            parentQuestionIndex: null,
            timeLimit: q.timeLimit || (interview.difficulty === 'hard' ? 600 : interview.difficulty === 'easy' ? 300 : 420),
        }));
    } else if (aiQuestions && aiQuestions.length > 0) {
        // AI returned some but fewer than requested — use what we got
        questions = aiQuestions.map((q) => ({
            ...q,
            followUp: false,
            parentQuestionIndex: null,
            timeLimit: q.timeLimit || (interview.difficulty === 'hard' ? 600 : interview.difficulty === 'easy' ? 300 : 420),
        }));
    } else {
        questions = generateQuestions(
            interview.interviewType,
            interview.difficulty,
            interview.resumeId?.sections,
            requestedCount
        );
    }

    interview.questions = questions;
    interview.status = 'in-progress';
    interview.startedAt = new Date();
    await interview.save();

    // Also include interviewType in the start response for the session page
    ApiResponse.success(res, {
        interview: {
            _id: interview._id,
            interviewType: interview.interviewType,
            difficulty: interview.difficulty,
            persona: interview.persona,
            questions: questions.map((q, i) => ({
                index: i,
                question: q.question,
                type: q.type,
                difficulty: q.difficulty,
                codeRequired: q.codeRequired,
                timeLimit: q.timeLimit,
            })),
            currentQuestion: 0,
            totalQuestions: questions.length,
        },
    }, 'Interview started');
});

const submitAnswer = catchAsync(async (req, res) => {
    const { questionIndex, answer, codeAnswer, language, timeTaken, mode } = req.body;

    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
        status: 'in-progress',
    });

    if (!interview) {
        throw ApiError.notFound('Active interview not found');
    }

    if (questionIndex < 0 || questionIndex >= interview.questions.length) {
        throw ApiError.badRequest('Invalid question index');
    }

    // Store answer
    interview.answers.push({
        questionIndex,
        answer: answer || '',
        codeAnswer: codeAnswer || '',
        language: language || '',
        timeTaken: timeTaken || 0,
        mode: mode || 'text',
    });

    // Add to transcript
    interview.transcript.push(
        {
            role: 'interviewer',
            content: interview.questions[questionIndex].question,
            timestamp: new Date(),
        },
        {
            role: 'candidate',
            content: answer || codeAnswer || '',
            timestamp: new Date(),
        }
    );

    // Evaluate answer — prefer AI, fallback to heuristic
    let evaluation;
    const answerText = answer || codeAnswer || '';
    const aiEval = await aiService.evaluateAnswer(
        interview.questions[questionIndex].question,
        answerText,
        interview.questions[questionIndex].type
    );
    if (aiEval) {
        evaluation = aiEval;
    } else {
        evaluation = evaluateAnswer(
            interview.questions[questionIndex],
            answerText,
            interview.difficulty
        );
    }

    interview.evaluations.push({
        questionIndex,
        ...evaluation,
    });

    await interview.save();

    const isLastQuestion = questionIndex >= interview.questions.length - 1;

    ApiResponse.success(res, {
        evaluation,
        nextQuestion: isLastQuestion ? null : questionIndex + 1,
        isComplete: isLastQuestion,
    }, 'Answer submitted');
});

const completeInterview = catchAsync(async (req, res) => {
    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!interview) {
        throw ApiError.notFound('Interview not found');
    }

    // Calculate final score
    const scoreData = calculateFinalScore(interview);

    interview.finalScore = scoreData.finalScore;
    interview.scoreBreakdown = scoreData.breakdown;
    interview.skillAssessment = scoreData.skillAssessment;
    interview.overallFeedback = scoreData.overallFeedback;
    interview.improvementAreas = scoreData.improvementAreas;
    interview.strongAreas = scoreData.strongAreas;
    interview.status = 'completed';
    interview.completedAt = new Date();
    interview.duration = Math.round((new Date() - interview.startedAt) / 1000);

    await interview.save();

    // Update analytics
    await updateAnalytics(req.user._id, interview);

    ApiResponse.success(res, {
        scorecard: {
            finalScore: interview.finalScore,
            scoreBreakdown: interview.scoreBreakdown,
            skillAssessment: interview.skillAssessment,
            overallFeedback: interview.overallFeedback,
            improvementAreas: interview.improvementAreas,
            strongAreas: interview.strongAreas,
            duration: interview.duration,
            questionsAnswered: interview.answers.length,
            totalQuestions: interview.questions.length,
            offerLetterEligible: interview.offerLetterEligible,
        },
    }, 'Interview completed');
});

const abandonInterview = catchAsync(async (req, res) => {
    const interview = await Interview.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id, status: 'in-progress' },
        { status: 'abandoned', completedAt: new Date() },
        { new: true }
    );

    if (!interview) {
        throw ApiError.notFound('Active interview not found');
    }

    ApiResponse.success(res, null, 'Interview abandoned');
});

// ─── HINTS & FOLLOW-UPS ────────────────────────────────────

const getHint = catchAsync(async (req, res) => {
    const { questionIndex } = req.body;

    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
        status: 'in-progress',
    });

    if (!interview) {
        throw ApiError.notFound('Active interview not found');
    }

    const question = interview.questions[questionIndex];
    if (!question) {
        throw ApiError.badRequest('Invalid question index');
    }

    // Track hint usage
    const existingAnswer = interview.answers.find((a) => a.questionIndex === questionIndex);
    if (existingAnswer) {
        existingAnswer.hintUsed = true;
        existingAnswer.hintCount = (existingAnswer.hintCount || 0) + 1;
    }

    await interview.save();

    // Generate hint based on question type
    const hint = generateHint(question);

    ApiResponse.success(res, { hint, hintPenalty: '5% score reduction per hint' });
});

const generateFollowUp = catchAsync(async (req, res) => {
    const { questionIndex } = req.body;

    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
        status: 'in-progress',
    });

    if (!interview) {
        throw ApiError.notFound('Active interview not found');
    }

    const question = interview.questions[questionIndex];
    const answer = interview.answers.find((a) => a.questionIndex === questionIndex);

    if (!question || !answer) {
        throw ApiError.badRequest('Submit an answer before requesting a follow-up');
    }

    const followUpQuestion = {
        question: `Following up on your answer: Can you explain further about your approach to "${question.question.substring(0, 50)}..."?`,
        type: question.type,
        difficulty: question.difficulty,
        followUp: true,
        parentQuestionIndex: questionIndex,
        codeRequired: false,
        timeLimit: 180,
    };

    interview.questions.push(followUpQuestion);
    await interview.save();

    ApiResponse.success(res, {
        followUpQuestion: {
            index: interview.questions.length - 1,
            ...followUpQuestion,
        },
    });
});

// ─── CODE EXECUTION ────────────────────────────────────

const executeCode = catchAsync(async (req, res) => {
    const { code, language } = req.body;

    if (!code || !language) {
        throw ApiError.badRequest('Code and language are required');
    }

    // Language ID mapping for Judge0
    const languageMap = {
        javascript: 63,
        python: 71,
        java: 62,
        cpp: 54,
        c: 50,
        ruby: 72,
        go: 60,
        rust: 73,
        typescript: 74,
    };

    const languageId = languageMap[language.toLowerCase()];
    if (!languageId) {
        throw ApiError.badRequest(`Unsupported language: ${language}`);
    }

    // For now, return a simulated response
    // In production, this would call the Judge0 API
    ApiResponse.success(res, {
        output: `[Code execution simulated for ${language}]\nCode received (${code.length} chars).\nSet up Judge0 API key for real execution.`,
        status: 'simulated',
        language,
        executionTime: '0.01s',
        memoryUsed: '3.2MB',
    }, 'Code executed');
});

// ─── TRANSCRIPT & SCORECARD ────────────────────────────────────

const getTranscript = catchAsync(async (req, res) => {
    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
    }).select('transcript title interviewType startedAt completedAt');

    if (!interview) {
        throw ApiError.notFound('Interview not found');
    }

    ApiResponse.success(res, {
        transcript: interview.transcript, meta: {
            title: interview.title,
            type: interview.interviewType,
            startedAt: interview.startedAt,
            completedAt: interview.completedAt,
        }
    });
});

const getScorecard = catchAsync(async (req, res) => {
    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
        status: 'completed',
    }).select('finalScore scoreBreakdown skillAssessment overallFeedback improvementAreas strongAreas duration questions answers evaluations voiceMetrics offerLetterEligible');

    if (!interview) {
        throw ApiError.notFound('Completed interview not found');
    }

    ApiResponse.success(res, { scorecard: interview });
});

// ─── VOICE ────────────────────────────────────

const transcribeVoice = catchAsync(async (req, res) => {
    if (!req.file) {
        throw ApiError.badRequest('Audio file is required');
    }

    // Try Gemini audio transcription
    const transcription = await aiService.transcribeAudio(req.file.buffer, req.file.mimetype);

    if (transcription) {
        return ApiResponse.success(res, {
            transcription,
            status: 'success',
            aiPowered: true,
        }, 'Voice transcribed successfully');
    }

    ApiResponse.success(res, {
        transcription: '',
        status: 'unavailable',
        message: 'Configure GEMINI_API_KEY for voice transcription',
        aiPowered: false,
    }, 'Voice transcription unavailable — configure API key');
});

// ─── MOCK OFFER LETTER ────────────────────────────────────

const generateOfferLetter = catchAsync(async (req, res) => {
    const interview = await Interview.findOne({
        _id: req.params.id,
        userId: req.user._id,
        status: 'completed',
    }).populate('resumeId', 'sections');

    if (!interview) {
        throw ApiError.notFound('Completed interview not found');
    }

    if (!interview.offerLetterEligible) {
        throw ApiError.badRequest('Score must be 80% or higher to generate an offer letter');
    }

    const name = interview.resumeId?.sections?.personalInfo?.fullName || req.user.name;
    const interviewType = interview.interviewType;
    const score = interview.finalScore;

    const offerLetter = {
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        candidateName: name,
        position: `${interviewType.charAt(0).toUpperCase() + interviewType.slice(1)} Engineer`,
        company: 'TechCorp Inc. (Mock)',
        score,
        content: `
Dear ${name},

We are pleased to inform you that based on your exceptional performance in the ${interviewType} interview simulation (Score: ${score}/100), we would like to extend this mock offer of employment.

Position: ${interviewType.charAt(0).toUpperCase() + interviewType.slice(1)} Engineer
Type: Full-time
Score Achieved: ${score}%

Your strong performance in the following areas was particularly noted:
${(interview.strongAreas || ['Technical knowledge', 'Problem solving']).map((a) => `• ${a}`).join('\n')}

This mock offer letter is generated to celebrate your achievement and boost your interview confidence. Keep practicing!

Best regards,
ResuView Team
    `.trim(),
    };

    ApiResponse.success(res, { offerLetter }, 'Mock offer letter generated');
});

// ─── HELPER FUNCTIONS ────────────────────────────────────

function generateQuestions(type, difficulty, resumeSections, totalQuestions = 5) {
    // Bank of questions per type
    const questionBank = {
        dsa: [
            { q: 'Explain the difference between a stack and a queue. When would you use each?', code: false },
            { q: 'Implement a function to reverse a linked list.', code: true },
            { q: 'What is the time complexity of binary search? Implement it.', code: true },
            { q: 'Explain the concept of dynamic programming. Give an example.', code: false },
            { q: 'Implement a function to find the longest common subsequence of two strings.', code: true },
        ],
        'system-design': [
            { q: 'Design a URL shortening service like bit.ly. What are the key components?', code: false },
            { q: 'How would you design a real-time chat application for millions of users?', code: false },
            { q: 'Design a notification system that can handle push, email, and SMS notifications.', code: false },
            { q: 'How would you design a rate limiter for an API?', code: false },
            { q: 'Design a distributed cache system. What strategies would you use for cache invalidation?', code: false },
        ],
        behavioral: [
            { q: 'Tell me about a time you had to deal with a difficult team member.', code: false },
            { q: 'Describe a situation where you had to make a decision with incomplete information.', code: false },
            { q: 'Tell me about your biggest technical failure and what you learned from it.', code: false },
            { q: 'How do you prioritize tasks when you have multiple deadlines?', code: false },
            { q: 'Describe a project you are most proud of and why.', code: false },
        ],
        technical: [
            { q: 'Explain the difference between SQL and NoSQL databases. When would you choose one over the other?', code: false },
            { q: 'What is the difference between REST and GraphQL? Pros and cons of each.', code: false },
            { q: 'Explain the concept of microservices architecture. What are its advantages and disadvantages?', code: false },
            { q: 'How does HTTPS work? Explain the TLS handshake process.', code: false },
            { q: 'What is Docker and how does containerization help in software development?', code: false },
        ],
        hr: [
            { q: 'Why are you interested in this role?', code: false },
            { q: 'Where do you see yourself in 5 years?', code: false },
            { q: 'What are your salary expectations?', code: false },
            { q: 'Why are you leaving your current position?', code: false },
            { q: 'What questions do you have for us?', code: false },
        ],
        mixed: [
            { q: 'Explain the concept of closures in JavaScript.', code: true, type: 'technical' },
            { q: 'Tell me about a challenging project you worked on.', code: false, type: 'behavioral' },
            { q: 'Implement a debounce function.', code: true, type: 'dsa' },
            { q: 'How would you design an API rate limiter?', code: false, type: 'system-design' },
            { q: 'Why do you want to work here?', code: false, type: 'hr' },
        ],
    };

    const bank = questionBank[type] || questionBank.technical;
    const difficultyTimeMap = { easy: 300, medium: 420, hard: 600 };

    const numQuestions = totalQuestions || 5;

    // Cycle through the bank to fill the requested number of questions
    const questions = [];
    for (let i = 0; i < numQuestions; i++) {
        const item = bank[i % bank.length];
        questions.push({
            question: item.q,
            type: item.type || type,
            difficulty,
            codeRequired: item.code,
            timeLimit: difficultyTimeMap[difficulty] || 300,
            followUp: false,
            parentQuestionIndex: null,
        });
    }
    return questions;
}

function evaluateAnswer(question, answer, difficulty) {
    if (!answer || answer.trim().length === 0) {
        return {
            questionIndex: 0,
            score: 0,
            feedback: 'No answer provided. Try speaking your response clearly.',
            strengths: [],
            improvements: ['You need to provide a verbal answer to receive feedback.'],
            technicalAccuracy: 0,
            communicationScore: 0,
            problemSolvingScore: 0,
            confidenceScore: 0,
            communicationTip: 'Start by restating the question to organize your thoughts before answering.',
            fillerWordsDetected: [],
        };
    }

    const lowerAnswer = answer.toLowerCase();
    const words = answer.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const sentences = answer.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const sentenceCount = sentences.length;
    const length = answer.length;
    let score = 0;

    // ── Technical content scoring ──
    const techTerms = ['algorithm', 'complexity', 'function', 'class', 'database', 'api', 'server', 'component', 'optimize', 'performance', 'scalable', 'architecture', 'system', 'design', 'pattern', 'framework', 'protocol', 'process', 'method', 'structure'];
    const techCount = techTerms.filter((t) => lowerAnswer.includes(t)).length;
    const techScore = Math.min(100, techCount * 8 + (wordCount > 50 ? 20 : 0));

    // ── Communication scoring (spoken-style analysis) ──
    const fillerWords = ['um', 'uh', 'like', 'basically', 'you know', 'sort of', 'kind of', 'actually', 'literally', 'right', 'so yeah', 'i mean', 'i guess'];
    const detectedFillers = [];
    let fillerCount = 0;
    fillerWords.forEach((fw) => {
        const regex = new RegExp(`\\b${fw}\\b`, 'gi');
        const matches = lowerAnswer.match(regex);
        if (matches) {
            fillerCount += matches.length;
            detectedFillers.push(fw);
        }
    });
    const fillerRatio = wordCount > 0 ? fillerCount / wordCount : 0;
    let commScore = 70;
    if (fillerRatio > 0.1) commScore -= 25;
    else if (fillerRatio > 0.05) commScore -= 15;
    else if (fillerRatio < 0.02) commScore += 15;

    // Sentence length variety (good speakers vary)
    const avgSentenceLen = wordCount / Math.max(sentenceCount, 1);
    if (avgSentenceLen >= 8 && avgSentenceLen <= 25) commScore += 10;
    else if (avgSentenceLen > 40) commScore -= 10;

    // Structured response indicators
    const hasStructure = lowerAnswer.includes('first') || lowerAnswer.includes('second') || lowerAnswer.includes('finally') || lowerAnswer.includes('for example') || lowerAnswer.includes('in my experience');
    if (hasStructure) commScore += 10;

    commScore = Math.min(100, Math.max(0, commScore));

    // ── Problem-solving scoring ──
    const hasApproach = lowerAnswer.includes('approach') || lowerAnswer.includes('solution') || lowerAnswer.includes('step') || lowerAnswer.includes('strategy') || lowerAnswer.includes('method');
    const hasReasoning = lowerAnswer.includes('because') || lowerAnswer.includes('reason') || lowerAnswer.includes('therefore') || lowerAnswer.includes('trade-off') || lowerAnswer.includes('consider');
    let psScore = 50;
    if (hasApproach) psScore += 15;
    if (hasReasoning) psScore += 15;
    if (wordCount > 100) psScore += 10;
    psScore = Math.min(100, Math.max(0, psScore));

    // ── Confidence scoring ──
    const hedgeWords = ['maybe', 'perhaps', 'i think', 'i believe', 'not sure', 'probably', 'possibly', 'i guess'];
    let hedgeCount = 0;
    hedgeWords.forEach((hw) => { if (lowerAnswer.includes(hw)) hedgeCount++; });
    let confScore = 75;
    if (hedgeCount > 3) confScore -= 25;
    else if (hedgeCount > 1) confScore -= 10;
    if (wordCount > 80 && hedgeCount === 0) confScore += 15;
    confScore = Math.min(100, Math.max(0, confScore));

    // ── Overall score (weighted) ──
    score = Math.round(techScore * 0.35 + commScore * 0.30 + psScore * 0.20 + confScore * 0.15);
    if (difficulty === 'easy') score = Math.min(100, score + 10);
    if (difficulty === 'hard') score = Math.max(0, score - 5);
    score = Math.min(100, Math.max(0, score));

    const strengths = [];
    const improvements = [];

    if (wordCount > 80) strengths.push('Thorough verbal response');
    else improvements.push('Elaborate more — aim for at least 60 seconds of speaking');

    if (techCount > 2) strengths.push('Good use of technical terminology');
    else improvements.push('Incorporate more technical terms naturally');

    if (fillerCount === 0) strengths.push('Clean speech — no filler words detected');
    else if (fillerCount <= 2) improvements.push(`Minor filler words detected (${detectedFillers.join(', ')}) — try to minimize them`);
    else improvements.push(`Too many filler words (${detectedFillers.join(', ')}) — pause silently instead`);

    if (hasStructure) strengths.push('Well-organized verbal response');
    else improvements.push('Use signposting words (First, Second, Finally) to structure your response');

    if (hedgeCount === 0 && wordCount > 40) strengths.push('Confident and assertive delivery');
    else if (hedgeCount > 2) improvements.push('Reduce hedging language — speak with more conviction');

    // Communication tip
    let communicationTip = 'Practice the STAR method (Situation, Task, Action, Result) to structure your verbal answers.';
    if (fillerCount > 3) communicationTip = 'Replace filler words with brief pauses. Silence sounds more professional than "um" or "like".';
    else if (!hasStructure) communicationTip = 'Start your answer with "There are X key points..." to give your response a clear structure.';
    else if (wordCount < 40) communicationTip = 'Aim to speak for at least 60-90 seconds. Expand with examples from your experience.';
    else if (hedgeCount > 2) communicationTip = 'Replace phrases like "I think" with definitive statements to sound more confident.';

    return {
        score,
        feedback: score >= 80 ? 'Excellent verbal response! Clear, confident, and well-structured.' : score >= 60 ? 'Good spoken answer. Focus on clarity and reducing hesitations.' : score >= 40 ? 'Decent attempt. Work on structuring your thoughts before speaking.' : 'Needs practice. Try organizing your answer mentally before responding.',
        strengths,
        improvements,
        technicalAccuracy: techScore,
        communicationScore: commScore,
        problemSolvingScore: psScore,
        confidenceScore: confScore,
        communicationTip,
        fillerWordsDetected: detectedFillers,
    };
}

function calculateFinalScore(interview) {
    const evaluations = interview.evaluations || [];

    if (evaluations.length === 0) {
        return {
            finalScore: 0,
            breakdown: {},
            skillAssessment: [],
            overallFeedback: 'No questions were answered.',
            improvementAreas: [],
            strongAreas: [],
        };
    }

    const avgScore = evaluations.reduce((sum, e) => sum + e.score, 0) / evaluations.length;
    const avgTechnical = evaluations.reduce((sum, e) => sum + (e.technicalAccuracy || 0), 0) / evaluations.length;
    const avgComm = evaluations.reduce((sum, e) => sum + (e.communicationScore || 0), 0) / evaluations.length;
    const avgPS = evaluations.reduce((sum, e) => sum + (e.problemSolvingScore || 0), 0) / evaluations.length;

    // Hint penalty
    const hintPenalty = (interview.answers || []).reduce((sum, a) => sum + (a.hintCount || 0) * 5, 0);
    const finalScore = Math.max(0, Math.round(avgScore - hintPenalty));

    const strongAreas = [];
    const improvementAreas = [];

    if (avgTechnical >= 70) strongAreas.push('Technical Knowledge');
    else improvementAreas.push('Technical Knowledge');

    if (avgComm >= 70) strongAreas.push('Communication');
    else improvementAreas.push('Communication');

    if (avgPS >= 70) strongAreas.push('Problem Solving');
    else improvementAreas.push('Problem Solving');

    return {
        finalScore,
        breakdown: {
            technical: Math.round(avgTechnical),
            communication: Math.round(avgComm),
            problemSolving: Math.round(avgPS),
            codeQuality: Math.round(avgScore),
            systemDesign: interview.interviewType === 'system-design' ? Math.round(avgScore) : 0,
            behavioral: interview.interviewType === 'behavioral' ? Math.round(avgScore) : 0,
        },
        skillAssessment: [
            { skill: interview.interviewType, level: finalScore >= 80 ? 'advanced' : finalScore >= 60 ? 'intermediate' : 'beginner', score: finalScore },
        ],
        overallFeedback: finalScore >= 80
            ? 'Outstanding performance! You demonstrated strong skills across the board.'
            : finalScore >= 60
                ? 'Good performance. Focus on the improvement areas to push your score higher.'
                : finalScore >= 40
                    ? 'Decent attempt. Consider more practice in the areas highlighted for improvement.'
                    : 'This area needs significant work. Review fundamentals and practice regularly.',
        improvementAreas,
        strongAreas,
    };
}

async function updateAnalytics(userId, interview) {
    try {
        let analytics = await Analytics.findOne({ userId });

        if (!analytics) {
            analytics = await Analytics.create({ userId });
        }

        // Add performance entry
        analytics.performanceHistory.push({
            date: new Date(),
            interviewId: interview._id,
            interviewType: interview.interviewType,
            score: interview.finalScore,
            breakdown: {
                technical: interview.scoreBreakdown?.technical || 0,
                communication: interview.scoreBreakdown?.communication || 0,
                problemSolving: interview.scoreBreakdown?.problemSolving || 0,
            },
        });

        // Update summary stats
        analytics.totalInterviews += 1;
        const scores = analytics.performanceHistory.map((p) => p.score);
        analytics.averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        analytics.highestScore = Math.max(...scores);
        analytics.lastActiveDate = new Date();

        // Voice analytics
        if (interview.voiceMetrics) {
            const vm = analytics.voiceAnalytics;
            const n = vm.sessionsAnalyzed;
            vm.averageWPM = Math.round(((vm.averageWPM * n) + (interview.voiceMetrics.wordsPerMinute || 0)) / (n + 1));
            vm.averageFillerWords = Math.round(((vm.averageFillerWords * n) + (interview.voiceMetrics.fillerWordsCount || 0)) / (n + 1));
            vm.averageConfidence = Math.round(((vm.averageConfidence * n) + (interview.voiceMetrics.confidenceScore || 0)) / (n + 1));
            vm.sessionsAnalyzed = n + 1;
        }

        await analytics.save();
    } catch (error) {
        logger.error(`Analytics update failed: ${error.message}`);
    }
}

function generateHint(question) {
    const hintMap = {
        dsa: 'Think about the data structure that best fits this problem. Consider time and space complexity trade-offs.',
        'system-design': 'Start with the high-level architecture. Think about scalability, reliability, and the key components.',
        behavioral: 'Use the STAR method: Situation, Task, Action, Result. Be specific about your role.',
        technical: 'Think about the underlying concepts. Consider real-world applications and trade-offs.',
        hr: 'Be honest and authentic. Align your answer with the company values and role requirements.',
    };

    return hintMap[question.type] || 'Think about the fundamental concepts related to this question.';
}

module.exports = {
    createInterview,
    getInterviews,
    getInterviewById,
    deleteInterview,
    startInterview,
    submitAnswer,
    completeInterview,
    abandonInterview,
    getHint,
    generateFollowUp,
    executeCode,
    getTranscript,
    getScorecard,
    transcribeVoice,
    generateOfferLetter,
};
