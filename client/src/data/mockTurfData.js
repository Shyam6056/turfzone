export const SPORTS = ['Cricket', 'Football', 'Badminton'];

export const INITIAL_TURFS = [
  {
    id: 'turf-a',
    name: 'Ettree Arena A (7v7 FIFA Turf)',
    sports: ['Football', 'Cricket'],
    basePrice: 1000,
    openHour: 6,
    closeHour: 23,
  },
  {
    id: 'turf-b',
    name: 'Ettree Box Cricket Zone',
    sports: ['Cricket'],
    basePrice: 800,
    openHour: 6,
    closeHour: 23,
  },
  {
    id: 'court-1',
    name: 'Ettree Indoor Court 1',
    sports: ['Badminton'],
    basePrice: 500,
    openHour: 6,
    closeHour: 22,
  },
];

export const INITIAL_PRICING_RULES = {
  peakStartHour: 18, // 6:00 PM
  peakEndHour: 22,   // 10:00 PM
  peakMultiplier: 1.4,
  weekendMultiplier: 1.2,
  holidayDates: ['2026-12-25'],
  holidayMultiplier: 1.3,
  cancellationCutoffHours: 4,
};

export const INITIAL_COUPONS = [
  { code: 'PLAY10', type: 'percent', value: 10, active: true },
  { code: 'ETTREE100', type: 'flat', value: 100, active: true },
];

export const todayISO = () => new Date().toISOString().split('T')[0];

export const INITIAL_BOOKINGS = [
  {
    id: 'ET-1001',
    turfId: 'turf-a',
    sport: 'Football',
    date: todayISO(),
    hour: 19,
    customerName: 'Arjun K',
    mobile: '9876543210',
    amount: 1400,
    paymentMethod: 'UPI',
    source: 'Online',
    status: 'Confirmed',
  },
  {
    id: 'ET-1002',
    turfId: 'turf-b',
    sport: 'Cricket',
    date: todayISO(),
    hour: 17,
    customerName: 'Rahul M (Walk-in)',
    mobile: '9123456780',
    amount: 800,
    paymentMethod: 'Cash',
    source: 'Walk-in',
    status: 'Confirmed',
  },
];

export const INITIAL_BLOCKS = [
  {
    id: 'BLK-1',
    turfId: 'turf-a',
    date: todayISO(),
    hour: 13,
    reason: 'Turf brushing & repair work',
  },
];