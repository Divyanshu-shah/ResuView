import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Mic, BarChart3, Sparkles, ArrowRight, Check, Zap, Shield, Globe, Users, TrendingUp, Award, Star, Menu, X } from 'lucide-react';
import { motion, useScroll, useSpring, useTransform, useMotionValue, useInView, AnimatePresence } from 'framer-motion';
import AnimatedSection, { AnimatedItem } from '../components/common/AnimatedSection';
import WarpBackground from '../components/common/WarpBackground';

// ── Data ────────────────────────────────────────────

const features = [
    {
        icon: FileText,
        title: 'AI Resume Builder',
        desc: 'Create ATS-optimized resumes with AI-powered bullet points, keyword extraction, and real-time scoring.',
        color: 'from-primary-500 to-blue-500',
        image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&h=400&fit=crop&q=80'
    },
    {
        icon: Mic,
        title: 'Interview Simulator',
        desc: 'Practice with AI interviewers in text, voice, or hybrid mode across DSA, system design, behavioral, and more.',
        color: 'from-accent-500 to-emerald-500',
        image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&h=400&fit=crop&q=80'
    },
    {
        icon: BarChart3,
        title: 'Analytics Dashboard',
        desc: 'Track your progress, identify skill gaps, and get AI-generated improvement roadmaps.',
        color: 'from-amber-500 to-orange-500',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop&q=80'
    },
];

const stats = [
    { value: 6, suffix: '+', label: 'ATS Templates' },
    { value: 5, suffix: '', label: 'Interview Types' },
    { value: 4, suffix: '', label: 'AI Personas' },
    { value: 3, suffix: '', label: 'Export Formats' },
];

const howItWorks = [
    {
        step: '01',
        title: 'Build Your Resume',
        desc: 'Upload or create a resume with our AI-powered builder. Get instant ATS scoring and optimization tips.',
        image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&h=400&fit=crop&q=80',
        icon: FileText,
    },
    {
        step: '02',
        title: 'Practice Interviews',
        desc: 'Select your domain, difficulty, and AI persona. Practice in realistic mock sessions with live feedback.',
        image: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=600&h=400&fit=crop&q=80',
        icon: Users,
    },
    {
        step: '03',
        title: 'Track & Improve',
        desc: 'Review your scorecard, analyze your percentile ranking, and follow personalized improvement roadmaps.',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop&q=80',
        icon: TrendingUp,
    },
];

const testimonials = [
    {
        name: 'Ananya Gupta',
        role: 'B.Tech CSE, Final Year — Placed at Microsoft',
        quote: 'I practiced 30+ mock interviews on ResuView before my campus placement. The DSA simulator felt exactly like a real coding round. Got selected in my dream company!',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&q=80',
    },
    {
        name: 'Rahul Verma',
        role: 'MCA Student — Placed at Infosys',
        quote: 'The AI resume builder helped me craft a perfect resume from scratch. My ATS score jumped from 38% to 94%. The recruiter even complimented my resume format!',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&q=80',
    },
    {
        name: 'Sneha Patel',
        role: 'B.E. IT, 3rd Year — Interning at Google',
        quote: 'The behavioral interview simulator was a game-changer for me. I used to freeze during HR rounds, but after practicing here, I aced my Google internship interview!',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&q=80',
    },
    {
        name: 'Arjun Nair',
        role: 'B.Tech CSE, Fresh Graduate — SDE at Amazon',
        quote: 'The smart follow-up questions pushed me to think like a real interviewer. I went from failing every online assessment to cracking Amazon in just 3 weeks of practice.',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&q=80',
    },
    {
        name: 'Kavya Reddy',
        role: 'M.Tech AI/ML — Placed at Flipkart',
        quote: 'System design was my weakest area. The AI persona adapted to my level and gradually increased difficulty. By placement season, I was solving HLD problems confidently.',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80',
    },
    {
        name: 'Vikram Singh',
        role: 'BCA Final Year — Selected at TCS Digital',
        quote: 'As a BCA student, I felt under-prepared compared to B.Tech peers. ResuView leveled the playing field with its structured practice paths and detailed scorecards.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80',
    },
];

const ease = [0.25, 0.46, 0.45, 0.94];

// ── Animation Components ────────────────────────────

