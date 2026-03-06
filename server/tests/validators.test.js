const {
    createInterviewSchema,
    submitAnswerSchema,
    executeCodeSchema,
} = require('../src/validators/interview.validator');
const { createResumeSchema } = require('../src/validators/resume.validator');
const { generateBulletsSchema, extractKeywordsSchema } = require('../src/validators/ai.validator');
const { contactSchema } = require('../src/validators/contact.validator');

describe('Interview Validators', () => {
    describe('createInterviewSchema', () => {
        it('should accept valid interview data', () => {
            const result = createInterviewSchema.safeParse({
                interviewType: 'technical',
                difficulty: 'medium',
                mode: 'text',
            });
            expect(result.success).toBe(true);
        });

        it('should reject invalid interview type', () => {
            const result = createInterviewSchema.safeParse({
                interviewType: 'invalid-type',
            });
            expect(result.success).toBe(false);
        });

        it('should accept empty object (all optional)', () => {
            const result = createInterviewSchema.safeParse({});
            expect(result.success).toBe(true);
        });
    });

    describe('submitAnswerSchema', () => {
        it('should accept valid answer', () => {
            const result = submitAnswerSchema.safeParse({
                questionIndex: 0,
                answer: 'My answer here',
            });
            expect(result.success).toBe(true);
        });

        it('should reject without answer or codeAnswer', () => {
            const result = submitAnswerSchema.safeParse({
                questionIndex: 0,
            });
            expect(result.success).toBe(false);
        });

        it('should accept code answer', () => {
            const result = submitAnswerSchema.safeParse({
                questionIndex: 0,
                codeAnswer: 'function solve() {}',
                language: 'javascript',
                mode: 'code',
            });
            expect(result.success).toBe(true);
        });
    });

    describe('executeCodeSchema', () => {
        it('should accept valid code', () => {
            const result = executeCodeSchema.safeParse({
                code: 'console.log("hello")',
                language: 'javascript',
            });
            expect(result.success).toBe(true);
        });

        it('should reject unsupported language', () => {
            const result = executeCodeSchema.safeParse({
                code: 'print("hello")',
                language: 'brainfuck',
            });
            expect(result.success).toBe(false);
        });
    });
});

describe('Resume Validators', () => {
    describe('createResumeSchema', () => {
        it('should accept valid resume', () => {
            const result = createResumeSchema.safeParse({
                title: 'My Resume',
                sections: {
                    personalInfo: {
                        fullName: 'John Doe',
                        email: 'john@example.com',
                    },
                },
            });
            expect(result.success).toBe(true);
        });

        it('should reject resume without title', () => {
            const result = createResumeSchema.safeParse({});
            expect(result.success).toBe(false);
        });
    });
});

describe('AI Validators', () => {
    describe('generateBulletsSchema', () => {
        it('should accept valid input', () => {
            const result = generateBulletsSchema.safeParse({
                position: 'Software Engineer',
            });
            expect(result.success).toBe(true);
        });

        it('should reject empty position', () => {
            const result = generateBulletsSchema.safeParse({
                position: '',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('extractKeywordsSchema', () => {
        it('should reject short job description', () => {
            const result = extractKeywordsSchema.safeParse({
                jobDescription: 'short',
            });
            expect(result.success).toBe(false);
        });
    });
});

describe('Contact Validator', () => {
    it('should accept valid contact form', () => {
        const result = contactSchema.safeParse({
            name: 'John Doe',
            email: 'john@example.com',
            message: 'Hello, this is a test message.',
        });
        expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
        const result = contactSchema.safeParse({
            name: 'John Doe',
            email: 'not-an-email',
            message: 'Hello, this is a test message.',
        });
        expect(result.success).toBe(false);
    });

    it('should reject short message', () => {
        const result = contactSchema.safeParse({
            name: 'John',
            email: 'john@example.com',
            message: 'Hi',
        });
        expect(result.success).toBe(false);
    });
});
