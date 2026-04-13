import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import MatchCard from '../components/MatchCard';
import toast from 'react-hot-toast';
import { HiClipboardList, HiLightningBolt, HiCurrencyDollar, HiTrash } from 'react-icons/hi';

export default function Dashboard() {
    const { user } = useAuth();
    const [lostItems, setLostItems] = useState([]);
    const [foundItems, setFoundItems] = useState([]);
    const [matches, setMatches] = useState([]);
    const [tab, setTab] = useState('lost');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [lostRes, foundRes, matchRes] = await Promise.all([
                    api.get('/lost'),
                    api.get('/found'),
                    api.get('/matches'),
                ]);
                setLostItems(lostRes.data.filter(i => i.userId?._id === user?.id || i.userId === user?.id));
                setFoundItems(foundRes.data.filter(i => i.userId?._id === user?.id || i.userId === user?.id));
                setMatches(matchRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const handleConfirm = async (matchId) => {
        try {
            await api.post(`/matches/${matchId}/confirm`);
            toast.success('Match confirmed! Reward will be released if applicable.');
            setMatches(prev => prev.map(m => m._id === matchId ? { ...m, status: 'confirmed' } : m));
        } catch (err) {
            toast.error('Failed to confirm');
        }
    };

    const handleReject = async (matchId) => {
        try {
            await api.post(`/matches/${matchId}/reject`);
            toast.success('Match rejected');
            setMatches(prev => prev.map(m => m._id === matchId ? { ...m, status: 'rejected' } : m));
        } catch (err) {
            toast.error('Failed to reject');
        }
    };

    const handleDelete = async (id, type) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/${type}/${id}`);
            toast.success('Item deleted');
            if (type === 'lost') setLostItems(prev => prev.filter(i => i._id !== id));
            else setFoundItems(prev => prev.filter(i => i._id !== id));
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

    const pendingMatches = matches.filter(m => m.status === 'pending');

    const stats = [
        { icon: <HiClipboardList size={22} />, label: 'My Lost Items', value: lostItems.length, color: '#ef4444', gradStart: '239,68,68' },
        { icon: <HiClipboardList size={22} />, label: 'My Found Items', value: foundItems.length, color: '#10b981', gradStart: '16,185,129' },
        { icon: <HiLightningBolt size={22} />, label: 'Pending Matches', value: pendingMatches.length, color: '#f59e0b', gradStart: '245,158,11' },
        { icon: <HiCurrencyDollar size={22} />, label: 'Total Matches', value: matches.length, color: '#6366f1', gradStart: '99,102,241' },
    ];

    return (
        <div className="container">
            {/* Header */}
            <div className="animate-fade-in-up page-title-group">
                <h1 className="section-heading">Dashboard</h1>
                <p className="section-subtitle">Manage your posts, matches, and rewards</p>
            </div>

            {/* Stats Cards */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 18, marginBottom: 36,
            }} className="animate-fade-in-up delay-100">
                {stats.map((stat, i) => (
                    <div key={i} className="stat-card" style={{
                        '--accent': stat.color,
                    }}>
                        <div style={{
                            position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                            background: `linear-gradient(90deg, transparent, ${stat.color}, transparent)`,
                            borderRadius: '20px 20px 0 0',
                        }} />
                        <div className="stat-icon" style={{
                            background: `rgba(${stat.gradStart},0.1)`,
                            color: stat.color,
                            border: `1px solid rgba(${stat.gradStart},0.15)`,
                        }}>{stat.icon}</div>
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="tab-bar animate-fade-in-up delay-200" style={{ marginBottom: 28 }}>
                {[
                    { key: 'lost', label: '🔴 My Lost', count: lostItems.length },
                    { key: 'found', label: '🟢 My Found', count: foundItems.length },
                    { key: 'matches', label: '🤖 Matches', count: matches.length },
                ].map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)}
                        className={`tab-btn ${tab === t.key ? 'active' : ''}`}>
                        {t.label} ({t.count})
                    </button>
                ))}
            </div>

            {/* Content */}
            {tab === 'lost' && (
                <div>
                    {lostItems.length === 0 ? (
                        <div className="glass-card empty-state">
                            <div className="empty-icon">📦</div>
                            <h3 className="empty-title">No lost items yet</h3>
                            <p className="empty-desc">You haven't reported any lost items</p>
                            <Link to="/report/lost" className="btn btn-primary" style={{ marginTop: 16 }}>Report Lost Item</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 22 }}>
                            {lostItems.map(item => (
                                <div key={item._id} style={{ position: 'relative' }}>
                                    <ItemCard item={item} type="lost" />
                                    <button onClick={(e) => { e.preventDefault(); handleDelete(item._id, 'lost'); }} className="btn btn-sm" style={{
                                        position: 'absolute', bottom: 110, right: 10, zIndex: 10,
                                        width: 32, height: 32, padding: 0, borderRadius: 10,
                                        background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.2)',
                                        color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        <HiTrash size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {tab === 'found' && (
                <div>
                    {foundItems.length === 0 ? (
                        <div className="glass-card empty-state">
                            <div className="empty-icon">🎒</div>
                            <h3 className="empty-title">No found items yet</h3>
                            <p className="empty-desc">You haven't reported any found items</p>
                            <Link to="/report/found" className="btn btn-success" style={{ marginTop: 16 }}>Report Found Item</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 22 }}>
                            {foundItems.map(item => (
                                <div key={item._id} style={{ position: 'relative' }}>
                                    <ItemCard item={item} type="found" />
                                    <button onClick={(e) => { e.preventDefault(); handleDelete(item._id, 'found'); }} className="btn btn-sm" style={{
                                        position: 'absolute', bottom: 110, right: 10, zIndex: 10,
                                        width: 32, height: 32, padding: 0, borderRadius: 10,
                                        background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.2)',
                                        color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        <HiTrash size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {tab === 'matches' && (
                <div style={{ display: 'grid', gap: 18 }}>
                    {matches.length === 0 ? (
                        <div className="glass-card empty-state">
                            <div className="empty-icon">🤖</div>
                            <h3 className="empty-title">No matches yet</h3>
                            <p className="empty-desc">Report items and our AI will find matches automatically!</p>
                        </div>
                    ) : (
                        matches.map(match => (
                            <MatchCard key={match._id} match={match} showActions onConfirm={handleConfirm} onReject={handleReject} />
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