// Typewriter cycling animation
const typewriterPhrases = [
    'Technical Interview',
    'Dream Job',
    'System Design',
    'Coding Challenge',
    'Career Goal',
];

function TypewriterText({ phrases = typewriterPhrases, typingSpeed = 80, deletingSpeed = 40, pauseDuration = 2000, startDelay = 1200 }) {
    const [currentPhrase, setCurrentPhrase] = useState(0);
    const [displayText, setDisplayText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isStarted, setIsStarted] = useState(false);
    const [showCursor, setShowCursor] = useState(true);

    // Start delay — let WordReveal finish first
    useEffect(() => {
        const timer = setTimeout(() => setIsStarted(true), startDelay);
        return () => clearTimeout(timer);
    }, [startDelay]);

    // Blinking cursor
    useEffect(() => {
        const interval = setInterval(() => setShowCursor(prev => !prev), 530);
        return () => clearInterval(interval);
    }, []);

    // Typing logic
    useEffect(() => {
        if (!isStarted) return;

        const phrase = phrases[currentPhrase];

        if (!isDeleting) {
            // Typing
            if (displayText.length < phrase.length) {
                const timer = setTimeout(() => {
                    setDisplayText(phrase.slice(0, displayText.length + 1));
                }, typingSpeed + Math.random() * 40); // slight randomness for realism
                return () => clearTimeout(timer);
            } else {
                // Pause before deleting
                const timer = setTimeout(() => setIsDeleting(true), pauseDuration);
                return () => clearTimeout(timer);
            }
        } else {
            // Deleting
            if (displayText.length > 0) {
                const timer = setTimeout(() => {
                    setDisplayText(displayText.slice(0, -1));
                }, deletingSpeed);
                return () => clearTimeout(timer);
            } else {
                // Move to next phrase
                setIsDeleting(false);
                setCurrentPhrase((prev) => (prev + 1) % phrases.length);
            }
        }
    }, [displayText, isDeleting, isStarted, currentPhrase, phrases, typingSpeed, deletingSpeed, pauseDuration]);

    return (
        <span>
            {displayText}
            <span
                className="inline-block w-[3px] h-[0.85em] bg-primary-400 ml-1 align-middle rounded-full"
                style={{
                    opacity: showCursor ? 1 : 0,
                    transition: 'opacity 0.1s',
                    boxShadow: '0 0 8px rgba(57, 255, 20, 0.6)',
                }}
            />
        </span>
    );
}

// Word-by-word reveal
function WordReveal({ text, className = "", delay = 0, staggerDelay = 0.08 }) {
    const words = text.split(' ');
    return (
        <span className={className} style={{ display: 'inline' }}>
            {words.map((word, i) => (
                <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top' }}>
                    <motion.span
                        initial={{ y: '100%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        transition={{
                            duration: 0.5,
                            ease: [0.33, 1, 0.68, 1],
                            delay: delay + i * staggerDelay
                        }}
                        style={{ display: 'inline-block' }}
                    >
                        {word}
                    </motion.span>
                    {i < words.length - 1 && '\u00A0'}
                </span>
            ))}
        </span>
    );
}

// Letter-by-letter stagger
function LetterReveal({ text, className = "", delay = 0, staggerDelay = 0.03 }) {
    const chars = text.split('');
    return (
        <motion.span
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className={className}
            style={{ display: 'inline-block' }}
        >
            {chars.map((char, i) => (
                <motion.span
                    key={i}
                    variants={{
                        hidden: { opacity: 0, y: 20, rotateX: -90 },
                        visible: {
                            opacity: 1, y: 0, rotateX: 0,
                            transition: {
                                duration: 0.4,
                                ease: [0.33, 1, 0.68, 1],
                                delay: delay + i * staggerDelay
                            }
                        }
                    }}
                    style={{ display: 'inline-block', transformOrigin: 'bottom' }}
                >
                    {char === ' ' ? '\u00A0' : char}
                </motion.span>
            ))}
        </motion.span>
    );
}

// Animated counter — numbers count up when visible
function AnimatedCounter({ value, suffix = '', duration = 2 }) {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });

    useEffect(() => {
        if (!isInView) return;
        let start = 0;
        const end = value;
        const startTime = performance.now();

        function update(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / (duration * 1000), 1);
            // easeOutExpo
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setCount(Math.floor(eased * end));
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }, [isInView, value, duration]);

    return <span ref={ref}>{count}{suffix}</span>;
}

