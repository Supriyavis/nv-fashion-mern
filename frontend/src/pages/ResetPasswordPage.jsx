import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ResetPasswordPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [token, setToken] = useState(params.get('token') || '');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.resetPassword({ token, newPassword });
            showToast(res.message || 'Password reset successfully!');
            navigate('/login');
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto px-4 py-14">
            <div className="bg-white rounded-2xl border border-border p-7 space-y-5 shadow-sm">
                <div className="text-center space-y-1">
                    <div className="w-12 h-12 rounded-full bg-navy/10 text-navy mx-auto flex items-center justify-center">
                        <Lock className="w-5 h-5" />
                    </div>
                    <h1 className="font-heading text-xl font-bold text-charcoal">Reset Password</h1>
                    <p className="text-xs text-gray-500">Enter your reset token and choose a new password.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-3 text-sm">
                    <input
                        required
                        placeholder="Reset Token"
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                    />
                    <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="New Password (min 6 chars)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl bg-rose text-white font-semibold disabled:opacity-50"
                    >
                        {loading ? 'Resetting...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}
