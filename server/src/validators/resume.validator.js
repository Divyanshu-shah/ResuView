const { z } = require('zod');

// Helper: relaxed URL/string validator — accepts full URLs, partial URLs, or empty strings
const optionalUrlOrString = z.string().optional().or(z.literal(''));

// Helper: accept both a string (comma-separated) and an array of strings
const stringOrArray = z.union([
    z.array(z.string()),
    z.string().transform((s) => s.split(',').map(i => i.trim()).filter(Boolean)),
]).optional();

const createResumeSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
    templateType: z.string().optional(),
    targetRole: z.string().max(200).optional(),
    sections: z.object({
        personalInfo: z.object({
            fullName: z.string().optional(),
            email: z.string().email('Invalid email').optional().or(z.literal('')),
            phone: z.string().optional(),
            location: z.string().optional(),
            linkedin: optionalUrlOrString,
            github: optionalUrlOrString,
            portfolio: optionalUrlOrString,
            summary: z.string().max(2000, 'Summary too long').optional(),
        }).passthrough().optional(),
        experience: z.array(z.object({
            company: z.string().optional(),
            position: z.string().optional(),
            startDate: z.string().optional(),
            endDate: z.string().optional(),
            current: z.boolean().optional(),
            location: z.string().optional(),
            description: z.string().optional(),
            highlights: z.union([
                z.array(z.string()),
                z.string(),
            ]).optional(),
            bullets: z.union([
                z.array(z.string()),
                z.string().transform((s) => s.split('\n').map(b => b.replace(/^[•\-]\s*/, '').trim()).filter(Boolean)),
            ]).optional(),
        }).passthrough()).optional(),
        education: z.array(z.object({
            institution: z.string().optional(),
            degree: z.string().optional(),
            field: z.string().optional(),
            startDate: z.string().optional(),
            endDate: z.string().optional(),
            gpa: z.string().optional(),
        }).passthrough()).optional(),
        skills: z.array(z.object({
            category: z.string().optional(),
            items: stringOrArray,
        }).passthrough()).optional(),
        projects: z.array(z.object({
            name: z.string().optional(),
            description: z.string().optional(),
            technologies: stringOrArray,
            url: optionalUrlOrString,
            link: z.string().optional(),
        }).passthrough()).optional(),
        certifications: z.array(z.object({
            name: z.string().optional(),
            issuer: z.string().optional(),
            date: z.string().optional(),
            url: optionalUrlOrString,
        }).passthrough()).optional(),
    }).passthrough().optional(),
}).passthrough();

const updateResumeSchema = createResumeSchema.partial();

module.exports = {
    createResumeSchema,
    updateResumeSchema,
};