// 3D tilt card — follows mouse position for parallax tilt
function TiltCard({ children, className = "", intensity = 15 }) {
    const cardRef = useRef(null);
    const rotateX = useMotionValue(0);
    const rotateY = useMotionValue(0);
    const scale = useMotionValue(1);

    const handleMouse = useCallback((e) => {
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const rX = ((e.clientY - centerY) / (rect.height / 2)) * -intensity;
        const rY = ((e.clientX - centerX) / (rect.width / 2)) * intensity;
        rotateX.set(rX);
        rotateY.set(rY);
    }, [intensity, rotateX, rotateY]);

    const handleLeave = useCallback(() => {
        rotateX.set(0);
        rotateY.set(0);
        scale.set(1);
    }, [rotateX, rotateY, scale]);

    const handleEnter = useCallback(() => {
        scale.set(1.02);
    }, [scale]);

    const springConfig = { stiffness: 300, damping: 25 };
    const springRotateX = useSpring(rotateX, springConfig);
    const springRotateY = useSpring(rotateY, springConfig);
    const springScale = useSpring(scale, springConfig);

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouse}
            onMouseLeave={handleLeave}
            onMouseEnter={handleEnter}
            style={{
                rotateX: springRotateX,
                rotateY: springRotateY,
                scale: springScale,
                transformStyle: 'preserve-3d',
                perspective: '1000px',
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

// Image reveal — slides a mask off the image
function ImageReveal({ src, alt, className = "", direction = "left" }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-80px" });

    const clipFrom = {
        left: 'inset(0 100% 0 0)',
        right: 'inset(0 0 0 100%)',
        top: 'inset(100% 0 0 0)',
        bottom: 'inset(0 0 100% 0)',
    };

    return (
        <div ref={ref} className="overflow-hidden relative">
            <motion.div
                initial={{ clipPath: clipFrom[direction] }}
                animate={isInView ? { clipPath: 'inset(0 0 0 0)' } : {}}
                transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
            >
                <motion.img
                    src={src}
                    alt={alt}
                    className={className}
                    loading="lazy"
                    initial={{ scale: 1.3 }}
                    animate={isInView ? { scale: 1 } : {}}
                    transition={{ duration: 1.4, ease: [0.33, 1, 0.68, 1] }}
                />
            </motion.div>
        </div>
    );
}

// Floating particles around sections
function FloatingParticles({ count = 6 }) {
    const particles = Array.from({ length: count }, (_, i) => ({
        id: i,
        size: Math.random() * 4 + 2,
        x: Math.random() * 100,
        y: Math.random() * 100,
        duration: Math.random() * 8 + 12,
        delay: Math.random() * 5,
    }));

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map((p) => (
                <motion.div
                    key={p.id}
                    className="absolute rounded-full bg-primary-400/20"
                    style={{
                        width: p.size,
                        height: p.size,
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                    }}
                    animate={{
                        y: [-20, 20, -20],
                        x: [-10, 10, -10],
                        opacity: [0.2, 0.6, 0.2],
                    }}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: p.delay,
                    }}
                />
            ))}
        </div>
    );
}

// Cursor glow — subtle gradient follows the mouse in the hero
function CursorGlow() {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        function handleMouse(e) {
            x.set(e.clientX);
            y.set(e.clientY);
            setIsVisible(true);
        }
        function handleLeave() {
            setIsVisible(false);
        }
        window.addEventListener('mousemove', handleMouse);
        window.addEventListener('mouseleave', handleLeave);
        return () => {
            window.removeEventListener('mousemove', handleMouse);
            window.removeEventListener('mouseleave', handleLeave);
        };
    }, [x, y]);

    return (
        <motion.div
            className="fixed pointer-events-none z-30 rounded-full"
            style={{
                x,
                y,
                width: 500,
                height: 500,
                translateX: '-50%',
                translateY: '-50%',
                background: 'radial-gradient(circle, rgba(57,255,20,0.06) 0%, transparent 70%)',
                opacity: isVisible ? 1 : 0,
                transition: 'opacity 0.3s',
            }}
        />
    );
}

