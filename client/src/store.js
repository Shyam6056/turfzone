import {
  fetchRemoteState,
  isSupabaseClientConfigured,
  pushRemoteState,
  subscribeRemoteState,
} from './lib/supabaseSync.js';

export const STORAGE_KEY = 'turfzone_scratch_v9';
export const SPORTS = ['Cricket', 'Football', 'Badminton'];

export const TERMS_LIST = [
  'Advance deposit locks your slot immediately. Cash bookings stay pending until Admin approves.',
  'Free cancellation is available up to the configured cutoff hours before match start time.',
  'Only flat-sole turf shoes or trainers are allowed on artificial grass; metal studs are prohibited.',
  'Teams must arrive 10 minutes before their booked slot; late arrival does not extend match hours.',
  'In case of heavy rain or maintenance work, Admin may reschedule your booking without extra charge.',
];

export function formatDateISO(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const todayISO = () => formatDateISO(new Date());

const urlParams = new URLSearchParams(window.location.search);
const urlInvite = urlParams.get('team') || '';
const urlSport = urlParams.get('sport') || '';
const urlDate = urlParams.get('date') || '';
const urlHourRaw = Number(urlParams.get('hour'));
const hasUrlBooking = Boolean(urlSport || urlDate);

export const DEFAULT_DATA = () => ({
  turfs: [
    {
      id: 'turf-a',
      name: 'Arena A — 7v7 FIFA Turf',
      sports: ['Football', 'Cricket'],
      basePrice: 1000,
      peakPrice: 1400,
      weekendPrice: 1200,
      holidayPrice: 1500,
      openHour: 6,
      closeHour: 23,
      image: '/turf-a.jpg',
      surface: 'FIFA-grade 50mm Artificial Grass',
      amenities: 'LED Floodlights, Drinking Water, Free Parking',
    },
    {
      id: 'turf-b',
      name: 'Box Cricket Pro Zone',
      sports: ['Cricket'],
      basePrice: 800,
      peakPrice: 1100,
      weekendPrice: 1000,
      holidayPrice: 1200,
      openHour: 6,
      closeHour: 23,
      image: '/turf-b.jpg',
      surface: 'High-Bounce Astro Turf Cage',
      amenities: 'Stumps & Mats Included, Floodlights, Restrooms',
    },
    {
      id: 'court-1',
      name: 'Indoor Badminton Court 1',
      sports: ['Badminton'],
      basePrice: 500,
      peakPrice: 700,
      weekendPrice: 650,
      holidayPrice: 800,
      openHour: 6,
      closeHour: 22,
      image: '/court-1.jpg',
      surface: 'BWF-Approved Wooden + Synthetic Mat',
      amenities: 'Anti-glare Lighting, Changing Room, Locker',
    },
  ],
  pricingRules: {
    peakStartHour: 18,
    peakEndHour: 22,
    holidayDates: ['2026-12-25'],
    cancellationCutoffHours: 4,
    advancePercent: 30,
    allowCashBooking: true,
  },
  coupons: [
    { code: 'PLAY10', type: 'percent', value: 10, active: true },
    { code: 'FLAT100', type: 'flat', value: 100, active: true },
  ],
  bookings: [
    {
      id: 'TZ-1001',
      turfId: 'turf-a',
      sport: 'Football',
      date: todayISO(),
      startMin: 21 * 60,
      endMin: 22 * 60,
      customerName: 'Arjun K',
      mobile: '9876543210',
      totalAmount: 1400,
      paidAmount: 420,
      upiPaid: 420,
      cashPaid: 0,
      balanceDue: 980,
      paymentType: 'Advance (30%)',
      paymentMethod: 'UPI',
      status: 'Confirmed',
    },
    {
      id: 'TZ-1002',
      turfId: 'turf-b',
      sport: 'Cricket',
      date: '2026-11-30',
      startMin: 18 * 60,
      endMin: 19 * 60,
      customerName: 'Arjun K',
      mobile: '9876543210',
      totalAmount: 1100,
      paidAmount: 1100,
      upiPaid: 1100,
      cashPaid: 0,
      balanceDue: 0,
      paymentType: 'Full',
      paymentMethod: 'Card',
      status: 'Confirmed',
    },
  ],
  blocks: [
    {
      id: 'BLK-1',
      turfId: 'turf-a',
      date: todayISO(),
      startMin: 13 * 60,
      endMin: 14 * 60,
      blockType: 'Maintenance Work',
      reason: 'Turf brushing and floodlight check',
    },
  ],
  teams: [
    {
      id: 'TM-1',
      name: 'Green Park Strikers',
      sport: 'Football',
      inviteCode: 'GPS-101',
      captainMobile: '9876543210',
      captainName: 'Arjun K',
      members: [
        { mobile: '9876543210', name: 'Arjun K', position: 'Striker', role: 'Captain' },
        { mobile: '9123456780', name: 'Rohan M', position: 'Midfielder', role: 'Player' },
        { mobile: '9001122334', name: 'Vikram S', position: 'Goalkeeper', role: 'Player' },
      ],
      requests: [
        { id: 'REQ-1', mobile: '9988776655', name: 'Karthik R', position: 'Defender' },
      ],
    },
  ],
  tournaments: [
    {
      id: 'TRN-1',
      name: 'TurfZone Champions Cup',
      sport: 'Football',
      turfId: 'turf-a',
      dates: `${todayISO()} to 2026-12-10`,
      teams: [
        {
          id: 'TT-1',
          name: 'Green Park Strikers',
          captain: 'Arjun K',
          players: [
            { name: 'Arjun K', position: 'Striker' },
            { name: 'Rohan M', position: 'Midfielder' },
            { name: 'Vikram S', position: 'Goalkeeper' },
            { name: 'Siddharth P', position: 'Defender' },
          ],
        },
        {
          id: 'TT-2',
          name: 'Indiranagar United',
          captain: 'Nikhil V',
          players: [
            { name: 'Nikhil V', position: 'Captain / Midfielder' },
            { name: 'Deepak K', position: 'Forward' },
            { name: 'Aakash T', position: 'Defender' },
            { name: 'Manoj R', position: 'Keeper' },
          ],
        },
        {
          id: 'TT-3',
          name: 'Koramangala Kings',
          captain: 'Farhan A',
          players: [
            { name: 'Farhan A', position: 'Striker' },
            { name: 'Rahul D', position: 'Winger' },
            { name: 'Sanjay N', position: 'Defender' },
            { name: 'Pranav B', position: 'Keeper' },
          ],
        },
      ],
      matches: [
        {
          id: 'M-1',
          teamA: 'Green Park Strikers',
          teamB: 'Indiranagar United',
          date: '2026-12-01',
          time: '7:00 PM',
          turf: 'Arena A — 7v7 FIFA Turf',
          scoreA: 3,
          scoreB: 1,
          status: 'Completed',
        },
        {
          id: 'M-2',
          teamA: 'Indiranagar United',
          teamB: 'Koramangala Kings',
          date: '2026-12-02',
          time: '8:00 PM',
          turf: 'Arena A — 7v7 FIFA Turf',
          scoreA: 2,
          scoreB: 2,
          status: 'Completed',
        },
        {
          id: 'M-3',
          teamA: 'Green Park Strikers',
          teamB: 'Koramangala Kings',
          date: todayISO(),
          time: '9:00 PM',
          turf: 'Arena A — 7v7 FIFA Turf',
          scoreA: null,
          scoreB: null,
          status: 'Scheduled',
        },
      ],
    },
  ],
  inquiries: [],
  authConfig: {
    ownerName: 'Admin',
    ownerUsername: 'admin',
    ownerPassword: 'admin123',
    requireOwnerLogin: true,
  },
  customerPins: {},
  customerProfiles: {},
  ownerLoggedIn: false,
  user: null,
});

export function loadPersisted() {
  const defaults = DEFAULT_DATA();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      pricingRules: { ...defaults.pricingRules, ...(parsed.pricingRules || {}) },
      authConfig: { ...defaults.authConfig, ...(parsed.authConfig || {}) },
      customerPins: { ...(parsed.customerPins || {}) },
      customerProfiles: { ...(parsed.customerProfiles || {}) },
      teams: parsed.teams || defaults.teams,
      tournaments: parsed.tournaments || defaults.tournaments,
    };
  } catch {
    return defaults;
  }
}

