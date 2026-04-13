const mongoose = require('mongoose');
const tls = require('tls');

// Fix Node v22 + Windows SSL issue with MongoDB Atlas
tls.DEFAULT_MIN_VERSION = 'TLSv1.2';

const connectDB = async (retries = 5) => {
  for (let i = 1; i <= retries; i++) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        tls: true,
        tlsAllowInvalidCertificates: true,
        tlsAllowInvalidHostnames: true,
      });
      console.log(`✅ MongoDB connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`❌ MongoDB attempt ${i}/${retries} failed: ${error.message}`);
      if (i === retries) {
        console.error('All connection attempts failed. Exiting.');
        process.exit(1);
      }
      console.log(`⏳ Retrying in 3 seconds...`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
};

module.exports = connectDB;
