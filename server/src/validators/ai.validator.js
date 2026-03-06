const { z } = require('zod');

const generateBulletsSchema = z.object({
    position: z.string().min(1, 'Position is required').max(200),
    company: z.string().max(200).optional(),
    description: z.string().max(2000).optional(),
});

const generateSummarySchema = z.object({
    name: z.string().max(100).optional(),
    title: z.string().max(200).optional(),
    experience: z.union([z.string(), z.number()]).optional(),
    skills: z.array(z.string()).optional(),
});

const extractKeywordsSchema = z.object({
    jobDescription: z.string().min(20, 'Job description must be at least 20 characters').max(10000),
});

const generateQuestionsSchema = z.object({
    type: z.enum(['dsa', 'technical', 'behavioral', 'system-design', 'hr', 'mixed']),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    skills: z.array(z.string()).optional(),
    resumeContext: z.string().max(5000).optional(),
});

const evaluateAnswerSchema = z.object({
    question: z.string().min(1, 'Question is required'),
    answer: z.string().min(1, 'Answer is required'),
    type: z.string().optional(),
});

const generateFeedbackSchema = z.object({
    scores: z.array(z.number()).min(1, 'At least one score is required'),
    interviewType: z.string().optional(),
    questionsAndAnswers: z.array(z.object({
        question: z.string(),
        answer: z.string(),
    })).optional(),
});

const improveResumeSchema = z.object({
    sections: z.object({}).passthrough(), // flexible shape
});

module.exports = {
    generateBulletsSchema,
    generateSummarySchema,
    extractKeywordsSchema,
    generateQuestionsSchema,
    evaluateAnswerSchema,
    generateFeedbackSchema,
    improveResumeSchema,
};
