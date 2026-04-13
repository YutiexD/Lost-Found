import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { HiSearch, HiLightningBolt, HiShieldCheck, HiCurrencyDollar, HiArrowRight, HiChevronDown } from 'react-icons/hi';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import { Spotlight } from '../components/ui/spotlight';
import { GradientButton } from '../components/ui/gradient-button';

export default function Home() {
    const [recentLost, setRecentLost] = useState([]);
    const [recentFound, setRecentFound] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/lost?status=active').catch(() => ({ data: [] })),
            api.get('/found?status=active').catch(() => ({ data: [] })),
        ]).then(([lost, found]) => {
            setRecentLost(lost.data.slice(0, 4));
            setRecentFound(found.data.slice(0, 4));
        }).finally(() => setLoading(false));
    }, []);

    const features = [
        {
            icon: <HiSearch size={28} />, title: 'AI Image Matching',
            desc: 'Llama Vision AI analyzes photos and finds matches with real-time confidence scores.',
            color: '#6366f1', gradStart: '99,102,241',
        },
        {
            icon: <HiCurrencyDollar size={28} />, title: 'Crypto Rewards',
            desc: 'Lock MATIC in smart escrow contracts. Auto-released when a match is confirmed.',
            color: '#f59e0b', gradStart: '245,158,11',
        },
        {
            icon: <HiLightningBolt size={28} />, title: 'Instant Alerts',
            desc: 'Automated email notifications when a match is found, confirmed, or reward released.',
            color: '#10b981', gradStart: '16,185,129',
        },
        {
            icon: <HiShieldCheck size={28} />, title: 'Admin Oversight',
            desc: 'Full admin panel for manual matching, approval management, and platform analytics.',
            color: '#8b5cf6', gradStart: '139,92,246',
        },
    ];

    return (
        <div style={{ position: 'relative', overflow: 'hidden', marginTop: '-32px', marginBottom: '-32px' }}>
            <Spotlight size={400} />
            {/* Hero Section */}
            <section style={{ textAlign: 'center', padding: '100px 0 80px', position: 'relative' }}>
                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="animate-fade-in-up">
                        <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8,
                            padding: '8px 20px', borderRadius: 24,
                            background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))',
                            color: '#a5b4fc',
                            fontSize: 13, fontWeight: 600, marginBottom: 24,
                            border: '1px solid rgba(99,102,241,0.15)',
                            backdropFilter: 'blur(10px)',
                        }}>
                            <span style={{
                                width: 6, height: 6, borderRadius: '50%',
                                background: '#6366f1',
                                boxShadow: '0 0 8px rgba(99,102,241,0.5)',
                                animation: 'pulse-glow 2s infinite',
                            }} />
                            Powered by AI · Blockchain Rewards
                        </span>
                    </div>

                    <h1 className="animate-fade-in-up delay-100" style={{
                        fontSize: 'clamp(40px, 7vw, 72px)', fontWeight: 900,
                        lineHeight: 1.05, marginBottom: 24, marginTop: 24,
                        letterSpacing: '-0.03em',
                    }}>
                        <span style={{ color: '#e2e8f0' }}>Lost Something?</span>
                        <br />
                        <span className="text-gradient">We'll Find It.</span>
                    </h1>

                    <p className="animate-fade-in-up delay-200" style={{
                        fontSize: 18, color: '#64748b', maxWidth: 560, margin: '0 auto 40px',
                        lineHeight: 1.7,
                    }}>
                        AI-powered image matching with Llama Vision and blockchain escrow
                        ensures fair crypto rewards for finders.
                    </p>

                    <div className="animate-fade-in-up delay-300" style={{
                        display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap',
                    }}>
                        <GradientButton className="min-w-[180px]" asChild>
                            <Link to="/report/lost">🔴 Report Lost</Link>
                        </GradientButton>
                        <GradientButton variant="variant" className="min-w-[180px]" asChild>
                            <Link to="/report/found">🟢 Report Found</Link>
                        </GradientButton>
                        <Link to="/items" className="btn btn-lg btn-secondary" style={{ fontSize: 15, height: '51px', minWidth: 180 }}>
                            <HiSearch /> Browse All
                        </Link>
                    </div>

                    <div className="animate-fade-in-up delay-500" style={{
                        marginTop: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                    }}>
                        <span style={{ fontSize: 11, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            Discover how it works
                        </span>
                        <HiChevronDown style={{ color: '#475569', fontSize: 18, animation: 'float 3s ease-in-out infinite' }} />
                    </div>
                </div>
            </section>


            {/* Features */}
            <section className="container" style={{ padding: '40px 0 80px' }}>
                <div style={{ textAlign: 'center', marginBottom: 48 }}>
                    <h2 className="animate-fade-in-up section-heading" style={{ fontSize: 32 }}>
                        How It Works
                    </h2>
                    <p className="animate-fade-in-up delay-100 section-subtitle">
                        Four pillars of our intelligent recovery platform
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
                    {features.map((feat, i) => (
                        <div key={i}
                            className={`gradient-card ${i % 2 !== 0 ? 'gradient-card-alt' : ''} animate-fade-in-up delay-${(i + 1) * 100}`}>
                            <div style={{
                                width: 52, height: 52, borderRadius: 14,
                                background: `rgba(${feat.gradStart},0.12)`,
                                border: `1px solid rgba(${feat.gradStart},0.2)`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                marginBottom: 20, color: feat.color,
                            }}>{feat.icon}</div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginBottom: 10 }}>
                                {feat.title}
                            </h3>
                            <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>
                                {feat.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Recent Posts */}
            {!loading && (recentLost.length > 0 || recentFound.length > 0) && (
                <section className="container" style={{ padding: '0 0 80px' }}>
                    {recentLost.length > 0 && (
                        <>
                            <div style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24,
                            }}>
                                <div>
                                    <h2 style={{ fontSize: 24, fontWeight: 800, color: '#e2e8f0', marginBottom: 4 }}>
                                        🔴 Recently Lost
                                    </h2>
                                    <p style={{ fontSize: 13, color: '#64748b' }}>Latest reported lost items</p>
                                </div>
                                <Link to="/items?type=lost" className="btn btn-sm btn-secondary" style={{
                                    display: 'flex', alignItems: 'center', gap: 4,
                                }}>
                                    View All <HiArrowRight />
                                </Link>
                            </div>
                            <div style={{
                                display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
                                gap: 20, marginBottom: 48,
                            }}>
                                {recentLost.map(item => <ItemCard key={item._id} item={item} type="lost" />)}
                            </div>
                        </>
                    )}

                    {recentFound.length > 0 && (
                        <>
                            <div style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24,
                            }}>
                                <div>
                                    <h2 style={{ fontSize: 24, fontWeight: 800, color: '#e2e8f0', marginBottom: 4 }}>
                                        🟢 Recently Found
                                    </h2>
                                    <p style={{ fontSize: 13, color: '#64748b' }}>Latest reported found items</p>
                                </div>
                                <Link to="/items?type=found" className="btn btn-sm btn-secondary" style={{
                                    display: 'flex', alignItems: 'center', gap: 4,
                                }}>
                                    View All <HiArrowRight />
                                </Link>
                            </div>
                            <div style={{
                                display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
                                gap: 20,
                            }}>
                                {recentFound.map(item => <ItemCard key={item._id} item={item} type="found" />)}
                            </div>
                        </>
                    )}
                </section>
            )}

            {loading && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
                    <div className="spinner" />
                </div>
            )}
        </div>
    );
}
