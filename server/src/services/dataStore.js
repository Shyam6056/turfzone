const fs = require('fs');
const path = require('path');
const TurfState = require('../models/TurfState');
const { getIsMongoConnected, getIsSupabaseConnected } = require('../config/db');
const { getSupabaseClient, getSupabaseCredentials } = require('../config/supabase');
const { createSeedData, todayISO } = require('../data/seedData');

const STORE_FILE = path.join(__dirname, '..', 'data', 'store.json');
const DEFAULT_ROW_KEY = 'default';

function normalizeStateShape(raw = {}, seed = createSeedData()) {
  return {
    turfs: Array.isArray(raw.turfs) ? raw.turfs : seed.turfs,
    pricingRules: raw.pricingRules && typeof raw.pricingRules === 'object' ? raw.pricingRules : seed.pricingRules,
    coupons: Array.isArray(raw.coupons) ? raw.coupons : seed.coupons,
    bookings: Array.isArray(raw.bookings) ? raw.bookings : seed.bookings,
    blocks: Array.isArray(raw.blocks) ? raw.blocks : seed.blocks,
    teams: Array.isArray(raw.teams) ? raw.teams : seed.teams,
    tournaments: Array.isArray(raw.tournaments) ? raw.tournaments : seed.tournaments,
    inquiries: Array.isArray(raw.inquiries) ? raw.inquiries : seed.inquiries,
    authConfig: raw.authConfig && typeof raw.authConfig === 'object' ? raw.authConfig : undefined,
    customerPins: raw.customerPins && typeof raw.customerPins === 'object' ? raw.customerPins : undefined,
    customerProfiles: raw.customerProfiles && typeof raw.customerProfiles === 'object' ? raw.customerProfiles : undefined,
  };
}

async function loadState() {
  if (getIsSupabaseConnected()) {
    const supabase = getSupabaseClient();
    const { table } = getSupabaseCredentials();
    const { data: row, error } = await supabase
      .from(table)
      .select('data')
      .eq('key', DEFAULT_ROW_KEY)
      .maybeSingle();

    if (!error && row?.data) {
      return normalizeStateShape(row.data);
    }

    if (!error && !row) {
      const seed = fs.existsSync(STORE_FILE)
        ? normalizeStateShape(JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')))
        : createSeedData();
      await supabase
        .from(table)
        .upsert({ key: DEFAULT_ROW_KEY, data: seed, updated_at: new Date().toISOString() }, { onConflict: 'key' });
      return seed;
    }

    if (error) {
      console.warn('[DB] Supabase loadState error, using local fallback:', error.message);
    }
  }

  if (getIsMongoConnected()) {
    let doc = await TurfState.findOne({ key: DEFAULT_ROW_KEY }).lean();
    if (!doc) {
      const seed = createSeedData();
      doc = (await TurfState.create({ key: DEFAULT_ROW_KEY, ...seed })).toObject();
    }
    return normalizeStateShape(doc);
  }

  if (!fs.existsSync(STORE_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(STORE_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }

  const raw = fs.readFileSync(STORE_FILE, 'utf8');
  return normalizeStateShape(JSON.parse(raw));
}

async function saveState(nextState) {
  const existing = fs.existsSync(STORE_FILE) ? JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) : createSeedData();
  const payload = normalizeStateShape(nextState, existing);

  if (getIsSupabaseConnected()) {
    const supabase = getSupabaseClient();
    const { table } = getSupabaseCredentials();
    const { error } = await supabase
      .from(table)
      .upsert(
        { key: DEFAULT_ROW_KEY, data: payload, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );
    if (!error) {
      fs.writeFileSync(STORE_FILE, JSON.stringify(payload, null, 2), 'utf8');
      return payload;
    }
    console.warn('[DB] Supabase saveState error, saving locally instead:', error.message);
  }

  if (getIsMongoConnected()) {
    await TurfState.findOneAndUpdate(
      { key: DEFAULT_ROW_KEY },
      { $set: payload },
      { upsert: true, new: true }
    );
    return payload;
  }

  fs.writeFileSync(STORE_FILE, JSON.stringify(payload, null, 2), 'utf8');
  return payload;
}

function checkSlotConflict(store, turfId, date, startMin, endMin) {
  const turf = store.turfs.find((t) => t.id === turfId);
  if (!turf) return { ok: false, reason: 'Turf not found.' };
  if (!date || date < todayISO()) return { ok: false, reason: 'Date cannot be in the past.' };
  if (!Number.isFinite(startMin) || !Number.isFinite(endMin) || endMin <= startMin) {
    return { ok: false, reason: 'End time must be after start time.' };
  }
  const openMin = Number(turf.openHour) * 60;
  const closeMin = Number(turf.closeHour) * 60;
  if (startMin < openMin || endMin > closeMin) {
    return { ok: false, reason: `Turf is open from ${turf.openHour}:00 to ${turf.closeHour}:00.` };
  }
  const bookingConflict = store.bookings.find(
    (b) => b.status === 'Confirmed' && b.turfId === turfId && b.date === date && startMin < b.endMin && endMin > b.startMin
  );
  if (bookingConflict) return { ok: false, reason: `Conflicts with confirmed booking ${bookingConflict.id}.` };

  const blockConflict = store.blocks.find(
    (blk) => blk.turfId === turfId && blk.date === date && startMin < blk.endMin && endMin > blk.startMin
  );
  if (blockConflict) return { ok: false, reason: `Conflicts with block: ${blockConflict.reason || blockConflict.blockType}.` };

  return { ok: true, turf };
}

module.exports = { loadState, saveState, checkSlotConflict };
