const { getStorageBackend } = require('../config/db');
const { todayISO } = require('../data/seedData');
const { loadState, saveState, checkSlotConflict } = require('../services/dataStore');

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function getHealth(_req, res) {
  res.json({
    ok: true,
    service: 'TurfZone API',
    storage: getStorageBackend(),
    timestamp: new Date().toISOString(),
  });
}

async function getBootstrap(_req, res) {
  const data = await loadState();
  res.json(data);
}

async function syncFullState(req, res) {
  if (!req.body || typeof req.body !== 'object') {
    throw httpError(400, 'State payload must be a JSON object.');
  }
  const saved = await saveState(req.body);
  res.json(saved);
}

async function listTurfs(_req, res) {
  const data = await loadState();
  res.json(data.turfs);
}

async function createTurf(req, res) {
  const data = await loadState();
  const { name, sports, basePrice, peakPrice, weekendPrice, holidayPrice, openHour, closeHour, surface, amenities } = req.body;
  if (!name || !String(name).trim()) throw httpError(400, 'Turf name is required.');
  const turf = {
    id: `turf-${Date.now()}`,
    name: String(name).trim(),
    sports: Array.isArray(sports) && sports.length ? sports : ['Football'],
    basePrice: Number(basePrice ?? 900),
    peakPrice: Number(peakPrice ?? 1200),
    weekendPrice: Number(weekendPrice ?? 1100),
    holidayPrice: Number(holidayPrice ?? 1300),
    openHour: Number(openHour ?? 6),
    closeHour: Number(closeHour ?? 23),
    image: '/turf-a.jpg',
    surface: surface || 'Standard Turf Surface',
    amenities: amenities || 'Floodlights, Drinking Water',
  };
  data.turfs.push(turf);
  await saveState(data);
  res.status(201).json(turf);
}

async function updateTurf(req, res) {
  const data = await loadState();
  const turf = data.turfs.find((t) => t.id === req.params.id);
  if (!turf) throw httpError(404, 'Turf not found.');
  Object.assign(turf, req.body, { id: turf.id });
  await saveState(data);
  res.json(turf);
}

async function deleteTurf(req, res) {
  const data = await loadState();
  if (data.turfs.length <= 1) throw httpError(400, 'At least one turf must remain.');
  const before = data.turfs.length;
  data.turfs = data.turfs.filter((t) => t.id !== req.params.id);
  if (data.turfs.length === before) throw httpError(404, 'Turf not found.');
  await saveState(data);
  res.json({ ok: true });
}

async function listBookings(req, res) {
  const data = await loadState();
  const { status, mobile, turfId, date } = req.query;
  const rows = data.bookings.filter((b) => {
    if (status && b.status !== status) return false;
    if (mobile && b.mobile !== mobile) return false;
    if (turfId && b.turfId !== turfId) return false;
    if (date && b.date !== date) return false;
    return true;
  });
  res.json(rows);
}

async function createBooking(req, res) {
  const data = await loadState();
  const { turfId, sport, date, startMin, endMin, customerName, mobile, totalAmount, paidAmount, paymentMethod, paymentType } = req.body;
  const conflict = checkSlotConflict(data, turfId, date, Number(startMin), Number(endMin));
  if (!conflict.ok) throw httpError(409, conflict.reason);

  const total = Number(totalAmount ?? 0);
  const paid = Number(paidAmount ?? 0);
  const isCashPending = paymentMethod === 'Cash' && paid === 0;
  const booking = {
    id: `TZ-${Math.floor(1000 + Math.random() * 9000)}`,
    turfId,
    sport: sport || conflict.turf.sports[0] || 'Football',
    date,
    startMin: Number(startMin),
    endMin: Number(endMin),
    customerName: customerName || 'Player',
    mobile: String(mobile || ''),
    totalAmount: total,
    paidAmount: paid,
    upiPaid: paymentMethod === 'Cash' ? 0 : paid,
    cashPaid: paymentMethod === 'Cash' ? paid : 0,
    balanceDue: Math.max(0, total - paid),
    paymentType: paymentType || paymentMethod || 'UPI',
    paymentMethod: paymentMethod || 'UPI',
    status: isCashPending ? 'Pending Approval' : 'Confirmed',
  };
  data.bookings.unshift(booking);
  await saveState(data);
  res.status(201).json(booking);
}

async function updateBookingStatus(req, res) {
  const data = await loadState();
  const booking = data.bookings.find((b) => b.id === req.params.id);
  if (!booking) throw httpError(404, 'Booking not found.');
  const { status } = req.body;
  if (!['Confirmed', 'Cancelled', 'Pending Approval'].includes(status)) {
    throw httpError(400, 'Invalid booking status.');
  }
  if (status === 'Confirmed' && booking.status !== 'Confirmed') {
    const conflict = checkSlotConflict(data, booking.turfId, booking.date, booking.startMin, booking.endMin);
    if (!conflict.ok) throw httpError(409, conflict.reason);
  }
  booking.status = status;
  await saveState(data);
  res.json(booking);
}

