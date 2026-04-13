const mongoose = require('mongoose');

const foundItemSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'Found Item' },
    description: { type: String, required: true },
    category: { type: String, required: true },
    tags: [{ type: String }],
    imageUrl: { type: String, required: true },
    location: { type: String, required: true },
    dateFound: { type: Date, required: true },
    status: { type: String, enum: ['active', 'matched', 'resolved'], default: 'active' },
    aiDescription: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('FoundItem', foundItemSchema);
