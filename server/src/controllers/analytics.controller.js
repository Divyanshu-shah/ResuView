const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const Analytics = require('../models/Analytics');
const Interview = require('../models/Interview');
const Resume = require('../models/Resume');

const getDashboard = catchAsync(async (req, res) => {
    let analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics) analytics = await Analytics.create({ userId: req.user._id });

    const totalResumes = await Resume.countDocuments({ userId: req.user._id });
    const totalInterviews = await Interview.countDocuments({ userId: req.user._id });
    const completedInterviews = await Interview.countDocuments({ userId: req.user._id, status: 'completed' });

    const recentInterviews = await Interview.find({ userId: req.user._id })
        .sort({ createdAt: -1 }).limit(5)
        .select('title interviewType finalScore status createdAt');

    const recentResumes = await Resume.find({ userId: req.user._id })
        .sort({ updatedAt: -1 }).limit(5)
        .select('title templateType atsScore updatedAt');

    ApiResponse.success(res, {
        overview: { totalResumes, totalInterviews, completedInterviews, averageScore: analytics.averageScore, highestScore: analytics.highestScore, streakDays: analytics.streakDays },
        recentInterviews, recentResumes,
        performanceHistory: analytics.performanceHistory.slice(-20),
        recommendations: analytics.recommendations.filter((r) => !r.completed).slice(0, 5),
    });
});

const getSkillGaps = catchAsync(async (req, res) => {
    const analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics) return ApiResponse.success(res, { skillGaps: [] });
    ApiResponse.success(res, { skillGaps: analytics.skillGaps });
});

const getPerformanceHistory = catchAsync(async (req, res) => {
    const analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics) return ApiResponse.success(res, { performanceHistory: [] });
    ApiResponse.success(res, { performanceHistory: analytics.performanceHistory, averageScore: analytics.averageScore });
});

const getPercentile = catchAsync(async (req, res) => {
    const analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics) return ApiResponse.success(res, { percentile: { overall: 50 } });
    const allAnalytics = await Analytics.find({}).select('averageScore');
    const allScores = allAnalytics.map((a) => a.averageScore).sort((a, b) => a - b);
    const rank = allScores.filter((s) => s < analytics.averageScore).length;
    analytics.percentile.overall = Math.round((rank / (allScores.length || 1)) * 100);
    await analytics.save();
    ApiResponse.success(res, { percentile: analytics.percentile });
});

const getRecommendations = catchAsync(async (req, res) => {
    let analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics) analytics = await Analytics.create({ userId: req.user._id });
    ApiResponse.success(res, { recommendations: analytics.recommendations });
});

const getRoadmap = catchAsync(async (req, res) => {
    const analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics) return ApiResponse.success(res, { roadmap: [] });
    ApiResponse.success(res, { roadmap: analytics.roadmap });
});

const updateRoadmapMilestone = catchAsync(async (req, res) => {
    const analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics) throw ApiError.notFound('Analytics not found');
    const milestone = analytics.roadmap.id(req.params.milestoneId);
    if (!milestone) throw ApiError.notFound('Milestone not found');
    if (req.body.status) milestone.status = req.body.status;
    await analytics.save();
    ApiResponse.success(res, { milestone }, 'Milestone updated');
});

const getVoiceAnalytics = catchAsync(async (req, res) => {
    const analytics = await Analytics.findOne({ userId: req.user._id });
    if (!analytics || analytics.voiceAnalytics.sessionsAnalyzed === 0) {
        return ApiResponse.success(res, { voiceAnalytics: null, message: 'Complete voice interviews to see voice analytics.' });
    }
    ApiResponse.success(res, { voiceAnalytics: analytics.voiceAnalytics });
});

module.exports = { getDashboard, getSkillGaps, getPerformanceHistory, getPercentile, getRecommendations, getRoadmap, updateRoadmapMilestone, getVoiceAnalytics };
