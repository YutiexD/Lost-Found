import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { HiPhotograph } from 'react-icons/hi';

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Books', 'Sports', 'Bottles', 'Stationery', 'Wallets', 'Jewelry', 'Gadgets', 'Other'];

export default function ReportFound() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [aiSuggestions, setAiSuggestions] = useState(null);
    const [matchesFound, setMatchesFound] = useState(0);
    const [form, setForm] = useState({
        title: '', description: '', category: '', location: '', dateFound: '',
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!imageFile) return toast.error('Please upload an image');
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('image', imageFile);
            Object.entries(form).forEach(([key, val]) => { if (val) formData.append(key, val); });
            const res = await api.post('/found', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setAiSuggestions(res.data.aiSuggestions);
            setMatchesFound(res.data.matchesFound || 0);
            if (res.data.matchesFound > 0) toast.success(`🎯 ${res.data.matchesFound} potential match(es) found!`);
            else toast.success('Found item reported! No matches yet.');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to report item');
        } finally { setLoading(false); }
    };

    return (
        <div className="container" style={{ maxWidth: 640, margin: '0 auto' }}>
            <div className="animate-fade-in-up page-title-group">
                <h1 className="section-heading">🟢 Report Found Item</h1>
                <p className="section-subtitle">Our AI will immediately search for matching lost items</p>
            </div>
            <form onSubmit={handleSubmit} className="glass-card animate-fade-in-up delay-100" style={{ padding: '36px 32px' }}>
                <div style={{ marginBottom: 28 }}>
                    <label className="form-label">Item Image *</label>
                    <div className="upload-zone" onClick={() => document.getElementById('file-input-found').click()}
                        style={{ borderColor: 'rgba(16,185,129,0.2)', background: imagePreview ? 'none' : 'rgba(16,185,129,0.02)' }}>
                        {imagePreview ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><img src={imagePreview} alt="Preview" style={{ maxHeight: 220, borderRadius: 14, objectFit: 'contain', border: '1px solid rgba(16,185,129,0.1)' }} />
                                <div style={{ marginTop: 12, fontSize: 12, color: '#64748b' }}>Click to change</div></div>
                        ) : (
                            <><div style={{ width: 64, height: 64, borderRadius: 16, margin: '0 auto 16px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <HiPhotograph style={{ color: '#10b981', fontSize: 28 }} /></div>
                                <p style={{ color: '#94a3b8', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Click to upload an image</p>
                                <p style={{ color: '#475569', fontSize: 12 }}>JPG, PNG or WEBP · Max 5MB</p></>
                        )}
                    </div>
                    <input id="file-input-found" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                </div>
                <div style={{ marginBottom: 18 }}><label className="form-label">Title</label>
                    <input type="text" className="form-input" placeholder="e.g. Found a wallet near cafe" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
                <div style={{ marginBottom: 18 }}><label className="form-label">Description *</label>
                    <textarea className="form-input" placeholder="Describe the found item..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
                    <div><label className="form-label">Category</label>
                        <select className="form-input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                            <option value="">AI will suggest</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                    <div><label className="form-label">Location *</label>
                        <input type="text" className="form-input" placeholder="Where did you find it?" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required /></div>
                </div>
                <div style={{ marginBottom: 28 }}><label className="form-label">Date Found *</label>
                    <input type="date" className="form-input" value={form.dateFound} onChange={e => setForm({ ...form, dateFound: e.target.value })} required /></div>
                <button type="submit" className="btn btn-success btn-lg" disabled={loading} style={{ width: '100%' }}>
                    {loading ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Uploading & Running AI Match...</span> : '🟢 Report Found Item'}
                </button>
            </form>
            {aiSuggestions && (
                <div className="glass-card animate-fade-in-up" style={{ padding: 28, marginTop: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🤖</div>
                        <h3 style={{ fontSize: 16, fontWeight: 800, color: '#e2e8f0' }}>AI Analysis Results</h3>
                    </div>
                    <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}><strong style={{ color: '#34d399' }}>Category:</strong> {aiSuggestions.category}</p>
                    <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 12 }}><strong style={{ color: '#34d399' }}>Description:</strong> {aiSuggestions.description}</p>
                    {matchesFound > 0 && <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', fontSize: 14, color: '#34d399', fontWeight: 700, marginBottom: 12 }}>🎯 Found {matchesFound} potential match(es)! Check your dashboard.</div>}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{aiSuggestions.tags?.map((tag, i) => <span key={i} className="badge badge-category">{tag}</span>)}</div>
                </div>
            )}
        </div>
    );
}
