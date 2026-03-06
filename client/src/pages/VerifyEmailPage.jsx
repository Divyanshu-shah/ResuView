import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Sparkles, CheckCircle2, XCircle, Loader2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import WarpBackground from '../components/common/WarpBackground';

export default function VerifyEmailPage() {
    const { token } = useParams();
    const [status, setStatus] = useState(() => token ? 'verifying' : 'error');
    const [message, setMessage] = useState(() => token ? '' : 'No verification token provided.');

    useEffect(() => {
        if (!token) return;

        const verify = async () => {
            try {
                const { data } = await api.get(`/auth/verify-email/${token}`);
                setStatus('success');
                setMessage(data.message || 'Email verified successfully!');
            } catch (err) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Invalid or expired verification link.');
            }
        };

        verify();
    }, [token]);

    return (
        <div className="min-h-screen bg-dark-950 flex">
            <WarpBackground />

            <div className="relative z-10 flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-md text-center">
                    {/* Logo */}
                    <Link to="/" className="inline-flex items-center gap-2 mb-10">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold">
                            <span className="text-primary-400">Resu</span>
                            <span className="text-accent-400">View</span>
                        </span>
                    </Link>

                    <div className="glass-card p-10">
                        {status === 'verifying' && (
                            <div className="space-y-4">
                                <Loader2 className="w-12 h-12 text-primary-400 animate-spin mx-auto" />
                                <h2 className="text-xl font-semibold text-dark-100">Verifying your email...</h2>
                                <p className="text-dark-400 text-sm">Please wait while we confirm your email address.</p>
                            </div>
                        )}

                        {status === 'success' && (
                            <div className="space-y-4">
                                <div className="w-16 h-16 rounded-full bg-accent-500/15 flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-8 h-8 text-accent-400" />
                                </div>
                                <h2 className="text-xl font-semibold text-dark-100">Email Verified!</h2>
                                <p className="text-dark-400 text-sm">{message}</p>
                                <Link to="/login" className="btn-primary inline-flex items-center gap-2 mt-4">
                                    Sign In <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        )}

                        {status === 'error' && (
                            <div className="space-y-4">
                                <div className="w-16 h-16 rounded-full bg-red-500/15 flex items-center justify-center mx-auto">
                                    <XCircle className="w-8 h-8 text-red-400" />
                                </div>
                                <h2 className="text-xl font-semibold text-dark-100">Verification Failed</h2>
                                <p className="text-dark-400 text-sm">{message}</p>
                                <div className="flex flex-col gap-3 mt-4">
                                    <Link to="/login" className="btn-primary inline-flex items-center justify-center gap-2">
                                        Go to Login <ArrowRight className="w-4 h-4" />
                                    </Link>
                                    <p className="text-dark-500 text-xs">
                                        Need a new link? Sign in and request a new verification email.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
