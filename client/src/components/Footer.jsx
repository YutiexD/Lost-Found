import { HiHeart, HiCode, HiLightningBolt } from 'react-icons/hi';
import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer style={{
            borderTop: '1px solid rgba(99,102,241,0.08)',
            padding: '48px 0 32px',
            background: 'linear-gradient(180deg, transparent 0%, rgba(6,6,14,0.5) 100%)',
        }}>
            <div className="container">
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 40,
                    marginBottom: 40,
                }}>
                    {/* Brand */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{
                                width: 32, height: 32, borderRadius: 10,
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 14, fontWeight: 900, color: 'white',
                            }}>L</div>
                            <span style={{ fontSize: 16, fontWeight: 800, color: '#e2e8f0' }}>
                                Lost<span style={{ color: '#6366f1' }}>&</span>Found
                            </span>
                        </div>
                        <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, maxWidth: 260 }}>
                            AI-powered item recovery platform with blockchain-secured crypto rewards.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                            Quick Links
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {[
                                { to: '/items', label: 'Browse Items' },
                                { to: '/report/lost', label: 'Report Lost' },
                                { to: '/report/found', label: 'Report Found' },
                                { to: '/dashboard', label: 'Dashboard' },
                            ].map(link => (
                                <Link key={link.to} to={link.to} style={{
                                    fontSize: 13, color: '#64748b', textDecoration: 'none',
                                    transition: 'color 0.2s ease',
                                }}
                                    onMouseOver={e => e.currentTarget.style.color = '#a5b4fc'}
                                    onMouseOut={e => e.currentTarget.style.color = '#64748b'}>
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Tech Stack */}
                    <div>
                        <h4 style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                            Powered By
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {[
                                { icon: '🤖', label: 'Llama Vision (Groq)' },
                                { icon: '⛓️', label: 'Polygon Blockchain' },
                                { icon: '☁️', label: 'Cloudinary CDN' },
                                { icon: '⚛️', label: 'React + Vite' },
                            ].map((tech, i) => (
                                <span key={i} style={{ fontSize: 13, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <span style={{ fontSize: 14 }}>{tech.icon}</span> {tech.label}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div style={{
                    height: 1,
                    background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.15), transparent)',
                    marginBottom: 24,
                }} />

                {/* Bottom Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <p style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
                        Made with <HiHeart style={{ color: '#ef4444', fontSize: 14 }} /> by Lost & Found Team · © {new Date().getFullYear()}
                    </p>
                    <p style={{ fontSize: 11, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <HiCode size={12} /> Built for the future of recovery
                    </p>
                </div>
            </div>
        </footer>
    );
}
