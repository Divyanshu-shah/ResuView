import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
    Sparkles, ArrowRight, FileText, Mic, BarChart3, Shield, Zap, Globe, Check,
    Users, Brain, Code2, MessageSquare, Target, Layers, Award, TrendingUp,
    ArrowLeft, BookOpen, Cpu, Lightbulb, GraduationCap, Menu, X
} from 'lucide-react';
import AnimatedSection, { AnimatedItem } from '../components/common/AnimatedSection';
import WarpBackground from '../components/common/WarpBackground';

const ease = [0.25, 0.46, 0.45, 0.94];

// ── Data ────────────────────────────────

const platformFeatures = [
    {
        icon: FileText,
        title: 'AI Resume Builder',
        desc: 'Our intelligent resume engine analyzes job descriptions and builds perfectly optimized resumes tailored to each position.',
        details: [
            '6+ ATS-optimized professional templates',
            'AI-powered bullet point generator from raw experience',
            'Real-time ATS scoring with keyword gap analysis',
            'One-click export to PDF, DOCX, and LaTeX',
            'Smart section reordering based on job relevance',
        ],
        image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=700&h=450&fit=crop&q=80',
        color: 'from-primary-500 to-blue-500',
    },
    {
        icon: Mic,
        title: 'Interview Simulator',
        desc: 'Practice with AI interviewers that adapt to your skill level, ask dynamic follow-ups, and provide instant feedback.',
        details: [
            '5 interview types: DSA, System Design, Behavioral, HR, and Custom',
            '4 AI personas with distinct interviewing styles',
            'Real-time voice and text-based interview modes',
            'Dynamic follow-up questions based on your answers',
            'Detailed scorecard with improvement suggestions',
        ],
        image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=700&h=450&fit=crop&q=80',
        color: 'from-accent-500 to-emerald-500',
    },
    {
        icon: BarChart3,
        title: 'Analytics & Insights',
        desc: 'Comprehensive dashboard with performance tracking, skill gap analysis, and AI-generated improvement roadmaps.',
        details: [
            'Performance trends over time with visual graphs',
            'Skill-wise breakdown across all interview domains',
            'Peer percentile ranking against other candidates',
            'AI-generated personalized study roadmaps',
            'Interview readiness score before each session',
        ],
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=700&h=450&fit=crop&q=80',
        color: 'from-amber-500 to-orange-500',
    },
];

const interviewTypes = [
    { icon: Code2, name: 'DSA & Algorithms', desc: 'Arrays, trees, graphs, dynamic programming, and more with real-time code evaluation.' },
    { icon: Layers, name: 'System Design', desc: 'Design scalable architectures — from URL shorteners to distributed databases.' },
    { icon: MessageSquare, name: 'Behavioral', desc: 'STAR-method practice with situation-based questions from real company interviews.' },
    { icon: Users, name: 'HR Round', desc: 'Salary negotiation, cultural fit, strengths/weaknesses — the human side of interviews.' },
    { icon: Target, name: 'Custom Topic', desc: 'Upload your own topics or paste a job description and let AI generate targeted questions.' },
];

const aiPersonas = [
    { name: 'The Mentor', style: 'Supportive & Educational', desc: 'Guides you through problems, offers hints, and explains concepts along the way.', emoji: '🧑‍🏫' },
    { name: 'The Challenger', style: 'Rigorous & Demanding', desc: 'Pushes you to your limits with hard follow-ups and edge cases. Emulates FAANG rounds.', emoji: '⚡' },
    { name: 'The Explorer', style: 'Curious & Conversational', desc: 'Asks open-ended questions about your thought process and design decisions.', emoji: '🔍' },
    { name: 'The Evaluator', style: 'Structured & Objective', desc: 'Scores you on predefined rubrics with detailed category-wise feedback.', emoji: '📋' },
];

const techStack = [
    { name: 'React', desc: 'Modern UI framework' },
    { name: 'Node.js', desc: 'Backend runtime' },
    { name: 'MongoDB', desc: 'Document database' },
    { name: 'JWT Auth', desc: 'Secure authentication' },
    { name: 'Gemini AI', desc: 'AI generation engine' },
    { name: 'Framer Motion', desc: 'Smooth animations' },
];

