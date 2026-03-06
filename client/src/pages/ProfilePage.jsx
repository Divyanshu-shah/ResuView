import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, Shield, Save, Loader2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import api from '../services/api';

export default function ProfilePage() {
    const { user, updateUser, logout } = useAuthStore();
    const [deleting, setDeleting] = useState(false);

    const { register, handleSubmit, formState: { isSubmitting } } = useForm({
        defaultValues: { name: user?.name || '', email: user?.email || '' },
    });

    const onSubmit = async (data) => {
        try {
            const { data: res } = await api.put('/users/profile', data);
            updateUser(res.data.user);
            toast.success('Profile updated!');
        } catch (e) {
            toast.error(e.response?.data?.message || 'Update failed');
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to permanently delete your account? This cannot be undone.')) return;
        setDeleting(true);
        try {
            await api.delete('/users/account');
            await logout();
            toast.success('Account deleted');
        } catch { toast.error('Failed to delete account'); }
        finally { setDeleting(false); }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold text-dark-100">Profile Settings</h1>
                <p className="text-dark-400 mt-1">Manage your account</p>
            </div>

            {/* Avatar & Info */}
            <div className="glass-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-3xl font-bold text-white shrink-0">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                    <h2 className="text-xl font-bold text-dark-100">{user?.name}</h2>
                    <p className="text-dark-400">{user?.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                        <span className={`badge ${user?.isEmailVerified ? 'badge-accent' : 'badge-warning'}`}>
                            {user?.isEmailVerified ? '✓ Verified' : '⚠ Not Verified'}
                        </span>
                        <span className="badge badge-primary">{user?.role || 'user'}</span>
                    </div>
                </div>
            </div>

            {/* Edit Form */}
            <div className="glass-card p-8">
                <h3 className="text-lg font-semibold text-dark-100 mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary-400" /> Personal Information
                </h3>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                        <label className="label-text">Full Name</label>
                        <input className="input-field" {...register('name')} />
                    </div>
                    <div>
                        <label className="label-text">Email</label>
                        <input className="input-field" type="email" disabled {...register('email')} />
                        <p className="text-xs text-dark-500 mt-1">Email cannot be changed</p>
                    </div>
                    <button type="submit" disabled={isSubmitting} className="btn-primary">
                        {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
                    </button>
                </form>
            </div>

            {/* Danger Zone */}
            <div className="glass-card p-8 border border-red-500/20">
                <h3 className="text-lg font-semibold text-red-400 mb-2 flex items-center gap-2">
                    <Shield className="w-5 h-5" /> Danger Zone
                </h3>
                <p className="text-dark-400 text-sm mb-4">Permanently delete your account and all associated data.</p>
                <button onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/20 transition-all">
                    {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete Account
                </button>
            </div>
        </div>
    );
}
