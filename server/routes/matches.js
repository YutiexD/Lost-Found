const express = require('express');
const auth = require('../middleware/auth');
const Match = require('../models/Match');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { sendMatchConfirmedEmail, sendRewardReleasedEmail } = require('../services/email');
const { releaseReward } = require('../services/reward');

const router = express.Router();

// GET /api/matches — Get matches for current user's items
router.get('/', auth, async (req, res) => {
    try {
        // Find user's lost and found item IDs
        const lostItems = await LostItem.find({ userId: req.user._id }).select('_id');
        const foundItems = await FoundItem.find({ userId: req.user._id }).select('_id');
        const lostIds = lostItems.map(i => i._id);
        const foundIds = foundItems.map(i => i._id);

        const matches = await Match.find({
            $or: [
                { lostItemId: { $in: lostIds } },
                { foundItemId: { $in: foundIds } },
            ],
        })
            .populate({ path: 'lostItemId', populate: { path: 'userId', select: 'name email' } })
            .populate({ path: 'foundItemId', populate: { path: 'userId', select: 'name email' } })
            .sort({ confidenceScore: -1 });

        res.json(matches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/matches/item/:itemId — Get matches for a specific item
router.get('/item/:itemId', async (req, res) => {
    try {
        const matches = await Match.find({
            $or: [
                { lostItemId: req.params.itemId },
                { foundItemId: req.params.itemId },
            ],
        })
            .populate({ path: 'lostItemId', populate: { path: 'userId', select: 'name email' } })
            .populate({ path: 'foundItemId', populate: { path: 'userId', select: 'name email' } })
            .sort({ confidenceScore: -1 });

        res.json(matches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/matches/:id/confirm — Confirm a match (dual-confirmation)
router.post('/:id/confirm', auth, async (req, res) => {
    try {
        const match = await Match.findById(req.params.id)
            .populate({ path: 'lostItemId', populate: { path: 'userId', select: 'name email walletAddress' } })
            .populate({ path: 'foundItemId', populate: { path: 'userId', select: 'name email walletAddress' } });

        if (!match) return res.status(404).json({ message: 'Match not found' });

        const userId = req.user._id.toString();
        const lostUserId = match.lostItemId.userId._id.toString();
        const foundUserId = match.foundItemId.userId._id.toString();

        // Determine which user is confirming
        if (userId === lostUserId) {
            match.lostUserConfirmed = true;
        } else if (userId === foundUserId) {
            match.foundUserConfirmed = true;
        } else {
            return res.status(403).json({ message: 'You are not part of this match' });
        }

        // Check if both users have confirmed
        const bothConfirmed = match.lostUserConfirmed && match.foundUserConfirmed;

        if (bothConfirmed) {
            match.status = 'confirmed';
        }

        await match.save();

        // If both confirmed, resolve items and release reward
        if (bothConfirmed) {
            await LostItem.findByIdAndUpdate(match.lostItemId._id, { status: 'resolved' });
            await FoundItem.findByIdAndUpdate(match.foundItemId._id, { status: 'resolved' });

            // Send confirmation emails
            try {
                const lostUser = match.lostItemId.userId;
                const foundUser = match.foundItemId.userId;
                await sendMatchConfirmedEmail(lostUser.email, lostUser.name, match.lostItemId.title);
                await sendMatchConfirmedEmail(foundUser.email, foundUser.name, match.lostItemId.title);
            } catch (emailErr) {
                console.error('Confirmation email error:', emailErr.message);
            }

            // Release crypto reward if applicable
            if (match.lostItemId.rewardAmount && parseFloat(match.lostItemId.rewardAmount) > 0) {
                const finderWallet = match.foundItemId.userId.walletAddress;
                if (finderWallet) {
                    try {
                        const result = await releaseReward(match.lostItemId._id.toString(), finderWallet);
                        if (result.success) {
                            await Transaction.create({
                                matchId: match._id,
                                fromWallet: match.lostItemId.userId.walletAddress || 'escrow',
                                toWallet: finderWallet,
                                amount: match.lostItemId.rewardAmount,
                                txHash: result.txHash,
                            });

                            await sendRewardReleasedEmail(
                                match.foundItemId.userId.email,
                                match.foundItemId.userId.name,
                                match.lostItemId.rewardAmount,
                                result.txHash
                            );
                        }
                    } catch (rewardErr) {
                        console.error('Reward release error:', rewardErr.message);
                    }
                }
            }
        }

        res.json(match);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/matches/:id/reject — Reject a match
router.post('/:id/reject', auth, async (req, res) => {
    try {
        const match = await Match.findById(req.params.id);
        if (!match) return res.status(404).json({ message: 'Match not found' });

        match.status = 'rejected';
        await match.save();
        res.json(match);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
