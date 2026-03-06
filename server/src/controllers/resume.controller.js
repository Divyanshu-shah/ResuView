const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const Resume = require('../models/Resume');
const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');

// ─── CRUD ────────────────────────────────────

const createResume = catchAsync(async (req, res) => {
    const resume = await Resume.create({
        userId: req.user._id,
        title: req.body.title || 'Untitled Resume',
        templateType: req.body.templateType || 'professional',
        sections: req.body.sections || {},
    });

    ApiResponse.created(res, { resume }, 'Resume created successfully');
});

const getResumes = catchAsync(async (req, res) => {
    const resumes = await Resume.find({ userId: req.user._id })
        .sort({ updatedAt: -1 })
        .select('-versions');

    ApiResponse.success(res, { resumes, count: resumes.length });
});

const getResumeById = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    ApiResponse.success(res, { resume });
});

const updateResume = catchAsync(async (req, res) => {
    const allowedFields = ['title', 'sections', 'templateType', 'targetRole', 'targetJobDescription', 'isPublic'];
    const updates = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    }

    const resume = await Resume.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        updates,
        { new: true, runValidators: true }
    );

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    ApiResponse.success(res, { resume }, 'Resume updated successfully');
});

const deleteResume = catchAsync(async (req, res) => {
    const resume = await Resume.findOneAndDelete({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    ApiResponse.success(res, null, 'Resume deleted successfully');
});

// ─── DUPLICATE ────────────────────────────────────

const duplicateResume = catchAsync(async (req, res) => {
    const original = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!original) {
        throw ApiError.notFound('Resume not found');
    }

    const duplicate = await Resume.create({
        userId: req.user._id,
        title: `${original.title} (Copy)`,
        sections: original.sections,
        templateType: original.templateType,
        targetJobDescription: original.targetJobDescription,
    });

    ApiResponse.created(res, { resume: duplicate }, 'Resume duplicated successfully');
});

// ─── VERSION CONTROL ────────────────────────────────────

const saveVersion = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    const versionNumber = (resume.versions.length || 0) + 1;

    resume.versions.push({
        versionNumber,
        sections: JSON.parse(JSON.stringify(resume.sections)),
        atsScore: resume.atsScore,
        changelog: req.body.changelog || `Version ${versionNumber}`,
    });

    resume.currentVersion = versionNumber;
    await resume.save();

    ApiResponse.success(res, { resume }, `Version ${versionNumber} saved`);
});

const getVersions = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    }).select('versions currentVersion title');

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    ApiResponse.success(res, {
        versions: resume.versions,
        currentVersion: resume.currentVersion,
    });
});

const restoreVersion = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    const version = resume.versions.id(req.params.versionId);
    if (!version) {
        throw ApiError.notFound('Version not found');
    }

    resume.sections = JSON.parse(JSON.stringify(version.sections));
    resume.atsScore = version.atsScore;
    await resume.save();

    ApiResponse.success(res, { resume }, `Restored to version ${version.versionNumber}`);
});

// ─── EXPORT ────────────────────────────────────

