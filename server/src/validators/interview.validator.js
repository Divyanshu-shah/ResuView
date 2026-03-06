const { z } = require('zod');

const createInterviewSchema = z.object({
    interviewType: z.enum(['dsa', 'technical', 'behavioral', 'system-design', 'hr', 'mixed']).optional(),
    mode: z.enum(['text', 'voice', 'hybrid']).optional(),
    persona: z.enum(['friendly', 'strict', 'faang', 'startup']).optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    resumeId: z.string().optional(),
    title: z.string().max(200, 'Title too long').optional(),
    totalQuestions: z.number().int().min(1).max(20).optional(),
});

const submitAnswerSchema = z.object({
    questionIndex: z.number().int().min(0, 'Invalid question index'),
    answer: z.string().optional(),
    codeAnswer: z.string().optional(),
    language: z.string().optional(),
    timeTaken: z.number().optional(),
    mode: z.enum(['text', 'voice', 'hybrid']).optional(),
}).refine((data) => data.answer || data.codeAnswer, {
    message: 'Either answer or codeAnswer is required',
});

const hintSchema = z.object({
    questionIndex: z.number().int().min(0, 'Invalid question index'),
});

const followUpSchema = z.object({
    questionIndex: z.number().int().min(0, 'Invalid question index'),
});

const executeCodeSchema = z.object({
    code: z.string().min(1, 'Code is required').max(50000, 'Code too long'),
    language: z.enum(['javascript', 'python', 'java', 'cpp', 'c', 'ruby', 'go', 'rust', 'typescript'], {
        errorMap: () => ({ message: 'Unsupported language' }),
    }),
});

module.exports = {
    createInterviewSchema,
    submitAnswerSchema,
    hintSchema,
    followUpSchema,
    executeCodeSchema,
};
