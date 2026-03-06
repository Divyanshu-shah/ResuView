const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
            index: true,
        },
        // Skill Gap Analysis
        skillGaps: [{
            skill: { type: String },
            resumeLevel: { type: String, enum: ['none', 'beginner', 'intermediate', 'advanced', 'expert'] },
            interviewLevel: { type: String, enum: ['none', 'beginner', 'intermediate', 'advanced', 'expert'] },
            gap: { type: Number, default: 0 }, // negative = claimed higher than demonstrated
            lastAssessed: { type: Date, default: Date.now },
        }],
        // Performance History
        performanceHistory: [{
            date: { type: Date, default: Date.now },
            interviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview' },
            interviewType: { type: String },
            score: { type: Number },
            breakdown: {
                technical: { type: Number, default: 0 },
                communication: { type: Number, default: 0 },
                problemSolving: { type: Number, default: 0 },
            },
        }],
        // Peer Percentile
        percentile: {
            overall: { type: Number, default: 50 },
            technical: { type: Number, default: 50 },
            communication: { type: Number, default: 50 },
            problemSolving: { type: Number, default: 50 },
            lastCalculated: { type: Date, default: Date.now },
        },
        // AI Recommendations
        recommendations: [{
            type: { type: String, enum: ['resume', 'interview', 'skill', 'general'] },
            message: { type: String },
            priority: { type: String, enum: ['low', 'medium', 'high'] },
            completed: { type: Boolean, default: false },
            createdAt: { type: Date, default: Date.now },
        }],
        // Improvement Roadmap
        roadmap: [{
            milestone: { type: String },
            description: { type: String },
            targetDate: { type: Date },
            status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
            relatedSkills: [{ type: String }],
        }],
        // Summary Stats
        totalInterviews: { type: Number, default: 0 },
        averageScore: { type: Number, default: 0 },
        highestScore: { type: Number, default: 0 },
        totalResumes: { type: Number, default: 0 },
        averageAtsScore: { type: Number, default: 0 },
        streakDays: { type: Number, default: 0 },
        lastActiveDate: { type: Date },
        // Voice Analytics Aggregate
        voiceAnalytics: {
            averageWPM: { type: Number, default: 0 },
            averageFillerWords: { type: Number, default: 0 },
            averageConfidence: { type: Number, default: 0 },
            sessionsAnalyzed: { type: Number, default: 0 },
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const Analytics = mongoose.model('Analytics', analyticsSchema);

module.exports = Analytics;
