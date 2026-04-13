import { HiArrowRight } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

export default function MatchCard({ match, onConfirm, onReject, showActions = false }) {
    const { user } = useAuth();
    const lost = match.lostItemId;
    const found = match.foundItemId;
    const score = match.confidenceScore || 0;

    const getScoreColor = (s) => {
        if (s >= 70) return { color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' };
        if (s >= 40) return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' };
        return { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' };
    };

    const scoreStyle = getScoreColor(score);

    // Determine current user's role in this match
    const isLostUser = user?.id === (lost?.userId?._id || lost?.userId);
    const isFoundUser = user?.id === (found?.userId?._id || found?.userId);
    const hasUserConfirmed = (isLostUser && match.lostUserConfirmed) || (isFoundUser && match.foundUserConfirmed);

    return (
        <div className="glass-card" style={{ padding: 24, overflow: 'visible' }}>
            {/* Header Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span className={`badge badge-${match.status}`}>{match.status.toUpperCase()}</span>
                    <span style={{
                        fontSize: 11, color: '#64748b',
                        background: 'rgba(99,102,241,0.06)',
                        padding: '3px 10px', borderRadius: 8,
                        border: '1px solid rgba(99,102,241,0.08)',
                    }}>{match.matchType === 'ai' ? '🤖 AI Match' : '👤 Manual'}</span>
                    {/* Dual confirmation indicators */}
                    {match.status !== 'rejected' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                            <span style={{
                                fontSize: 10, padding: '3px 8px', borderRadius: 8,
                                background: match.lostUserConfirmed ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
                                color: match.lostUserConfirmed ? '#34d399' : '#64748b',
                                border: `1px solid ${match.lostUserConfirmed ? 'rgba(16,185,129,0.2)' : 'rgba(100,116,139,0.15)'}`,
                            }}>{match.lostUserConfirmed ? '✅' : '⏳'} Reporter</span>
                            <span style={{
                                fontSize: 10, padding: '3px 8px', borderRadius: 8,
                                background: match.foundUserConfirmed ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
                                color: match.foundUserConfirmed ? '#34d399' : '#64748b',
                                border: `1px solid ${match.foundUserConfirmed ? 'rgba(16,185,129,0.2)' : 'rgba(100,116,139,0.15)'}`,
                            }}>{match.foundUserConfirmed ? '✅' : '⏳'} Finder</span>
                        </div>
                    )}
                </div>

                {/* Score Circle */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '8px 16px', borderRadius: 14,
                    background: scoreStyle.bg,
                    border: `1px solid ${scoreStyle.border}`,
                }}>
                    <div style={{
                        width: 44, height: 44, borderRadius: '50%',
                        border: `3px solid ${scoreStyle.color}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: `0 0 16px ${scoreStyle.bg}`,
                    }}>
                        <span style={{
                            fontSize: 16, fontWeight: 900, color: scoreStyle.color,
                            fontFamily: "'JetBrains Mono', monospace",
                        }}>{score}%</span>
                    </div>
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: scoreStyle.color }}>Confidence</div>
                        <div style={{ fontSize: 10, color: '#64748b' }}>Match Score</div>
                    </div>
                </div>
            </div>

            {/* Confidence Bar */}
            <div className="confidence-bar" style={{ marginBottom: 24 }}>
                <div className="confidence-fill" style={{
                    width: `${score}%`,
                    background: `linear-gradient(90deg, ${scoreStyle.color}, ${scoreStyle.color}88)`,
                }} />
            </div>

            {/* Items Comparison */}
            <div style={{
                display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 16, alignItems: 'center',
            }}>
                {/* Lost Item */}
                {lost && (
                    <div style={{
                        textAlign: 'center', padding: 16, borderRadius: 16,
                        background: 'rgba(239,68,68,0.04)',
                        border: '1px solid rgba(239,68,68,0.08)',
                        transition: 'all 0.3s ease',
                    }}>
                        <img src={lost.imageUrl} alt={lost.title} style={{
                            width: '100%', height: 100, objectFit: 'cover', borderRadius: 12,
                            marginBottom: 10, border: '1px solid rgba(239,68,68,0.1)',
                        }} />
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 6 }}>{lost.title}</div>
                        <span className="badge badge-lost" style={{ fontSize: 10 }}>LOST</span>
                    </div>
                )}

                {/* Connector */}
                <div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: '50%',
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
                        border: '1px solid rgba(99,102,241,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <HiArrowRight style={{ color: '#6366f1', fontSize: 18 }} />
                    </div>
                    <span style={{ fontSize: 10, color: '#475569' }}>match</span>
                </div>

                {/* Found Item */}
                {found && (
                    <div style={{
                        textAlign: 'center', padding: 16, borderRadius: 16,
                        background: 'rgba(16,185,129,0.04)',
                        border: '1px solid rgba(16,185,129,0.08)',
                        transition: 'all 0.3s ease',
                    }}>
                        <img src={found.imageUrl} alt={found.title || 'Found'} style={{
                            width: '100%', height: 100, objectFit: 'cover', borderRadius: 12,
                            marginBottom: 10, border: '1px solid rgba(16,185,129,0.1)',
                        }} />
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 6 }}>{found.title || 'Found Item'}</div>
                        <span className="badge badge-found" style={{ fontSize: 10 }}>FOUND</span>
                    </div>
                )}
            </div>

            {/* Actions */}
            {showActions && match.status !== 'confirmed' && match.status !== 'rejected' && (
                <div style={{ marginTop: 20 }}>
                    {hasUserConfirmed ? (
                        <div style={{
                            textAlign: 'center', padding: '14px 20px', borderRadius: 14,
                            background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)',
                        }}>
                            <span style={{ color: '#34d399', fontWeight: 700, fontSize: 13 }}>
                                ✅ You confirmed — waiting for the other party
                            </span>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button onClick={() => onConfirm?.(match._id)} className="btn btn-success btn-sm" style={{ flex: 1 }}>
                                ✓ Confirm Match
                            </button>
                            <button onClick={() => onReject?.(match._id)} className="btn btn-danger btn-sm" style={{ flex: 1 }}>
                                ✗ Reject
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