const exportPDF = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    // ─── Template color themes ─────────────────────────────
    const themes = {
        professional: { primary: '#1a365d', accent: '#2b6cb0', light: '#ebf4ff', text: '#1a202c', muted: '#4a5568' },
        modern:       { primary: '#065f46', accent: '#059669', light: '#ecfdf5', text: '#111827', muted: '#4b5563' },
        creative:     { primary: '#be185d', accent: '#ec4899', light: '#fdf2f8', text: '#1f2937', muted: '#6b7280' },
        minimal:      { primary: '#1f2937', accent: '#374151', light: '#f9fafb', text: '#111827', muted: '#6b7280' },
        executive:    { primary: '#7c2d12', accent: '#c2410c', light: '#fff7ed', text: '#1c1917', muted: '#57534e' },
        technical:    { primary: '#1e40af', accent: '#3b82f6', light: '#eff6ff', text: '#0f172a', muted: '#475569' },
    };
    const t = themes[resume.templateType] || themes.professional;

    const LM = 56;   // left margin
    const RM = 56;   // right margin
    const PW = 595.28 - LM - RM;  // printable width (A4)

    const doc = new PDFDocument({ size: 'A4', margins: { top: 50, bottom: 50, left: LM, right: RM } });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.title}.pdf"`);
    doc.pipe(res);

    const sections = resume.sections || {};
    const pi = sections.personalInfo || {};

    // ─── Helper: section header with colored bar ──────────
    const sectionHeader = (title) => {
        doc.moveDown(0.6);
        const y = doc.y;
        doc.save();
        doc.rect(LM, y, PW, 22).fill(t.primary);
        doc.fillColor('#ffffff').fontSize(11).font('Helvetica-Bold')
            .text(title.toUpperCase(), LM + 10, y + 5, { width: PW - 20 });
        doc.restore();
        doc.y = y + 28;
        doc.fillColor(t.text);
    };

    // ─── Helper: thin divider line ───────────────────────
    const thinLine = () => {
        doc.save().strokeColor(t.accent).lineWidth(0.5)
            .moveTo(LM, doc.y).lineTo(LM + PW, doc.y).stroke().restore();
        doc.moveDown(0.3);
    };

    // ═══════════════════════════════════════════════════════
    // HEADER BLOCK — colored band at top
    // ═══════════════════════════════════════════════════════
    const headerH = 80;
    doc.save();
    doc.rect(0, 0, 595.28, headerH).fill(t.primary);
    // Name
    doc.fillColor('#ffffff').fontSize(26).font('Helvetica-Bold')
        .text(pi.fullName || 'Your Name', LM, 18, { width: PW, align: 'center' });
    // Title / target role
    if (pi.title || resume.targetRole) {
        doc.fontSize(11).font('Helvetica')
            .text(pi.title || resume.targetRole || '', { width: PW, align: 'center' });
    }
    doc.restore();
    doc.y = headerH + 6;

    // ─── Contact row ────────────────────────────────────
    const contactItems = [];
    if (pi.email)    contactItems.push(pi.email);
    if (pi.phone)    contactItems.push(pi.phone);
    if (pi.location) contactItems.push(pi.location);
    if (contactItems.length > 0) {
        doc.fillColor(t.muted).fontSize(9).font('Helvetica')
            .text(contactItems.join('   •   '), LM, doc.y, { width: PW, align: 'center' });
    }

    // ─── Links row ──────────────────────────────────────
    const linkItems = [];
    if (pi.linkedin)  linkItems.push(pi.linkedin);
    if (pi.github)    linkItems.push(pi.github);
    if (pi.portfolio) linkItems.push(pi.portfolio);
    if (linkItems.length > 0) {
        doc.fillColor(t.accent).fontSize(8).font('Helvetica')
            .text(linkItems.join('   |   '), { width: PW, align: 'center' });
    }

    doc.fillColor(t.text);
    doc.moveDown(0.2);
    thinLine();

    // ═══════════════════════════════════════════════════════
    // PROFESSIONAL SUMMARY
    // ═══════════════════════════════════════════════════════
    if (pi.summary) {
        sectionHeader('Professional Summary');
        doc.fontSize(9.5).font('Helvetica').fillColor(t.muted)
            .text(pi.summary, { lineGap: 3, width: PW });
        doc.fillColor(t.text);
    }

    // ═══════════════════════════════════════════════════════
    // EXPERIENCE
    // ═══════════════════════════════════════════════════════
    if (sections.experience && sections.experience.length > 0) {
        sectionHeader('Experience');
        for (let i = 0; i < sections.experience.length; i++) {
            const exp = sections.experience[i];
            if (i > 0) doc.moveDown(0.4);

            // Position (left) and Dates (right) on same line
            const posY = doc.y;
            doc.fontSize(10.5).font('Helvetica-Bold').fillColor(t.text)
                .text(exp.position || 'Position', LM, posY, { width: PW * 0.65 });
            const dateStr = `${exp.startDate || ''} – ${exp.current ? 'Present' : exp.endDate || ''}`;
            doc.fontSize(9).font('Helvetica').fillColor(t.muted)
                .text(dateStr, LM + PW * 0.65, posY, { width: PW * 0.35, align: 'right' });
            doc.y = posY + 14;

            // Company + Location
            const companyLine = [exp.company, exp.location].filter(Boolean).join(' — ');
            if (companyLine) {
                doc.fontSize(9.5).font('Helvetica-Oblique').fillColor(t.accent)
                    .text(companyLine);
            }
            doc.fillColor(t.text);
            doc.moveDown(0.15);

            // Bullets
            const bullets = exp.bullets || [];
            for (const bullet of bullets) {
                if (!bullet.trim()) continue;
                doc.fontSize(9).font('Helvetica').fillColor(t.muted);
                const bulletY = doc.y;
                doc.fillColor(t.accent).text('▸', LM + 6, bulletY, { continued: false });
                doc.fillColor(t.muted).text(bullet.trim(), LM + 18, bulletY, { width: PW - 18, lineGap: 2 });
            }
            doc.fillColor(t.text);
        }
    }

    // ═══════════════════════════════════════════════════════
    // EDUCATION
    // ═══════════════════════════════════════════════════════
    if (sections.education && sections.education.length > 0) {
        sectionHeader('Education');
        for (let i = 0; i < sections.education.length; i++) {
            const edu = sections.education[i];
            if (i > 0) doc.moveDown(0.3);

            const degreeText = [edu.degree, edu.field].filter(Boolean).join(' in ');
            const dateStr = [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
            const posY = doc.y;

            doc.fontSize(10.5).font('Helvetica-Bold').fillColor(t.text)
                .text(degreeText || 'Degree', LM, posY, { width: PW * 0.65 });
            if (dateStr) {
                doc.fontSize(9).font('Helvetica').fillColor(t.muted)
                    .text(dateStr, LM + PW * 0.65, posY, { width: PW * 0.35, align: 'right' });
            }
            doc.y = posY + 14;

            const instLine = [edu.institution, edu.gpa ? `GPA: ${edu.gpa}` : ''].filter(Boolean).join('   •   ');
            if (instLine) {
                doc.fontSize(9.5).font('Helvetica').fillColor(t.muted).text(instLine);
            }
            doc.fillColor(t.text);
        }
    }

    // ═══════════════════════════════════════════════════════
    // SKILLS — pill-style layout
    // ═══════════════════════════════════════════════════════
    if (sections.skills && sections.skills.length > 0) {
        sectionHeader('Skills');
        for (const skill of sections.skills) {
            const items = Array.isArray(skill.items) ? skill.items : [];
            if (!skill.category && items.length === 0) continue;

            doc.fontSize(9.5).font('Helvetica-Bold').fillColor(t.primary)
                .text(`${skill.category || 'General'}:  `, { continued: true });
            doc.font('Helvetica').fillColor(t.muted)
                .text(items.join(',  '));
            doc.moveDown(0.15);
        }
        doc.fillColor(t.text);
    }

    // ═══════════════════════════════════════════════════════
    // PROJECTS
    // ═══════════════════════════════════════════════════════
    if (sections.projects && sections.projects.length > 0) {
        sectionHeader('Projects');
        for (let i = 0; i < sections.projects.length; i++) {
            const proj = sections.projects[i];
            if (i > 0) doc.moveDown(0.3);

            doc.fontSize(10.5).font('Helvetica-Bold').fillColor(t.text)
                .text(proj.name || 'Project');

            const techs = Array.isArray(proj.technologies) ? proj.technologies : [];
            if (techs.length > 0) {
                doc.fontSize(8.5).font('Helvetica-Oblique').fillColor(t.accent)
                    .text(techs.join('  •  '));
            }

            if (proj.description) {
                doc.fontSize(9).font('Helvetica').fillColor(t.muted)
                    .text(proj.description, { lineGap: 2, width: PW });
            }

            const projUrl = proj.url || proj.link || '';
            if (projUrl) {
                doc.fontSize(8).font('Helvetica').fillColor(t.accent).text(projUrl);
            }

            if (proj.bullets && proj.bullets.length > 0) {
                for (const bullet of proj.bullets) {
                    if (!bullet.trim()) continue;
                    const bulletY = doc.y;
                    doc.fillColor(t.accent).fontSize(9).text('▸', LM + 6, bulletY);
                    doc.fillColor(t.muted).text(bullet.trim(), LM + 18, bulletY, { width: PW - 18, lineGap: 2 });
                }
            }
            doc.fillColor(t.text);
        }
    }

    // ═══════════════════════════════════════════════════════
    // CERTIFICATIONS
    // ═══════════════════════════════════════════════════════
    if (sections.certifications && sections.certifications.length > 0) {
        sectionHeader('Certifications');
        for (const cert of sections.certifications) {
            const certName = cert.name || '';
            const certDetail = [cert.issuer, cert.date ? `(${cert.date})` : ''].filter(Boolean).join(' — ');

            doc.fontSize(9.5).font('Helvetica-Bold').fillColor(t.text)
                .text(`${certName}`, { continued: certDetail ? true : false });
            if (certDetail) {
                doc.font('Helvetica').fillColor(t.muted).text(`   ${certDetail}`);
            }
            doc.moveDown(0.1);
        }
        doc.fillColor(t.text);
    }

    // ─── Footer line ────────────────────────────────────
    doc.moveDown(1);
    doc.save().strokeColor(t.accent).lineWidth(0.3)
        .moveTo(LM, doc.y).lineTo(LM + PW, doc.y).stroke().restore();

    doc.end();

    // Update metadata
    await Resume.findByIdAndUpdate(resume._id, {
        lastExportedAt: new Date(),
        exportFormat: 'pdf',
    });
});

