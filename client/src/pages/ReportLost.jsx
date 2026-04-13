import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import { ethers } from 'ethers';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { HiUpload, HiPhotograph } from 'react-icons/hi';

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Books', 'Sports', 'Bottles', 'Stationery', 'Wallets', 'Jewelry', 'Gadgets', 'Other'];

const ESCROW_ABI = [
    'function lockReward(string itemId) payable',
    'function getReward(string itemId) view returns (uint256)',
];

export default function ReportLost() {
    const navigate = useNavigate();
    const { account, signer } = useWallet();
    const [loading, setLoading] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [aiSuggestions, setAiSuggestions] = useState(null);
    const [form, setForm] = useState({
        title: '', description: '', category: '', location: '', dateLost: '', rewardAmount: '',
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!imageFile) return toast.error('Please upload an image');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('image', imageFile);
            Object.entries(form).forEach(([key, val]) => { if (val) formData.append(key, val); });

            const res = await api.post('/lost', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setAiSuggestions(res.data.aiSuggestions);

            if (form.rewardAmount && parseFloat(form.rewardAmount) > 0 && signer) {
                try {
                    const contractAddr = import.meta.env.VITE_ESCROW_CONTRACT_ADDRESS;
                    if (contractAddr) {
                        const contract = new ethers.Contract(contractAddr, ESCROW_ABI, signer);
                        const tx = await contract.lockReward(res.data.item._id, {
                            value: ethers.parseEther(form.rewardAmount),
                        });
                        await tx.wait();
                        await api.put(`/lost/${res.data.item._id}`, { contractAddress: contractAddr });
                        toast.success('Reward locked in escrow!');
                    }
                } catch (rewardErr) {
                    console.error('Escrow error:', rewardErr);
                    toast.error('Item posted but reward escrow failed. You can try again later.');
                }
            }

            toast.success('Lost item reported successfully!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to report item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: 640, margin: '0 auto' }}>
            {/* Header */}
            <div className="animate-fade-in-up page-title-group">
                <h1 className="section-heading">🔴 Report Lost Item</h1>
                <p className="section-subtitle">Upload an image and our AI will auto-suggest category & tags</p>
            </div>

            <form onSubmit={handleSubmit} className="glass-card animate-fade-in-up delay-100" style={{ padding: '36px 32px' }}>
                {/* Image Upload */}
                <div style={{ marginBottom: 28 }}>
                    <label className="form-label">Item Image *</label>
                    <div className="upload-zone"
                        onClick={() => document.getElementById('file-input').click()}>
                        {imagePreview ? (
                            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <img src={imagePreview} alt="Preview" style={{
                                    maxHeight: 220, borderRadius: 14, objectFit: 'contain',
                                    border: '1px solid rgba(99,102,241,0.1)',
                                }} />
                                <div style={{
                                    marginTop: 12, fontSize: 12, color: '#64748b',
                                }}>Click to change image</div>
                            </div>
                        ) : (
                            <>
                                <div style={{
                                    width: 64, height: 64, borderRadius: 16, margin: '0 auto 16px',
                                    background: 'rgba(99,102,241,0.08)',
                                    border: '1px solid rgba(99,102,241,0.12)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <HiPhotograph style={{ color: '#6366f1', fontSize: 28 }} />
                                </div>
                                <p style={{ color: '#94a3b8', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                                    Click to upload an image
                                </p>
                                <p style={{ color: '#475569', fontSize: 12 }}>JPG, PNG or WEBP · Max 5MB</p>
                            </>
                        )}
                    </div>
                    <input id="file-input" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                </div>

                {/* Title */}
                <div style={{ marginBottom: 18 }}>
                    <label className="form-label">Title *</label>
                    <input type="text" className="form-input" placeholder="e.g. Black iPhone 15 Pro"
                        value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>

                {/* Description */}
                <div style={{ marginBottom: 18 }}>
                    <label className="form-label">Description *</label>
                    <textarea className="form-input" placeholder="Describe the item in detail — color, brand, distinguishing features..."
                        value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
                </div>

                {/* Category & Location */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
                    <div>
                        <label className="form-label">Category</label>
                        <select className="form-input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                            <option value="">AI will suggest</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="form-label">Location *</label>
                        <input type="text" className="form-input" placeholder="e.g. Library, Building A"
                            value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
                    </div>
                </div>

                {/* Date & Reward */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
                    <div>
                        <label className="form-label">Date Lost *</label>
                        <input type="date" className="form-input"
                            value={form.dateLost} onChange={e => setForm({ ...form, dateLost: e.target.value })} required />
                    </div>
                    <div>
                        <label className="form-label">Reward (MATIC) <span style={{ fontWeight: 400, textTransform: 'none', color: '#475569' }}>optional</span></label>
                        <input type="number" className="form-input" placeholder="0.0" step="any" min="0"
                            value={form.rewardAmount} onChange={e => setForm({ ...form, rewardAmount: e.target.value })} />
                    </div>
                </div>

                {account && form.rewardAmount && parseFloat(form.rewardAmount) > 0 && (
                    <div style={{
                        padding: '14px 18px', borderRadius: 14,
                        background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(234,179,8,0.04))',
                        border: '1px solid rgba(245,158,11,0.15)', marginBottom: 24,
                        fontSize: 13, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 8,
                    }}>
                        <span style={{ fontSize: 18 }}>💰</span>
                        <span>
                            <strong>{form.rewardAmount} MATIC</strong> will be locked in escrow from{' '}
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                                {account.slice(0, 10)}...
                            </span>
                        </span>
                    </div>
                )}

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%' }}>
                    {loading ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                            Uploading & Analyzing...
                        </span>
                    ) : '🔴 Report Lost Item'}
                </button>
            </form>

            {/* AI Suggestions */}
            {aiSuggestions && (
                <div className="glass-card animate-fade-in-up" style={{ padding: 28, marginTop: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <div style={{
                            width: 36, height: 36, borderRadius: 10,
                            background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                        }}>🤖</div>
                        <h3 style={{ fontSize: 16, fontWeight: 800, color: '#e2e8f0' }}>AI Analysis Results</h3>
                    </div>
                    <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>
                        <strong style={{ color: '#a5b4fc' }}>Category:</strong> {aiSuggestions.category}
                    </p>
                    <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 12 }}>
                        <strong style={{ color: '#a5b4fc' }}>Description:</strong> {aiSuggestions.description}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {aiSuggestions.tags?.map((tag, i) => (
                            <span key={i} className="badge badge-category">{tag}</span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
