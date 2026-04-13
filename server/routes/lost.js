const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const cloudinary = require('../config/cloudinary');
const LostItem = require('../models/LostItem');
const { analyzeImage, runMatchingForLost } = require('../services/aiMatch');

const router = express.Router();

// Helper: upload buffer to Cloudinary
function uploadToCloudinary(buffer) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'lost-and-found', resource_type: 'image' },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );
        stream.end(buffer);
    });
}

// POST /api/lost — Create a lost item + trigger AI matching
router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        const { title, description, category, location, dateLost, rewardAmount } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: 'Image is required' });
        }

        // Upload to Cloudinary
        const cloudResult = await uploadToCloudinary(req.file.buffer);

        // AI analysis (auto-suggest category and tags)
        let aiData = { category: category || 'Other', tags: [], description: '' };
        try {
            aiData = await analyzeImage(cloudResult.secure_url);
        } catch (err) {
            console.error('AI analysis fallback:', err.message);
        }

        const item = await LostItem.create({
            userId: req.user._id,
            title,
            description,
            category: category || aiData.category,
            tags: aiData.tags || [],
            imageUrl: cloudResult.secure_url,
            location,
            dateLost,
            rewardAmount: rewardAmount || '0',
            aiDescription: aiData.description || '',
        });

        // Run AI matching against existing found items
        let matches = [];
        try {
            matches = await runMatchingForLost(item, aiData);
        } catch (matchErr) {
            console.error('Matching error:', matchErr.message);
        }

        res.status(201).json({ item, aiSuggestions: aiData, matchesFound: matches.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/lost — Get all lost items
router.get('/', async (req, res) => {
    try {
        const { category, status, search } = req.query;
        const filter = {};
        if (category) filter.category = category;
        if (status) filter.status = status;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        const items = await LostItem.find(filter)
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });

        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/lost/:id — Get single lost item
router.get('/:id', async (req, res) => {
    try {
        const item = await LostItem.findById(req.params.id).populate('userId', 'name email walletAddress');
        if (!item) return res.status(404).json({ message: 'Item not found' });
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT /api/lost/:id — Update lost item
router.put('/:id', auth, async (req, res) => {
    try {
        const item = await LostItem.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });
        if (item.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        Object.assign(item, req.body);
        await item.save();
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE /api/lost/:id — Delete lost item
router.delete('/:id', auth, async (req, res) => {
    try {
        const item = await LostItem.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });
        if (item.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await item.deleteOne();
        res.json({ message: 'Item deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
