const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const analyticsController = require('../controllers/analytics.controller');

// All analytics routes require authentication
router.use(authenticate);

// Dashboard overview
router.get('/dashboard', analyticsController.getDashboard);

// Skill gap analysis
router.get('/skill-gaps', analyticsController.getSkillGaps);

// Performance history
router.get('/performance', analyticsController.getPerformanceHistory);

// Percentile ranking
router.get('/percentile', analyticsController.getPercentile);

// Recommendations
router.get('/recommendations', analyticsController.getRecommendations);

// Roadmap
router.get('/roadmap', analyticsController.getRoadmap);
router.put('/roadmap/:milestoneId', analyticsController.updateRoadmapMilestone);

// Voice analytics
router.get('/voice', analyticsController.getVoiceAnalytics);

module.exports = router;