// Marquee — infinite scrolling testimonials
function Marquee({ children, speed = 30, direction = "left" }) {
    return (
        <div className="overflow-hidden relative">
            <motion.div
                className="flex gap-6 w-max"
                animate={{
                    x: direction === "left" ? ['0%', '-50%'] : ['-50%', '0%'],
                }}
                transition={{
                    x: {
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: speed,
                        ease: "linear",
                    },
                }}
            >
                {children}
                {children}
            </motion.div>
        </div>
    );
}

// Magnetic button — slightly follows cursor
function MagneticButton({ children, className = "", ...props }) {
    const ref = useRef(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, { stiffness: 300, damping: 20 });
    const springY = useSpring(y, { stiffness: 300, damping: 20 });

    return (
        <motion.div
            ref={ref}
            onMouseMove={(e) => {
                const rect = ref.current.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                x.set((e.clientX - cx) * 0.15);
                y.set((e.clientY - cy) * 0.15);
            }}
            onMouseLeave={() => {
                x.set(0);
                y.set(0);
            }}
            style={{ x: springX, y: springY }}
            className={`inline-block ${className}`}
            {...props}
        >
            {children}
        </motion.div>
    );
}

// Gradient border card
function GlowCard({ children, className = "" }) {
    return (
        <div className={`relative group ${className}`}>
            <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-primary-500/0 via-primary-500/30 to-accent-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative h-full">
                {children}
            </div>
        </div>
    );
}


// ── Main Page ───────────────────────────────────────

