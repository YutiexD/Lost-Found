import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import MatchCard from '../components/MatchCard';
import toast from 'react-hot-toast';
import { HiLocationMarker, HiCalendar, HiCurrencyDollar, HiUser, HiArrowLeft, HiTag } from 'react-icons/hi';

export default function ItemDetail() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const type = searchParams.get('type') || 'lost';
    const [item, setItem] = useState(null);
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFullImage, setShowFullImage] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const endpoint = type === 'found' ? `/found/${id}` : `/lost/${id}`;
                const res = await api.get(endpoint);
                setItem(res.data);

                const matchRes = await api.get(`/matches/item/${id}`);
                setMatches(matchRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, type]);

    const handleConfirm = async (matchId) => {
        try {
            await api.post(`/matches/${matchId}/confirm`);
            toast.success('Match confirmed!');
            setMatches(prev => prev.map(m => m._id === matchId ? { ...m, status: 'confirmed' } : m));
        } catch (err) {
            toast.error('Failed to confirm match');
        }
    };

    const handleReject = async (matchId) => {
        try {
            await api.post(`/matches/${matchId}/reject`);
            toast.success('Match rejected');
            setMatches(prev => prev.map(m => m._id === matchId ? { ...m, status: 'rejected' } : m));
        } catch (err) {
            toast.error('Failed to reject match');
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;
    if (!item) return (
        <div className="container" style={{ textAlign: 'center', padding: 80 }}>
            <div className="glass-card empty-state">
                <div className="empty-icon">😕</div>
                <h3 className="empty-title">Item not found</h3>
                <p className="empty-desc">This item may have been removed or the link is incorrect.</p>
                <Link to="/items" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Items</Link>
            </div>
        </div>
    );

    const isLost = type === 'lost';
    const date = isLost ? item.dateLost : item.dateFound;

    return (
        <div className="container" style={{ maxWidth: 900, margin: '0 auto' }}>
            {/* Back link */}
            <Link to="/items" className="animate-fade-in-up" style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                color: '#64748b', textDecoration: 'none', fontSize: 13, fontWeight: 600,
                marginBottom: 20, transition: 'color 0.2s',
            }}
                onMouseOver={e => e.currentTarget.style.color = '#a5b4fc'}
                onMouseOut={e => e.currentTarget.style.color = '#64748b'}>
                <HiArrowLeft /> Back to items
            </Link>

            <div className="glass-card animate-fade-in-up delay-100" style={{ overflow: 'hidden' }}>
                {/* Image - clickable for full view */}
                <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setShowFullImage(true)}>
                    <img src={item.imageUrl} alt={item.title || item.description}
                        style={{ width: '100%', maxHeight: 420, objectFit: 'cover', transition: 'transform 0.3s ease' }}
                        onMouseOver={e => e.currentTarget.style.transform = 'scale(1.02)'}
                        onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'} />
                    {/* Gradient overlay */}
                    <div style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%',
                        background: 'linear-gradient(transparent, rgba(6,6,14,0.9))',
                        pointerEvents: 'none',
                    }} />
                    <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}
                        style={{ position: 'absolute', top: 20, left: 20, fontSize: 13, padding: '7px 18px' }}>
                        {isLost ? '🔴 LOST' : '🟢 FOUND'}
                    </span>
                    <div style={{
                        position: 'absolute', bottom: 16, right: 16,
                        background: 'rgba(0,0,0,0.5)', borderRadius: 10, padding: '6px 12px',
                        fontSize: 11, color: '#e2e8f0', backdropFilter: 'blur(8px)',
                        pointerEvents: 'none',
                    }}>🔍 Click to view full image</div>
                </div>

                {/* Details */}
                <div style={{ padding: '32px 36px' }}>
                    <h1 style={{
                        fontSize: 28, fontWeight: 900, color: '#e2e8f0', marginBottom: 14,
                        letterSpacing: '-0.02em', lineHeight: 1.2,
                    }}>
                        {item.title || item.description?.slice(0, 80)}
                    </h1>

                    <p style={{
                        fontSize: 15, color: '#94a3b8', lineHeight: 1.8, marginBottom: 24,
                    }}>
                        {item.description}
                    </p>

                    {/* AI Description */}
                    {item.aiDescription && (
                        <div style={{
                            padding: '18px 22px', borderRadius: 14, marginBottom: 24,
                            background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.04))',
                            border: '1px solid rgba(99,102,241,0.12)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                                <div style={{
                                    width: 32, height: 32, borderRadius: 10,
                                    background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                                }}>🤖</div>
                                <span style={{ fontSize: 13, fontWeight: 700, color: '#a5b4fc' }}>AI Analysis</span>
                            </div>
                            <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.7, margin: 0 }}>
                                {item.aiDescription}
                            </p>
                        </div>
                    )}

                    {/* Meta Info Grid */}
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: 14, marginBottom: 24,
                    }}>
                        {[
                            {
                                icon: <HiLocationMarker style={{ color: '#6366f1', fontSize: 20 }} />,
                                label: 'Location', value: item.location, show: true,
                            },
                            {
                                icon: <HiCalendar style={{ color: '#6366f1', fontSize: 20 }} />,
                                label: isLost ? 'Date Lost' : 'Date Found',
                                value: date ? new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A',
                                show: true,
                            },
                            {
                                icon: <HiCurrencyDollar style={{ color: '#f59e0b', fontSize: 20 }} />,
                                label: 'Reward',
                                value: `${item.rewardAmount} MATIC`,
                                valueColor: '#fbbf24',
                                show: isLost && item.rewardAmount && parseFloat(item.rewardAmount) > 0,
                            },
                            {
                                icon: <HiUser style={{ color: '#6366f1', fontSize: 20 }} />,
                                label: 'Posted By', value: item.userId?.name,
                                show: !!item.userId,
                            },
                        ].filter(m => m.show).map((meta, i) => (
                            <div key={i} style={{
                                display: 'flex', alignItems: 'center', gap: 12,
                                padding: '14px 18px', borderRadius: 14,
                                background: 'rgba(99,102,241,0.04)',
                                border: '1px solid rgba(99,102,241,0.08)',
                                transition: 'all 0.3s ease',
                            }}
                                onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.08)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                                <div style={{
                                    width: 40, height: 40, borderRadius: 12,
                                    background: 'rgba(99,102,241,0.08)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>{meta.icon}</div>
                                <div>
                                    <div style={{
                                        fontSize: 10, color: '#475569', textTransform: 'uppercase',
                                        fontWeight: 700, letterSpacing: '0.08em',
                                    }}>{meta.label}</div>
                                    <div style={{
                                        fontSize: 14, fontWeight: 700, color: meta.valueColor || '#e2e8f0',
                                        fontFamily: meta.valueColor ? "'JetBrains Mono', monospace" : 'inherit',
                                    }}>{meta.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Tags */}
                    {item.tags && item.tags.length > 0 && (
                        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <HiTag style={{ color: '#475569', fontSize: 14 }} />
                            {item.tags.map((tag, i) => (
                                <span key={i} className="badge badge-category">{tag}</span>
                            ))}
                        </div>
                    )}

                    <span className="badge badge-category" style={{ fontSize: 12, padding: '5px 16px' }}>{item.category}</span>
                </div>
            </div>

            {/* Matches */}
            {matches.length > 0 && (
                <div style={{ marginTop: 36 }} className="animate-fade-in-up delay-200">
                    <div className="page-title-group" style={{ marginBottom: 20 }}>
                        <h2 className="section-heading" style={{ fontSize: 22 }}>
                            🤖 AI Match Suggestions ({matches.length})
                        </h2>
                        <p className="section-subtitle">Potential matches based on AI image analysis</p>
                    </div>
                    <div style={{ display: 'grid', gap: 18 }}>
                        {matches.map(match => (
                            <MatchCard key={match._id} match={match} showActions onConfirm={handleConfirm} onReject={handleReject} />
                        ))}
                    </div>
                </div>
            )}
            {/* Full Image Modal */}
            {showFullImage && (
                <div onClick={() => setShowFullImage(false)} style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.9)', zIndex: 1000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', backdropFilter: 'blur(8px)',
                    animation: 'fadeIn 0.2s ease',
                }}>
                    <img src={item.imageUrl} alt={item.title}
                        style={{
                            maxWidth: '90vw', maxHeight: '90vh',
                            objectFit: 'contain', borderRadius: 16,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                        }} />
                    <div style={{
                        position: 'absolute', top: 24, right: 24,
                        width: 40, height: 40, borderRadius: 12,
                        background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontSize: 18, cursor: 'pointer',
                    }}>✕</div>
                </div>
            )}
        </div>
    );
}