const persisted = loadPersisted();

export const state = {
  ...persisted,
  page: urlInvite ? 'profile' : hasUrlBooking ? 'book' : 'home',
  profileTab: 'dashboard', // 'dashboard' | 'bookings' | 'settings'
  tournamentTab: 'teams', // 'teams' | 'schedules' | 'scores' | 'points'
  adminTab: 'bookings', // 'bookings' | 'pricing' | 'blocks' | 'tournaments' | 'inquiries' | 'settings'
  selectedTournamentId: persisted.tournaments[0]?.id || 'TRN-1',
  bookingFilter: 'all',
  adminBookingFilter: 'all',
  adminBookingSearch: '',
  bookingStep: 'select', // 'select' | 'checkout'
  teamSetupMode: urlInvite ? 'join' : '', // '' | 'create' | 'join'
  pendingNewTurfPhoto: '',
  selectedSport: SPORTS.includes(urlSport) ? urlSport : 'Football',
  selectedTurfId:
    (SPORTS.includes(urlSport) &&
      persisted.turfs.find((t) => t.sports.includes(urlSport))?.id) ||
    persisted.turfs[0]?.id ||
    'turf-a',
  selectedDate: /^\d{4}-\d{2}-\d{2}$/.test(urlDate) ? urlDate : todayISO(),
  selectedStartMin:
    Number.isFinite(urlHourRaw) && urlHourRaw >= 6 && urlHourRaw <= 21
      ? urlHourRaw * 60
      : 15 * 60,
  selectedEndMin:
    Number.isFinite(urlHourRaw) && urlHourRaw >= 6 && urlHourRaw <= 21
      ? (urlHourRaw + 1) * 60
      : 16 * 60,
  heroSport: SPORTS.includes(urlSport) ? urlSport : 'Football',
  heroDate: /^\d{4}-\d{2}-\d{2}$/.test(urlDate) ? urlDate : todayISO(),
  heroHour: Number.isFinite(urlHourRaw) && urlHourRaw >= 6 && urlHourRaw <= 21 ? urlHourRaw : 18,
  openFaqIndex: 0,
  bookingDurationMins: 60,
  slotPickStep: 'start',
  showCustomTime: false,
  appliedCoupon: null,
  couponMsg: '',
  payMode: 'advance',
  paymentMethod: 'UPI',
  splitUpiAmount: null,
  settlingBookingId: null,
  lastConfirmed: null,
  pendingInviteCode: urlInvite.trim().toUpperCase(),
  profileMsg: '',
  loginSettingsMsg: '',
  teamMsg: '',
  ownerMsg: '',
  contactMsg: '',
  authModalOpen: false,
  authRoleTab: 'customer',
  authMethod: 'otp',
  authStep: 'mobile',
  pendingMobile: '',
  pendingName: '',
  generatedOtp: '',
  authError: '',
  mobileNavOpen: false,
};