const exportDOCX = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    const sections = resume.sections || {};
    const personalInfo = sections.personalInfo || {};

    const docSections = [];

    // Header
    docSections.push(
        new Paragraph({
            children: [new TextRun({ text: personalInfo.fullName || 'Your Name', bold: true, size: 32 })],
            alignment: 'center',
        }),
        new Paragraph({
            children: [new TextRun({ text: personalInfo.title || '', size: 20 })],
            alignment: 'center',
        })
    );

    // Contact info
    const contactParts = [];
    if (personalInfo.email) contactParts.push(personalInfo.email);
    if (personalInfo.phone) contactParts.push(personalInfo.phone);
    if (personalInfo.location) contactParts.push(personalInfo.location);

    if (contactParts.length > 0) {
        docSections.push(
            new Paragraph({
                children: [new TextRun({ text: contactParts.join(' | '), size: 18 })],
                alignment: 'center',
            })
        );
    }

    // Summary
    if (personalInfo.summary) {
        docSections.push(
            new Paragraph({ text: 'PROFESSIONAL SUMMARY', heading: HeadingLevel.HEADING_2 }),
            new Paragraph({ text: personalInfo.summary })
        );
    }

    // Experience
    if (sections.experience && sections.experience.length > 0) {
        docSections.push(new Paragraph({ text: 'EXPERIENCE', heading: HeadingLevel.HEADING_2 }));
        for (const exp of sections.experience) {
            docSections.push(
                new Paragraph({ children: [new TextRun({ text: exp.position || '', bold: true })] }),
                new Paragraph({ text: `${exp.company || ''} | ${exp.startDate || ''} - ${exp.current ? 'Present' : exp.endDate || ''}` })
            );
            if (exp.bullets) {
                for (const bullet of exp.bullets) {
                    docSections.push(new Paragraph({ text: bullet, bullet: { level: 0 } }));
                }
            }
        }
    }

    // Skills
    if (sections.skills && sections.skills.length > 0) {
        docSections.push(new Paragraph({ text: 'SKILLS', heading: HeadingLevel.HEADING_2 }));
        for (const skill of sections.skills) {
            docSections.push(
                new Paragraph({
                    children: [
                        new TextRun({ text: `${skill.category}: `, bold: true }),
                        new TextRun({ text: (skill.items || []).join(', ') }),
                    ],
                })
            );
        }
    }

    const doc = new Document({
        sections: [{ children: docSections }],
    });

    const buffer = await Packer.toBuffer(doc);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.title}.docx"`);
    res.send(buffer);

    await Resume.findByIdAndUpdate(resume._id, {
        lastExportedAt: new Date(),
        exportFormat: 'docx',
    });
});

