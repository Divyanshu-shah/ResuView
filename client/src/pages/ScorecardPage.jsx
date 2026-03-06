import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Award, TrendingUp, Clock, Target, ArrowLeft, Download, RefreshCw, CheckCircle, XCircle, BarChart3 } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function ScorecardPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [scorecard, setScorecard] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/interviews/${id}/scorecard`).then(({ data }) => {
            setScorecard(data.data.scorecard || data.data);
            setLoading(false);
        }).catch(() => { setLoading(false); });
    }, [id]);

    if (loading) return <LoadingSpinner text="Loading scorecard..." />;
    if (!scorecard) return (
        <div className="glass-card p-16 text-center">
            <XCircle className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-dark-300">Scorecard Not Available</h2>
            <p className="text-dark-500 mt-2">Complete the interview first to see results.</p>
            <Link to="/interviews" className="btn-primary mt-6 inline-flex">Back to Interviews</Link>
        </div>
    );

    const score = scorecard.finalScore || scorecard.overallScore || 0;
    const radarData = Object.entries(scorecard.breakdown || {}).map(([key, value]) => ({
        skill: key.charAt(0).toUpperCase() + key.slice(1), score: value, fullMark: 100,
    }));

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/interviews')} className="btn-ghost p-2"><ArrowLeft className="w-5 h-5" /></button>
                    <h1 className="text-xl sm:text-2xl font-bold text-dark-100">Interview Scorecard</h1>
                </div>
                <Link to="/interviews/new" className="btn-accent text-sm py-2"><RefreshCw className="w-4 h-4" /> Retry</Link>
            </div>

            {/* Score Hero */}
            <div className="glass-card p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-accent-500/5" />
                <div className="relative z-10">
                    <div className={`w-28 h-28 rounded-full mx-auto flex items-center justify-center text-4xl font-bold mb-4 ${score >= 80 ? 'bg-accent-500/20 text-accent-400 ring-4 ring-accent-500/30' :
                            score >= 60 ? 'bg-amber-500/20 text-amber-400 ring-4 ring-amber-500/30' :
                                'bg-red-500/20 text-red-400 ring-4 ring-red-500/30'
                        }`}>
                        {score}%
                    </div>
                    <h2 className="text-2xl font-bold text-dark-100 mb-1">
                        {score >= 80 ? '🎉 Outstanding Performance!' : score >= 60 ? '⚡ Good Job!' : '📚 Keep Practicing!'}
                    </h2>
                    <p className="text-dark-400">
                        {score >= 80 ? 'You are well-prepared for real interviews.' : score >= 60 ? 'You\'re getting there — focus on weak areas.' : 'Review fundamentals and practice more.'}
                    </p>
                    {score >= 80 && (
                        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-accent-500/15 border border-accent-500/30 rounded-full text-accent-300 text-sm">
                            <Award className="w-4 h-4" /> Eligible for Mock Offer Letter!
                        </div>
                    )}
                </div>
            </div>

            {/* Breakdown */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Radar Chart */}
                {radarData.length > 0 && (
                    <div className="glass-card p-6">
                        <h3 className="text-lg font-semibold text-dark-100 mb-4 flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-primary-400" /> Skill Breakdown
                        </h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="#334155" />
                                <PolarAngleAxis dataKey="skill" stroke="#94a3b8" fontSize={12} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#334155" fontSize={10} />
                                <Radar name="Score" dataKey="score" stroke="#39ff14" fill="#39ff14" fillOpacity={0.2} strokeWidth={2} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Stats */}
                <div className="glass-card p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-dark-100 flex items-center gap-2">
                        <Target className="w-5 h-5 text-accent-400" /> Session Details
                    </h3>
                    {[
                        { label: 'Interview Type', value: scorecard.interviewType || '—', icon: '📋' },
                        { label: 'Difficulty', value: scorecard.difficulty || '—', icon: '🎯' },
                        { label: 'Questions Answered', value: `${scorecard.answeredQuestions || 0} / ${scorecard.totalQuestions || 0}`, icon: '✅' },
                        { label: 'Duration', value: scorecard.duration ? `${Math.round(scorecard.duration / 60)} min` : '—', icon: '⏱️' },
                        { label: 'Hints Used', value: scorecard.hintsUsed || 0, icon: '💡' },
                    ].map((stat, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-dark-900/40">
                            <span className="text-sm text-dark-400 flex items-center gap-2"><span>{stat.icon}</span>{stat.label}</span>
                            <span className="font-medium text-dark-200">{stat.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Question Details */}
            {scorecard.questions?.length > 0 && (
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold text-dark-100 mb-4">Question-by-Question Review</h3>
                    <div className="space-y-4">
                        {scorecard.questions.map((q, i) => (
                            <div key={i} className="p-4 rounded-xl bg-dark-900/40 border-l-4 border-l-primary-500/50">
                                <div className="flex items-start justify-between mb-2">
                                    <p className="text-sm font-medium text-dark-200">Q{i + 1}: {q.question || q.text}</p>
                                    <span className={`badge ${(q.score || 0) >= 70 ? 'badge-accent' : (q.score || 0) >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                                        {q.score || 0}%
                                    </span>
                                </div>
                                {q.feedback && <p className="text-xs text-dark-400">{q.feedback}</p>}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/interviews" className="btn-secondary">Back to Interviews</Link>
                <Link to="/interviews/new" className="btn-primary">Practice Again <ArrowLeft className="w-4 h-4 rotate-180" /></Link>
            </div>
        </div>
    );
}