export default function LearnMorePage() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 80, damping: 25, restDelta: 0.001 });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-dark-950 selection:bg-primary-500/30 overflow-x-hidden">
            {/* Scroll progress */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 origin-left z-50"
                style={{ scaleX, willChange: 'transform' }}
            />

            {/* Warp Background */}
            <WarpBackground />

            {/* Header */}
            <header className="relative z-40 border-b border-dark-800/20 backdrop-blur-xl sticky top-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, ease }}
                            className="flex items-center gap-2 cursor-pointer group"
                        >
                            <motion.div
                                whileHover={{ rotate: 180 }}
                                transition={{ duration: 0.5, ease }}
                                className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/20"
                            >
                                <Sparkles className="w-5 h-5 text-white" />
                            </motion.div>
                            <span className="text-xl font-bold tracking-tight">
                                <span className="text-primary-400">Interview</span>
                                <span className="text-accent-400">Craft</span>
                                <span className="text-dark-500 ml-1 text-xs font-medium tracking-widest uppercase">AI</span>
                            </span>
                        </motion.div>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, ease, delay: 0.1 }}
                        className="hidden md:flex items-center gap-6"
                    >
                        <Link to="/" className="text-sm font-medium text-dark-400 hover:text-white transition-colors flex items-center gap-1">
                            <ArrowLeft className="w-4 h-4" /> Home
                        </Link>
                        <Link to="/contact" className="text-sm font-medium text-dark-400 hover:text-white transition-colors">Contact</Link>
                        <Link to="/register">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="btn-primary text-sm py-2 px-6 shadow-xl shadow-primary-500/20"
                            >
                                Get Started <ArrowRight className="w-4 h-4 ml-1" />
                            </motion.button>
                        </Link>
                    </motion.div>

                    <button className="md:hidden text-dark-300 hover:text-white p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-dark-800/30 bg-dark-950/95 backdrop-blur-xl px-4 py-4 space-y-3 animate-fade-in">
                        <Link to="/" className="block text-sm font-medium text-dark-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}><ArrowLeft className="w-4 h-4 inline mr-1" /> Home</Link>
                        <Link to="/contact" className="block text-sm font-medium text-dark-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
                        <Link to="/register" className="block" onClick={() => setMobileMenuOpen(false)}>
                            <button className="btn-primary text-sm py-2 px-6 w-full">Get Started <ArrowRight className="w-4 h-4 ml-1" /></button>
                        </Link>
                    </div>
                )}
            </header>

            {/* ═══ Hero ═══ */}
            <section className="relative z-10 pt-24 pb-16 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease, delay: 0.1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-xs font-semibold tracking-wider uppercase mb-6"
                    >
                        <BookOpen className="w-3.5 h-3.5 text-accent-400" /> Platform Overview
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.2 }}
                        className="text-4xl sm:text-5xl lg:text-7xl font-black leading-[1.1] mb-6 tracking-tight text-white"
                    >
                        Everything Inside{' '}
                        <span className="gradient-text-shimmer">ResuView</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.35 }}
                        className="text-lg sm:text-xl text-dark-400 max-w-2xl mx-auto leading-relaxed mb-10"
                    >
                        A deep dive into how our AI-powered platform helps students build winning resumes, ace mock interviews, and land their dream placements.
                    </motion.p>

                    {/* Quick nav pills */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease, delay: 0.5 }}
                        className="flex flex-wrap items-center justify-center gap-3"
                    >
                        {['Resume Builder', 'Interview Simulator', 'Analytics', 'AI Personas', 'Tech Stack'].map((label, i) => (
                            <a
                                key={i}
                                href={`#section-${i}`}
                                className="px-4 py-2 rounded-full text-xs font-semibold bg-dark-800/60 border border-dark-700/50 text-dark-300 hover:text-white hover:border-primary-500/30 hover:bg-dark-800 transition-all"
                            >
                                {label}
                            </a>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ═══ Platform Features — Deep Dive ═══ */}
            {platformFeatures.map((feature, i) => {
                const Icon = feature.icon;
                const isReversed = i % 2 !== 0;
                return (
                    <section
                        key={i}
                        id={`section-${i}`}
                        className={`relative z-10 py-24 px-4 ${i % 2 === 0 ? '' : 'bg-dark-900/40 backdrop-blur-sm'}`}
                    >
                        <div className="max-w-6xl mx-auto">
                            <AnimatedSection>
                                <div className={`flex flex-col ${isReversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 lg:gap-16`}>
                                    {/* Image */}
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ duration: 0.4, ease }}
                                        className="w-full lg:w-1/2 relative group"
                                    >
                                        <div className="rounded-2xl overflow-hidden border border-dark-700/40 shadow-2xl">
                                            <img
                                                src={feature.image}
                                                alt={feature.title}
                                                className="w-full h-[300px] sm:h-[360px] object-cover group-hover:scale-105 transition-transform duration-500"
                                                loading="lazy"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent rounded-2xl" />
                                        </div>
                                        {/* Feature badge */}
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            whileInView={{ scale: 1 }}
                                            viewport={{ once: true }}
                                            transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.3 }}
                                            className={`absolute -top-4 ${isReversed ? '-right-4' : '-left-4'} w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-xl shadow-primary-500/20 z-10`}
                                        >
                                            <Icon className="w-7 h-7 text-white" />
                                        </motion.div>
                                    </motion.div>

                                    {/* Content */}
                                    <motion.div
                                        initial={{ opacity: 0, x: isReversed ? -40 : 40 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true, margin: "-60px" }}
                                        transition={{ duration: 0.7, ease: [0.33, 1, 0.68, 1], delay: 0.2 }}
                                        className="w-full lg:w-1/2 space-y-6"
                                    >
                                        <h2 className="text-3xl sm:text-4xl font-black text-white">{feature.title}</h2>
                                        <p className="text-dark-400 text-lg leading-relaxed">{feature.desc}</p>

                                        {/* Feature checklist */}
                                        <div className="space-y-3 pt-2">
                                            {feature.details.map((detail, j) => (
                                                <motion.div
                                                    key={j}
                                                    initial={{ opacity: 0, x: 20 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    viewport={{ once: true }}
                                                    transition={{ delay: 0.3 + j * 0.08, duration: 0.4, ease }}
                                                    className="flex items-start gap-3"
                                                >
                                                    <div className="mt-1 w-5 h-5 rounded-full bg-accent-500/15 flex items-center justify-center shrink-0">
                                                        <Check className="w-3 h-3 text-accent-400" />
                                                    </div>
                                                    <span className="text-dark-300 text-sm leading-relaxed">{detail}</span>
                                                </motion.div>
                                            ))}
                                        </div>

                                        <Link to="/register" className="inline-flex items-center gap-2 text-primary-400 font-semibold hover:text-primary-300 transition-colors group/link pt-2">
                                            Try {feature.title} <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                                        </Link>
                                    </motion.div>
                                </div>
                            </AnimatedSection>
                        </div>
                    </section>
                );
            })}

            {/* ═══ Interview Types ═══ */}
            <section id="section-3" className="relative z-10 py-28 px-4">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                            5 Interview Types,{' '}
                            <span className="gradient-text-shimmer">One Platform</span>
                        </h2>
                        <p className="text-dark-400 max-w-2xl mx-auto text-lg">From coding challenges to HR conversations, practice every round you'll face in real placements.</p>
                    </AnimatedSection>

                    <AnimatedSection stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {interviewTypes.map((type, i) => {
                            const Icon = type.icon;
                            return (
                                <AnimatedItem key={i}>
                                    <motion.div
                                        whileHover={{ y: -5, boxShadow: "0 15px 30px -5px rgba(57, 255, 20, 0.15)" }}
                                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                        className="glass-card p-7 border-dark-700/50 hover:border-primary-500/30 transition-all group h-full"
                                    >
                                        <motion.div
                                            whileHover={{ rotate: 360, scale: 1.1 }}
                                            transition={{ duration: 0.5 }}
                                            className="mb-5 p-3 rounded-xl bg-primary-500/10 w-fit"
                                        >
                                            <Icon className="w-6 h-6 text-primary-400" />
                                        </motion.div>
                                        <h3 className="font-bold text-white text-lg mb-2 group-hover:text-primary-400 transition-colors">{type.name}</h3>
                                        <p className="text-sm text-dark-400 leading-relaxed">{type.desc}</p>
                                    </motion.div>
                                </AnimatedItem>
                            );
                        })}

                        {/* Extra card — CTA */}
                        <AnimatedItem>
                            <Link to="/register">
                                <motion.div
                                    whileHover={{ y: -5 }}
                                    className="glass-card p-7 border-primary-500/20 bg-gradient-to-br from-primary-500/10 to-accent-500/5 h-full flex flex-col items-center justify-center text-center group cursor-pointer"
                                >
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                                        <ArrowRight className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="font-bold text-white text-lg mb-2">Start Practicing</h3>
                                    <p className="text-sm text-dark-400">Create your free account and begin your first mock interview in under 2 minutes.</p>
                                </motion.div>
                            </Link>
                        </AnimatedItem>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ AI Personas ═══ */}
            <section className="relative z-10 py-28 px-4 bg-dark-900/40 backdrop-blur-sm">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                            Meet Your AI{' '}
                            <span className="gradient-text-shimmer">Interviewers</span>
                        </h2>
                        <p className="text-dark-400 max-w-2xl mx-auto text-lg">Choose a persona that matches the interviewing style you want to prepare for.</p>
                    </AnimatedSection>

                    <AnimatedSection stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {aiPersonas.map((persona, i) => (
                            <AnimatedItem key={i}>
                                <motion.div
                                    whileHover={{ y: -8, boxShadow: "0 20px 40px -10px rgba(57, 255, 20, 0.2)" }}
                                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                    className="glass-card p-8 border-dark-700/50 hover:border-primary-500/30 transition-all h-full flex flex-col items-center text-center group"
                                >
                                    <motion.div
                                        whileHover={{ scale: 1.2, rotate: 10 }}
                                        className="text-4xl mb-4"
                                    >
                                        {persona.emoji}
                                    </motion.div>
                                    <h3 className="font-bold text-white text-lg mb-1 group-hover:text-primary-400 transition-colors">{persona.name}</h3>
                                    <span className="text-xs font-semibold text-accent-400 bg-accent-500/10 px-3 py-1 rounded-full mb-3">{persona.style}</span>
                                    <p className="text-sm text-dark-400 leading-relaxed flex-grow">{persona.desc}</p>
                                </motion.div>
                            </AnimatedItem>
                        ))}
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ How Scoring Works ═══ */}
            <section className="relative z-10 py-28 px-4">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                            How We{' '}
                            <span className="gradient-text-shimmer">Score You</span>
                        </h2>
                        <p className="text-dark-400 max-w-2xl mx-auto text-lg">Transparent, rubric-based evaluation across multiple dimensions.</p>
                    </AnimatedSection>

                    <AnimatedSection>
                        <div className="grid sm:grid-cols-2 gap-6">
                            {[
                                { label: 'Technical Accuracy', value: '40%', desc: 'Correctness of your solution, optimal complexity, and edge case handling.', icon: Code2 },
                                { label: 'Communication', value: '25%', desc: 'Clarity of explanation, structured thinking, and articulation of trade-offs.', icon: MessageSquare },
                                { label: 'Problem Solving', value: '20%', desc: 'Approach selection, debugging methodology, and iterative refinement.', icon: Lightbulb },
                                { label: 'Code Quality', value: '15%', desc: 'Clean code practices, naming conventions, modularity, and readability.', icon: Layers },
                            ].map((metric, i) => {
                                const Icon = metric.icon;
                                return (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.1, duration: 0.5, ease }}
                                        whileHover={{ scale: 1.02 }}
                                        className="glass-card p-6 border-dark-700/50 flex gap-5 items-start group hover:border-primary-500/30 transition-all"
                                    >
                                        <div className="p-3 rounded-xl bg-primary-500/10 shrink-0 group-hover:bg-primary-500/20 transition-colors">
                                            <Icon className="w-6 h-6 text-primary-400" />
                                        </div>
                                        <div className="flex-grow">
                                            <div className="flex items-center justify-between mb-1">
                                                <h4 className="font-bold text-white">{metric.label}</h4>
                                                <span className="text-primary-400 font-black text-lg">{metric.value}</span>
                                            </div>
                                            <p className="text-sm text-dark-400 leading-relaxed">{metric.desc}</p>
                                            {/* Progress bar */}
                                            <div className="mt-3 h-1.5 rounded-full bg-dark-800 overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    whileInView={{ width: metric.value }}
                                                    viewport={{ once: true }}
                                                    transition={{ duration: 1, delay: 0.5 + i * 0.15, ease: [0.33, 1, 0.68, 1] }}
                                                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ Built With ═══ */}
            <section id="section-4" className="relative z-10 py-28 px-4 bg-dark-900/40 backdrop-blur-sm">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                            Built With{' '}
                            <span className="gradient-text-shimmer">Modern Tech</span>
                        </h2>
                        <p className="text-dark-400 max-w-2xl mx-auto text-lg">A robust, production-grade stack powering an enterprise-quality experience.</p>
                    </AnimatedSection>

                    <AnimatedSection stagger className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                        {techStack.map((tech, i) => (
                            <AnimatedItem key={i}>
                                <motion.div
                                    whileHover={{ y: -4, scale: 1.03 }}
                                    className="glass-card p-6 border-dark-700/50 text-center group hover:border-primary-500/30 transition-all"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-primary-500/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-500/20 transition-colors">
                                        <Cpu className="w-6 h-6 text-primary-400" />
                                    </div>
                                    <h4 className="font-bold text-white mb-1 group-hover:text-primary-400 transition-colors">{tech.name}</h4>
                                    <p className="text-xs text-dark-500">{tech.desc}</p>
                                </motion.div>
                            </AnimatedItem>
                        ))}
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ Who Is This For ═══ */}
            <section className="relative z-10 py-28 px-4">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                            Built For{' '}
                            <span className="gradient-text-shimmer">Students</span>
                        </h2>
                        <p className="text-dark-400 max-w-2xl mx-auto text-lg">Whether you're a fresh grad or a seasoned student, ResuView adapts to your level.</p>
                    </AnimatedSection>

                    <AnimatedSection stagger className="grid sm:grid-cols-3 gap-8">
                        {[
                            {
                                icon: GraduationCap,
                                title: 'Final Year Students',
                                desc: 'Preparing for campus placements? Practice company-specific interview patterns and boost your confidence before the big day.',
                                image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=500&h=300&fit=crop&q=80',
                            },
                            {
                                icon: Brain,
                                title: 'Competitive Programmers',
                                desc: 'Sharpen your DSA skills with timed coding challenges and AI-generated follow-ups that mirror real online assessments.',
                                image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500&h=300&fit=crop&q=80',
                            },
                            {
                                icon: TrendingUp,
                                title: 'Career Switchers',
                                desc: 'Transitioning into tech? Our AI resume builder and structured interview paths help you present your transferable skills effectively.',
                                image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500&h=300&fit=crop&q=80',
                            },
                        ].map((audience, i) => {
                            const Icon = audience.icon;
                            return (
                                <AnimatedItem key={i}>
                                    <motion.div
                                        whileHover={{ y: -8 }}
                                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                        className="glass-card overflow-hidden border-dark-700/50 hover:border-primary-500/30 transition-all h-full flex flex-col group"
                                    >
                                        <div className="relative h-44 overflow-hidden">
                                            <img
                                                src={audience.image}
                                                alt={audience.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                loading="lazy"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/60 to-transparent" />
                                            <div className="absolute top-4 left-4 p-2.5 rounded-xl bg-dark-900/70 backdrop-blur-sm border border-dark-700/50">
                                                <Icon className="w-5 h-5 text-primary-400" />
                                            </div>
                                        </div>
                                        <div className="p-7 flex-grow flex flex-col">
                                            <h3 className="font-bold text-white text-xl mb-3 group-hover:text-primary-400 transition-colors">{audience.title}</h3>
                                            <p className="text-sm text-dark-400 leading-relaxed flex-grow">{audience.desc}</p>
                                        </div>
                                    </motion.div>
                                </AnimatedItem>
                            );
                        })}
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ CTA ═══ */}
            <section className="relative z-10 py-32 px-4">
                <AnimatedSection className="max-w-4xl mx-auto">
                    <motion.div
                        whileHover={{ scale: 1.01 }}
                        transition={{ duration: 0.4, ease }}
                        className="glass-card bg-gradient-to-br from-primary-600/20 via-accent-600/10 to-transparent p-8 sm:p-16 lg:p-20 text-center relative overflow-hidden border-dark-700/30 rounded-2xl sm:rounded-[3rem]"
                    >
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary-500/10 rounded-full translate-x-1/2 -translate-y-1/2" style={{ filter: 'blur(100px)' }} />

                        <h2 className="text-4xl sm:text-5xl font-black mb-6 text-white leading-tight relative z-10">
                            Ready to{' '}
                            <span className="gradient-text-shimmer">Get Started</span>?
                        </h2>
                        <p className="text-dark-300 mb-10 text-lg max-w-xl mx-auto leading-relaxed relative z-10">
                            Create your free account in 30 seconds. No credit card required. Start building your resume and practicing interviews today.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
                            <Link to="/register">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-primary text-lg px-10 py-4 shadow-[0_20px_60px_-15px_rgba(57,255,20,0.5)]"
                                >
                                    Create Free Account <ArrowRight className="w-5 h-5 ml-2" />
                                </motion.button>
                            </Link>
                            <Link to="/contact">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-secondary text-lg px-10 py-4 border-dark-700/50"
                                >
                                    Contact Us
                                </motion.button>
                            </Link>
                        </div>
                    </motion.div>
                </AnimatedSection>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-dark-800/30 py-12 px-4 bg-dark-950/80 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-primary-400" />
                        <span className="text-xl font-bold">
                            <span className="text-primary-400">Resu</span>
                            <span className="text-accent-400">View</span>
                        </span>
                    </div>
                    <div className="flex gap-8 text-sm text-dark-400">
                        <a href="#" className="hover:text-primary-400 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-primary-400 transition-colors">Terms of Service</a>
                        <Link to="/contact" className="hover:text-primary-400 transition-colors">Contact</Link>
                    </div>
                    <p className="text-sm text-dark-500">&copy; {new Date().getFullYear()} ResuView. Crafted with AI Precision.</p>
                </div>
            </footer>
        </div>
    );
}