async function settleBooking(req, res) {
  const data = await loadState();
  const booking = data.bookings.find((b) => b.id === req.params.id);
  if (!booking) throw httpError(404, 'Booking not found.');
  const cashPart = Math.max(0, Number(req.body.cashPart ?? 0));
  const upiPart = Math.max(0, Number(req.body.upiPart ?? 0));
  booking.cashPaid = Number(booking.cashPaid || 0) + cashPart;
  booking.upiPaid = Number(booking.upiPaid || 0) + upiPart;
  booking.paidAmount = booking.cashPaid + booking.upiPaid;
  booking.balanceDue = Math.max(0, Number(booking.totalAmount || 0) - booking.paidAmount);
  booking.paymentType =
    booking.upiPaid > 0 && booking.cashPaid > 0
      ? `Split (UPI ₹${booking.upiPaid} + Cash ₹${booking.cashPaid})`
      : booking.cashPaid > 0
      ? 'Full (Cash)'
      : 'Full (UPI)';
  await saveState(data);
  res.json(booking);
}

async function deleteBooking(req, res) {
  const data = await loadState();
  const before = data.bookings.length;
  data.bookings = data.bookings.filter((b) => b.id !== req.params.id);
  if (data.bookings.length === before) throw httpError(404, 'Booking not found.');
  await saveState(data);
  res.json({ ok: true });
}

async function listBlocks(_req, res) {
  const data = await loadState();
  res.json(data.blocks);
}

async function createBlock(req, res) {
  const data = await loadState();
  const { turfId, date, startMin, endMin, blockType, reason } = req.body;
  const conflict = checkSlotConflict(data, turfId, date, Number(startMin), Number(endMin));
  if (!conflict.ok) throw httpError(409, conflict.reason);

  const block = {
    id: `BLK-${Date.now()}`,
    turfId,
    date,
    startMin: Number(startMin),
    endMin: Number(endMin),
    blockType: blockType || 'Maintenance Work',
    reason: reason || 'Blocked by Admin',
  };
  data.blocks.unshift(block);
  await saveState(data);
  res.status(201).json(block);
}

async function deleteBlock(req, res) {
  const data = await loadState();
  const before = data.blocks.length;
  data.blocks = data.blocks.filter((b) => b.id !== req.params.id);
  if (data.blocks.length === before) throw httpError(404, 'Block not found.');
  await saveState(data);
  res.json({ ok: true });
}

async function listCoupons(_req, res) {
  const data = await loadState();
  res.json(data.coupons);
}

async function upsertCoupon(req, res) {
  const data = await loadState();
  const code = String(req.body.code || '').trim().toUpperCase();
  const type = req.body.type === 'flat' ? 'flat' : 'percent';
  const value = Math.max(1, Math.round(Number(req.body.value || 0)));
  if (!code) throw httpError(400, 'Coupon code is required.');

  const existing = data.coupons.find((c) => c.code.toUpperCase() === code);
  if (existing) {
    existing.type = type;
    existing.value = value;
    existing.active = req.body.active !== undefined ? Boolean(req.body.active) : true;
  } else {
    data.coupons.push({ code, type, value, active: true });
  }
  await saveState(data);
  res.status(201).json(data.coupons.find((c) => c.code === code));
}

async function toggleCoupon(req, res) {
  const data = await loadState();
  const coupon = data.coupons.find((c) => c.code.toUpperCase() === req.params.code.toUpperCase());
  if (!coupon) throw httpError(404, 'Coupon not found.');
  coupon.active = !coupon.active;
  await saveState(data);
  res.json(coupon);
}

async function deleteCoupon(req, res) {
  const data = await loadState();
  const before = data.coupons.length;
  data.coupons = data.coupons.filter((c) => c.code.toUpperCase() !== req.params.code.toUpperCase());
  if (data.coupons.length === before) throw httpError(404, 'Coupon not found.');
  await saveState(data);
  res.json({ ok: true });
}

async function listTeams(_req, res) {
  const data = await loadState();
  res.json(data.teams);
}

async function createTeam(req, res) {
  const data = await loadState();
  const { name, sport, captainMobile, captainName, position } = req.body;
  if (!name || !captainMobile) throw httpError(400, 'Team name and captain mobile are required.');
  const prefix = String(name).replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'TZ';
  const team = {
    id: `TM-${Date.now()}`,
    name: String(name).trim(),
    sport: sport || 'Football',
    inviteCode: `${prefix}-${Math.floor(100 + Math.random() * 900)}`,
    captainMobile,
    captainName: captainName || 'Captain',
    members: [{ mobile: captainMobile, name: captainName || 'Captain', position: position || 'Captain', role: 'Captain' }],
    requests: [],
  };
  data.teams.push(team);
  await saveState(data);
  res.status(201).json(team);
}

