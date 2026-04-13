const express = require('express');
const Transaction = require('../models/Transaction');
const Match = require('../models/Match');

const router = express.Router();

// GET /api/transactions — Public: Get all reward transactions
router.get('/', async (req, res) => {
    try {
        const transactions = await Transaction.find()
            .populate({
                path: 'matchId',
                populate: [
                    { path: 'lostItemId', select: 'title imageUrl rewardAmount', populate: { path: 'userId', select: 'name' } },
                    { path: 'foundItemId', select: 'title imageUrl', populate: { path: 'userId', select: 'name' } },
                ],
            })
            .sort({ createdAt: -1 });

        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
