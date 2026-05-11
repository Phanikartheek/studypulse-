require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { startNotificationJob } = require('./services/notificationService');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    // Robust Development Fallback: use In-Memory DB if default local isn't explicitly supplied or reachable.
    if (!mongoUri || mongoUri.includes('localhost')) {
      console.log('ℹ️ Starting in-memory MongoDB for development...');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
    }

    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB System');
    
    startNotificationJob();

    app.listen(PORT, () => {
      console.log(`🚀 Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Initialization error:', err.message);
    process.exit(1);
  }
};

startServer();