async function listTournaments(_req, res) {
  const data = await loadState();
  res.json(data.tournaments);
}

async function createTournament(req, res) {
  const data = await loadState();
  const { name, sport, turfId, dates } = req.body;
  if (!name) throw httpError(400, 'Tournament name is required.');
  const tournament = {
    id: `TRN-${Date.now()}`,
    name: String(name).trim(),
    sport: sport || 'Football',
    turfId: turfId || data.turfs[0]?.id || 'turf-a',
    dates: dates || todayISO(),
    teams: [],
    matches: [],
  };
  data.tournaments.push(tournament);
  await saveState(data);
  res.status(201).json(tournament);
}

async function addTournamentMatch(req, res) {
  const data = await loadState();
  const trn = data.tournaments.find((t) => t.id === req.params.id);
  if (!trn) throw httpError(404, 'Tournament not found.');
  const { teamA, teamB, date, time, turf } = req.body;
  if (!teamA || !teamB || teamA === teamB) throw httpError(400, 'Select two different teams.');
  const match = {
    id: `M-${Date.now()}`,
    teamA,
    teamB,
    date: date || todayISO(),
    time: time || '7:00 PM',
    turf: turf || data.turfs[0]?.name || 'Turf A',
    scoreA: null,
    scoreB: null,
    status: 'Scheduled',
  };
  trn.matches.push(match);
  await saveState(data);
  res.status(201).json(match);
}

async function updateMatchScore(req, res) {
  const data = await loadState();
  const trn = data.tournaments.find((t) => t.id === req.params.id);
  if (!trn) throw httpError(404, 'Tournament not found.');
  const match = trn.matches.find((m) => m.id === req.params.matchId);
  if (!match) throw httpError(404, 'Match not found.');
  match.scoreA = Number(req.body.scoreA ?? 0);
  match.scoreB = Number(req.body.scoreB ?? 0);
  match.status = req.body.status || 'Completed';
  await saveState(data);
  res.json(match);
}

async function listInquiries(_req, res) {
  const data = await loadState();
  res.json(data.inquiries);
}

async function createInquiry(req, res) {
  const data = await loadState();
  const { name, mobile, email, topic, message } = req.body;
  if (!name || !mobile || !message) throw httpError(400, 'Name, mobile, and message are required.');
  const inquiry = {
    id: `INQ-${Date.now()}`,
    name: String(name).trim(),
    mobile: String(mobile).trim(),
    email: String(email || '').trim(),
    topic: topic || 'Slot Booking Help',
    message: String(message).trim(),
    status: 'New',
    createdAt: todayISO(),
  };
  data.inquiries.unshift(inquiry);
  await saveState(data);
  res.status(201).json(inquiry);
}

async function updateInquiryStatus(req, res) {
  const data = await loadState();
  const inq = data.inquiries.find((i) => i.id === req.params.id);
  if (!inq) throw httpError(404, 'Inquiry not found.');
  inq.status = req.body.status === 'Resolved' ? 'Resolved' : 'New';
  await saveState(data);
  res.json(inq);
}

async function deleteInquiry(req, res) {
  const data = await loadState();
  const before = data.inquiries.length;
  data.inquiries = data.inquiries.filter((i) => i.id !== req.params.id);
  if (data.inquiries.length === before) throw httpError(404, 'Inquiry not found.');
  await saveState(data);
  res.json({ ok: true });
}

async function getPricingRules(_req, res) {
  const data = await loadState();
  res.json(data.pricingRules);
}

async function updatePricingRules(req, res) {
  const data = await loadState();
  data.pricingRules = { ...data.pricingRules, ...req.body };
  await saveState(data);
  res.json(data.pricingRules);
}

module.exports = {
  getHealth,
  getBootstrap,
  syncFullState,
  listTurfs,
  createTurf,
  updateTurf,
  deleteTurf,
  listBookings,
  createBooking,
  updateBookingStatus,
  settleBooking,
  deleteBooking,
  listBlocks,
  createBlock,
  deleteBlock,
  listCoupons,
  upsertCoupon,
  toggleCoupon,
  deleteCoupon,
  listTeams,
  createTeam,
  listTournaments,
  createTournament,
  addTournamentMatch,
  updateMatchScore,
  listInquiries,
  createInquiry,
  updateInquiryStatus,
  deleteInquiry,
  getPricingRules,
  updatePricingRules,
};
