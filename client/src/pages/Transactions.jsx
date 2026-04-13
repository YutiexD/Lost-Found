import { useState, useEffect } from 'react';
import api from '../api/axios';
import { HiExternalLink, HiShieldCheck, HiClock, HiCurrencyDollar } from 'react-icons/hi';

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/transactions')
            .then(res => setTransactions(res.data))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const shortAddr = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '—';
    const shortHash = (hash) => hash ? `${hash.slice(0, 10)}...${hash.slice(-6)}` : '—';

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

    return (
        <div className="container">
            <div className="animate-fade-in-up page-title-group">
                <h1 className="section-heading">🔗 Public Reward Ledger</h1>
                <p className="section-subtitle">
                    All crypto reward transactions are recorded on the blockchain — transparent, public, and tamper-proof
                </p>
            </div>

            {/* Info Banner */}
            <div className="glass-card animate-fade-in-up delay-100" style={{
                padding: '20px 24px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 14,
                background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(16,185,129,0.04))',
                border: '1px solid rgba(99,102,241,0.12)',
            }}>
                <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <HiShieldCheck size={22} style={{ color: '#10b981' }} />
                </div>
                <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', marginBottom: 2 }}>
                        Blockchain Verified Transactions
                    </div>
                    <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>
                        Every transaction is permanently recorded on the Polygon Amoy blockchain.
                        Anyone can verify these transactions on{' '}
                        <a href="https://amoy.polygonscan.com/address/0x16A1671b100afa2C2aE3A4c5ebbE2602fC2058d5"
                            target="_blank" rel="noopener noreferrer"
                            style={{ color: '#6366f1', textDecoration: 'underline' }}>
                            PolygonScan ↗
                        </a>
                    </div>
                </div>
            </div>

            {/* Stats Bar */}
            <div className="animate-fade-in-up delay-200" style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 14, marginBottom: 28,
            }}>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.15)' }}>
                        <HiCurrencyDollar size={20} />
                    </div>
                    <div className="stat-value">{transactions.length}</div>
                    <div className="stat-label">Total Transactions</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.1)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.15)' }}>
                        <HiCurrencyDollar size={20} />
                    </div>
                    <div className="stat-value">
                        {transactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0).toFixed(3)}
                    </div>
                    <div className="stat-label">Total MATIC Distributed</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.15)' }}>
                        <HiShieldCheck size={20} />
                    </div>
                    <div className="stat-value">100%</div>
                    <div className="stat-label">On-Chain Verified</div>
                </div>
            </div>

            {/* Transactions List */}
            {transactions.length === 0 ? (
                <div className="glass-card empty-state animate-fade-in-up delay-200">
                    <div className="empty-icon">💰</div>
                    <h3 className="empty-title">No transactions yet</h3>
                    <p className="empty-subtitle">Reward transactions will appear here when matches are confirmed</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: 14 }} className="animate-fade-in-up delay-200">
                    {transactions.map((tx, i) => (
                        <div key={tx._id} className="glass-card" style={{
                            padding: '20px 24px',
                            transition: 'all 0.3s ease',
                            animationDelay: `${i * 0.05}s`,
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                                {/* Left: Item info */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 200 }}>
                                    {tx.matchId?.lostItemId?.imageUrl && (
                                        <img src={tx.matchId.lostItemId.imageUrl} alt="" style={{
                                            width: 48, height: 48, borderRadius: 12, objectFit: 'cover',
                                            border: '1px solid rgba(99,102,241,0.1)',
                                        }} />
                                    )}
                                    <div>
                                        <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
                                            {tx.matchId?.lostItemId?.title || 'Reward Transaction'}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 3, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                                            <span>🔴 Lost by: <strong style={{ color: '#f87171' }}>{tx.matchId?.lostItemId?.userId?.name || '—'}</strong></span>
                                            <span>🟢 Found by: <strong style={{ color: '#34d399' }}>{tx.matchId?.foundItemId?.userId?.name || '—'}</strong></span>
                                        </div>
                                        <div style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <HiClock size={12} />
                                            {new Date(tx.createdAt).toLocaleString()}
                                        </div>
                                    </div>
                                </div>

                                {/* Center: Amount */}
                                <div style={{ textAlign: 'center', minWidth: 100 }}>
                                    <div style={{
                                        fontSize: 20, fontWeight: 900, color: '#fbbf24',
                                        fontFamily: "'JetBrains Mono', monospace",
                                    }}>
                                        {tx.amount} MATIC
                                    </div>
                                    <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>Reward</div>
                                </div>

                                {/* Right: Links */}
                                <div style={{ textAlign: 'right', minWidth: 150 }}>
                                    <a href={`https://amoy.polygonscan.com/tx/${tx.txHash}`}
                                        target="_blank" rel="noopener noreferrer"
                                        className="btn btn-sm" style={{
                                            background: 'rgba(99,102,241,0.08)', color: '#a5b4fc',
                                            border: '1px solid rgba(99,102,241,0.15)',
                                            fontSize: 11, padding: '5px 12px', display: 'inline-flex',
                                            alignItems: 'center', gap: 4, textDecoration: 'none',
                                        }}>
                                        <HiExternalLink size={12} /> View on Blockchain
                                    </a>
                                </div>
                            </div>

                            {/* Wallet addresses */}
                            <div style={{
                                marginTop: 14, paddingTop: 14,
                                borderTop: '1px solid rgba(99,102,241,0.06)',
                                display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 11, color: '#64748b',
                                fontFamily: "'JetBrains Mono', monospace",
                            }}>
                                <div>
                                    <span style={{ color: '#94a3b8', fontFamily: 'inherit' }}>From: </span>
                                    <a href={`https://amoy.polygonscan.com/address/${tx.fromWallet}`}
                                        target="_blank" rel="noopener noreferrer"
                                        style={{ color: '#f87171', textDecoration: 'none' }}>
                                        {shortAddr(tx.fromWallet)}
                                    </a>
                                </div>
                                <div>→</div>
                                <div>
                                    <span style={{ color: '#94a3b8', fontFamily: 'inherit' }}>To: </span>
                                    <a href={`https://amoy.polygonscan.com/address/${tx.toWallet}`}
                                        target="_blank" rel="noopener noreferrer"
                                        style={{ color: '#34d399', textDecoration: 'none' }}>
                                        {shortAddr(tx.toWallet)}
                                    </a>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8', fontFamily: 'inherit' }}>TX: </span>
                                    <a href={`https://amoy.polygonscan.com/tx/${tx.txHash}`}
                                        target="_blank" rel="noopener noreferrer"
                                        style={{ color: '#6366f1', textDecoration: 'none' }}>
                                        {shortHash(tx.txHash)}
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Contract Info */}
            <div className="glass-card animate-fade-in-up" style={{
                padding: '20px 24px', marginTop: 28,
                background: 'rgba(6,6,14,0.6)', border: '1px solid rgba(99,102,241,0.08)',
            }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                    Smart Contract
                </div>
                <div style={{ fontSize: 13, color: '#94a3b8', fontFamily: "'JetBrains Mono', monospace" }}>
                    <a href="https://amoy.polygonscan.com/address/0x16A1671b100afa2C2aE3A4c5ebbE2602fC2058d5"
                        target="_blank" rel="noopener noreferrer"
                        style={{ color: '#a5b4fc', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                        0x16A1671b100afa2C2aE3A4c5ebbE2602fC2058d5 <HiExternalLink size={14} />
                    </a>
                </div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>
                    Polygon Amoy Testnet · Chain ID: 80002
                </div>
            </div>
        </div>
    );
}
