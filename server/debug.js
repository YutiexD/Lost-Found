process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const tls = require('tls');
tls.DEFAULT_MIN_VERSION = 'TLSv1.2';

async function run() {
    await mongoose.connect(process.env.MONGO_URI, { tls: true, tlsAllowInvalidCertificates: true, tlsAllowInvalidHostnames: true });

    const LostItem = require('./models/LostItem');
    const FoundItem = require('./models/FoundItem');
    const Match = require('./models/Match');

    const lost = await LostItem.find({});
    const found = await FoundItem.find({});
    const matches = await Match.find({});

    console.log('\n=== LOST ITEMS ===');
    for (const i of lost) {
        console.log('ID:', i._id.toString());
        console.log('  Category:', i.category, '| Status:', i.status);
        console.log('  Tags:', i.tags);
    }

    console.log('\n=== FOUND ITEMS ===');
    for (const i of found) {
        console.log('ID:', i._id.toString());
        console.log('  Category:', i.category, '| Status:', i.status);
        console.log('  Tags:', i.tags);
    }

    console.log('\n=== MATCHES ===');
    console.log('Total:', matches.length);

    // Manual test: check category + tag similarity
    if (lost.length > 0 && found.length > 0) {
        const l = lost[0];
        const f = found[0];
        console.log('\n=== MANUAL CHECK ===');
        console.log('Lost category:', l.category, '| Found category:', f.category);
        const catMatch = l.category === f.category || l.category === 'Other' || f.category === 'Other';
        console.log('Category match:', catMatch);

        const { calculateSimilarity } = require('./services/aiMatch');
        const score = calculateSimilarity(l.tags, l.title + ' ' + l.description, f.tags, f.title + ' ' + f.description);
        console.log('Tag similarity score:', score);
    }

    process.exit(0);
}
run().catch(e => { console.error(e.message); process.exit(1); });
