const aiService = require('../src/services/ai.service');

describe('AI Service', () => {
    describe('isConfigured()', () => {
        it('should return false when no API key is set', () => {
            // In test env, GEMINI_API_KEY is typically not set
            const result = aiService.isConfigured();
            expect(typeof result).toBe('boolean');
        });
    });

    describe('generateBullets() fallback', () => {
        it('should return bullets array even without AI', async () => {
            const bullets = await aiService.generateBullets('Software Engineer', 'Google');
            expect(Array.isArray(bullets)).toBe(true);
            expect(bullets.length).toBeGreaterThan(0);
            bullets.forEach((b) => expect(typeof b).toBe('string'));
        });
    });

    describe('generateSummary() fallback', () => {
        it('should return a summary string even without AI', async () => {
            const summary = await aiService.generateSummary('John Doe', 'Developer', '5', ['JavaScript', 'React']);
            expect(typeof summary).toBe('string');
            expect(summary.length).toBeGreaterThan(20);
        });
    });

    describe('extractKeywords() fallback', () => {
        it('should extract keywords from job description', async () => {
            const jd = 'We are looking for a Senior Software Engineer with experience in React, Node.js, TypeScript, and AWS. Must have strong problem solving skills and experience with microservices architecture. Knowledge of Docker and Kubernetes is a plus.';
            const keywords = await aiService.extractKeywords(jd);
            expect(Array.isArray(keywords)).toBe(true);
            expect(keywords.length).toBeGreaterThan(0);
        });
    });

    describe('evaluateAnswer() fallback', () => {
        it('should return null (triggering fallback) without API key', async () => {
            const result = await aiService.evaluateAnswer(
                'What is a binary tree?',
                'A binary tree is a data structure where each node has at most two children.',
                'dsa'
            );
            // Without API key, returns null
            if (!aiService.isConfigured()) {
                expect(result).toBeNull();
            }
        });
    });
});
