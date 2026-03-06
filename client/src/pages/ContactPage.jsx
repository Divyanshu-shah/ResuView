import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Sparkles, ArrowLeft, MessageSquare, Clock, Globe, CheckCircle2, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import WarpBackground from '../components/common/WarpBackground';

const ease = [0.25, 0.46, 0.45, 0.94];

const contactInfo = [
    {
        icon: Mail,
        label: 'Email Us',
        value: 'support@resuview.ai',
        desc: 'We reply within 24 hours',
        color: 'from-primary-500 to-blue-500',
    },
    {
        icon: Phone,
        label: 'Call Us',
        value: '+91 98765 43210',
        desc: 'Mon–Fri, 9 AM – 6 PM IST',
        color: 'from-accent-500 to-emerald-500',
    },
    {
        icon: MapPin,
        label: 'Visit Us',
        value: 'Bangalore, Karnataka, India',
        desc: 'HQ & Development Center',
        color: 'from-amber-500 to-orange-500',
    },
];

const faqs = [
    {
        q: 'Is ResuView free for students?',
        a: 'Yes! We offer a generous free tier for students. You can practice interviews, build resumes, and access basic analytics at no cost.',
    },
    {
        q: 'How does the AI interview simulator work?',
        a: 'Our AI adapts to your skill level in real-time. Choose your domain (DSA, System Design, Behavioral), select a persona, and start practicing with dynamic follow-up questions.',
    },
    {
        q: 'Can I use ResuView for campus placements?',
        a: 'Absolutely! Many students have used our platform to prepare for campus drives at companies like Microsoft, Google, Amazon, TCS, Infosys, and more.',
    },
    {
        q: 'What resume formats are supported?',
        a: 'We support multiple ATS-optimized templates with export options in PDF, DOCX, and LaTeX formats. All templates are tested against major ATS systems.',
    },
    {
        q: 'How is my data protected?',
        a: 'We use end-to-end encryption, secure JWT authentication, and follow industry best practices. Your interview recordings and resumes are private and never shared.',
    },
];

