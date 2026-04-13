const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    tags: [{ type: String }],
    imageUrl: { type: String, required: true },
    location: { type: String, required: true },
    dateLost: { type: Date, required: true },
    status: { type: String, enum: ['active', 'matched', 'resolved'], default: 'active' },
    aiDescription: { type: String, default: '' },
    rewardAmount: { type: String, default: '0' },
    contractAddress: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('LostItem', lostItemSchema);
