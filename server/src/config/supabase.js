const { createClient } = require('@supabase/supabase-js');

let supabaseClient = null;
let supabaseConnected = false;

function getSupabaseCredentials() {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const table = (process.env.SUPABASE_STATE_TABLE || 'turf_state').trim();
  return { url, key, table };
}

function getSupabaseClient() {
  const { url, key } = getSupabaseCredentials();
  if (!url || !key) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return supabaseClient;
}

async function connectSupabase() {
  const client = getSupabaseClient();
  const { table } = getSupabaseCredentials();
  if (!client) {
    supabaseConnected = false;
    return false;
  }

  try {
    const { error } = await client.from(table).select('key').limit(1);
    if (error) {
      supabaseConnected = false;
      console.warn(`[DB] Supabase check failed (${error.message}). Falling back if needed.`);
      return false;
    }
    supabaseConnected = true;
    console.log(`[DB] Connected to Supabase (${table}).`);
    return true;
  } catch (err) {
    supabaseConnected = false;
    console.warn('[DB] Supabase connection error:', err.message);
    return false;
  }
}

function getIsSupabaseConnected() {
  return supabaseConnected && Boolean(getSupabaseClient());
}

module.exports = {
  getSupabaseCredentials,
  getSupabaseClient,
  connectSupabase,
  getIsSupabaseConnected,
};
