import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { Save, ArrowLeft, Plus, Trash2, Sparkles, Loader2, FileText, Eye, Download, ChevronDown, ChevronUp, AlertCircle, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import useResumeStore from '../store/resumeStore';
import LoadingSpinner from '../components/common/LoadingSpinner';

const templates = [
    { value: 'professional', label: 'Professional', desc: 'Classic corporate layout' },
    { value: 'modern', label: 'Modern', desc: 'Clean and contemporary' },
    { value: 'creative', label: 'Creative', desc: 'Stand out with color and style' },
    { value: 'minimal', label: 'Minimal', desc: 'Simple and elegant' },
    { value: 'technical', label: 'Technical', desc: 'Perfect for developers' },
    { value: 'executive', label: 'Executive', desc: 'For senior leadership' },
];

function CollapsibleSection({ title, defaultOpen = true, children, onAdd, addLabel }) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="glass-card overflow-hidden">
            <button type="button" onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-5 hover:bg-dark-700/20 transition-colors">
                <h3 className="text-base font-semibold text-dark-100">{title}</h3>
                <div className="flex items-center gap-2">
                    {onAdd && (
                        <button type="button" onClick={(e) => { e.stopPropagation(); onAdd(); }}
                            className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
                            <Plus className="w-4 h-4" /> {addLabel || 'Add'}
                        </button>
                    )}
                    {isOpen ? <ChevronUp className="w-5 h-5 text-dark-400" /> : <ChevronDown className="w-5 h-5 text-dark-400" />}
                </div>
            </button>
            {isOpen && <div className="px-5 pb-5 space-y-4 border-t border-dark-700/30 pt-4">{children}</div>}
        </div>
    );
}

