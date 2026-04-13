import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { HiMail, HiArrowRight, HiArrowLeft } from 'react-icons/hi';

const iconBoxStyle = {
    width: 56, height: 56, borderRadius: 16, margin: '0 auto 20px',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))',
    border: '1px solid rgba(99,102,241,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
};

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

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/auth/forgot-password', { email });
            toast.success(res.data.message);
            setSent(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    function handleReset() {
        setSent(false);
        setEmail('');
    }

    const subtitle = sent
        ? 'Check your email for a reset link'
        : "Enter your email and we'll send you a reset link";

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh' }}>
            <div className="glass-card animate-fade-in-up" style={{ width: '100%', maxWidth: 460, padding: '48px 40px' }}>
                <div style={{ textAlign: 'center', marginBottom: 36 }}>
                    <div style={iconBoxStyle}>
                        <HiMail style={{ color: '#6366f1', fontSize: 24 }} />
                    </div>
                    <h1 style={{ fontSize: 30, fontWeight: 900, color: '#e2e8f0', marginBottom: 8, letterSpacing: '-0.02em' }}>
                        Forgot Password
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>{subtitle}</p>
                </div>

                {sent ? (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
                            background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(52,211,153,0.1))',
                            border: '1px solid rgba(16,185,129,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32,
                        }}>
                            ✉️
                        </div>
                        <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
                            If an account with <strong style={{ color: '#e2e8f0' }}>{email}</strong> exists,
                            you'll receive a password reset link shortly.
                        </p>
                        <button className="btn btn-primary btn-lg" style={fullWidthBtnStyle} onClick={handleReset}>
                            <HiArrowLeft /> Send Again
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: 28 }}>
                            <label className="form-label">Email</label>
                            <div style={{ position: 'relative' }}>
                                <HiMail style={inputIconStyle} />
                                <input type="email" className="form-input" placeholder="you@email.com"
                                    value={email} onChange={e => setEmail(e.target.value)} required
                                    style={{ paddingLeft: 40 }} />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={fullWidthBtnStyle}>
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                                    Sending...
                                </>
                            ) : (
                                <>Send Reset Link <HiArrowRight /></>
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
