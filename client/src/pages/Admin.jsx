import { useState, useEffect } from 'react';
import api from '../api/axios';
import MatchCard from '../components/MatchCard';
import toast from 'react-hot-toast';
import { HiUsers, HiClipboardList, HiLightningBolt, HiCheckCircle } from 'react-icons/hi';

export default function Admin() {
    const [stats, setStats] = useState({});
    const [lostItems, setLostItems] = useState([]);
    const [foundItems, setFoundItems] = useState([]);
    const [matches, setMatches] = useState([]);
    const [tab, setTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [manualMatch, setManualMatch] = useState({ lostItemId: '', foundItemId: '' });
    const [rewardedMatches, setRewardedMatches] = useState(new Set());

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        try {
            const [statsRes, lostRes, foundRes, matchRes] = await Promise.all([
                api.get('/admin/stats'), api.get('/admin/lost'),
                api.get('/admin/found'), api.get('/admin/matches'),
            ]);
            setStats(statsRes.data); setLostItems(lostRes.data);
            setFoundItems(foundRes.data); setMatches(matchRes.data);
        } catch (err) { toast.error('Failed to load admin data'); }
        finally { setLoading(false); }
    };

    const handleApprove = async (matchId) => {
        try { await api.patch(`/admin/matches/${matchId}`, { status: 'confirmed' }); toast.success('Match approved!'); fetchAll(); }
        catch { toast.error('Failed to approve'); }
    };
    const handleReject = async (matchId) => {
        try { await api.patch(`/admin/matches/${matchId}`, { status: 'rejected' }); toast.success('Match rejected'); fetchAll(); }
        catch { toast.error('Failed to reject'); }
    };
    const handleDelete = async (matchId) => {
        if (!window.confirm('Are you sure you want to delete this match?')) return;
        try { await api.delete(`/admin/matches/${matchId}`); toast.success('Match deleted'); fetchAll(); }
        catch { toast.error('Failed to delete match'); }
    };
    const handleReleaseReward = async (matchId) => {
        try {
            const res = await api.post(`/admin/matches/${matchId}/release-reward`);
            toast.success(`Reward released! TX: ${res.data.txHash.slice(0, 10)}...`);
            setRewardedMatches(prev => new Set(prev).add(matchId));
        } catch (err) {
            const msg = err.response?.data?.message || '';
            if (msg.includes('already released')) {
                setRewardedMatches(prev => new Set(prev).add(matchId));
                toast.success('Reward was already released');
            } else {
                toast.error(msg || 'Failed to release reward');
            }
        }
    };
    const handleManualMatch = async (e) => {
        e.preventDefault();
        try { await api.post('/admin/match', manualMatch); toast.success('Manual match created!'); setManualMatch({ lostItemId: '', foundItemId: '' }); fetchAll(); }
        catch (err) { toast.error(err.response?.data?.message || 'Failed to create match'); }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

    const statCards = [
        { icon: <HiUsers size={22} />, label: 'Users', value: stats.totalUsers, color: '#6366f1', g: '99,102,241' },
        { icon: <HiClipboardList size={22} />, label: 'Lost Items', value: stats.totalLost, color: '#ef4444', g: '239,68,68' },
        { icon: <HiClipboardList size={22} />, label: 'Found Items', value: stats.totalFound, color: '#10b981', g: '16,185,129' },
        { icon: <HiLightningBolt size={22} />, label: 'Total Matches', value: stats.totalMatches, color: '#f59e0b', g: '245,158,11' },
        { icon: <HiCheckCircle size={22} />, label: 'Pending', value: stats.pendingMatches, color: '#8b5cf6', g: '139,92,246' },
    ];

    return (
        <div className="container">
            <div className="animate-fade-in-up page-title-group">
                <h1 className="section-heading">⚙️ Admin Panel</h1>
                <p className="section-subtitle">Manage matches, users, and oversee the platform</p>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, marginBottom: 36 }} className="animate-fade-in-up delay-100">
                {statCards.map((s, i) => (
                    <div key={i} className="stat-card">
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${s.color}, transparent)`, borderRadius: '20px 20px 0 0' }} />
                        <div className="stat-icon" style={{ background: `rgba(${s.g},0.1)`, color: s.color, border: `1px solid rgba(${s.g},0.15)` }}>{s.icon}</div>
                        <div className="stat-value">{s.value || 0}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="tab-bar animate-fade-in-up delay-200" style={{ marginBottom: 28, overflowX: 'auto' }}>
                {['overview', 'lost', 'found', 'matches', 'manual-match'].map(t => (
                    <button key={t} onClick={() => setTab(t)} className={`tab-btn ${tab === t ? 'active' : ''}`} style={{ textTransform: 'capitalize' }}>
                        {t.replace('-', ' ')}
                    </button>
                ))}
            </div>

            {/* Overview */}
            {tab === 'overview' && (
                <div className="glass-card" style={{ padding: 36 }}>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', marginBottom: 12 }}>Platform Overview</h2>
                    <p style={{ color: '#94a3b8', lineHeight: 1.7, marginBottom: 24 }}>
                        Use the tabs above to view all lost items, found items, manage AI and manual matches, and create new manual matches when needed.
                    </p>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <button onClick={() => setTab('matches')} className="btn btn-primary">Review Matches ({stats.pendingMatches || 0} pending)</button>
                        <button onClick={() => setTab('manual-match')} className="btn btn-secondary">Create Manual Match</button>
                    </div>
                </div>
            )}

            {/* Lost Items Table */}
            {tab === 'lost' && (
                <div className="glass-card" style={{ padding: 28, overflowX: 'auto' }}>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', marginBottom: 20 }}>All Lost Items ({lostItems.length})</h2>
                    <table className="data-table">
                        <thead><tr>
                            <th>Image</th><th>Title</th><th>Category</th><th>User</th><th>Status</th><th>Reward</th>
                        </tr></thead>
                        <tbody>{lostItems.map(item => (
                            <tr key={item._id}>
                                <td><img src={item.imageUrl} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 10, border: '1px solid rgba(99,102,241,0.1)' }} /></td>
                                <td style={{ color: '#e2e8f0', fontWeight: 700 }}>{item.title}</td>
                                <td><span className="badge badge-category">{item.category}</span></td>
                                <td>{item.userId?.name}</td>
                                <td><span className={`badge badge-${item.status === 'active' ? 'found' : item.status === 'resolved' ? 'confirmed' : 'pending'}`}>{item.status}</span></td>
                                <td style={{ color: '#fbbf24', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{item.rewardAmount || '0'} MATIC</td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            )}

            {/* Found Items Table */}
            {tab === 'found' && (
                <div className="glass-card" style={{ padding: 28, overflowX: 'auto' }}>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', marginBottom: 20 }}>All Found Items ({foundItems.length})</h2>
                    <table className="data-table">
                        <thead><tr><th>Image</th><th>Title</th><th>Category</th><th>User</th><th>Status</th></tr></thead>
                        <tbody>{foundItems.map(item => (
                            <tr key={item._id}>
                                <td><img src={item.imageUrl} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 10, border: '1px solid rgba(99,102,241,0.1)' }} /></td>
                                <td style={{ color: '#e2e8f0', fontWeight: 700 }}>{item.title || 'Found Item'}</td>
                                <td><span className="badge badge-category">{item.category}</span></td>
                                <td>{item.userId?.name}</td>
                                <td><span className={`badge badge-${item.status === 'active' ? 'found' : 'confirmed'}`}>{item.status}</span></td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            )}

            {/* Matches */}
            {tab === 'matches' && (
                <div style={{ display: 'grid', gap: 18 }}>
                    {matches.length === 0 ? (
                        <div className="glass-card empty-state"><div className="empty-icon">📋</div><h3 className="empty-title">No matches to review</h3></div>
                    ) : matches.map(match => (
                        <div key={match._id}>
                            <MatchCard match={match} showActions onConfirm={handleApprove} onReject={handleReject} />
                            <div style={{
                                display: 'flex', gap: 10, justifyContent: 'flex-end',
                                marginTop: 8, padding: '0 4px',
                            }}>
                                {match.status === 'confirmed' && match.lostItemId?.rewardAmount && parseFloat(match.lostItemId.rewardAmount) > 0 && (
                                    rewardedMatches.has(match._id) ? (
                                        <span className="btn btn-sm" style={{
                                            background: 'rgba(16,185,129,0.1)', color: '#34d399',
                                            border: '1px solid rgba(16,185,129,0.2)',
                                            fontSize: 12, padding: '6px 14px', cursor: 'default',
                                        }}>✅ Rewarded ({match.lostItemId.rewardAmount} MATIC)</span>
                                    ) : (
                                        <button onClick={() => handleReleaseReward(match._id)} className="btn btn-sm" style={{
                                            background: 'rgba(245,158,11,0.1)', color: '#fbbf24',
                                            border: '1px solid rgba(245,158,11,0.2)',
                                            fontSize: 12, padding: '6px 14px',
                                        }}>💰 Release {match.lostItemId.rewardAmount} MATIC</button>
                                    )
                                )}
                                <button onClick={() => handleDelete(match._id)} className="btn btn-sm" style={{
                                    background: 'rgba(239,68,68,0.1)', color: '#f87171',
                                    border: '1px solid rgba(239,68,68,0.2)',
                                    fontSize: 12, padding: '6px 14px',
                                }}>🗑 Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Manual Match */}
            {tab === 'manual-match' && (
                <div className="glass-card" style={{ padding: 36, maxWidth: 520 }}>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', marginBottom: 20 }}>Create Manual Match</h2>
                    <form onSubmit={handleManualMatch}>
                        <div style={{ marginBottom: 18 }}><label className="form-label">Lost Item</label>
                            <select className="form-input" value={manualMatch.lostItemId} onChange={e => setManualMatch({ ...manualMatch, lostItemId: e.target.value })} required>
                                <option value="">Select a lost item...</option>
                                {lostItems.filter(i => i.status === 'active').map(item => <option key={item._id} value={item._id}>{item.title} — {item.userId?.name}</option>)}
                            </select></div>
                        <div style={{ marginBottom: 28 }}><label className="form-label">Found Item</label>
                            <select className="form-input" value={manualMatch.foundItemId} onChange={e => setManualMatch({ ...manualMatch, foundItemId: e.target.value })} required>
                                <option value="">Select a found item...</option>
                                {foundItems.filter(i => i.status === 'active').map(item => <option key={item._id} value={item._id}>{item.title || 'Found Item'} — {item.userId?.name}</option>)}
                            </select></div>
                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>Create Match</button>
                    </form>
                </div>
            )}
        </div>
    );
}
