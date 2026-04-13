const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
    lostItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'LostItem', required: true },
    foundItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoundItem', required: true },
    matchType: { type: String, enum: ['ai', 'manual'], required: true },
    confidenceScore: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' },
    lostUserConfirmed: { type: Boolean, default: false },
    foundUserConfirmed: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);