const exportJSON = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    const exportData = {
        title: resume.title,
        templateType: resume.templateType,
        sections: resume.sections,
        atsScore: resume.atsScore,
        keywords: resume.keywords,
        exportedAt: new Date().toISOString(),
        version: resume.currentVersion,
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.title}.json"`);
    res.json(exportData);
});

// ─── IMPORT ────────────────────────────────────

const importJSON = catchAsync(async (req, res) => {
    const { title, sections, templateType } = req.body;

    if (!sections) {
        throw ApiError.badRequest('Invalid resume JSON data');
    }

    const resume = await Resume.create({
        userId: req.user._id,
        title: title || 'Imported Resume',
        templateType: templateType || 'professional',
        sections,
    });

    ApiResponse.created(res, { resume }, 'Resume imported successfully');
});

const importLinkedIn = catchAsync(async (req, res) => {
    const { linkedinContent } = req.body;

    if (!linkedinContent) {
        throw ApiError.badRequest('LinkedIn content is required');
    }

    // Parse LinkedIn pasted content (basic parsing)
    const lines = linkedinContent.split('\n').filter((l) => l.trim());
    const sections = {
        personalInfo: {
            fullName: lines[0] || '',
            title: lines[1] || '',
            summary: '',
        },
        experience: [],
        education: [],
        skills: [{ category: 'Skills', items: [] }],
    };

    // Simple extraction — AI enhancement can be applied later
    let currentSection = '';
    for (const line of lines) {
        const lower = line.toLowerCase().trim();
        if (lower.includes('experience')) {
            currentSection = 'experience';
            continue;
        }
        if (lower.includes('education')) {
            currentSection = 'education';
            continue;
        }
        if (lower.includes('skills')) {
            currentSection = 'skills';
            continue;
        }
        if (lower.includes('about') || lower.includes('summary')) {
            currentSection = 'summary';
            continue;
        }

        if (currentSection === 'summary') {
            sections.personalInfo.summary += line + ' ';
        }
        if (currentSection === 'skills') {
            sections.skills[0].items.push(line.trim());
        }
    }

    const resume = await Resume.create({
        userId: req.user._id,
        title: `${sections.personalInfo.fullName}'s Resume`,
        sections,
        templateType: 'professional',
    });

    ApiResponse.created(res, { resume }, 'LinkedIn content imported. You can now refine with AI.');
});

