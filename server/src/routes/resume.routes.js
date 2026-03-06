const express = require('express');
const router = express.Router();
const { authenticate, requireVerification } = require('../middleware/auth');
const validate = require('../middleware/validate');
const resumeController = require('../controllers/resume.controller');
const { createResumeSchema, updateResumeSchema } = require('../validators/resume.validator');

// All resume routes require authentication
router.use(authenticate);

// CRUD operations
router.post('/', validate(createResumeSchema), resumeController.createResume);
router.get('/', resumeController.getResumes);
router.get('/:id', resumeController.getResumeById);
router.put('/:id', validate(updateResumeSchema), resumeController.updateResume);
router.delete('/:id', resumeController.deleteResume);

// Resume-specific operations
router.post('/:id/duplicate', resumeController.duplicateResume);
router.post('/:id/version', resumeController.saveVersion);
router.get('/:id/versions', resumeController.getVersions);
router.post('/:id/restore/:versionId', resumeController.restoreVersion);

// Export
router.get('/:id/export/pdf', resumeController.exportPDF);
router.get('/:id/export/docx', resumeController.exportDOCX);
router.get('/:id/export/json', resumeController.exportJSON);

// Import
router.post('/import/json', resumeController.importJSON);
router.post('/import/linkedin', resumeController.importLinkedIn);

// ATS Analysis
router.post('/:id/ats-analysis', resumeController.analyzeATS);

module.exports = router;
