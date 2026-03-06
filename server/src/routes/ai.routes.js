const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const aiController = require('../controllers/ai.controller');
const {
    generateBulletsSchema,
    generateSummarySchema,
    extractKeywordsSchema,
    generateQuestionsSchema,
    evaluateAnswerSchema,
    generateFeedbackSchema,
    improveResumeSchema,
} = require('../validators/ai.validator');

// All AI routes require authentication + AI rate limiting
router.use(authenticate);
router.use(aiLimiter);

// Resume AI features
router.post('/resume/generate-bullets', validate(generateBulletsSchema), aiController.generateBullets);
router.post('/resume/generate-summary', validate(generateSummarySchema), aiController.generateSummary);
router.post('/resume/improve', validate(improveResumeSchema), aiController.improveResume);
router.post('/resume/extract-keywords', validate(extractKeywordsSchema), aiController.extractKeywords);

// Interview AI features
router.post('/interview/generate-questions', validate(generateQuestionsSchema), aiController.generateQuestions);
router.post('/interview/evaluate-answer', validate(evaluateAnswerSchema), aiController.evaluateAnswer);
router.post('/interview/generate-feedback', validate(generateFeedbackSchema), aiController.generateFeedback);

module.exports = router;
