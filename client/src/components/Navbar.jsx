import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { HiSearch, HiMenu, HiX, HiChevronDown } from 'react-icons/hi';
import { Home, Users, Briefcase, FileText, Search, CreditCard, ShieldAlert, BadgeCheck, Settings, LayoutDashboard } from 'lucide-react';
import { useState, useEffect } from 'react';
import { GradientButton } from './ui/gradient-button';
import { NavBar as TubelightNavBar } from './ui/tubelight-navbar';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { account, connectWallet, disconnectWallet } = useWallet();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const shortAddress = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : '';

    const getNavItems = () => {
        const baseItems = [
            { name: 'Home', url: '/', icon: Home },
            { name: 'Browse', url: '/items', icon: Search },
            { name: 'Ledger', url: '/transactions', icon: CreditCard },
        ];

        if (user) {
            if (user.role === 'admin') {
                return [...baseItems, { name: 'Admin', url: '/admin', icon: Settings }];
            } else {
                return [
                    ...baseItems,
                    { name: 'Report Lost', url: '/report/lost', icon: ShieldAlert },
                    { name: 'Report Found', url: '/report/found', icon: BadgeCheck },
                    { name: 'Dashboard', url: '/dashboard', icon: LayoutDashboard }
                ];
            }
        }
        return baseItems;
    };

    return (
        <nav style={{
            background: scrolled ? 'rgba(6, 6, 14, 0.85)' : 'rgba(6, 6, 14, 0.4)',
            backdropFilter: 'blur(24px) saturate(1.5)',
            WebkitBackdropFilter: 'blur(24px) saturate(1.5)',
            borderBottom: scrolled ? '1px solid rgba(99,102,241,0.12)' : '1px solid transparent',
            position: 'sticky', top: 0, zIndex: 50,
            transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            boxShadow: scrolled ? '0 8px 32px rgba(0,0,0,0.3)' : 'none',
        }}>
            <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>
                {/* Logo */}
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: 12,
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, fontWeight: 900, color: 'white',
                        boxShadow: '0 4px 16px rgba(99, 102, 241, 0.3)',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    }}
                        onMouseOver={e => { e.currentTarget.style.transform = 'rotate(-5deg) scale(1.1)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(99, 102, 241, 0.5)'; }}
                        onMouseOut={e => { e.currentTarget.style.transform = 'rotate(0) scale(1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(99, 102, 241, 0.3)'; }}
                    >L</div>
                    <span style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.02em' }}>
                        Lost<span style={{
                            background: 'linear-gradient(135deg, #6366f1, #22d3ee)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>&</span>Found
                    </span>
                </Link>

                {/* Desktop Nav - Tubelight Component */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} className="hidden md:flex">
                    <TubelightNavBar items={getNavItems()} className="relative !m-0 !translate-x-0 !left-auto inset-auto sm:top-0" />
                </div>

                {/* Right side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {user && (
                        <button onClick={account ? disconnectWallet : connectWallet} className="btn btn-sm" style={{
                            background: account
                                ? 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.1))'
                                : 'rgba(245,158,11,0.08)',
                            color: account ? '#34d399' : '#fbbf24',
                            border: `1px solid ${account ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
                            cursor: 'pointer', fontSize: 12,
                            fontFamily: "'JetBrains Mono', monospace",
                        }}>
                            {account ? `🦊 ${shortAddress} ✕` : '🦊 Connect'}
                        </button>
                    )}

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                padding: '6px 14px', borderRadius: 10,
                                background: 'rgba(99, 102, 241, 0.06)',
                                border: '1px solid rgba(99,102,241,0.1)',
                            }}>
                                <div style={{
                                    width: 28, height: 28, borderRadius: 8,
                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 12, fontWeight: 800, color: 'white',
                                }}>{user.name?.charAt(0).toUpperCase()}</div>
                                <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 600 }}>{user.name}</span>
                            </div>
                            <button onClick={handleLogout} className="btn btn-sm" style={{
                                background: 'rgba(239,68,68,0.06)', color: '#f87171',
                                border: '1px solid rgba(239,68,68,0.12)',
                            }}>Logout</button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                            <GradientButton variant="variant" asChild className="h-11 px-6 py-3 min-w-[100px] text-sm">
                                <Link to="/login">Login</Link>
                            </GradientButton>
                            <GradientButton asChild className="h-11 px-6 py-3 min-w-[100px] text-sm">
                                <Link to="/register">Sign Up</Link>
                            </GradientButton>
                        </div>
                    )}

                    {/* Mobile Menu Toggle (Deprecated with Tubelight) */}
                    {/*
                    <button onClick={() => setMenuOpen(!menuOpen)} style={{
                        display: 'none', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)',
                        color: '#e2e8f0', cursor: 'pointer', width: 38, height: 38, borderRadius: 10,
                        alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s ease',
                    }} className="md:hidden-force">
                        {menuOpen ? <HiX size={20} /> : <HiMenu size={20} />}
                    </button>
                    */}
                </div>
            </div>

            {/* Mobile Nav - Tubelight Component */}
            <div className="md:hidden">
                <TubelightNavBar items={getNavItems()} className="fixed" />
            </div>
        </nav>
    );
}
