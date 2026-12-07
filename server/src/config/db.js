const mongoose = require('mongoose');
const { connectSupabase, getIsSupabaseConnected } = require('./supabase');

let isMongoConnected = false;

/**
 * Connect to Supabase when configured, else MongoDB when MONGO_URI is set,
 * otherwise run with local JSON persistence fallback.
 */
async function connectDB() {
  const supaOk = await connectSupabase();
  if (supaOk) {
    isMongoConnected = false;
    return true;
  }

  const uri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
  if (!uri) {
    isMongoConnected = false;
    console.log('[DB] Supabase/MONGO_URI not active — using local JSON persistence (server/src/data/store.json).');
    return false;
  }

  try {
    await mongoose.connect(uri);
    isMongoConnected = true;
    console.log('[DB] Connected to MongoDB.');
    return true;
  } catch (err) {
    isMongoConnected = false;
    console.warn('[DB] MongoDB connection failed, falling back to local JSON store:', err.message);
    return false;
  }
}

function getIsMongoConnected() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}

function getStorageBackend() {
  if (getIsSupabaseConnected()) return 'supabase';
  if (getIsMongoConnected()) return 'mongodb';
  return 'local-json';
}

module.exports = { connectDB, getIsMongoConnected, getIsSupabaseConnected, getStorageBackend };