// ─── ATS ANALYSIS ────────────────────────────────────

const analyzeATS = catchAsync(async (req, res) => {
    const resume = await Resume.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!resume) {
        throw ApiError.notFound('Resume not found');
    }

    const { jobDescription } = req.body;
    const sections = resume.sections || {};

    // Basic ATS scoring algorithm
    let score = 0;
    const suggestions = [];
    const matchedKeywords = [];
    const missingKeywords = [];

    // Check for essential sections
    if (sections.personalInfo?.fullName) score += 5;
    else suggestions.push('Add your full name');

    if (sections.personalInfo?.email) score += 5;
    else suggestions.push('Add your email address');

    if (sections.personalInfo?.phone) score += 3;
    else suggestions.push('Add your phone number');

    if (sections.personalInfo?.summary && sections.personalInfo.summary.length > 50) score += 10;
    else suggestions.push('Add a professional summary (at least 50 characters)');

    if (sections.experience && sections.experience.length > 0) score += 15;
    else suggestions.push('Add work experience');

    if (sections.education && sections.education.length > 0) score += 10;
    else suggestions.push('Add education details');

    if (sections.skills && sections.skills.length > 0) score += 10;
    else suggestions.push('Add skills section');

    // Check bullet points for action verbs
    const actionVerbs = ['developed', 'managed', 'led', 'created', 'implemented', 'designed', 'built', 'optimized', 'improved', 'achieved', 'delivered', 'reduced', 'increased', 'collaborated', 'analyzed'];
    let actionVerbCount = 0;

    if (sections.experience) {
        for (const exp of sections.experience) {
            if (exp.bullets) {
                for (const bullet of exp.bullets) {
                    const lower = bullet.toLowerCase();
                    if (actionVerbs.some((verb) => lower.startsWith(verb))) {
                        actionVerbCount++;
                    }
                }
            }
        }
    }

    if (actionVerbCount >= 5) score += 10;
    else if (actionVerbCount >= 2) score += 5;
    else suggestions.push('Start bullet points with strong action verbs');

    // Quantifiable achievements
    const allBullets = (sections.experience || []).flatMap((e) => e.bullets || []).join(' ');
    const numberPattern = /\d+%|\$[\d,]+|\d+ (?:users|clients|projects|team|members)/gi;
    const quantifiableCount = (allBullets.match(numberPattern) || []).length;

    if (quantifiableCount >= 3) score += 10;
    else if (quantifiableCount >= 1) score += 5;
    else suggestions.push('Add quantifiable achievements (percentages, dollar amounts, team sizes)');

    // Job description keyword matching
    if (jobDescription) {
        const jdWords = jobDescription.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
        const uniqueJdWords = [...new Set(jdWords)];
        const resumeText = JSON.stringify(sections).toLowerCase();

        for (const word of uniqueJdWords) {
            if (resumeText.includes(word)) {
                matchedKeywords.push(word);
            } else {
                missingKeywords.push(word);
            }
        }

        const matchRate = matchedKeywords.length / (uniqueJdWords.length || 1);
        score += Math.round(matchRate * 22);

        if (matchRate < 0.5) {
            suggestions.push('Include more keywords from the job description');
        }
    } else {
        score += 12; // Default if no JD provided
    }

    // Cap score at 100
    score = Math.min(100, Math.max(0, score));

    // Update resume
    resume.atsScore = score;
    resume.keywords = {
        extracted: matchedKeywords.concat(missingKeywords).slice(0, 50),
        matched: matchedKeywords.slice(0, 30),
        missing: missingKeywords.slice(0, 20),
    };
    resume.metadata.improvementSuggestions = suggestions;
    resume.metadata.lastAIAnalysis = new Date();
    resume.targetJobDescription = jobDescription || resume.targetJobDescription;
    await resume.save();

    ApiResponse.success(res, {
        atsScore: score,
        matchedKeywords,
        missingKeywords,
        suggestions,
        totalKeywords: matchedKeywords.length + missingKeywords.length,
        matchRate: matchedKeywords.length / ((matchedKeywords.length + missingKeywords.length) || 1),
    }, 'ATS analysis complete');
});

module.exports = {
    createResume,
    getResumes,
    getResumeById,
    updateResume,
    deleteResume,
    duplicateResume,
    saveVersion,
    getVersions,
    restoreVersion,
    exportPDF,
    exportDOCX,
    exportJSON,
    importJSON,
    importLinkedIn,
    analyzeATS,
};
