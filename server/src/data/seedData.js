function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createSeedData() {
  const today = todayISO();
  return {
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
        date: today,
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
    ],
    blocks: [
      {
        id: 'BLK-1',
        turfId: 'turf-a',
        date: today,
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
        ],
        requests: [],
      },
    ],
    tournaments: [
      {
        id: 'TRN-1',
        name: 'TurfZone Champions Cup',
        sport: 'Football',
        turfId: 'turf-a',
        dates: `${today} to 2026-12-10`,
        teams: [
          {
            id: 'TT-1',
            name: 'Green Park Strikers',
            captain: 'Arjun K',
            players: [
              { name: 'Arjun K', position: 'Striker' },
              { name: 'Rohan M', position: 'Midfielder' },
            ],
          },
          {
            id: 'TT-2',
            name: 'Indiranagar United',
            captain: 'Nikhil V',
            players: [
              { name: 'Nikhil V', position: 'Captain / Midfielder' },
              { name: 'Deepak K', position: 'Forward' },
            ],
          },
        ],
        matches: [
          {
            id: 'M-1',
            teamA: 'Green Park Strikers',
            teamB: 'Indiranagar United',
            date: today,
            time: '7:00 PM',
            turf: 'Arena A — 7v7 FIFA Turf',
            scoreA: 3,
            scoreB: 1,
            status: 'Completed',
          },
        ],
      },
    ],
    inquiries: [],
  };
}

module.exports = { todayISO, createSeedData };
