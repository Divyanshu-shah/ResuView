const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    type: {
        type: String,
        enum: ['dsa', 'system-design', 'behavioral', 'technical', 'hr'],
        required: true,
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium',
    },
    expectedAnswer: { type: String, default: '' },
    followUp: { type: Boolean, default: false },
    parentQuestionIndex: { type: Number, default: null },
    codeRequired: { type: Boolean, default: false },
    timeLimit: { type: Number, default: 300 }, // seconds
}, { _id: true });

const answerSchema = new mongoose.Schema({
    questionIndex: { type: Number, required: true },
    answer: { type: String, default: '' },
    codeAnswer: { type: String, default: '' },
    language: { type: String, default: '' },
    codeOutput: { type: String, default: '' },
    timeTaken: { type: Number, default: 0 }, // seconds
    hintUsed: { type: Boolean, default: false },
    hintCount: { type: Number, default: 0 },
    mode: {
        type: String,
        enum: ['text', 'voice', 'hybrid'],
        default: 'text',
    },
    voiceTranscription: { type: String, default: '' },
}, { _id: true });

const evaluationSchema = new mongoose.Schema({
    questionIndex: { type: Number, required: true },
    score: { type: Number, min: 0, max: 100, default: 0 },
    feedback: { type: String, default: '' },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    technicalAccuracy: { type: Number, min: 0, max: 100, default: 0 },
    communicationScore: { type: Number, min: 0, max: 100, default: 0 },
    problemSolvingScore: { type: Number, min: 0, max: 100, default: 0 },
}, { _id: true });

const voiceMetricsSchema = new mongoose.Schema({
    wordsPerMinute: { type: Number, default: 0 },
    fillerWordsCount: { type: Number, default: 0 },
    fillerWords: [{ word: String, count: Number }],
    pauseCount: { type: Number, default: 0 },
    averagePauseDuration: { type: Number, default: 0 }, // seconds
    confidenceScore: { type: Number, min: 0, max: 100, default: 0 },
    totalSpeakingTime: { type: Number, default: 0 }, // seconds
    clarity: { type: Number, min: 0, max: 100, default: 0 },
}, { _id: false });

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        resumeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Resume',
            default: null,
        },
        title: {
            type: String,
            default: 'Interview Session',
            trim: true,
        },
        interviewType: {
            type: String,
            enum: ['dsa', 'system-design', 'behavioral', 'technical', 'hr', 'mixed'],
            required: true,
        },
        mode: {
            type: String,
            enum: ['text', 'voice', 'hybrid'],
            default: 'text',
        },
        persona: {
            type: String,
            enum: ['friendly', 'strict', 'faang', 'startup'],
            default: 'friendly',
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            default: 'medium',
        },
        status: {
            type: String,
            enum: ['pending', 'in-progress', 'completed', 'abandoned'],
            default: 'pending',
        },
        totalQuestions: {
            type: Number,
            default: 5,
            min: 1,
            max: 20,
        },
        questions: [questionSchema],
        answers: [answerSchema],
        evaluations: [evaluationSchema],
        voiceMetrics: voiceMetricsSchema,
        // Scoring
        finalScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0,
        },
        scoreBreakdown: {
            technical: { type: Number, default: 0 },
            communication: { type: Number, default: 0 },
            problemSolving: { type: Number, default: 0 },
            codeQuality: { type: Number, default: 0 },
            systemDesign: { type: Number, default: 0 },
            behavioral: { type: Number, default: 0 },
        },
        skillAssessment: [{
            skill: { type: String },
            level: {
                type: String,
                enum: ['beginner', 'intermediate', 'advanced', 'expert'],
            },
            score: { type: Number, min: 0, max: 100 },
        }],
        // Session info
        duration: { type: Number, default: 0 }, // total duration in seconds
        startedAt: { type: Date },
        completedAt: { type: Date },
        // Transcript
        transcript: [{
            role: { type: String, enum: ['interviewer', 'candidate'] },
            content: { type: String },
            timestamp: { type: Date, default: Date.now },
        }],
        // AI feedback
        overallFeedback: { type: String, default: '' },
        improvementAreas: [{ type: String }],
        strongAreas: [{ type: String }],
        // Mock offer letter eligibility
        offerLetterEligible: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// ─── INDEXES ────────────────────────────────────
interviewSchema.index({ userId: 1, createdAt: -1 });
interviewSchema.index({ userId: 1, interviewType: 1 });
interviewSchema.index({ userId: 1, status: 1 });

// ─── PRE-SAVE HOOK ────────────────────────────────────
interviewSchema.pre('save', function (next) {
    // Mark offer letter eligibility
    if (this.isModified('finalScore') && this.finalScore >= 80) {
        this.offerLetterEligible = true;
    }
    next();
});

const Interview = mongoose.model('Interview', interviewSchema);

module.exports = Interview;
