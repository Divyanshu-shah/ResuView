import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, ArrowLeft, Loader2, Mail, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import WarpBackground from '../components/common/WarpBackground';

const schema = z.object({
    email: z.string().email('Please enter a valid email'),
});

export default function ForgotPasswordPage() {
    const [sent, setSent] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data) => {
        try {
            await api.post('/auth/forgot-password', data);
            setSent(true);
            toast.success('Reset link sent! Check your inbox.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        }
    };

    return (
        <div className="min-h-screen bg-dark-950 flex">
            <WarpBackground />

            <div className="relative z-10 flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-flex items-center gap-2 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-2xl font-bold">
                                <span className="text-primary-400">Resu</span>
                                <span className="text-accent-400">View</span>
                            </span>
                        </Link>
                        <h1 className="text-3xl font-bold text-dark-100 mb-2">Forgot Password</h1>
                        <p className="text-dark-400">Enter your email and we'll send you a reset link</p>
                    </div>

                    <div className="glass-card p-8">
                        {sent ? (
                            <div className="text-center py-6 space-y-4">
                                <div className="w-16 h-16 rounded-full bg-accent-500/15 flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-8 h-8 text-accent-400" />
                                </div>
                                <h2 className="text-xl font-semibold text-dark-100">Check Your Email</h2>
                                <p className="text-dark-400 text-sm">
                                    If an account exists with that email, you'll receive a password reset link shortly.
                                </p>
                                <Link to="/login" className="btn-primary inline-flex items-center gap-2 mt-4">
                                    <ArrowLeft className="w-4 h-4" /> Back to Login
                                </Link>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                <div>
                                    <label className="label-text">Email Address</label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            className="input-field pl-11"
                                            placeholder="you@example.com"
                                            {...register('email')}
                                        />
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                                    </div>
                                    {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
                                </div>

                                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5">
                                    {isSubmitting ? (
                                        <><Loader2 className="w-5 h-5 animate-spin" /> Sending...</>
                                    ) : (
                                        <>Send Reset Link</>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>

                    <p className="text-center mt-6 text-dark-400 text-sm">
                        Remember your password?{' '}
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
