// Promote a user to admin by email
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const tls = require('tls');
tls.DEFAULT_MIN_VERSION = 'TLSv1.2';

const email = process.argv[2];
if (!email) { console.log('Usage: node make-admin.js <email>'); process.exit(1); }

async function run() {
    for (let i = 0; i < 5; i++) {
        try {
            await mongoose.connect(process.env.MONGO_URI, { tls: true, tlsAllowInvalidCertificates: true, tlsAllowInvalidHostnames: true });
            break;
        } catch (e) {
            if (i === 4) { console.error('Could not connect to DB'); process.exit(1); }
            console.log('Retrying DB connection...');
            await new Promise(r => setTimeout(r, 2000));
        }
    }
    const User = require('./models/User');
    const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
    if (user) {
        console.log(`✅ ${user.name} (${user.email}) is now an admin!`);
    } else {
        console.log(`❌ No user found with email: ${email}`);
        const all = await User.find({}, 'name email role');
        console.log('Available users:');
        all.forEach(u => console.log(`  - ${u.name} (${u.email}) [${u.role}]`));
    }
    process.exit(0);
}
run();
