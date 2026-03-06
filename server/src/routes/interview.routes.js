const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const interviewController = require('../controllers/interview.controller');
const {
    createInterviewSchema,
    submitAnswerSchema,
    hintSchema,
    followUpSchema,
    executeCodeSchema,
} = require('../validators/interview.validator');

// Multer config for voice uploads (in-memory, max 10MB)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ['audio/webm', 'audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/mp4'];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only audio files are allowed'), false);
        }
    },
});

// All interview routes require authentication
router.use(authenticate);

// Interview session management
router.post('/', validate(createInterviewSchema), interviewController.createInterview);
router.get('/', interviewController.getInterviews);
router.get('/:id', interviewController.getInterviewById);
router.delete('/:id', interviewController.deleteInterview);

// Interview flow
router.post('/:id/start', interviewController.startInterview);
router.post('/:id/answer', validate(submitAnswerSchema), interviewController.submitAnswer);
router.post('/:id/complete', interviewController.completeInterview);
router.post('/:id/abandon', interviewController.abandonInterview);

// Hints and follow-ups
router.post('/:id/hint', validate(hintSchema), interviewController.getHint);
router.post('/:id/follow-up', validate(followUpSchema), interviewController.generateFollowUp);

// Code execution
router.post('/:id/execute-code', validate(executeCodeSchema), interviewController.executeCode);

// Transcript and scorecard
router.get('/:id/transcript', interviewController.getTranscript);
router.get('/:id/scorecard', interviewController.getScorecard);

// Voice
router.post('/:id/voice-transcribe', upload.single('audio'), interviewController.transcribeVoice);

// Mock offer letter
router.get('/:id/offer-letter', interviewController.generateOfferLetter);

module.exports = router;
