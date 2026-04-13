const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    matchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', required: true },
    fromWallet: { type: String, required: true },
    toWallet: { type: String, required: true },
    amount: { type: String, required: true },
    txHash: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