function buildSharedSnapshot() {
  return {
    turfs: state.turfs,
    pricingRules: state.pricingRules,
    coupons: state.coupons,
    bookings: state.bookings,
    blocks: state.blocks,
    teams: state.teams,
    tournaments: state.tournaments,
    inquiries: state.inquiries,
    authConfig: state.authConfig,
    customerPins: state.customerPins,
    customerProfiles: state.customerProfiles,
  };
}

function saveLocalOnly() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...buildSharedSnapshot(),
      ownerLoggedIn: state.ownerLoggedIn,
      user: state.user,
    })
  );
}

let syncTimer = null;
let lastSyncedJson = '';

export function savePersisted() {
  saveLocalOnly();
  const snapshot = buildSharedSnapshot();
  const serialized = JSON.stringify(snapshot);
  lastSyncedJson = serialized;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    pushRemoteState(snapshot);
  }, 180);
}

function applyRemoteData(remote) {
  if (!remote || typeof remote !== 'object') return false;
  const serialized = JSON.stringify(remote);
  if (serialized === lastSyncedJson) return false;

  if (Array.isArray(remote.turfs) && remote.turfs.length) state.turfs = remote.turfs;
  if (remote.pricingRules && typeof remote.pricingRules === 'object') {
    state.pricingRules = { ...state.pricingRules, ...remote.pricingRules };
  }
  if (Array.isArray(remote.coupons)) state.coupons = remote.coupons;
  if (Array.isArray(remote.bookings)) state.bookings = remote.bookings;
  if (Array.isArray(remote.blocks)) state.blocks = remote.blocks;
  if (Array.isArray(remote.teams)) state.teams = remote.teams;
  if (Array.isArray(remote.tournaments)) state.tournaments = remote.tournaments;
  if (Array.isArray(remote.inquiries)) state.inquiries = remote.inquiries;
  if (remote.authConfig && typeof remote.authConfig === 'object') {
    state.authConfig = { ...state.authConfig, ...remote.authConfig };
  }
  if (remote.customerPins && typeof remote.customerPins === 'object') {
    state.customerPins = { ...state.customerPins, ...remote.customerPins };
  }
  if (remote.customerProfiles && typeof remote.customerProfiles === 'object') {
    state.customerProfiles = { ...state.customerProfiles, ...remote.customerProfiles };
  }

  lastSyncedJson = JSON.stringify(buildSharedSnapshot());
  saveLocalOnly();
  return true;
}

