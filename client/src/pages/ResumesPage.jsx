import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, FileText, Trash2, Copy, Download, MoreVertical, Search, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import useResumeStore from '../store/resumeStore';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../services/api';

const templateColors = {
    professional: 'from-primary-500 to-blue-500',
    modern: 'from-accent-500 to-emerald-500',
    creative: 'from-rose-500 to-pink-500',
    minimal: 'from-slate-400 to-slate-500',
    executive: 'from-amber-500 to-orange-500',
    technical: 'from-cyan-500 to-blue-500',
};

const handleExportPdf = async (resumeId, resumeTitle) => {
    try {
        const response = await api.get(`/resumes/${resumeId}/export/pdf`, { responseType: 'blob' });
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${resumeTitle || 'Resume'}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success('PDF exported!');
    } catch {
        toast.error('Failed to export PDF');
    }
};

export default function ResumesPage() {
    const { resumes, isLoading, fetchResumes, deleteResume } = useResumeStore();
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [menuOpen, setMenuOpen] = useState(null);

    useEffect(() => { fetchResumes(); }, []);

    const filtered = resumes.filter((r) => r.title.toLowerCase().includes(search.toLowerCase()));

    const handleDelete = async (id) => {
        if (!confirm('Delete this resume?')) return;
        try {
            await deleteResume(id);
            toast.success('Resume deleted');
        } catch { toast.error('Failed to delete'); }
        setMenuOpen(null);
    };

    const handleDuplicate = async (id) => {
        try {
            const { data } = await api.post(`/resumes/${id}/duplicate`);
            await fetchResumes();
            toast.success('Resume duplicated');
        } catch { toast.error('Failed to duplicate'); }
        setMenuOpen(null);
    };

    if (isLoading) return <LoadingSpinner text="Loading resumes..." />;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-dark-100">My Resumes</h1>
                    <p className="text-dark-400 mt-1">{resumes.length} resume{resumes.length !== 1 ? 's' : ''} created</p>
                </div>
                <Link to="/resumes/new" className="btn-primary text-sm py-2.5">
                    <Plus className="w-4 h-4" /> New Resume
                </Link>
            </div>

            {resumes.length > 0 && (
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                    <input type="text" className="input-field pl-10" placeholder="Search resumes..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
            )}

            {filtered.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map((resume) => (
                        <div key={resume._id} className="glass-card-hover group relative">
                            <div className={`h-2 rounded-t-xl bg-gradient-to-r ${templateColors[resume.templateType] || templateColors.professional}`} />
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-semibold text-dark-100 truncate">{resume.title}</h3>
                                        <span className="badge badge-primary mt-1">{resume.templateType}</span>
                                    </div>
                                    <div className="relative">
                                        <button onClick={() => setMenuOpen(menuOpen === resume._id ? null : resume._id)} className="btn-ghost p-1.5 rounded-lg">
                                            <MoreVertical className="w-4 h-4" />
                                        </button>
                                        {menuOpen === resume._id && (
                                            <>
                                                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(null)} />
                                                <div className="absolute right-0 top-8 w-44 glass-card p-1.5 z-50 animate-fade-in shadow-xl">
                                                    <button onClick={() => { navigate(`/resumes/${resume._id}`); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dark-300 hover:bg-dark-700/50 rounded-lg"><Eye className="w-4 h-4" /> View/Edit</button>
                                                    <button onClick={() => handleDuplicate(resume._id)} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dark-300 hover:bg-dark-700/50 rounded-lg"><Copy className="w-4 h-4" /> Duplicate</button>
                                                    <button onClick={() => { handleExportPdf(resume._id, resume.title); setMenuOpen(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-dark-300 hover:bg-dark-700/50 rounded-lg"><Download className="w-4 h-4" /> Export PDF</button>
                                                    <div className="border-t border-dark-700/50 my-1" />
                                                    <button onClick={() => handleDelete(resume._id)} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /> Delete</button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {resume.atsScore > 0 && (
                                    <div className="mb-3">
                                        <div className="flex items-center justify-between text-xs mb-1">
                                            <span className="text-dark-400">ATS Score</span>
                                            <span className={`font-medium ${resume.atsScore >= 80 ? 'text-accent-400' : resume.atsScore >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{resume.atsScore}%</span>
                                        </div>
                                        <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full transition-all ${resume.atsScore >= 80 ? 'bg-accent-500' : resume.atsScore >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${resume.atsScore}%` }} />
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between mt-4">
                                    <span className="text-xs text-dark-500">Updated {new Date(resume.updatedAt).toLocaleDateString()}</span>
                                    <button onClick={() => navigate(`/resumes/${resume._id}`)} className="text-sm text-primary-400 hover:text-primary-300 font-medium">Edit →</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass-card p-16 text-center">
                    <FileText className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-dark-300 mb-2">{search ? 'No matching resumes' : 'No resumes yet'}</h3>
                    <p className="text-dark-500 mb-6">{search ? 'Try a different search term' : 'Create your first ATS-optimized resume with AI assistance'}</p>
                    {!search && <Link to="/resumes/new" className="btn-primary"><Plus className="w-4 h-4" /> Create Resume</Link>}
                </div>
            )}
        </div>
    );
}
