import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { HiLockClosed, HiArrowRight, HiCheckCircle } from 'react-icons/hi';

const fullWidthBtnStyle = {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
};

const dividerStyle = {
    height: 1,
    background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.15), transparent)',
    margin: '28px 0',
};

const linkStyle = {
    color: '#a5b4fc', textDecoration: 'none', fontWeight: 700, transition: 'color 0.2s',
};

const inputIconStyle = {
    position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
    color: '#475569', fontSize: 16,
};

const successGradient = 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(52,211,153,0.1))';
const defaultGradient = 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))';

export default function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password.length < 6) {
            return toast.error('Password must be at least 6 characters');
        }
        if (password !== confirmPassword) {
            return toast.error('Passwords do not match');
        }

        setLoading(true);
        try {
            const res = await api.post(`/auth/reset-password/${token}`, { password });
            toast.success(res.data.message);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Reset failed. The link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    const iconBoxStyle = {
        width: 56, height: 56, borderRadius: 16, margin: '0 auto 20px',
        background: success ? successGradient : defaultGradient,
        border: success ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(99,102,241,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
    };

    const title = success ? 'Password Reset!' : 'Reset Password';
    const subtitle = success ? 'Redirecting you to login...' : 'Enter your new password below';

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh' }}>
            <div className="glass-card animate-fade-in-up" style={{ width: '100%', maxWidth: 460, padding: '48px 40px' }}>
                <div style={{ textAlign: 'center', marginBottom: 36 }}>
                    <div style={iconBoxStyle}>
                        {success
                            ? <HiCheckCircle style={{ color: '#10b981', fontSize: 24 }} />
                            : <HiLockClosed style={{ color: '#6366f1', fontSize: 24 }} />}
                    </div>
                    <h1 style={{ fontSize: 30, fontWeight: 900, color: '#e2e8f0', marginBottom: 8, letterSpacing: '-0.02em' }}>
                        {title}
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>{subtitle}</p>
                </div>

                {success ? (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
                            background: successGradient, border: '1px solid rgba(16,185,129,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32,
                        }}>
                            ✅
                        </div>
                        <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24 }}>
                            Your password has been updated. You'll be redirected to login shortly.
                        </p>
                        <Link to="/login" className="btn btn-primary btn-lg"
                            style={{ ...fullWidthBtnStyle, textDecoration: 'none' }}>
                            Go to Login <HiArrowRight />
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: 20 }}>
                            <label className="form-label">New Password</label>
                            <div style={{ position: 'relative' }}>
                                <HiLockClosed style={inputIconStyle} />
                                <input type="password" className="form-input" placeholder="••••••••"
                                    value={password} onChange={e => setPassword(e.target.value)} required
                                    minLength={6} style={{ paddingLeft: 40 }} />
                            </div>
                        </div>

                        <div style={{ marginBottom: 28 }}>
                            <label className="form-label">Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <HiLockClosed style={inputIconStyle} />
                                <input type="password" className="form-input" placeholder="••••••••"
                                    value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required
                                    minLength={6} style={{ paddingLeft: 40 }} />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={fullWidthBtnStyle}>
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                                    Resetting...
                                </>
                            ) : (
                                <>Reset Password <HiArrowRight /></>
                            )}
                        </button>
                    </form>
                )}

                <div style={dividerStyle} />

                <p style={{ textAlign: 'center', fontSize: 14, color: '#64748b' }}>
                    Remember your password?{' '}
                    <Link to="/login" style={linkStyle}
                        onMouseOver={e => e.currentTarget.style.color = '#c7d2fe'}
                        onMouseOut={e => e.currentTarget.style.color = '#a5b4fc'}>
                        Log In
                    </Link>
                </p>
            </div>
        </div>
    );
}
