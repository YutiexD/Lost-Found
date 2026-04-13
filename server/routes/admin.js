const express = require('express');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Match = require('../models/Match');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { releaseReward } = require('../services/reward');

const router = express.Router();

// All admin routes require auth + admin role
router.use(auth, admin);

// GET /api/admin/stats — Dashboard statistics
router.get('/stats', async (req, res) => {
    try {
        const [totalUsers, totalLost, totalFound, totalMatches, pendingMatches] = await Promise.all([
            User.countDocuments(),
            LostItem.countDocuments(),
            FoundItem.countDocuments(),
            Match.countDocuments(),
            Match.countDocuments({ status: 'pending' }),
        ]);

        res.json({ totalUsers, totalLost, totalFound, totalMatches, pendingMatches });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/admin/lost — Get all lost items
router.get('/lost', async (req, res) => {
    try {
        const items = await LostItem.find().populate('userId', 'name email').sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/admin/found — Get all found items
router.get('/found', async (req, res) => {
    try {
        const items = await FoundItem.find().populate('userId', 'name email').sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/admin/matches — Get all matches
router.get('/matches', async (req, res) => {
    try {
        const matches = await Match.find()
            .populate({ path: 'lostItemId', populate: { path: 'userId', select: 'name email' } })
            .populate({ path: 'foundItemId', populate: { path: 'userId', select: 'name email' } })
            .sort({ createdAt: -1 });

        res.json(matches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/admin/match — Manually create a match
router.post('/match', async (req, res) => {
    try {
        const { lostItemId, foundItemId } = req.body;

        const lostItem = await LostItem.findById(lostItemId);
        const foundItem = await FoundItem.findById(foundItemId);
        if (!lostItem || !foundItem) {
            return res.status(404).json({ message: 'Item(s) not found' });
        }

        const match = await Match.create({
            lostItemId,
            foundItemId,
            matchType: 'manual',
            confidenceScore: 100,
            status: 'pending',
        });

        // Update item statuses
        lostItem.status = 'matched';
        foundItem.status = 'matched';
        await lostItem.save();
        await foundItem.save();

        const populated = await Match.findById(match._id)
            .populate({ path: 'lostItemId', populate: { path: 'userId', select: 'name email' } })
            .populate({ path: 'foundItemId', populate: { path: 'userId', select: 'name email' } });

        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH /api/admin/matches/:id — Approve or reject a match
router.patch('/matches/:id', async (req, res) => {
    try {
        const { status } = req.body;
        if (!['confirmed', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Status must be confirmed or rejected' });
        }

        const updateData = { status };
        if (status === 'confirmed') {
            updateData.lostUserConfirmed = true;
            updateData.foundUserConfirmed = true;
        }

        const match = await Match.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        )
            .populate({ path: 'lostItemId', populate: { path: 'userId', select: 'name email walletAddress' } })
            .populate({ path: 'foundItemId', populate: { path: 'userId', select: 'name email walletAddress' } });

        if (!match) return res.status(404).json({ message: 'Match not found' });

        if (status === 'confirmed') {
            await LostItem.findByIdAndUpdate(match.lostItemId._id, { status: 'resolved' });
            await FoundItem.findByIdAndUpdate(match.foundItemId._id, { status: 'resolved' });

            // Auto-release crypto reward if applicable
            if (match.lostItemId.rewardAmount && parseFloat(match.lostItemId.rewardAmount) > 0) {
                const finderWallet = match.foundItemId.userId?.walletAddress;
                if (finderWallet) {
                    try {
                        const result = await releaseReward(match.lostItemId._id.toString(), finderWallet);
                        if (result.success) {
                            await Transaction.create({
                                matchId: match._id,
                                fromWallet: match.lostItemId.userId?.walletAddress || 'escrow',
                                toWallet: finderWallet,
                                amount: match.lostItemId.rewardAmount,
                                txHash: result.txHash,
                            });
                            console.log(`💰 Reward released! TX: ${result.txHash}`);
                        }
                    } catch (rewardErr) {
                        console.error('Auto reward release error:', rewardErr.message);
                    }
                }
            }
        } else if (status === 'rejected') {
            await LostItem.findByIdAndUpdate(match.lostItemId._id, { status: 'active' });
            await FoundItem.findByIdAndUpdate(match.foundItemId._id, { status: 'active' });
        }

        res.json(match);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/admin/matches/:id/release-reward — Manually release reward for a confirmed match
router.post('/matches/:id/release-reward', async (req, res) => {
    try {
        const match = await Match.findById(req.params.id)
            .populate({ path: 'lostItemId', populate: { path: 'userId', select: 'name email walletAddress' } })
            .populate({ path: 'foundItemId', populate: { path: 'userId', select: 'name email walletAddress' } });

        if (!match) return res.status(404).json({ message: 'Match not found' });
        if (match.status !== 'confirmed') return res.status(400).json({ message: 'Match must be confirmed first' });

        const rewardAmount = match.lostItemId.rewardAmount;
        if (!rewardAmount || parseFloat(rewardAmount) <= 0) {
            return res.status(400).json({ message: 'No reward set for this item' });
        }

        const finderWallet = match.foundItemId.userId?.walletAddress;
        if (!finderWallet) {
            return res.status(400).json({ message: 'Finder has not connected their wallet' });
        }

        // Check if already released
        const existingTx = await Transaction.findOne({ matchId: match._id });
        if (existingTx) {
            return res.status(400).json({ message: 'Reward already released', txHash: existingTx.txHash });
        }

        const result = await releaseReward(match.lostItemId._id.toString(), finderWallet);
        if (result.success) {
            await Transaction.create({
                matchId: match._id,
                fromWallet: match.lostItemId.userId?.walletAddress || 'escrow',
                toWallet: finderWallet,
                amount: rewardAmount,
                txHash: result.txHash,
            });
            res.json({ message: 'Reward released successfully', txHash: result.txHash });
        } else {
            res.status(500).json({ message: 'Reward release failed', error: result.error });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/admin/users — Get all users
router.get('/users', async (req, res) => {
    try {
        const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE /api/admin/matches/:id — Delete a match
router.delete('/matches/:id', async (req, res) => {
    try {
        const match = await Match.findById(req.params.id);
        if (!match) return res.status(404).json({ message: 'Match not found' });

        // Reset item statuses back to active
        await LostItem.findByIdAndUpdate(match.lostItemId, { status: 'active' });
        await FoundItem.findByIdAndUpdate(match.foundItemId, { status: 'active' });

        await match.deleteOne();
        res.json({ message: 'Match deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
