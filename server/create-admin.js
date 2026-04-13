// Create an admin user directly in the database
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const tls = require('tls');
tls.DEFAULT_MIN_VERSION = 'TLSv1.2';

async function run() {
    for (let i = 0; i < 5; i++) {
        try {
            await mongoose.connect(process.env.MONGO_URI, { tls: true, tlsAllowInvalidCertificates: true, tlsAllowInvalidHostnames: true });
            console.log('Connected to DB');
            break;
        } catch (e) {
            if (i === 4) { console.error('Could not connect'); process.exit(1); }
            console.log('Retrying...');
            await new Promise(r => setTimeout(r, 2000));
        }
    }
    const User = require('./models/User');
    const existing = await User.findOne({ email: 'admin@gmail.com' });
    if (existing) {
        existing.role = 'admin';
        await existing.save();
        console.log('✅ Existing user promoted to admin!');
    } else {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash('1234567890', salt);
        await User.create({ name: 'Admin', email: 'admin@gmail.com', passwordHash, role: 'admin', walletAddress: '' });
        console.log('✅ Admin user created! Email: admin@gmail.com / Pass: 1234567890');
    }
    process.exit(0);
}
run();
