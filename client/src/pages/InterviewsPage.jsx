import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Mic, Trash2, Clock, Award, Filter, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import useInterviewStore from '../store/interviewStore';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../services/api';

const typeColors = {
    dsa: 'badge-primary',
    'system-design': 'badge-accent',
    behavioral: 'badge-warning',
    technical: 'bg-cyan-500/20 text-cyan-300',
    hr: 'bg-violet-500/20 text-violet-300',
    mixed: 'bg-pink-500/20 text-pink-300',
};

const statusColors = {
    pending: 'text-dark-400',
    'in-progress': 'text-amber-400',
    completed: 'text-accent-400',
    abandoned: 'text-red-400',
};

export default function InterviewsPage() {
    const { interviews, isLoading, fetchInterviews } = useInterviewStore();
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('');

    useEffect(() => { fetchInterviews(); }, []);

    const filtered = interviews.filter((i) => {
        const matchSearch = i.title.toLowerCase().includes(search.toLowerCase());
        const matchType = !filterType || i.interviewType === filterType;
        return matchSearch && matchType;
    });

    const handleDelete = async (id) => {
        if (!confirm('Delete this interview?')) return;
        try {
            await api.delete(`/interviews/${id}`);
            await fetchInterviews();
            toast.success('Interview deleted');
        } catch { toast.error('Failed to delete'); }
    };

    if (isLoading) return <LoadingSpinner text="Loading interviews..." />;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-dark-100">Mock Interviews</h1>
                    <p className="text-dark-400 mt-1">{interviews.length} session{interviews.length !== 1 ? 's' : ''}</p>
                </div>
                <Link to="/interviews/new" className="btn-accent text-sm py-2.5">
                    <Plus className="w-4 h-4" /> New Interview
                </Link>
            </div>

            {interviews.length > 0 && (
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                        <input type="text" className="input-field pl-10" placeholder="Search interviews..." value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <select className="input-field w-auto" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                        <option value="">All Types</option>
                        <option value="dsa">DSA</option>
                        <option value="system-design">System Design</option>
                        <option value="behavioral">Behavioral</option>
                        <option value="technical">Technical</option>
                        <option value="hr">HR</option>
                    </select>
                </div>
            )}

            {filtered.length > 0 ? (
                <div className="space-y-3">
                    {filtered.map((interview) => (
                        <div key={interview._id} className="glass-card-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${interview.status === 'completed' ? 'bg-accent-500/15' : interview.status === 'in-progress' ? 'bg-amber-500/15' : 'bg-dark-700'}`}>
                                    <Mic className={`w-6 h-6 ${statusColors[interview.status]}`} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-base font-semibold text-dark-100 truncate">{interview.title}</h3>
                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                        <span className={`badge ${typeColors[interview.interviewType] || 'badge-primary'}`}>{interview.interviewType}</span>
                                        <span className={`text-xs ${statusColors[interview.status]}`}>● {interview.status}</span>
                                        <span className="text-xs text-dark-500 flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(interview.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {interview.finalScore > 0 && (
                                    <div className="flex items-center gap-1.5">
                                        <Award className={`w-5 h-5 ${interview.finalScore >= 80 ? 'text-accent-400' : interview.finalScore >= 60 ? 'text-amber-400' : 'text-red-400'}`} />
                                        <span className="text-lg font-bold text-dark-100">{interview.finalScore}%</span>
                                    </div>
                                )}
                                {interview.status === 'completed' && (
                                    <button onClick={() => navigate(`/interviews/${interview._id}/scorecard`)} className="btn-ghost text-sm">Scorecard</button>
                                )}
                                {interview.status === 'pending' && (
                                    <button onClick={() => navigate(`/interviews/${interview._id}/session`)} className="btn-primary text-sm py-2 px-4">Start</button>
                                )}
                                <button onClick={() => handleDelete(interview._id)} className="btn-ghost p-2 text-dark-500 hover:text-red-400">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass-card p-16 text-center">
                    <Mic className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-dark-300 mb-2">{search || filterType ? 'No matching interviews' : 'No interviews yet'}</h3>
                    <p className="text-dark-500 mb-6">{search || filterType ? 'Try different filters' : 'Start your first AI mock interview'}</p>
                    {!search && !filterType && <Link to="/interviews/new" className="btn-accent"><Plus className="w-4 h-4" /> Start Interview</Link>}
                </div>
            )}
        </div>
    );
}
