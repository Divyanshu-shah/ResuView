const mongoose = require('mongoose');

const resumeSectionSchema = new mongoose.Schema({
    personalInfo: {
        fullName: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        location: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        portfolio: { type: String, default: '' },
        github: { type: String, default: '' },
        summary: { type: String, default: '' },
        title: { type: String, default: '' },
    },
    experience: [{
        company: { type: String, default: '' },
        position: { type: String, default: '' },
        location: { type: String, default: '' },
        startDate: { type: String, default: '' },
        endDate: { type: String, default: '' },
        current: { type: Boolean, default: false },
        bullets: [{ type: String }],
        description: { type: String, default: '' },
    }],
    education: [{
        institution: { type: String, default: '' },
        degree: { type: String, default: '' },
        field: { type: String, default: '' },
        startDate: { type: String, default: '' },
        endDate: { type: String, default: '' },
        gpa: { type: String, default: '' },
        achievements: [{ type: String }],
    }],
    skills: [{
        category: { type: String, default: '' },
        items: [{ type: String }],
    }],
    projects: [{
        name: { type: String, default: '' },
        description: { type: String, default: '' },
        technologies: [{ type: String }],
        link: { type: String, default: '' },
        github: { type: String, default: '' },
        bullets: [{ type: String }],
    }],
    certifications: [{
        name: { type: String, default: '' },
        issuer: { type: String, default: '' },
        date: { type: String, default: '' },
        credentialId: { type: String, default: '' },
        url: { type: String, default: '' },
    }],
    customSections: [{
        title: { type: String, default: '' },
        items: [{
            title: { type: String, default: '' },
            subtitle: { type: String, default: '' },
            description: { type: String, default: '' },
            date: { type: String, default: '' },
        }],
    }],
}, { _id: false });

const resumeVersionSchema = new mongoose.Schema({
    versionNumber: { type: Number, required: true },
    sections: resumeSectionSchema,
    atsScore: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    changelog: { type: String, default: '' },
}, { _id: true });

const resumeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: [true, 'Resume title is required'],
            trim: true,
            default: 'Untitled Resume',
        },
        sections: resumeSectionSchema,
        templateType: {
            type: String,
            enum: ['professional', 'modern', 'creative', 'minimal', 'executive', 'technical'],
            default: 'professional',
        },
        atsScore: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
        keywords: {
            extracted: [{ type: String }],
            matched: [{ type: String }],
            missing: [{ type: String }],
        },
        targetJobDescription: {
            type: String,
            default: '',
        },
        versions: [resumeVersionSchema],
        currentVersion: {
            type: Number,
            default: 1,
        },
        isPublic: {
            type: Boolean,
            default: false,
        },
        lastExportedAt: {
            type: Date,
        },
        exportFormat: {
            type: String,
            enum: ['pdf', 'docx', 'json', ''],
            default: '',
        },
        metadata: {
            wordCount: { type: Number, default: 0 },
            lastAIAnalysis: { type: Date },
            improvementSuggestions: [{ type: String }],
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// ─── INDEXES ────────────────────────────────────
resumeSchema.index({ userId: 1, createdAt: -1 });
resumeSchema.index({ userId: 1, templateType: 1 });

const Resume = mongoose.model('Resume', resumeSchema);

module.exports = Resume;
