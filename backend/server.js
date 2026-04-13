const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const QRCode = require('qrcode');
const { PinataSDK } = require('pinata-web3');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('..'));  // Serve frontend

const pinata = new PinataSDK({ pinataJwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJlYTVjYjZkOS01NTFlLTQxYjktYWYzMC05Y2M5YWU5NDY2NGYiLCJlbWFpbCI6InJhamthdGhlbDE0QGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJwaW5fcG9saWN5Ijp7InJlZ2lvbnMiOlt7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6IkZSQTEifSx7ImRlc2lyZWRSZXBsaWNhdGlvbkNvdW50IjoxLCJpZCI6Ik5ZQzEifV0sInZlcnNpb24iOjF9LCJtZmFfZW5hYmxlZCI6ZmFsc2UsInN0YXR1cyI6IkFDVElWRSJ9LCJhdXRoZW50aWNhdGlvblR5cGUiOiJzY29wZWRLZXkiLCJzY29wZWRLZXlLZXkiOiI1MDkzMjMzNzM3MjdmN2I4OTBkOCIsInNjb3BlZEtleVNlY3JldCI6IjExMWJhNzE2NTQyZmIzMTcxMzVlMTMwYmQyYTY0ZmExMzM2M2VmMWZiNDBmYTJhNjBjMTk4YmI5NmJjZDc3MDgiLCJleHAiOjE3OTM2ODAzMTl9.0LdEjy8my6jGH5pvUKN20aGPwxuivQsEZMh5hfi8rb0' });
const transporter = nodemailer.createTransport({  // Fixed: "Transport" (singular)
    service: 'gmail',
    auth: {
        user: 'lostandfound464@gmail.com',  // Replace with your Gmail
        pass: 'qtbn ithl qjck rnsa'       // App password (16 chars from Google)
    }
});
transporter.verify((error, success) => {
    if (error) console.log('Email error:', error);
    else console.log('Email ready');
});

app.post('/notify', async (req, res) => {
    const { ownerEmail, finderAddress, itemDesc } = req.body;
    try {
        await transporter.sendMail({
            from: 'yourgmail@gmail.com',
            to: ownerEmail,
            subject: 'Lost & Found: Match Found!',
            text: `Match for "${itemDesc}" approved. Finder: ${finderAddress}. Check portal to claim.`
        });
        res.json({ success: true, message: 'Sent!' });
    } catch (error) {
        console.error('Email send error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/generateQR', async (req, res) => {
    const { itemId, itemDesc } = req.body;
    try {
        const qrData = `LostFound:${itemId} - ${itemDesc}`;
        const qr = await QRCode.toDataURL(qrData);
        res.json({ qr });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => console.log('Server on http://localhost:3000'));