export default function ContactPage() {
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [openFaq, setOpenFaq] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.message) {
            toast.error('Please fill in all required fields');
            return;
        }
        setSending(true);
        try {
            await api.post('/contact', form);
            setSent(true);
            toast.success('Message sent successfully! We\'ll get back to you soon.');
            setForm({ name: '', email: '', subject: '', message: '' });
            setTimeout(() => setSent(false), 5000);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-950 selection:bg-primary-500/30 overflow-x-hidden">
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
                        <Link to="/login" className="text-sm font-medium text-dark-400 hover:text-white transition-colors">Sign In</Link>
                        <Link to="/register">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="btn-primary text-sm py-2 px-6 shadow-xl shadow-primary-500/20"
                            >
                                Get Started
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
                        <Link to="/login" className="block text-sm font-medium text-dark-300 hover:text-white py-2" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
                        <Link to="/register" className="block" onClick={() => setMobileMenuOpen(false)}>
                            <button className="btn-primary text-sm py-2 px-6 w-full">Get Started</button>
                        </Link>
                    </div>
                )}
            </header>

            {/* Hero */}
            <section className="relative z-10 pt-20 pb-12 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease, delay: 0.1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-xs font-semibold tracking-wider uppercase mb-6 backdrop-blur-sm"
                    >
                        <MessageSquare className="w-3.5 h-3.5 text-accent-400" /> Get in Touch
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.2 }}
                        className="text-4xl sm:text-5xl lg:text-7xl font-black leading-[1.1] mb-6 tracking-tight text-white"
                    >
                        We'd Love to{' '}
                        <span className="gradient-text-shimmer">Hear From You</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.35 }}
                        className="text-lg sm:text-xl text-dark-400 max-w-2xl mx-auto leading-relaxed"
                    >
                        Have a question, suggestion, or partnership idea? Reach out and our team will get back to you within 24 hours.
                    </motion.p>
                </div>
            </section>

            {/* Contact Info Cards */}
            <section className="relative z-10 px-4 pb-16">
                <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6">
                    {contactInfo.map((info, i) => {
                        const Icon = info.icon;
                        return (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease, delay: 0.3 + i * 0.1 }}
                                whileHover={{ y: -5 }}
                                className="glass-card p-6 border-dark-700/50 hover:border-primary-500/30 transition-all group text-center"
                            >
                                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${info.color} flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                                    <Icon className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-1">{info.label}</h3>
                                <p className="text-primary-400 font-medium text-sm mb-1">{info.value}</p>
                                <p className="text-dark-500 text-xs flex items-center justify-center gap-1">
                                    <Clock className="w-3 h-3" /> {info.desc}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Contact Form + Image */}
            <section className="relative z-10 py-16 px-4">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-start">
                    {/* Form */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease }}
                    >
                        <h2 className="text-3xl font-black text-white mb-2">Send Us a Message</h2>
                        <p className="text-dark-400 mb-8">Fill out the form below and we'll respond as soon as possible.</p>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-dark-300 mb-2" htmlFor="contact-name">
                                        Full Name <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        id="contact-name"
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="John Doe"
                                        className="w-full px-4 py-3 rounded-xl bg-dark-800/80 border border-dark-700/50 text-white placeholder:text-dark-600 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/10 transition-all text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-dark-300 mb-2" htmlFor="contact-email">
                                        Email <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        id="contact-email"
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        placeholder="john@example.com"
                                        className="w-full px-4 py-3 rounded-xl bg-dark-800/80 border border-dark-700/50 text-white placeholder:text-dark-600 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/10 transition-all text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-dark-300 mb-2" htmlFor="contact-subject">
                                    Subject
                                </label>
                                <input
                                    id="contact-subject"
                                    type="text"
                                    value={form.subject}
                                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                    placeholder="e.g. Question about interview simulator"
                                    className="w-full px-4 py-3 rounded-xl bg-dark-800/80 border border-dark-700/50 text-white placeholder:text-dark-600 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/10 transition-all text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-dark-300 mb-2" htmlFor="contact-message">
                                    Message <span className="text-red-400">*</span>
                                </label>
                                <textarea
                                    id="contact-message"
                                    rows={5}
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    placeholder="Tell us how we can help you..."
                                    className="w-full px-4 py-3 rounded-xl bg-dark-800/80 border border-dark-700/50 text-white placeholder:text-dark-600 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/10 transition-all text-sm resize-none"
                                />
                            </div>

                            <motion.button
                                type="submit"
                                disabled={sending}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="btn-primary w-full py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {sending ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <motion.span
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                            className="inline-block"
                                        >
                                            ⏳
                                        </motion.span>
                                        Sending...
                                    </span>
                                ) : sent ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <CheckCircle2 className="w-5 h-5" /> Sent Successfully!
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        <Send className="w-5 h-5" /> Send Message
                                    </span>
                                )}
                            </motion.button>
                        </form>
                    </motion.div>

                    {/* Image + Quick Links */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease, delay: 0.2 }}
                        className="space-y-8"
                    >
                        {/* Image */}
                        <div className="rounded-2xl overflow-hidden border border-dark-700/40 shadow-xl relative group">
                            <img
                                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=700&h=500&fit=crop&q=80"
                                alt="Team collaboration at ResuView"
                                className="w-full h-[300px] object-cover group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent" />
                            <div className="absolute bottom-6 left-6">
                                <div className="text-white font-bold text-lg">Our Team</div>
                                <div className="text-dark-300 text-sm">Building the future of interview preparation</div>
                            </div>
                        </div>

                        {/* Quick response info */}
                        <div className="glass-card p-6 border-dark-700/50 space-y-4">
                            <h3 className="font-bold text-white text-lg flex items-center gap-2">
                                <Globe className="w-5 h-5 text-primary-400" /> Quick Response Promise
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { label: 'General Inquiries', time: 'Within 24 hours' },
                                    { label: 'Technical Support', time: 'Within 12 hours' },
                                    { label: 'Partnership Requests', time: 'Within 48 hours' },
                                    { label: 'Bug Reports', time: 'Within 6 hours' },
                                ].map((item, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: 20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
                                        className="flex items-center justify-between py-2 border-b border-dark-800/50 last:border-0"
                                    >
                                        <span className="text-sm text-dark-300">{item.label}</span>
                                        <span className="text-xs font-semibold text-accent-400 bg-accent-500/10 px-3 py-1 rounded-full">{item.time}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* FAQs */}
            <section className="relative z-10 py-20 px-4 bg-dark-900/40 backdrop-blur-sm">
                <div className="max-w-3xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                            Frequently Asked <span className="gradient-text-shimmer">Questions</span>
                        </h2>
                        <p className="text-dark-400 text-lg">Can't find what you're looking for? Send us a message above.</p>
                    </motion.div>

                    <div className="space-y-3">
                        {faqs.map((faq, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.06, duration: 0.4, ease }}
                            >
                                <button
                                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                    className={`w-full text-left glass-card p-5 border-dark-700/50 hover:border-primary-500/30 transition-all ${openFaq === i ? 'border-primary-500/30 bg-dark-800/60' : ''}`}
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <span className="font-semibold text-white text-sm">{faq.q}</span>
                                        <motion.span
                                            animate={{ rotate: openFaq === i ? 45 : 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="text-primary-400 text-xl font-light shrink-0"
                                        >
                                            +
                                        </motion.span>
                                    </div>
                                    <motion.div
                                        initial={false}
                                        animate={{
                                            height: openFaq === i ? 'auto' : 0,
                                            opacity: openFaq === i ? 1 : 0,
                                        }}
                                        transition={{ duration: 0.3, ease }}
                                        className="overflow-hidden"
                                    >
                                        <p className="text-dark-400 text-sm leading-relaxed pt-3 border-t border-dark-800/50 mt-3">
                                            {faq.a}
                                        </p>
                                    </motion.div>
                                </button>
                            </motion.div>
                        ))}
                    </div>
                </div>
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
                        <Link to="/contact" className="hover:text-primary-400 transition-colors text-primary-400">Contact</Link>
                    </div>
                    <p className="text-sm text-dark-500">&copy; {new Date().getFullYear()} ResuView. Crafted with AI Precision.</p>
                </div>
            </footer>
        </div>
    );
}
