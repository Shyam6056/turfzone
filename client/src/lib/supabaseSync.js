import { createClient } from '@supabase/supabase-js';

const env = import.meta?.env || {};
const SUPABASE_URL = (env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (env.VITE_SUPABASE_ANON_KEY || '').trim();
const STATE_TABLE = (env.VITE_SUPABASE_STATE_TABLE || 'turf_state').trim();
const API_BASE = (env.VITE_API_BASE || 'http://localhost:5001/api').trim();
const STATE_KEY = 'default';

let supabaseInstance = null;

export function isSupabaseClientConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getBrowserSupabase() {
  if (!isSupabaseClientConfigured()) return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return supabaseInstance;
}

export async function fetchRemoteState() {
  const supabase = getBrowserSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from(STATE_TABLE)
        .select('data')
        .eq('key', STATE_KEY)
        .maybeSingle();
      if (!error && data?.data) {
        return { source: 'supabase', data: data.data };
      }
    } catch {
      // Fallback to Express API below
    }
  }

  try {
    const res = await fetch(`${API_BASE}/bootstrap`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const json = await res.json();
      return { source: 'api', data: json };
    }
  } catch {
    // Offline / localStorage fallback
  }

  return null;
}

export async function pushRemoteState(payload) {
  const supabase = getBrowserSupabase();
  if (supabase) {
    try {
      const { error } = await supabase
        .from(STATE_TABLE)
        .upsert(
          { key: STATE_KEY, data: payload, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );
      if (!error) return { ok: true, target: 'supabase' };
    } catch {
      // Fallback to Express API below
    }
  }

  try {
    const res = await fetch(`${API_BASE}/state`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { ok: true, target: 'api' };
  } catch {
    // Ignore when backend server is unreachable
  }

  return { ok: false, target: 'local' };
}

export function subscribeRemoteState(onRemoteData) {
  const supabase = getBrowserSupabase();
  if (!supabase || typeof onRemoteData !== 'function') return () => {};

  const channel = supabase
    .channel('turf_state_sync')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: STATE_TABLE,
        filter: `key=eq.${STATE_KEY}`,
      },
      (payload) => {
        const nextData = payload?.new?.data;
        if (nextData && typeof nextData === 'object') {
          onRemoteData(nextData);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