let unsubscribeRemote = null;

export async function hydrateFromRemote(onUpdated) {
  const result = await fetchRemoteState();
  if (result?.data) {
    const changed = applyRemoteData(result.data);
    if (changed && typeof onUpdated === 'function') onUpdated();
  } else if (isSupabaseClientConfigured()) {
    // Seed empty Supabase table on first boot
    const snapshot = buildSharedSnapshot();
    lastSyncedJson = JSON.stringify(snapshot);
    await pushRemoteState(snapshot);
  }

  if (!unsubscribeRemote) {
    unsubscribeRemote = subscribeRemoteState((remoteData) => {
      if (applyRemoteData(remoteData) && typeof onUpdated === 'function') {
        onUpdated();
      }
    });
  }
}

export const generateOtp = () => String(Math.floor(1000 + Math.random() * 9000));

export function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function minsToInputVal(mins) {
  if (mins === null || mins === undefined || Number.isNaN(mins)) return '';
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}

export function inputValToMins(str) {
  if (!str || !str.includes(':')) return null;
  const [h, m] = str.split(':').map(Number);
  return Number.isNaN(h) || Number.isNaN(m) ? null : h * 60 + m;
}

export function formatTime(mins) {
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${h24 % 12 === 0 ? 12 : h24 % 12}:${String(m).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`;
}

export const formatTimeRange = (s, e) => `${formatTime(s)} – ${formatTime(e)}`;

export function formatDuration(startMin, endMin) {
  const diff = endMin - startMin;
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs === 0) return `${mins} mins`;
  if (mins === 0) return `${hrs} hr${hrs > 1 ? 's' : ''}`;
  return `${hrs} hr${hrs > 1 ? 's' : ''} ${mins} mins`;
}

export function getBookingBreakdown(b) {
  const total = Number(b.totalAmount ?? b.amount ?? 0);
  const paid = Number(b.paidAmount ?? b.amount ?? 0);
  const bal = Number(b.balanceDue ?? Math.max(0, total - paid));
  const upiPaid = b.upiPaid !== undefined ? Number(b.upiPaid) : b.paymentMethod === 'Cash' ? 0 : paid;
  const cashPaid = b.cashPaid !== undefined ? Number(b.cashPaid) : b.paymentMethod === 'Cash' ? paid : 0;
  return { total, paid, bal, upiPaid, cashPaid };
}

export function formatPaidLabel(b) {
  const { upiPaid, cashPaid } = getBookingBreakdown(b);
  if (upiPaid > 0 && cashPaid > 0) return `UPI ₹${upiPaid} + Cash ₹${cashPaid}`;
  return esc(b.paymentType || b.paymentMethod);
}

export function getBookingMatchStatus(b) {
  if (b.status === 'Cancelled') return { key: 'Cancelled', label: 'Cancelled', detail: 'Booking cancelled' };
  if (b.status === 'Pending Approval') {
    return { key: 'Pending Approval', label: 'Pending Approval', detail: 'Waiting for Admin cash approval' };
  }
  const h = Math.floor(b.startMin / 60);
  const m = b.startMin % 60;
  const startMs = new Date(`${b.date}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`).getTime();
  const endMs = startMs + (b.endMin - b.startMin) * 60000;
  const now = Date.now();

  if (now >= endMs) return { key: 'Completed', label: 'Completed', detail: 'Played' };
  if (now >= startMs) {
    const rem = Math.max(1, Math.ceil((endMs - now) / 60000));
    return { key: 'Active', label: 'Active • Playing Now', detail: `${rem} mins remaining` };
  }
  const diffMin = Math.max(1, Math.ceil((startMs - now) / 60000));
  const totalHrs = Math.floor(diffMin / 60);
  const remMins = diffMin % 60;
  let detail;
  if (totalHrs >= 24) {
    const days = Math.floor(totalHrs / 24);
    const hrs = totalHrs % 24;
    detail = `${days} day${days > 1 ? 's' : ''} ${hrs} hr${hrs !== 1 ? 's' : ''} left to play`;
  } else if (totalHrs > 0) {
    detail = `${totalHrs} hr${totalHrs > 1 ? 's' : ''}${remMins ? ` ${remMins} mins` : ''} left to play`;
  } else {
    detail = `${remMins} mins left to play`;
  }
  return { key: 'Active', label: 'Active', detail };
}

export function calcHourPrice(turf, dateStr, hour) {
  const rules = state.pricingRules;
  const isPeak = hour >= rules.peakStartHour && hour < rules.peakEndHour;
  const day = new Date(`${dateStr}T00:00:00`).getDay();
  const isWeekend = day === 0 || day === 6;
  if (rules.holidayDates.includes(dateStr)) return { price: Number(turf.holidayPrice ?? turf.basePrice), tags: ['Holiday Rate'] };
  if (isWeekend && isPeak) {
    return {
      price: Math.max(Number(turf.weekendPrice ?? turf.basePrice), Number(turf.peakPrice ?? turf.basePrice)),
      tags: ['Weekend', 'Peak Hour'],
    };
  }
  if (isWeekend) return { price: Number(turf.weekendPrice ?? turf.basePrice), tags: ['Weekend Rate'] };
  if (isPeak) return { price: Number(turf.peakPrice ?? turf.basePrice), tags: ['Peak Hour'] };
  return { price: Number(turf.basePrice), tags: ['Weekday Rate'] };
}

export function calcRangePrice(turf, dateStr, startMin, endMin) {
  let total = 0;
  const tagSet = new Set();
  for (let m = startMin; m < endMin; m++) {
    const { price, tags } = calcHourPrice(turf, dateStr, Math.floor(m / 60));
    total += price / 60;
    tags.forEach((t) => tagSet.add(t));
  }
  return { price: Math.round(total), tags: Array.from(tagSet) };
}

export function calcCoupon(subtotal, coupon) {
  if (!coupon || !coupon.active) return { discount: 0, total: subtotal };
  const raw = coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  const discount = Math.min(subtotal, raw);
  return { discount, total: Math.max(0, subtotal - discount) };
}

export function calcAdvanceSplit(total, payMode, paymentMethod) {
  const pct = Math.min(100, Math.max(10, Number(state.pricingRules.advancePercent || 30)));
  const minAdvance = Math.round((total * pct) / 100);
  if (paymentMethod === 'Cash') return { payNow: 0, balanceDue: total, pct: 0, minAdvance, label: 'Cash at Turf (Pending)' };
  if (paymentMethod === 'UPI + Cash') {
    const rawUpi = state.splitUpiAmount === null ? minAdvance : Number(state.splitUpiAmount);
    const payNow = Math.min(total, Math.max(0, Math.round(rawUpi)));
    return { payNow, balanceDue: Math.max(0, total - payNow), pct, minAdvance, label: 'Split (UPI Now + Cash at Turf)' };
  }
  if (payMode === 'full' || pct >= 100) return { payNow: total, balanceDue: 0, pct: 100, minAdvance, label: 'Full' };
  return { payNow: minAdvance, balanceDue: Math.max(0, total - minAdvance), pct, minAdvance, label: `Advance (${pct}%)` };
}

export function getActiveTurf() {
  const matching = state.turfs.filter((t) => t.sports.includes(state.selectedSport));
  const found = matching.find((t) => t.id === state.selectedTurfId);
  if (found) return found;
  if (matching.length) {
    state.selectedTurfId = matching[0].id;
    return matching[0];
  }
  return state.turfs[0];
}

export function getOccupiedIntervals(turfId, dateStr) {
  const booked = state.bookings
    .filter((b) => b.status === 'Confirmed' && b.turfId === turfId && b.date === dateStr)
    .map((b) => ({ kind: 'booked', startMin: b.startMin, endMin: b.endMin, label: 'Booked by another player' }));
  const blocked = state.blocks
    .filter((blk) => blk.turfId === turfId && blk.date === dateStr)
    .map((blk) => ({ kind: 'blocked', startMin: blk.startMin, endMin: blk.endMin, label: `${blk.blockType || 'Blocked'}: ${blk.reason || 'Unavailable'}` }));
  return [...booked, ...blocked].sort((a, b) => a.startMin - b.startMin);
}

export function findFreeWindows(turf, dateStr) {
  if (!turf || dateStr < todayISO()) return [];
  const openMin = turf.openHour * 60;
  const closeMin = turf.closeHour * 60;
  const windows = [];
  let cursor = openMin;
  for (const item of getOccupiedIntervals(turf.id, dateStr)) {
    const start = Math.max(item.startMin, openMin);
    const end = Math.min(item.endMin, closeMin);
    if (start > cursor && start - cursor >= 15) windows.push({ startMin: cursor, endMin: start });
    cursor = Math.max(cursor, end);
  }
  if (closeMin - cursor >= 15) windows.push({ startMin: cursor, endMin: closeMin });
  return windows;
}

export function checkRangeAvailability(turf, dateStr, startMin, endMin) {
  if (!turf) return { status: 'invalid', reason: 'Please select a turf.' };
  if (dateStr < todayISO()) return { status: 'past', reason: 'Selected date is in the past.' };
  if (startMin === null || endMin === null) return { status: 'invalid', reason: 'Enter both start and end time.' };
  if (endMin <= startMin) return { status: 'invalid', reason: 'End time must be after start time.' };
  const openMin = turf.openHour * 60;
  const closeMin = turf.closeHour * 60;
  if (startMin < openMin || endMin > closeMin) {
    return { status: 'closed', reason: `Open only from ${formatTime(openMin)} to ${formatTime(closeMin)}.` };
  }
  const conflict = getOccupiedIntervals(turf.id, dateStr).find((o) => startMin < o.endMin && endMin > o.startMin);
  if (conflict) {
    return { status: conflict.kind, reason: `Unavailable during ${formatTimeRange(conflict.startMin, conflict.endMin)} (${conflict.label}).` };
  }
  return { status: 'available' };
}

export function computePointsTable(tournament) {
  const rows = {};
  (tournament.teams || []).forEach((t) => {
    rows[t.name] = { team: t.name, played: 0, won: 0, draw: 0, lost: 0, gf: 0, ga: 0, pts: 0 };
  });
  (tournament.matches || []).forEach((m) => {
    if (m.status !== 'Completed' || m.scoreA === null || m.scoreB === null) return;
    if (!rows[m.teamA]) rows[m.teamA] = { team: m.teamA, played: 0, won: 0, draw: 0, lost: 0, gf: 0, ga: 0, pts: 0 };
    if (!rows[m.teamB]) rows[m.teamB] = { team: m.teamB, played: 0, won: 0, draw: 0, lost: 0, gf: 0, ga: 0, pts: 0 };
    const a = rows[m.teamA];
    const b = rows[m.teamB];
    const sA = Number(m.scoreA);
    const sB = Number(m.scoreB);
    a.played++; b.played++;
    a.gf += sA; a.ga += sB;
    b.gf += sB; b.ga += sA;
    if (sA > sB) { a.won++; a.pts += 3; b.lost++; }
    else if (sB > sA) { b.won++; b.pts += 3; a.lost++; }
    else { a.draw++; b.draw++; a.pts += 1; b.pts += 1; }
  });
  return Object.values(rows).sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
}

export function getUserTeam(mobile) {
  if (!mobile) return null;
  return state.teams.find((t) => t.captainMobile === mobile || t.members.some((m) => m.mobile === mobile)) || null;
}

export function getSavedProfile(mobile) {
  if (!mobile) return {};
  return state.customerProfiles[mobile] || {};
}

export function downloadInvoice(b) {
  const turfName = state.turfs.find((t) => t.id === b.turfId)?.name || b.turfId;
  const { total, paid, bal, upiPaid, cashPaid } = getBookingBreakdown(b);
  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Invoice ${esc(b.id)}</title>
  <style>body{font-family:system-ui,sans-serif;padding:36px;color:#0f172a;max-width:680px;margin:0 auto;}
  h1{margin:0 0 4px;} .muted{color:#64748b;font-size:13px;} table{width:100%;border-collapse:collapse;margin:20px 0;}
  td,th{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:14px;} .total{font-size:18px;font-weight:700;}
  @media print{.no-print{display:none;}}</style></head><body>
  <div style="display:flex;justify-content:space-between;align-items:center;">
  <div><h1>TurfZone Sports Arena</h1><div class="muted">Booking Invoice</div></div>
  <button class="no-print" onclick="window.print()" style="padding:8px 14px;cursor:pointer;">Print / Save PDF</button></div><hr/>
  <table>
  <tr><th>Invoice / Booking ID</th><td>${esc(b.id)}</td></tr>
  <tr><th>Player Name</th><td>${esc(b.customerName)} (${esc(b.mobile)})</td></tr>
  <tr><th>Turf & Sport</th><td>${esc(turfName)} (${esc(b.sport)})</td></tr>
  <tr><th>Date & Time</th><td>${esc(b.date)} | ${formatTimeRange(b.startMin, b.endMin)}</td></tr>
  <tr><th>Status</th><td>${esc(b.status)}</td></tr>
  <tr><th>Total Amount</th><td>Rs. ${total}</td></tr>
  <tr><th>Paid (UPI / Online)</th><td>Rs. ${upiPaid}</td></tr>
  <tr><th>Paid (Cash)</th><td>Rs. ${cashPaid}</td></tr>
  <tr><th>Total Paid</th><td class="total">Rs. ${paid}</td></tr>
  <tr><th>Balance Due at Turf</th><td>Rs. ${bal}</td></tr>
  </table><p class="muted">Thank you for playing at TurfZone.</p></body></html>`;

  const win = window.open('', '_blank', 'width=760,height=680');
  if (win) {
    win.document.write(html);
    win.document.close();
    win.focus();
  } else {
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `TurfZone-Invoice-${b.id}.html`;
    a.click();
  }
}

export function downloadTerms() {
  const text = `TURFZONE SPORTS ARENA - TERMS & CONDITIONS\n\n${TERMS_LIST.map((t, i) => `${i + 1}. ${t}`).join('\n\n')}`;
  const blob = new Blob([text], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'TurfZone-Terms-and-Conditions.txt';
  a.click();
}