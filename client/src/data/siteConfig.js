// Central configuration & placeholder content for TurfZone Home, Header, Footer & Contact sections.
// Replace the placeholder contact details, map links, reviews, and FAQs below with your real venue information.

export const BRAND_LOGO_URL = '/favicon.svg?v=2';

export const SITE_CONTACT = {
  brandName: 'TurfZone',
  tagline: 'Book & play',
  copyrightText: 'Zeony Technologies',
  phoneDisplay: '+91 98765 43210',
  phoneHref: 'tel:+919876543210',
  whatsappNumber: '919876543210',
  whatsappPrefill: 'Hi TurfZone, I would like to check slot availability.',
  email: 'bookings@turfzone.demo',
  instagramHandle: '@turfzone.arena',
  instagramUrl: 'https://instagram.com/turfzone.arena',
  address: '42 Stadium Ring Road, Green Park, Bengaluru 560001',
  openingHours: 'Open daily • 6:00 AM – 11:00 PM',
  mapQueryUrl: 'https://maps.google.com/?q=Bengaluru+560001',
  mapEmbedUrl: 'https://maps.google.com/maps?q=Bengaluru%20560001&t=&z=14&ie=UTF8&iwloc=&output=embed',
};

export const HERO_QUICK_HOURS = [
  { hour: 7, label: '7:00 AM' },
  { hour: 16, label: '4:00 PM' },
  { hour: 18, label: '6:00 PM' },
  { hour: 20, label: '8:00 PM' },
  { hour: 21, label: '9:00 PM' },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    title: 'Pick your sport and slot',
    description: 'Choose Football, Box Cricket, or Badminton, then pick any open start and end hours on your preferred day.',
  },
  {
    step: '2',
    title: 'Pay 30% UPI advance or request cash',
    description: 'Lock your slot right away with a 30% UPI deposit, pay in full online, or submit a cash request for staff confirmation.',
  },
  {
    step: '3',
    title: 'Show up and play',
    description: 'Arrive 10 minutes before kickoff with your booking ID, settle any balance at the desk, and head straight onto the pitch.',
  },
];

export const FACILITIES = [
  {
    id: 'floodlights',
    name: 'LED floodlights',
    detail: 'Anti-glare 400-lux stadium lights for crisp evening and late-night games.',
  },
  {
    id: 'changing',
    name: 'Changing rooms',
    detail: 'Clean restrooms, showers, and locker space for both teams.',
  },
  {
    id: 'parking',
    name: 'Parking',
    detail: 'Dedicated two-wheeler and car parking right inside the arena gate.',
  },
  {
    id: 'water',
    name: 'Drinking water',
    detail: 'Chilled filtered water refill stations beside every court.',
  },
  {
    id: 'equipment',
    name: 'Equipment on rent',
    detail: 'Match footballs, box cricket bats, stumps, bibs, and badminton rackets.',
  },
  {
    id: 'first-aid',
    name: 'First aid',
    detail: 'On-site ice packs, bandages, and basic sports first-aid kit at the desk.',
  },
  {
    id: 'seating',
    name: 'Seating',
    detail: 'Shaded dugouts and spectator benches overlooking all three turfs.',
  },
  {
    id: 'canteen',
    name: 'Canteen',
    detail: 'Electrolytes, cold drinks, tea, coffee, and quick post-match snacks.',
  },
];

export const PLAYER_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Karthik Rao',
    sportTag: '7v7 Football • Regular squad',
    rating: 5,
    quote: 'Smooth artificial grass with zero hard patches, and the 8 PM floodlights make evening matches feel like a mini stadium.',
    dateLabel: 'Verified player',
  },
  {
    id: 'rev-2',
    name: 'Sneha Nair',
    sportTag: 'Indoor Badminton',
    rating: 5,
    quote: 'Love that I can book an exact 90-minute evening session instead of rigid slots. Clean mat, bright overhead lighting, zero glare.',
    dateLabel: 'Verified player',
  },
  {
    id: 'rev-3',
    name: 'Rohan Mehta',
    sportTag: 'Box Cricket Pro Zone',
    rating: 5,
    quote: 'Paying 30% UPI advance and splitting cash at the ground saves so much hassle when 12 friends pitch in last minute.',
    dateLabel: 'Verified captain',
  },
];

export const HOME_FAQS = [
  {
    id: 'players',
    question: 'How many players are allowed per sport?',
    answer: 'Arena A supports up to 14 players for 7v7 football (or 16 for casual rotation). Box Cricket Pro Zone comfortably hosts 12–16 players (6v6 to 8v8). Indoor Badminton Court 1 is set for 2–4 players (singles or doubles), plus substitute rotation.',
  },
  {
    id: 'rain',
    question: 'What is the rain policy if weather stops play?',
    answer: 'Our outdoor turfs drain quickly during light drizzle. If heavy rain makes the ground unplayable before or during your slot, staff will reschedule your remaining hours to another open slot at zero extra cost.',
  },
  {
    id: 'cancel',
    question: 'How do cancellations and rescheduling work?',
    answer: 'You can cancel an upcoming confirmed booking free of charge up to 4 hours before start time from My Profile. Within 4 hours of kickoff, reach out on WhatsApp or call the turf desk so we can help move your slot where possible.',
  },
  {
    id: 'payment',
    question: 'How does payment work? Do I need to pay 100% upfront?',
    answer: 'No. You can lock your slot immediately with a 30% UPI advance and pay the remaining balance at the turf via UPI or cash. Full upfront UPI/card payment or a cash booking request (subject to staff approval) are also supported.',
  },
];
