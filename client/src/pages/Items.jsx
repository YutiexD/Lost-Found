import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import { HiSearch, HiFilter, HiViewGrid, HiSortDescending } from 'react-icons/hi';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Books', 'Sports', 'Bottles', 'Stationery', 'Wallets', 'Jewelry', 'Gadgets', 'Other'];

export default function Items() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [type, setType] = useState(searchParams.get('type') || 'all');
    const [category, setCategory] = useState('All');
    const [search, setSearch] = useState('');

    const fetchItems = async () => {
        setLoading(true);
        try {
            const params = {};
            if (category !== 'All') params.category = category;
            if (search) params.search = search;

            let lostItems = [], foundItems = [];
            if (type === 'all' || type === 'lost') {
                const res = await api.get('/lost', { params });
                lostItems = res.data.map(i => ({ ...i, _type: 'lost' }));
            }
            if (type === 'all' || type === 'found') {
                const res = await api.get('/found', { params });
                foundItems = res.data.map(i => ({ ...i, _type: 'found' }));
            }

            const combined = [...lostItems, ...foundItems].sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );
            setItems(combined);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchItems(); }, [type, category]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchItems();
    };

    return (
        <div className="container">
            {/* Header */}
            <div className="animate-fade-in-up page-title-group">
                <h1 className="section-heading">Browse Items</h1>
                <p className="section-subtitle">Search and filter through all lost and found items</p>
            </div>

            {/* Filters */}
            <div className="glass-card animate-fade-in-up delay-100" style={{ padding: 20, marginBottom: 28 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Search */}
                    <form onSubmit={handleSearch} style={{ flex: '1 1 300px', display: 'flex', gap: 8 }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <HiSearch style={{
                                position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                                color: '#475569', fontSize: 16,
                            }} />
                            <input type="text" className="form-input" placeholder="Search by name, description, tags..."
                                value={search} onChange={e => setSearch(e.target.value)}
                                style={{ paddingLeft: 40 }} />
                        </div>
                        <button type="submit" className="btn btn-primary btn-sm" style={{
                            boxShadow: '0 2px 12px rgba(99,102,241,0.2)',
                        }}><HiSearch /></button>
                    </form>

                    {/* Type Toggle */}
                    <div className="tab-bar">
                        {['all', 'lost', 'found'].map(t => (
                            <button key={t} onClick={() => setType(t)}
                                className={`tab-btn ${type === t ? 'active' : ''}`}
                                style={type === t ? {
                                    background: t === 'lost' ? 'rgba(239,68,68,0.15)' : t === 'found' ? 'rgba(16,185,129,0.15)' : 'rgba(99,102,241,0.15)',
                                    color: '#e2e8f0',
                                } : {}}>
                                {t === 'all' ? '📋 All' : t === 'lost' ? '🔴 Lost' : '🟢 Found'}
                            </button>
                        ))}
                    </div>

                    {/* Category Filter */}
                    <select className="form-input" value={category} onChange={e => setCategory(e.target.value)}
                        style={{ width: 'auto', minWidth: 150 }}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            {/* Results */}
            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
                    <div className="spinner" />
                </div>
            ) : items.length === 0 ? (
                <div className="glass-card empty-state">
                    <div className="empty-icon">🔍</div>
                    <h3 className="empty-title">No items found</h3>
                    <p className="empty-desc">Try adjusting your filters or search term to find what you're looking for.</p>
                </div>
            ) : (
                <>
                    <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        marginBottom: 20,
                    }}>
                        <p style={{ fontSize: 13, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <HiViewGrid style={{ color: '#6366f1' }} />
                            <span style={{ fontWeight: 700, color: '#a5b4fc' }}>{items.length}</span> item(s) found
                        </p>
                        <span style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <HiSortDescending /> Most Recent
                        </span>
                    </div>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: 22,
                    }}>
                        {items.map(item => <ItemCard key={item._id} item={item} type={item._type} />)}
                    </div>
                </>
            )}
        </div>
    );
}
