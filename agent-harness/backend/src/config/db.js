const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/agent_harness';

let isConnected = false;

async function connectDB(retries = 3, delayMs = 1500) {
  const uri = process.env.MONGODB_URI || DEFAULT_URI;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      isConnected = true;
      console.log(`[db] Connected to MongoDB (${mongoose.connection.name})`);
      return true;
    } catch (err) {
      isConnected = false;
      console.error(`[db] Connection attempt ${attempt}/${retries} failed: ${err.message}`);
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  return false;
}

function getDBStatus() {
  const readyState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return {
    connected: isConnected && readyState === 1,
    state: states[readyState] || 'unknown',
    dbName: mongoose.connection.name || null,
  };
}

module.exports = { connectDB, getDBStatus };
