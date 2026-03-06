import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Code, Brain, Users, Briefcase, MessagesSquare, ArrowRight, Sparkles, Loader2, Shuffle } from 'lucide-react';
import toast from 'react-hot-toast';
import useInterviewStore from '../store/interviewStore';

const interviewTypes = [
    { value: 'dsa', label: 'Data Structures & Algorithms', icon: Code, desc: 'Arrays, trees, graphs, dynamic programming', color: 'from-primary-500 to-blue-500' },
    { value: 'system-design', label: 'System Design', icon: Brain, desc: 'Scalability, architecture, distributed systems', color: 'from-accent-500 to-emerald-500' },
    { value: 'behavioral', label: 'Behavioral', icon: Users, desc: 'STAR method, leadership, collaboration', color: 'from-amber-500 to-orange-500' },
    { value: 'technical', label: 'Technical', icon: Briefcase, desc: 'Language-specific, frameworks, concepts', color: 'from-cyan-500 to-blue-500' },
    { value: 'hr', label: 'HR Round', icon: MessagesSquare, desc: 'Salary negotiation, culture fit, motivation', color: 'from-violet-500 to-purple-500' },
    { value: 'mixed', label: 'Mixed', icon: Shuffle, desc: 'Combination of all question types', color: 'from-rose-500 to-pink-500' },
];

const difficulties = [
    { value: 'easy', label: 'Easy', desc: 'Junior level', color: 'text-accent-400 bg-accent-500/10' },
    { value: 'medium', label: 'Medium', desc: 'Mid-level', color: 'text-amber-400 bg-amber-500/10' },
    { value: 'hard', label: 'Hard', desc: 'Senior level', color: 'text-red-400 bg-red-500/10' },
];

const personas = [
    { value: 'friendly', label: '🤝 Friendly', desc: 'Encouraging and supportive' },
    { value: 'strict', label: '📋 Strict', desc: 'Rigorous and detail-focused' },
    { value: 'faang', label: '🏢 FAANG', desc: 'Big-tech style interview pressure' },
    { value: 'startup', label: '🚀 Startup', desc: 'Fast-paced and practical' },
];

export default function NewInterviewPage() {
    const navigate = useNavigate();
    const { createInterview } = useInterviewStore();
    const [selectedType, setSelectedType] = useState('');
    const [difficulty, setDifficulty] = useState('medium');
    const [persona, setPersona] = useState('friendly');
    const [title, setTitle] = useState('');
    const [questionCount, setQuestionCount] = useState(5);
    const [creating, setCreating] = useState(false);

    const handleCreate = async () => {
        if (!selectedType) { toast.error('Please select an interview type'); return; }
        setCreating(true);
        try {
            const interview = await createInterview({
                title: title || `${interviewTypes.find((t) => t.value === selectedType)?.label} Interview`,
                interviewType: selectedType,
                difficulty,
                persona,
                totalQuestions: questionCount,
            });
            toast.success('Interview session created!');
            navigate(`/interviews/${interview._id}/session`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create interview');
        } finally { setCreating(false); }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-dark-100">New Mock Interview</h1>
                <p className="text-dark-400 mt-1">Configure your AI interview session</p>
            </div>

            {/* Interview Type */}
            <div>
                <h2 className="text-lg font-semibold text-dark-100 mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary-400" /> Select Interview Type
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {interviewTypes.map((type) => {
                        const Icon = type.icon;
                        const selected = selectedType === type.value;
                        return (
                            <button key={type.value} type="button" onClick={() => setSelectedType(type.value)}
                                className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 ${selected ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/10' : 'border-dark-700/50 bg-dark-800/30 hover:border-dark-600'
                                    }`}>
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${type.color} flex items-center justify-center mb-3`}>
                                    <Icon className="w-5 h-5 text-white" />
                                </div>
                                <h3 className="font-semibold text-dark-100 text-sm">{type.label}</h3>
                                <p className="text-xs text-dark-500 mt-1">{type.desc}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Session Title */}
            <div className="glass-card p-6">
                <label className="label-text">Session Title (optional)</label>
                <input className="input-field" placeholder="e.g., Google SWE Technical Round" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            {/* Difficulty */}
            <div>
                <h2 className="text-lg font-semibold text-dark-100 mb-4">Difficulty Level</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {difficulties.map((d) => (
                        <button key={d.value} type="button" onClick={() => setDifficulty(d.value)}
                            className={`p-4 rounded-xl border-2 transition-all text-center ${difficulty === d.value ? 'border-primary-500 bg-primary-500/10' : 'border-dark-700/50 bg-dark-800/30 hover:border-dark-600'
                                }`}>
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${d.color}`}>{d.label}</span>
                            <p className="text-xs text-dark-500 mt-2">{d.desc}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* AI Persona */}
            <div>
                <h2 className="text-lg font-semibold text-dark-100 mb-4">AI Interviewer Persona</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {personas.map((p) => (
                        <button key={p.value} type="button" onClick={() => setPersona(p.value)}
                            className={`p-4 rounded-xl border-2 transition-all text-center ${persona === p.value ? 'border-primary-500 bg-primary-500/10' : 'border-dark-700/50 bg-dark-800/30 hover:border-dark-600'
                                }`}>
                            <div className="text-2xl mb-2">{p.label.split(' ')[0]}</div>
                            <p className="text-xs text-dark-500">{p.desc}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Question Count */}
            <div className="glass-card p-6">
                <label className="label-text">Number of Questions</label>
                <div className="flex items-center gap-4">
                    <input type="range" min={3} max={15} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}
                        className="flex-1 accent-primary-500" />
                    <span className="text-2xl font-bold text-primary-400 w-10 text-center">{questionCount}</span>
                </div>
            </div>

            {/* Start Button */}
            <div className="flex justify-end">
                <button onClick={handleCreate} disabled={creating || !selectedType} className="btn-primary text-lg px-8 py-4">
                    {creating ? <><Loader2 className="w-5 h-5 animate-spin" /> Creating...</> : <><Mic className="w-5 h-5" /> Start Interview <ArrowRight className="w-5 h-5" /></>}
                </button>
            </div>
        </div>
    );
}
