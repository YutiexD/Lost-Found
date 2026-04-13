const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendPasswordResetEmail } = require('../services/email');

const router = express.Router();

const RESET_TOKEN_EXPIRY_MS = 3600000;

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

function userPayload(user) {
    return { id: user._id, name: user.name, email: user.email, role: user.role, walletAddress: user.walletAddress };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, walletAddress } = req.body;

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            passwordHash,
            walletAddress: walletAddress || '',
        });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            token,
            user: userPayload(user),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token,
            user: userPayload(user),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
    const user = req.user;
    res.json({
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            walletAddress: user.walletAddress,
        },
    });
});

// PUT /api/auth/wallet — Save wallet address to user profile
router.put('/wallet', auth, async (req, res) => {
    try {
        const { walletAddress } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { walletAddress: walletAddress || '' },
            { new: true }
        );
        res.json({ walletAddress: user.walletAddress });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
    const RESET_MESSAGE = 'If an account with that email exists, a reset link has been sent.';
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.json({ message: RESET_MESSAGE });

        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = hashToken(resetToken);
        user.resetPasswordExpires = Date.now() + RESET_TOKEN_EXPIRY_MS;
        await user.save();

        await sendPasswordResetEmail(user.email, user.name, resetToken);
        res.json({ message: RESET_MESSAGE });
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong. Please try again.' });
    }
});

// POST /api/auth/reset-password/:token
router.post('/reset-password/:token', async (req, res) => {
    try {
        const { password } = req.body;

        const user = await User.findOne({
            resetPasswordToken: hashToken(req.params.token),
            resetPasswordExpires: { $gt: Date.now() },
        });
        if (!user) return res.status(400).json({ message: 'Invalid or expired reset token.' });

        user.passwordHash = await bcrypt.hash(password, await bcrypt.genSalt(10));
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ message: 'Password has been reset successfully. You can now log in.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
