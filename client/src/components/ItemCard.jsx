import { Link } from 'react-router-dom';
import { HiLocationMarker, HiCalendar, HiCurrencyDollar, HiArrowRight } from 'react-icons/hi';

export default function ItemCard({ item, type = 'lost' }) {
    const isLost = type === 'lost';
    const date = isLost ? item.dateLost : item.dateFound;
    const formattedDate = date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

    return (
        <Link
            to={`/item/${item._id}?type=${type}`}
            className="glass-card animate-fade-in-up"
            style={{ display: 'block', textDecoration: 'none', color: 'inherit', overflow: 'hidden' }}
        >
            {/* Image with overlay */}
            <div style={{ position: 'relative', paddingTop: '62%', overflow: 'hidden' }}>
                <img
                    src={item.imageUrl}
                    alt={item.title || item.description}
                    style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        objectFit: 'cover', transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    onMouseOver={e => e.currentTarget.style.transform = 'scale(1.08)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                />
                {/* Gradient overlay */}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%',
                    background: 'linear-gradient(transparent, rgba(6,6,14,0.8))',
                    pointerEvents: 'none',
                }} />
                <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`} style={{
                    position: 'absolute', top: 14, left: 14,
                }}>
                    {isLost ? '🔴 LOST' : '🟢 FOUND'}
                </span>
                {isLost && item.rewardAmount && parseFloat(item.rewardAmount) > 0 && (
                    <span className="badge" style={{
                        position: 'absolute', top: 14, right: 14,
                        background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(234,179,8,0.15))',
                        color: '#fbbf24',
                        border: '1px solid rgba(245,158,11,0.3)',
                        boxShadow: '0 0 16px rgba(245,158,11,0.1)',
                    }}>
                        <HiCurrencyDollar /> {item.rewardAmount} MATIC
                    </span>
                )}
            </div>

            {/* Content */}
            <div style={{ padding: '18px 20px 20px' }}>
                <h3 style={{
                    fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginBottom: 6, lineHeight: 1.3,
                    letterSpacing: '-0.01em',
                }}>
                    {item.title || item.description?.slice(0, 60)}
                </h3>
                <p style={{
                    fontSize: 13, color: '#64748b', marginBottom: 14, lineHeight: 1.6,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                    {item.description}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                    {item.category && (
                        <span className="badge badge-category" style={{ fontSize: 10, padding: '3px 10px' }}>
                            {item.category}
                        </span>
                    )}
                    {item.tags?.slice(0, 2).map((tag, i) => (
                        <span key={i} style={{
                            fontSize: 10, padding: '3px 10px', borderRadius: 12,
                            background: 'rgba(99,102,241,0.06)', color: '#818cf8',
                            border: '1px solid rgba(99,102,241,0.1)',
                        }}>{tag}</span>
                    ))}
                </div>

                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    paddingTop: 12,
                    borderTop: '1px solid rgba(99,102,241,0.06)',
                }}>
                    <div style={{ display: 'flex', gap: 14, fontSize: 12, color: '#475569' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <HiLocationMarker style={{ color: '#6366f1' }} /> {item.location}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <HiCalendar style={{ color: '#6366f1' }} /> {formattedDate}
                        </span>
                    </div>
                    <HiArrowRight style={{
                        color: '#6366f1', fontSize: 14,
                        transition: 'transform 0.3s ease',
                    }} />
                </div>
            </div>
        </Link>
    );
}