export default function ResumeEditorPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentResume, fetchResume, updateResume, createResume } = useResumeStore();
    const [loading, setLoading] = useState(!!id);
    const [saving, setSaving] = useState(false);
    const [aiLoading, setAiLoading] = useState({});
    const [atsScore, setAtsScore] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [keywords, setKeywords] = useState([]);
    const [showAnalysis, setShowAnalysis] = useState(false);
    const [jobDesc, setJobDesc] = useState('');

    const [exporting, setExporting] = useState(false);

    const handleExport = async () => {
        if (!id) return;
        setExporting(true);
        try {
            const response = await api.get(`/resumes/${id}/export/pdf`, { responseType: 'blob' });
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${watch('title') || 'Resume'}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('PDF exported!');
        } catch {
            toast.error('Failed to export PDF');
        } finally { setExporting(false); }
    };

    const defaultValues = {
        title: 'My Resume',
        templateType: 'professional',
        targetRole: '',
        sections: {
            personalInfo: { fullName: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
            experience: [],
            education: [],
            skills: [],
            projects: [],
            certifications: [],
        },
    };

    const { register, control, handleSubmit, setValue, watch, reset, formState: { errors, isDirty } } = useForm({ defaultValues });

    const experienceFields = useFieldArray({ control, name: 'sections.experience' });
    const educationFields = useFieldArray({ control, name: 'sections.education' });
    const skillsFields = useFieldArray({ control, name: 'sections.skills' });
    const projectsFields = useFieldArray({ control, name: 'sections.projects' });
    const certsFields = useFieldArray({ control, name: 'sections.certifications' });

    useEffect(() => {
        if (id) {
            fetchResume(id).then((resume) => {
                // Map backend fields to form fields
                const experience = (resume.sections?.experience || []).map(exp => ({
                    ...exp,
                    highlights: Array.isArray(exp.bullets) ? exp.bullets.join('\n') : (exp.highlights || ''),
                }));
                const skills = (resume.sections?.skills || []).map(s => ({
                    ...s,
                    items: Array.isArray(s.items) ? s.items.join(', ') : (s.items || ''),
                }));
                const projects = (resume.sections?.projects || []).map(p => ({
                    ...p,
                    technologies: Array.isArray(p.technologies) ? p.technologies.join(', ') : (p.technologies || ''),
                    url: p.url || p.link || '',
                }));

                reset({
                    title: resume.title,
                    templateType: resume.templateType,
                    targetRole: resume.targetRole || '',
                    sections: {
                        personalInfo: resume.sections?.personalInfo || defaultValues.sections.personalInfo,
                        experience,
                        education: resume.sections?.education || [],
                        skills,
                        projects,
                        certifications: resume.sections?.certifications || [],
                    },
                });
                setAtsScore(resume.atsScore);
                setLoading(false);
            }).catch(() => { toast.error('Resume not found'); navigate('/resumes'); });
        }
    }, [id]);

    const onSubmit = async (rawData) => {
        setSaving(true);
        try {
            // Transform form data to match backend schema
            const data = {
                ...rawData,
                sections: {
                    ...rawData.sections,
                    experience: (rawData.sections?.experience || []).map((exp) => ({
                        ...exp,
                        bullets: typeof exp.highlights === 'string'
                            ? exp.highlights.split('\n').map(b => b.replace(/^[•\-]\s*/, '').trim()).filter(Boolean)
                            : Array.isArray(exp.highlights) ? exp.highlights : (exp.bullets || []),
                    })),
                    skills: (rawData.sections?.skills || []).map((s) => ({
                        ...s,
                        items: typeof s.items === 'string'
                            ? s.items.split(',').map(i => i.trim()).filter(Boolean)
                            : Array.isArray(s.items) ? s.items : [],
                    })),
                    projects: (rawData.sections?.projects || []).map((p) => ({
                        ...p,
                        technologies: typeof p.technologies === 'string'
                            ? p.technologies.split(',').map(t => t.trim()).filter(Boolean)
                            : Array.isArray(p.technologies) ? p.technologies : [],
                    })),
                },
            };
            // Remove highlights from experience (backend uses bullets)
            data.sections.experience.forEach(exp => delete exp.highlights);

            if (id) {
                await updateResume(id, data);
                toast.success('Resume saved!');
            } else {
                const resume = await createResume(data);
                toast.success('Resume created!');
                navigate(`/resumes/${resume._id}`, { replace: true });
            }
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed to save');
        } finally { setSaving(false); }
    };

    const generateBullets = async (index) => {
        const exp = watch(`sections.experience.${index}`);
        setAiLoading((p) => ({ ...p, [`bullets-${index}`]: true }));
        try {
            const { data } = await api.post('/ai/resume/generate-bullets', {
                position: exp.position, company: exp.company, description: typeof exp.highlights === 'string' ? exp.highlights : (Array.isArray(exp.highlights) ? exp.highlights.join('\n') : ''),
            });
            // Set as newline-separated string for the textarea
            const bulletsText = Array.isArray(data.data.bullets) ? data.data.bullets.map(b => `• ${b}`).join('\n') : (data.data.bullets || '');
            setValue(`sections.experience.${index}.highlights`, bulletsText, { shouldDirty: true });
            toast.success('AI bullets generated!');
        } catch { toast.error('Failed to generate bullets'); }
        finally { setAiLoading((p) => ({ ...p, [`bullets-${index}`]: false })); }
    };

    const generateSummary = async () => {
        setAiLoading((p) => ({ ...p, summary: true }));
        try {
            const skills = watch('sections.skills')?.map((s) => s.category) || [];
            const { data } = await api.post('/ai/resume/generate-summary', {
                name: watch('sections.personalInfo.fullName'), title: watch('targetRole'), skills,
            });
            setValue('sections.personalInfo.summary', data.data.summary);
            toast.success('AI summary generated!');
        } catch { toast.error('Failed to generate summary'); }
        finally { setAiLoading((p) => ({ ...p, summary: false })); }
    };

    const analyzeATS = async () => {
        if (!id) { toast.error('Save the resume first'); return; }
        setAiLoading((p) => ({ ...p, ats: true }));
        try {
            const { data } = await api.post(`/resumes/${id}/ats-analysis`);
            setAtsScore(data.data.atsScore);

            // Also get detailed improvements
            const { data: impRes } = await api.post('/ai/resume/improve', { sections: watch('sections') });
            setSuggestions(impRes.data.suggestions || []);

            setShowAnalysis(true);
            toast.success(`ATS Score: ${data.data.atsScore}%`);
        } catch { toast.error('ATS analysis failed'); }
        finally { setAiLoading((p) => ({ ...p, ats: false })); }
    };

    const extractKeywords = async () => {
        if (!jobDesc.trim()) { toast.error('Paste a job description first'); return; }
        setAiLoading((p) => ({ ...p, keywords: true }));
        try {
            const { data } = await api.post('/ai/resume/extract-keywords', { jobDescription: jobDesc });
            setKeywords(data.data.keywords || []);
            toast.success('Keywords extracted!');
        } catch { toast.error('Failed to extract keywords'); }
        finally { setAiLoading((p) => ({ ...p, keywords: false })); }
    };

    if (loading) return <LoadingSpinner text="Loading resume..." />;

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('/resumes')} className="btn-ghost p-2"><ArrowLeft className="w-5 h-5" /></button>
                    <div>
                        <h1 className="text-2xl font-bold text-dark-100">{id ? 'Edit Resume' : 'New Resume'}</h1>
                        {atsScore !== null && (
                            <span className={`badge mt-1 ${atsScore >= 80 ? 'badge-accent' : atsScore >= 60 ? 'badge-warning' : 'badge-danger'}`}>
                                ATS Score: {atsScore}%
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={analyzeATS} disabled={aiLoading.ats} className="btn-secondary text-sm py-2">
                        {aiLoading.ats ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />} ATS Check
                    </button>
                    {id && (
                        <button type="button" onClick={handleExport} disabled={exporting} className="btn-secondary text-sm py-2">
                            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export
                        </button>
                    )}
                    <button type="button" onClick={handleSubmit(onSubmit)} disabled={saving} className="btn-primary text-sm py-2">
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 space-y-5">
                    {/* Meta */}
                    <div className="glass-card p-5">
                        <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                                <label className="label-text">Resume Title</label>
                                <input className="input-field" placeholder="My Resume" {...register('title')} />
                            </div>
                            <div>
                                <label className="label-text">Template</label>
                                <select className="input-field" {...register('templateType')}>
                                    {templates.map((t) => <option key={t.value} value={t.value}>{t.label} — {t.desc}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label-text">Target Role</label>
                                <input className="input-field" placeholder="Full Stack Developer" {...register('targetRole')} />
                            </div>
                        </div>
                    </div>

                    {/* Personal Info */}
                    <CollapsibleSection title="Personal Information">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div><label className="label-text">Full Name</label><input className="input-field" placeholder="Jane Doe" {...register('sections.personalInfo.fullName')} /></div>
                            <div><label className="label-text">Email</label><input className="input-field" placeholder="jane@email.com" {...register('sections.personalInfo.email')} /></div>
                            <div><label className="label-text">Phone</label><input className="input-field" placeholder="+1 555-0123" {...register('sections.personalInfo.phone')} /></div>
                            <div><label className="label-text">Location</label><input className="input-field" placeholder="San Francisco, CA" {...register('sections.personalInfo.location')} /></div>
                            <div><label className="label-text">LinkedIn</label><input className="input-field" placeholder="linkedin.com/in/janedoe" {...register('sections.personalInfo.linkedin')} /></div>
                            <div><label className="label-text">GitHub</label><input className="input-field" placeholder="github.com/janedoe" {...register('sections.personalInfo.github')} /></div>
                            <div className="sm:col-span-2"><label className="label-text">Portfolio</label><input className="input-field" placeholder="janedoe.dev" {...register('sections.personalInfo.portfolio')} /></div>
                        </div>
                        <div>
                            <div className="flex items-center justify-between">
                                <label className="label-text">Professional Summary</label>
                                <button type="button" onClick={generateSummary} disabled={aiLoading.summary} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 mb-2">
                                    {aiLoading.summary ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Generate
                                </button>
                            </div>
                            <textarea className="input-field min-h-[100px] resize-y" placeholder="A brief professional summary..." {...register('sections.personalInfo.summary')} />
                        </div>
                    </CollapsibleSection>

                    {/* Experience */}
                    <CollapsibleSection title="Work Experience" onAdd={() => experienceFields.append({ company: '', position: '', startDate: '', endDate: '', current: false, location: '', highlights: '' })} addLabel="Add Experience">
                        {experienceFields.fields.map((field, index) => (
                            <div key={field.id} className="p-4 bg-dark-900/40 rounded-xl space-y-3 relative">
                                <button type="button" onClick={() => experienceFields.remove(index)} className="absolute top-3 right-3 text-dark-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    <div><label className="label-text text-xs">Company</label><input className="input-field text-sm py-2" {...register(`sections.experience.${index}.company`)} /></div>
                                    <div><label className="label-text text-xs">Position</label><input className="input-field text-sm py-2" {...register(`sections.experience.${index}.position`)} /></div>
                                    <div><label className="label-text text-xs">Start Date</label><input className="input-field text-sm py-2" placeholder="Jan 2023" {...register(`sections.experience.${index}.startDate`)} /></div>
                                    <div><label className="label-text text-xs">End Date</label><input className="input-field text-sm py-2" placeholder="Present" {...register(`sections.experience.${index}.endDate`)} /></div>
                                </div>
                                <div>
                                    <div className="flex items-center justify-between">
                                        <label className="label-text text-xs">Highlights (one per line)</label>
                                        <button type="button" onClick={() => generateBullets(index)} disabled={aiLoading[`bullets-${index}`]} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 mb-1">
                                            {aiLoading[`bullets-${index}`] ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Bullets
                                        </button>
                                    </div>
                                    <textarea className="input-field text-sm py-2 min-h-[80px] resize-y" placeholder="• Led the development of..." {...register(`sections.experience.${index}.highlights`)} />
                                </div>
                            </div>
                        ))}
                        {experienceFields.fields.length === 0 && <p className="text-dark-500 text-sm text-center py-4">No experience entries yet</p>}
                    </CollapsibleSection>

                    {/* Education */}
                    <CollapsibleSection title="Education" defaultOpen={false} onAdd={() => educationFields.append({ institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' })} addLabel="Add Education">
                        {educationFields.fields.map((field, index) => (
                            <div key={field.id} className="p-4 bg-dark-900/40 rounded-xl space-y-3 relative">
                                <button type="button" onClick={() => educationFields.remove(index)} className="absolute top-3 right-3 text-dark-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    <div><label className="label-text text-xs">Institution</label><input className="input-field text-sm py-2" {...register(`sections.education.${index}.institution`)} /></div>
                                    <div><label className="label-text text-xs">Degree</label><input className="input-field text-sm py-2" {...register(`sections.education.${index}.degree`)} /></div>
                                    <div><label className="label-text text-xs">Field of Study</label><input className="input-field text-sm py-2" {...register(`sections.education.${index}.field`)} /></div>
                                    <div><label className="label-text text-xs">GPA</label><input className="input-field text-sm py-2" {...register(`sections.education.${index}.gpa`)} /></div>
                                </div>
                            </div>
                        ))}
                        {educationFields.fields.length === 0 && <p className="text-dark-500 text-sm text-center py-4">No education entries yet</p>}
                    </CollapsibleSection>

                    {/* Skills */}
                    <CollapsibleSection title="Skills" defaultOpen={false} onAdd={() => skillsFields.append({ category: '', items: '' })} addLabel="Add Category">
                        {skillsFields.fields.map((field, index) => (
                            <div key={field.id} className="flex items-start gap-3">
                                <div className="flex-1 grid sm:grid-cols-2 gap-3">
                                    <div><input className="input-field text-sm py-2" placeholder="Category (e.g., Languages)" {...register(`sections.skills.${index}.category`)} /></div>
                                    <div><input className="input-field text-sm py-2" placeholder="JavaScript, Python, Go" {...register(`sections.skills.${index}.items`)} /></div>
                                </div>
                                <button type="button" onClick={() => skillsFields.remove(index)} className="mt-1 text-dark-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        ))}
                        {skillsFields.fields.length === 0 && <p className="text-dark-500 text-sm text-center py-4">No skills yet</p>}
                    </CollapsibleSection>

                    {/* Projects */}
                    <CollapsibleSection title="Projects" defaultOpen={false} onAdd={() => projectsFields.append({ name: '', description: '', technologies: '', url: '' })} addLabel="Add Project">
                        {projectsFields.fields.map((field, index) => (
                            <div key={field.id} className="p-4 bg-dark-900/40 rounded-xl space-y-3 relative">
                                <button type="button" onClick={() => projectsFields.remove(index)} className="absolute top-3 right-3 text-dark-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    <div><label className="label-text text-xs">Project Name</label><input className="input-field text-sm py-2" {...register(`sections.projects.${index}.name`)} /></div>
                                    <div><label className="label-text text-xs">Technologies</label><input className="input-field text-sm py-2" placeholder="React, Node.js" {...register(`sections.projects.${index}.technologies`)} /></div>
                                </div>
                                <div><label className="label-text text-xs">Description</label><textarea className="input-field text-sm py-2 min-h-[60px] resize-y" {...register(`sections.projects.${index}.description`)} /></div>
                                <div><label className="label-text text-xs">URL</label><input className="input-field text-sm py-2" placeholder="https://..." {...register(`sections.projects.${index}.url`)} /></div>
                            </div>
                        ))}
                        {projectsFields.fields.length === 0 && <p className="text-dark-500 text-sm text-center py-4">No projects yet</p>}
                    </CollapsibleSection>

                    {/* Certifications */}
                    <CollapsibleSection title="Certifications" defaultOpen={false} onAdd={() => certsFields.append({ name: '', issuer: '', date: '', url: '' })} addLabel="Add Cert">
                        {certsFields.fields.map((field, index) => (
                            <div key={field.id} className="flex items-start gap-3">
                                <div className="flex-1 grid sm:grid-cols-3 gap-3">
                                    <input className="input-field text-sm py-2" placeholder="Certification Name" {...register(`sections.certifications.${index}.name`)} />
                                    <input className="input-field text-sm py-2" placeholder="Issuer" {...register(`sections.certifications.${index}.issuer`)} />
                                    <input className="input-field text-sm py-2" placeholder="Date" {...register(`sections.certifications.${index}.date`)} />
                                </div>
                                <button type="button" onClick={() => certsFields.remove(index)} className="mt-1 text-dark-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        ))}
                        {certsFields.fields.length === 0 && <p className="text-dark-500 text-sm text-center py-4">No certifications yet</p>}
                    </CollapsibleSection>
                </div>

                {/* AI Sidebar */}
                <div className="space-y-6">
                    {/* ATS Analysis */}
                    <div className="glass-card p-6 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-primary-500/5 rounded-full blur-2xl" />
                        <h3 className="text-lg font-bold text-dark-100 flex items-center gap-2 mb-4">
                            <Sparkles className="w-4 h-4 text-primary-400" /> AI Optimization
                        </h3>

                        {!showAnalysis && !aiLoading.ats ? (
                            <div className="text-center py-6">
                                <p className="text-sm text-dark-400 mb-4">Run ATS analysis to see how your resume scores and get improvement tips.</p>
                                <button type="button" onClick={analyzeATS} className="btn-primary w-full py-2">Analyze Now</button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="text-center">
                                    <div className={`text-5xl font-black mb-1 ${atsScore >= 80 ? 'text-accent-400' : 'text-amber-400'}`}>
                                        {atsScore}%
                                    </div>
                                    <div className="text-xs uppercase tracking-widest text-dark-500 font-bold">ATS Score</div>
                                </div>

                                <div className="space-y-3">
                                    <h4 className="text-xs font-bold uppercase text-dark-400 tracking-wider">Critical Suggestions</h4>
                                    {suggestions.map((s, i) => (
                                        <div key={i} className="p-3 rounded-lg bg-dark-900/50 border-l-2 border-primary-500 flex items-start gap-2">
                                            <AlertCircle className="w-3.5 h-3.5 text-primary-400 mt-0.5" />
                                            <span className="text-xs text-dark-200">{s.message}</span>
                                        </div>
                                    ))}
                                    {suggestions.length === 0 && <p className="text-xs text-dark-500 italic">No major issues found!</p>}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Keyword Matcher */}
                    <div className="glass-card p-6 bg-accent-500/5 border-accent-500/20">
                        <h3 className="text-lg font-bold text-dark-100 flex items-center gap-2 mb-4">
                            <Target className="w-4 h-4 text-accent-400" /> Keyword Extractor
                        </h3>
                        <p className="text-xs text-dark-400 mb-3">Paste a job description to extract the most important keywords to include.</p>
                        <textarea
                            className="input-field text-xs py-2 min-h-[80px] mb-3"
                            placeholder="Paste JD here..."
                            value={jobDesc}
                            onChange={(e) => setJobDesc(e.target.value)}
                        />
                        <button
                            type="button"
                            onClick={extractKeywords}
                            disabled={aiLoading.keywords}
                            className="btn-accent w-full py-2 text-sm"
                        >
                            {aiLoading.keywords ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Extract Keywords'}
                        </button>

                        {keywords.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {keywords.map((k, i) => (
                                    <span key={i} className="px-2 py-0.5 rounded bg-dark-800 text-[10px] text-accent-300 border border-accent-500/20">
                                        {k.keyword} ({k.count})
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
}