export default function LandingPage() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 80,
        damping: 25,
        restDelta: 0.001
    });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Parallax values for hero image
    const heroImageY = useTransform(scrollYProgress, [0, 0.3], [0, -60]);
    const heroImageScale = useTransform(scrollYProgress, [0, 0.3], [1, 1.08]);

    return (
        <div className="min-h-screen bg-dark-950 selection:bg-primary-500/30 overflow-x-hidden">
            <CursorGlow />

            {/* Scroll Progress Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 origin-left z-50"
                style={{ scaleX, willChange: 'transform' }}
            />

            {/* Warp Speed Background */}
            <WarpBackground />

            {/* Header */}
            <header className="relative z-40 border-b border-dark-800/20 backdrop-blur-xl sticky top-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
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
                            <span className="text-primary-400">Resu</span>
                            <span className="text-accent-400">View</span>
                        </span>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, ease, delay: 0.1 }}
                        className="hidden md:flex items-center gap-6"
                    >
                        <Link to="/learn-more" className="text-sm font-medium text-dark-400 hover:text-white transition-colors">Learn More</Link>
                        <Link to="/contact" className="text-sm font-medium text-dark-400 hover:text-white transition-colors">Contact</Link>
                        <Link to="/login" className="text-sm font-medium text-dark-400 hover:text-white transition-colors">Sign In</Link>
                        <Link to="/register">
                            <MagneticButton>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="btn-primary text-sm py-2 px-6 shadow-xl shadow-primary-500/20"
                                >
                                    Get Started <ArrowRight className="w-4 h-4 ml-1" />
                                </motion.button>
                            </MagneticButton>
                        </Link>
                    </motion.div>

                    {/* Mobile menu button */}
                    <button
                        className="md:hidden text-dark-300 hover:text-white p-2"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-dark-800/30 bg-dark-950/95 backdrop-blur-xl px-4 py-4 space-y-3 animate-fade-in">
                        <Link to="/learn-more" className="block text-sm font-medium text-dark-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Learn More</Link>
                        <Link to="/contact" className="block text-sm font-medium text-dark-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
                        <Link to="/login" className="block text-sm font-medium text-dark-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
                        <Link to="/register" className="block" onClick={() => setMobileMenuOpen(false)}>
                            <button className="btn-primary text-sm py-2 px-6 w-full">Get Started <ArrowRight className="w-4 h-4 ml-1" /></button>
                        </Link>
                    </div>
                )}
            </header>

            {/* ═══════════ HERO ═══════════ */}
            <section className="relative z-10 pt-16 pb-16 px-4">
                <FloatingParticles count={8} />
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease, delay: 0.15 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-xs font-semibold tracking-wider uppercase mb-8 backdrop-blur-sm"
                    >
                        <motion.span
                            animate={{ rotate: [0, 15, -15, 0] }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
                        >
                            <Zap className="w-3.5 h-3.5 text-accent-400" />
                        </motion.span>
                        AI-Powered Career Preparation Platform
                    </motion.div>

                    <h1 className="text-4xl sm:text-6xl lg:text-8xl font-black leading-[1.1] mb-8 tracking-tight text-white">
                        <WordReveal text="Ace Your Next" delay={0.3} staggerDelay={0.1} />
                        <span className="block py-2">
                            <span className="gradient-text-shimmer drop-shadow-[0_0_30px_rgba(57,255,20,0.4)]">
                                <TypewriterText />
                            </span>
                        </span>
                    </h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.9 }}
                        className="text-lg sm:text-xl text-dark-400 max-w-2xl mx-auto mb-12 leading-relaxed"
                    >
                        Build ATS-optimized resumes and practice interviews with AI that adapts to your skill level. Get real-time feedback and personalized improvement plans.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 1.05 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-6"
                    >
                        <Link to="/register">
                            <MagneticButton>
                                <motion.button
                                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px -10px rgba(57, 255, 20, 0.5)" }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-primary text-base sm:text-xl px-6 sm:px-12 py-4 sm:py-5 group bg-primary-600"
                                >
                                    Start Free <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
                                </motion.button>
                            </MagneticButton>
                        </Link>
                        <Link to="/learn-more">
                            <MagneticButton>
                                <motion.button
                                    whileHover={{ scale: 1.05, backgroundColor: "rgba(30, 41, 59, 0.8)" }}
                                    whileTap={{ scale: 0.98 }}
                                    className="btn-secondary text-base sm:text-xl px-6 sm:px-12 py-4 sm:py-5 border-dark-700/50"
                                >
                                    Learn More
                                </motion.button>
                            </MagneticButton>
                        </Link>
                    </motion.div>
                </div>

                {/* Hero Image — parallax + tilt + reveal */}
                <AnimatedSection className="max-w-6xl mx-auto mt-14">
                    <TiltCard intensity={8} className="relative">
                        <motion.div
                            style={{ y: heroImageY, scale: heroImageScale }}
                            className="rounded-2xl overflow-hidden border border-dark-700/40 shadow-2xl shadow-primary-500/5"
                        >
                            <ImageReveal
                                src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&h=600&fit=crop&q=80"
                                alt="Developer working on code — ResuView platform preview"
                                className="w-full h-[300px] sm:h-[400px] lg:h-[480px] object-cover"
                                direction="left"
                            />
                            {/* Overlays */}
                            <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent" />
                            <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 to-accent-600/10" />

                            {/* Floating stat cards */}
                            <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6 flex flex-wrap gap-2 sm:gap-4">
                                {[
                                    { icon: Check, color: 'accent', title: 'ATS Score: 92%', sub: 'Resume Optimized', delay: 0.3 },
                                    { icon: Mic, color: 'primary', title: 'Interview: 87/100', sub: 'Top 15% Globally', delay: 0.5 },
                                    { icon: Award, color: 'amber', title: 'Mock Offer: Earned', sub: 'Confidence Boost', delay: 0.7 },
                                ].map((card, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, y: 30, scale: 0.9 }}
                                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: card.delay, duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
                                        whileHover={{ y: -5, scale: 1.05 }}
                                        className={`glass-card px-3 sm:px-5 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 cursor-default ${idx === 2 ? 'hidden sm:flex' : ''}`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl bg-${card.color}-500/20 flex items-center justify-center`}>
                                            <card.icon className={`w-5 h-5 text-${card.color}-400`} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-white">{card.title}</div>
                                            <div className="text-[11px] text-dark-400">{card.sub}</div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </TiltCard>
                </AnimatedSection>
            </section>

            {/* ═══════════ FEATURES — with image reveals ═══════════ */}
            <section className="relative z-10 py-20 px-4">
                <FloatingParticles count={5} />
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                            Everything You Need to{' '}
                            <LetterReveal text="Dominate" className="gradient-text-shimmer" delay={0.1} />
                        </h2>
                        <p className="text-dark-400 max-w-2xl mx-auto text-lg">Our neural preparation engine provides the most realistic mock environment available today.</p>
                    </AnimatedSection>

                    <AnimatedSection stagger className="grid md:grid-cols-3 gap-8">
                        {features.map((f, i) => {
                            const Icon = f.icon;
                            return (
                                <AnimatedItem key={i}>
                                    <GlowCard>
                                        <TiltCard intensity={10} className="h-full">
                                            <div className="glass-card h-full flex flex-col group relative border-dark-800/50 overflow-hidden">
                                                {/* Image with reveal */}
                                                <div className="relative h-48 overflow-hidden">
                                                    <ImageReveal
                                                        src={f.image}
                                                        alt={f.title}
                                                        className="w-full h-full object-cover"
                                                        direction={i === 0 ? 'left' : i === 1 ? 'top' : 'right'}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/60 to-transparent" />
                                                    <motion.div
                                                        whileHover={{ scale: 1.1, rotate: 6 }}
                                                        className={`absolute top-4 left-4 w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center shadow-xl`}
                                                    >
                                                        <Icon className="w-6 h-6 text-white" />
                                                    </motion.div>
                                                </div>

                                                <div className="p-8 flex-grow flex flex-col">
                                                    <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary-400 transition-colors">{f.title}</h3>
                                                    <p className="text-dark-400 leading-relaxed flex-grow">{f.desc}</p>
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        whileInView={{ width: '100%' }}
                                                        viewport={{ once: true }}
                                                        transition={{ duration: 1, delay: 0.5, ease: [0.33, 1, 0.68, 1] }}
                                                        className="h-[2px] bg-gradient-to-r from-primary-500 to-accent-500 mt-6 rounded-full"
                                                    />
                                                </div>
                                            </div>
                                        </TiltCard>
                                    </GlowCard>
                                </AnimatedItem>
                            );
                        })}
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══════════ HOW IT WORKS — alternating image reveals ═══════════ */}
            <section className="relative z-10 py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                            How It{' '}
                            <LetterReveal text="Works" className="gradient-text-shimmer" delay={0.1} />
                        </h2>
                        <p className="text-dark-400 max-w-2xl mx-auto text-lg">Three simple steps to land your dream tech role.</p>
                    </AnimatedSection>

                    {/* Connecting line */}
                    <div className="hidden lg:block absolute left-1/2 top-[280px] bottom-[280px] w-[2px] bg-gradient-to-b from-transparent via-primary-500/20 to-transparent" />

                    <div className="space-y-16">
                        {howItWorks.map((step, i) => {
                            const Icon = step.icon;
                            const isReversed = i % 2 !== 0;
                            return (
                                <AnimatedSection key={i}>
                                    <div className={`flex flex-col ${isReversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 lg:gap-16`}>
                                        {/* Image with reveal + tilt */}
                                        <TiltCard intensity={6} className="w-full lg:w-1/2 relative group">
                                            <div className="rounded-2xl overflow-hidden border border-dark-700/40 shadow-xl relative">
                                                <ImageReveal
                                                    src={step.image}
                                                    alt={step.title}
                                                    className="w-full h-[280px] sm:h-[320px] object-cover"
                                                    direction={isReversed ? 'right' : 'left'}
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent rounded-2xl" />
                                            </div>
                                            {/* Step number badge */}
                                            <motion.div
                                                initial={{ scale: 0, rotate: -180 }}
                                                whileInView={{ scale: 1, rotate: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.3 }}
                                                className="absolute -top-4 -left-4 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-xl shadow-primary-500/30 text-white font-black text-lg z-10"
                                            >
                                                {step.step}
                                            </motion.div>
                                        </TiltCard>

                                        {/* Content */}
                                        <motion.div
                                            initial={{ opacity: 0, x: isReversed ? -40 : 40 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true, margin: "-60px" }}
                                            transition={{ duration: 0.7, ease: [0.33, 1, 0.68, 1], delay: 0.2 }}
                                            className="w-full lg:w-1/2 space-y-6"
                                        >
                                            <div className="flex items-center gap-3">
                                                <motion.div
                                                    whileHover={{ rotate: 360 }}
                                                    transition={{ duration: 0.6 }}
                                                    className="p-3 rounded-xl bg-primary-500/10"
                                                >
                                                    <Icon className="w-6 h-6 text-primary-400" />
                                                </motion.div>
                                                <span className="text-xs font-bold uppercase tracking-[0.15em] text-primary-400">Step {step.step}</span>
                                            </div>
                                            <h3 className="text-3xl sm:text-4xl font-black text-white">{step.title}</h3>
                                            <p className="text-dark-400 text-lg leading-relaxed">{step.desc}</p>
                                            <Link to="/register" className="inline-flex items-center gap-2 text-primary-400 font-semibold hover:text-primary-300 transition-colors group/link">
                                                Get Started
                                                <motion.span
                                                    className="inline-block"
                                                    whileHover={{ x: 4 }}
                                                >
                                                    <ArrowRight className="w-4 h-4" />
                                                </motion.span>
                                            </Link>
                                        </motion.div>
                                    </div>
                                </AnimatedSection>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ═══════════ TESTIMONIALS — Marquee ═══════════ */}
            <section className="relative z-10 py-20 px-4 bg-dark-900/40 backdrop-blur-sm overflow-hidden">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-black mb-6">
                            Trusted by{' '}
                            <LetterReveal text="Students" className="gradient-text-shimmer" delay={0.1} staggerDelay={0.025} />
                        </h2>
                        <p className="text-dark-500 max-w-2xl mx-auto text-lg">From campus placements to dream internships — hear how students cracked their interviews.</p>
                    </AnimatedSection>
                </div>

                {/* First row — left */}
                <div className="mb-6">
                    <Marquee speed={40} direction="left">
                        {[...testimonials, ...testimonials].map((t, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -5, scale: 1.02 }}
                                className="glass-card p-6 border-dark-700/50 hover:border-primary-500/30 transition-colors w-[340px] shrink-0 flex flex-col"
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <motion.img
                                        whileHover={{ scale: 1.15 }}
                                        src={t.avatar}
                                        alt={t.name}
                                        className="w-11 h-11 rounded-full object-cover border-2 border-dark-700"
                                        loading="lazy"
                                    />
                                    <div>
                                        <div className="text-sm font-bold text-white">{t.name}</div>
                                        <div className="text-[11px] text-primary-400">{t.role}</div>
                                    </div>
                                </div>
                                <p className="text-sm text-dark-300 leading-relaxed flex-grow italic">"{t.quote}"</p>
                                <div className="flex gap-0.5 mt-4">
                                    {[...Array(5)].map((_, j) => (
                                        <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </Marquee>
                </div>
                {/* Second row — right */}
                <Marquee speed={45} direction="right">
                    {[...testimonials.slice(2), ...testimonials.slice(0, 2), ...testimonials].map((t, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="glass-card p-6 border-dark-700/50 hover:border-primary-500/30 transition-colors w-[340px] shrink-0 flex flex-col"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <motion.img
                                    whileHover={{ scale: 1.15 }}
                                    src={t.avatar}
                                    alt={t.name}
                                    className="w-11 h-11 rounded-full object-cover border-2 border-dark-700"
                                    loading="lazy"
                                />
                                <div>
                                    <div className="text-sm font-bold text-white">{t.name}</div>
                                    <div className="text-[11px] text-primary-400">{t.role}</div>
                                </div>
                            </div>
                            <p className="text-sm text-dark-300 leading-relaxed flex-grow italic">"{t.quote}"</p>
                            <div className="flex gap-0.5 mt-4">
                                {[...Array(5)].map((_, j) => (
                                    <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </Marquee>
            </section>

            {/* ═══════════ DIFFERENTIATORS ═══════════ */}
            <section className="relative z-10 py-20 px-4">
                <FloatingParticles count={4} />
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <h2 className="text-4xl sm:text-5xl font-black mb-6">
                            Why{' '}
                            <LetterReveal text="ResuView" className="gradient-text-shimmer" delay={0.1} staggerDelay={0.025} />
                            ?
                        </h2>
                        <p className="text-dark-500 max-w-2xl mx-auto text-lg">The first intelligent preparation platform powered by neural interview engines.</p>
                    </AnimatedSection>

                    <AnimatedSection stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { icon: Shield, title: 'Resume–Interview Sync', desc: 'Detect mismatches between claimed skills and actual performance.' },
                            { icon: Zap, title: 'Smart Follow-ups', desc: 'AI generates dynamic follow-up questions based on your responses.' },
                            { icon: Globe, title: 'Peer Percentile', desc: 'Anonymous comparison with other candidates worldwide.' },
                            { icon: Check, title: 'Mock Offer Letters', desc: 'Score 80%+ and receive a mock offer letter to boost confidence.' },
                        ].map((item, i) => {
                            const Icon = item.icon;
                            return (
                                <AnimatedItem key={i}>
                                    <GlowCard>
                                        <motion.div
                                            whileHover={{ y: -5, boxShadow: "0 15px 30px -5px rgba(57, 255, 20, 0.2)" }}
                                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                            className="glass-card p-8 border-dark-700/50 hover:border-primary-500/30 transition-colors group h-full flex flex-col"
                                        >
                                            <motion.div
                                                whileHover={{ rotate: 360, scale: 1.1 }}
                                                transition={{ duration: 0.5 }}
                                                className="mb-6 p-3 rounded-xl bg-dark-800 w-fit group-hover:bg-primary-500/10 transition-colors"
                                            >
                                                <Icon className="w-6 h-6 text-primary-400" />
                                            </motion.div>
                                            <h4 className="font-bold text-white mb-3 text-xl group-hover:text-primary-400 transition-colors">{item.title}</h4>
                                            <p className="text-sm text-dark-400 leading-relaxed flex-grow">{item.desc}</p>
                                        </motion.div>
                                    </GlowCard>
                                </AnimatedItem>
                            );
                        })}
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══════════ CTA ═══════════ */}
            <section className="relative z-10 py-24 px-4">
                <AnimatedSection className="max-w-5xl mx-auto">
                    <TiltCard intensity={5}>
                        <motion.div
                            whileHover={{ boxShadow: "0 30px 80px -20px rgba(57, 255, 20, 0.3)" }}
                            transition={{ duration: 0.6, ease }}
                            className="glass-card bg-gradient-to-br from-primary-600/20 via-accent-600/10 to-transparent p-6 sm:p-12 lg:p-16 text-center relative overflow-hidden border-dark-700/30 rounded-2xl sm:rounded-[3rem]"
                        >
                            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary-500/10 rounded-full translate-x-1/2 -translate-y-1/2" style={{ filter: 'blur(100px)' }} />
                            <FloatingParticles count={5} />

                            {/* Trusted faces strip */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.2, duration: 0.6 }}
                                className="flex items-center justify-center gap-2 mb-8"
                            >
                                <div className="flex -space-x-3">
                                    {testimonials.map((t, i) => (
                                        <motion.img
                                            key={i}
                                            initial={{ scale: 0 }}
                                            whileInView={{ scale: 1 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: 0.3 + i * 0.1, type: "spring", stiffness: 300 }}
                                            src={t.avatar}
                                            alt=""
                                            className="w-9 h-9 rounded-full border-2 border-dark-800 object-cover"
                                            loading="lazy"
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-dark-300 ml-2">10,000+ students trust us</span>
                            </motion.div>

                            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black mb-8 text-white leading-tight relative z-10">
                                Prepare Like a{' '}
                                <LetterReveal text="Pro" className="gradient-text-shimmer" delay={0.15} staggerDelay={0.06} />
                                .
                            </h2>
                            <p className="text-dark-300 mb-12 text-xl max-w-2xl mx-auto leading-relaxed relative z-10">Join thousands of students across 500+ colleges who cracked their dream placements using ResuView.</p>

                            <Link to="/register">
                                <MagneticButton>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="btn-primary text-lg sm:text-2xl px-8 sm:px-16 py-4 sm:py-6 shadow-[0_20px_60px_-15px_rgba(57,255,20,0.6)] relative z-10"
                                    >
                                        Start Your Journey
                                    </motion.button>
                                </MagneticButton>
                            </Link>
                        </motion.div>
                    </TiltCard>
                </AnimatedSection>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-dark-800/30 py-10 px-4 bg-dark-950/80 backdrop-blur-sm">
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
                        <Link to="/contact" className="hover:text-primary-400 transition-colors">Contact Support</Link>
                    </div>
                    <p className="text-sm text-dark-500">&copy; {new Date().getFullYear()} ResuView. Crafted with AI Precision.</p>
                </div>
            </footer>
        </div>
    );
}
