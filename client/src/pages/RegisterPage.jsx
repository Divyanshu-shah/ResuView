import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import WarpBackground from '../components/common/WarpBackground';

const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(50),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, 'Must include uppercase, lowercase, number, and special character'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match', path: ['confirmPassword'],
});

const requirements = [
    { label: 'At least 8 characters', test: (v) => v.length >= 8 },
    { label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
    { label: 'One lowercase letter', test: (v) => /[a-z]/.test(v) },
    { label: 'One number', test: (v) => /\d/.test(v) },
    { label: 'One special character', test: (v) => /[@$!%*?&]/.test(v) },
];

export default function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false);
    const { register: registerUser, error, clearError } = useAuthStore();
    const navigate = useNavigate();

    const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(registerSchema),
    });

    const passwordValue = watch('password', '');

    const onSubmit = async (data) => {
        try {
            clearError();
            await registerUser(data);
            toast.success('Account created successfully!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen bg-dark-950 flex">
            {/* Warp Background */}
            <WarpBackground />

            <div className="relative z-10 flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-flex items-center gap-2 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-2xl font-bold"><span className="text-primary-400">Resu</span><span className="text-accent-400">View</span></span>
                        </Link>
                        <h1 className="text-3xl font-bold text-dark-100 mb-2">Create your account</h1>
                        <p className="text-dark-400">Start your journey to interview success</p>
                    </div>

                    <div className="glass-card p-8">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">{error}</div>
                            )}

                            <div>
                                <label className="label-text">Full Name</label>
                                <input type="text" className="input-field" placeholder="John Doe" {...register('name')} />
                                {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
                            </div>

                            <div>
                                <label className="label-text">Email</label>
                                <input type="email" className="input-field" placeholder="you@example.com" {...register('email')} />
                                {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
                            </div>

                            <div>
                                <label className="label-text">Password</label>
                                <div className="relative">
                                    <input type={showPassword ? 'text' : 'password'} className="input-field pr-12" placeholder="Create a strong password" {...register('password')} />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-200 transition-colors">
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>}

                                {passwordValue && (
                                    <div className="mt-3 space-y-1.5">
                                        {requirements.map((req, i) => (
                                            <div key={i} className={`flex items-center gap-2 text-xs ${req.test(passwordValue) ? 'text-accent-400' : 'text-dark-500'}`}>
                                                <Check className={`w-3.5 h-3.5 ${req.test(passwordValue) ? 'opacity-100' : 'opacity-30'}`} />
                                                {req.label}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="label-text">Confirm Password</label>
                                <input type="password" className="input-field" placeholder="Confirm your password" {...register('confirmPassword')} />
                                {errors.confirmPassword && <p className="mt-1 text-sm text-red-400">{errors.confirmPassword.message}</p>}
                            </div>

                            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5">
                                {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Creating account...</> : <>Create Account <ArrowRight className="w-5 h-5" /></>}
                            </button>
                        </form>
                    </div>

                    <p className="text-center mt-6 text-dark-400 text-sm">
                        Already have an account? <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
