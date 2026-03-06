import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, Eye, EyeOff, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import WarpBackground from '../components/common/WarpBackground';

const schema = z.object({
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
            'Must contain uppercase, lowercase, number, and special character'
        ),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});

export default function ResetPasswordPage() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [success, setSuccess] = useState(false);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data) => {
        try {
            await api.post(`/auth/reset-password/${token}`, {
                password: data.password,
                confirmPassword: data.confirmPassword,
            });
            setSuccess(true);
            toast.success('Password reset successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Invalid or expired reset token');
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
                        <h1 className="text-3xl font-bold text-dark-100 mb-2">Reset Password</h1>
                        <p className="text-dark-400">Choose a strong new password</p>
                    </div>

                    <div className="glass-card p-8">
                        {success ? (
                            <div className="text-center py-6 space-y-4">
                                <div className="w-16 h-16 rounded-full bg-accent-500/15 flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-8 h-8 text-accent-400" />
                                </div>
                                <h2 className="text-xl font-semibold text-dark-100">Password Reset!</h2>
                                <p className="text-dark-400 text-sm">
                                    Your password has been reset successfully. You can now sign in with your new password.
                                </p>
                                <button onClick={() => navigate('/login')} className="btn-primary inline-flex items-center gap-2 mt-4">
                                    Sign In <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                <div>
                                    <label className="label-text">New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className="input-field pr-12"
                                            placeholder="Enter new password"
                                            {...register('password')}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-200 transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>}
                                </div>

                                <div>
                                    <label className="label-text">Confirm Password</label>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        className="input-field"
                                        placeholder="Confirm new password"
                                        {...register('confirmPassword')}
                                    />
                                    {errors.confirmPassword && <p className="mt-1 text-sm text-red-400">{errors.confirmPassword.message}</p>}
                                </div>

                                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5">
                                    {isSubmitting ? (
                                        <><Loader2 className="w-5 h-5 animate-spin" /> Resetting...</>
                                    ) : (
                                        <>Reset Password</>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>

                    <p className="text-center mt-6 text-dark-400 text-sm">
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Back to Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
