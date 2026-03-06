import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Mic, BarChart3, TrendingUp, Award, Target, Plus, ArrowRight, Zap } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function DashboardPage() {
    const { user } = useAuthStore();
    const [dashData, setDashData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const { data } = await api.get('/analytics/dashboard');
                setDashData(data.data);
            } catch {
                // Use default data if analytics not available yet
                setDashData({
                    overview: { totalResumes: 0, totalInterviews: 0, completedInterviews: 0, averageScore: 0, highestScore: 0, streakDays: 0 },
                    recentInterviews: [], recentResumes: [], performanceHistory: [], recommendations: [],
                });
            } finally { setLoading(false); }
        };
        fetchDashboard();
    }, []);

    if (loading) return <LoadingSpinner text="Loading dashboard..." />;

    const ov = dashData?.overview || {};
    const chartData = (dashData?.performanceHistory || []).map((p, i) => ({
        name: `#${i + 1}`, score: p.score, technical: p.breakdown?.technical || 0,
    }));

    const statCards = [
        { label: 'Resumes', value: ov.totalResumes, icon: FileText, color: 'from-primary-500 to-blue-500', link: '/resumes' },
        { label: 'Interviews', value: ov.totalInterviews, icon: Mic, color: 'from-accent-500 to-emerald-500', link: '/interviews' },
        { label: 'Avg Score', value: `${ov.averageScore || 0}%`, icon: TrendingUp, color: 'from-amber-500 to-orange-500', link: '/interviews' },
        { label: 'Best Score', value: `${ov.highestScore || 0}%`, icon: Award, color: 'from-rose-500 to-pink-500', link: '/interviews' },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Welcome Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-dark-100">
                        Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
                    </h1>
                    <p className="text-dark-400 mt-1">Here's your preparation overview</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/resumes/new" className="btn-primary text-sm py-2.5">
                        <Plus className="w-4 h-4" /> New Resume
                    </Link>
                    <Link to="/interviews/new" className="btn-accent text-sm py-2.5">
                        <Mic className="w-4 h-4" /> Start Interview
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <Link key={i} to={card.link} className="glass-card-hover p-5 group">
                            <div className="flex items-start justify-between mb-3">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                    <Icon className="w-5 h-5 text-white" />
                                </div>
                                <ArrowRight className="w-4 h-4 text-dark-600 group-hover:text-dark-300 group-hover:translate-x-1 transition-all" />
                            </div>
                            <div className="text-2xl font-bold text-dark-100">{card.value}</div>
                            <div className="text-sm text-dark-400">{card.label}</div>
                        </Link>
                    );
                })}
            </div>

            {/* Chart + Quick Actions */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Performance Chart */}
                <div className="lg:col-span-2 glass-card p-6">
                    <h3 className="text-lg font-semibold text-dark-100 mb-4 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-primary-400" /> Performance Trend
                    </h3>
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#39ff14" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#39ff14" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0' }} />
                                <Area type="monotone" dataKey="score" stroke="#39ff14" strokeWidth={2} fill="url(#scoreGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-[280px] text-dark-500">
                            <Target className="w-12 h-12 mb-3 opacity-30" />
                            <p>Complete interviews to see performance trends</p>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold text-dark-100 mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-accent-400" /> Quick Actions
                    </h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Build a Resume', desc: 'Create an ATS-optimized resume', link: '/resumes/new', color: 'text-primary-400, bg-primary-500/10' },
                            { label: 'Mock Interview', desc: 'Practice with AI interviewer', link: '/interviews/new', color: 'text-accent-400, bg-accent-500/10' },
                            { label: 'View Analytics', desc: 'Check your improvement areas', link: '/dashboard/analytics', color: 'text-amber-400, bg-amber-500/10' },
                        ].map((action, i) => (
                            <Link key={i} to={action.link} className="flex items-center gap-3 p-3 rounded-xl hover:bg-dark-700/30 transition-colors group">
                                <div className={`w-10 h-10 rounded-lg ${action.color.split(', ')[1]} flex items-center justify-center`}>
                                    <ArrowRight className={`w-4 h-4 ${action.color.split(', ')[0]} group-hover:translate-x-1 transition-transform`} />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-dark-200">{action.label}</div>
                                    <div className="text-xs text-dark-500">{action.desc}</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Resumes */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-dark-100">Recent Resumes</h3>
                        <Link to="/resumes" className="text-sm text-primary-400 hover:text-primary-300">View All</Link>
                    </div>
                    {(dashData?.recentResumes || []).length > 0 ? (
                        <div className="space-y-3">
                            {dashData.recentResumes.map((resume, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-dark-700/30 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <FileText className="w-5 h-5 text-primary-400" />
                                        <div>
                                            <div className="text-sm font-medium text-dark-200">{resume.title}</div>
                                            <div className="text-xs text-dark-500">{resume.templateType}</div>
                                        </div>
                                    </div>
                                    {resume.atsScore > 0 && <span className="badge badge-primary">{resume.atsScore}% ATS</span>}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-dark-500 text-sm text-center py-8">No resumes yet. Create your first!</p>
                    )}
                </div>

                {/* Recent Interviews */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-dark-100">Recent Interviews</h3>
                        <Link to="/interviews" className="text-sm text-primary-400 hover:text-primary-300">View All</Link>
                    </div>
                    {(dashData?.recentInterviews || []).length > 0 ? (
                        <div className="space-y-3">
                            {dashData.recentInterviews.map((interview, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-dark-700/30 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <Mic className="w-5 h-5 text-accent-400" />
                                        <div>
                                            <div className="text-sm font-medium text-dark-200">{interview.title}</div>
                                            <div className="text-xs text-dark-500">{interview.interviewType} • {interview.status}</div>
                                        </div>
                                    </div>
                                    {interview.finalScore > 0 && (
                                        <span className={`badge ${interview.finalScore >= 80 ? 'badge-accent' : interview.finalScore >= 60 ? 'badge-warning' : 'badge-danger'}`}>
                                            {interview.finalScore}%
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-dark-500 text-sm text-center py-8">No interviews yet. Start practicing!</p>
                    )}
                </div>
            </div>
        </div>
    );
}
