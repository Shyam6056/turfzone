import {
  STORAGE_KEY,
  DEFAULT_DATA,
  formatDateISO,
  todayISO,
  state,
  savePersisted,
  hydrateFromRemote,
  generateOtp,
  esc,
  inputValToMins,
  formatTimeRange,
  getBookingBreakdown,
  getActiveTurf,
  getOccupiedIntervals,
  checkRangeAvailability,
  calcRangePrice,
  calcCoupon,
  calcAdvanceSplit,
  getUserTeam,
  getSavedProfile,
  downloadInvoice,
  downloadTerms,
} from './store.js';
import { renderHomePage } from './pages/home.js';
import { renderBookingPage } from './pages/booking.js';
import { renderTournamentsPage } from './pages/tournaments.js';
import { renderProfilePage } from './pages/profile.js';
import { renderAdminPage } from './pages/admin.js';
import { renderAboutPage } from './pages/about.js';
import { renderContactPage } from './pages/contact.js';
import { renderTermsPage, renderPrivacyPage, renderRefundPage } from './pages/policies.js';
import { SITE_CONTACT, BRAND_LOGO_URL } from './data/siteConfig.js';
import { mountAdminDashboard, unmountAdminDashboard } from './admin/mountAdmin.jsx';

function completeBooking(activeUser) {
  const turf = getActiveTurf();
  const check = checkRangeAvailability(turf, state.selectedDate, state.selectedStartMin, state.selectedEndMin);
  if (check.status !== 'available') {
    alert(check.reason || 'Selected time range is not available.');
    render();
    return;
  }
  if (!state.pricingRules.allowCashBooking && state.paymentMethod === 'Cash') state.paymentMethod = 'UPI';

  const { price } = calcRangePrice(turf, state.selectedDate, state.selectedStartMin, state.selectedEndMin);
  const { total } = calcCoupon(price, state.appliedCoupon);
  const split = calcAdvanceSplit(total, state.payMode, state.paymentMethod);

  if (state.paymentMethod === 'UPI + Cash' && split.payNow < split.minAdvance) {
    alert(`Pay at least ₹${split.minAdvance} (${split.pct}% advance) via UPI to lock immediately, or choose Cash for Admin approval.`);
    return;
  }

  const isCash = state.paymentMethod === 'Cash';
  const newBooking = {
    id: `TZ-${Math.floor(1000 + Math.random() * 9000)}`,
    turfId: turf.id,
    sport: state.selectedSport,
    date: state.selectedDate,
    startMin: state.selectedStartMin,
    endMin: state.selectedEndMin,
    customerName: activeUser.name || 'Player',
    mobile: activeUser.mobile,
    totalAmount: total,
    paidAmount: split.payNow,
    upiPaid: split.payNow,
    cashPaid: 0,
    balanceDue: split.balanceDue,
    paymentType: split.label,
    paymentMethod: state.paymentMethod,
    status: isCash ? 'Pending Approval' : 'Confirmed',
  };

  state.bookings.unshift(newBooking);
  state.lastConfirmed = newBooking;
  state.bookingStep = 'select';
  state.appliedCoupon = null;
  state.couponMsg = '';
  state.splitUpiAmount = null;
  savePersisted();
  render();
}

function renderHeader() {
  const userPhoto = state.user ? getSavedProfile(state.user.mobile).photo || '' : '';
  return `
    <header class="site-header">
      <div class="header-inner">
        <button type="button" class="brand" data-action="nav" data-page="home">
          <div class="brand-logo"><img src="${BRAND_LOGO_URL}" alt="${esc(SITE_CONTACT.brandName)} logo" /></div>
          <div><h1>${esc(SITE_CONTACT.brandName)}</h1><p>${esc(SITE_CONTACT.tagline)}</p></div>
        </button>
        <nav class="nav-links ${state.mobileNavOpen ? 'is-open' : ''}" aria-label="Main navigation">
          <button type="button" class="nav-link ${state.page === 'home' ? 'active' : ''}" data-action="nav" data-page="home">Home</button>
          <button type="button" class="nav-link ${state.page === 'book' ? 'active' : ''}" data-action="nav" data-page="book">Book a slot</button>
          <button type="button" class="nav-link ${state.page === 'tournaments' ? 'active' : ''}" data-action="nav" data-page="tournaments">Tournaments</button>
          ${!state.ownerLoggedIn ? `<button type="button" class="nav-link ${state.page === 'profile' ? 'active' : ''}" data-action="nav" data-page="profile">My profile</button>` : ''}
          ${state.ownerLoggedIn ? `<button type="button" class="nav-link ${state.page === 'admin' ? 'active' : ''}" data-action="nav" data-page="admin">Admin</button>` : ''}
          <button type="button" class="nav-link ${state.page === 'about' ? 'active' : ''}" data-action="nav" data-page="about">About</button>
          <button type="button" class="nav-link ${state.page === 'contact' ? 'active' : ''}" data-action="nav" data-page="contact">Contact</button>
        </nav>
        <div class="nav-actions">
          ${
            state.ownerLoggedIn
              ? `<button type="button" class="btn" style="display:inline-flex;align-items:center;gap:6px;" data-action="nav" data-page="admin" title="Admin Dashboard">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  ${esc(state.authConfig.ownerName || state.authConfig.ownerUsername)}
                </button>`
              : ''
          }
          ${
            state.user && !state.ownerLoggedIn
              ? `<button type="button" class="btn" style="display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;padding:0;border-radius:50%;overflow:hidden;" data-action="nav" data-page="profile" title="My profile" aria-label="My profile">
                  ${
                    userPhoto
                      ? `<img src="${esc(userPhoto)}" alt="Player profile photo" style="width:100%;height:100%;object-fit:cover;display:block;" />`
                      : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
                  }
                </button>`
              : !state.ownerLoggedIn
              ? `<button type="button" class="btn" data-action="open-auth">Sign in</button>`
              : ''
          }
          <button class="btn mobile-nav-toggle" type="button" data-action="toggle-mobile-nav" aria-label="Toggle navigation menu" aria-expanded="${state.mobileNavOpen ? 'true' : 'false'}">
            ${
              state.mobileNavOpen
                ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`
                : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`
            }
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderAuthModal() {
  if (!state.authModalOpen) return '';
  let bodyHtml = '';
  if (state.authRoleTab === 'owner') {
    bodyHtml = `
      <form id="owner-login-form" style="display:flex;flex-direction:column;gap:12px;">
        <label class="field">Admin Username<input type="text" name="username" value="${esc(state.pendingMobile || state.authConfig.ownerUsername)}" placeholder="admin" required /></label>
        <label class="field">Password<input type="password" name="password" placeholder="Enter password" required /></label>
        ${state.authError ? `<div style="color:var(--danger);font-size:12px;">${esc(state.authError)}</div>` : ''}
        <button class="btn-lime" style="width:100%;padding:11px;" type="submit">Sign In</button>
        <button type="button" class="btn" data-action="auth-tab" data-role="customer">Back to Customer Login</button>
      </form>`;
  } else if (state.authMethod === 'pin') {
    bodyHtml = `
      <form id="pin-login-form" style="display:flex;flex-direction:column;gap:12px;">
        <label class="field">10-digit Mobile<input type="text" name="mobile" placeholder="9876543210" value="${esc(state.pendingMobile)}" required /></label>
        <label class="field">4-digit PIN<input type="password" name="pin" placeholder="Enter PIN" required /></label>
        ${state.authError ? `<div style="color:var(--danger);font-size:12px;">${esc(state.authError)}</div>` : ''}
        <button class="btn-lime" style="width:100%;padding:11px;" type="submit">Sign In with PIN</button>
        <button type="button" class="btn" data-action="auth-method" data-method="otp">Use OTP Instead</button>
      </form>`;
  } else if (state.authStep === 'mobile') {
    bodyHtml = `
      <form id="otp-send-form" style="display:flex;flex-direction:column;gap:12px;">
        <label class="field">Your Name<input type="text" name="name" placeholder="e.g. Arjun K" value="${esc(state.pendingName)}" /></label>
        <label class="field">10-digit Mobile<input type="text" name="mobile" placeholder="9876543210" value="${esc(state.pendingMobile)}" required /></label>
        ${state.authError ? `<div style="color:var(--danger);font-size:12px;">${esc(state.authError)}</div>` : ''}
        <button class="btn-lime" style="width:100%;padding:11px;" type="submit">Send OTP</button>
        <button type="button" class="btn" data-action="auth-method" data-method="pin">Sign In with PIN</button>
      </form>`;
  } else {
    bodyHtml = `
      <form id="otp-verify-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="status-line" style="margin:0;">
          Demo SMS to <strong>+91 ${esc(state.pendingMobile)}</strong>: Your OTP is <strong style="font-size:15px;">${esc(state.generatedOtp)}</strong>
        </div>
        <label class="field">Enter 4-digit OTP<input type="text" name="otp" maxlength="4" placeholder="Enter OTP" required /></label>
        ${state.authError ? `<div style="color:var(--danger);font-size:12px;">${esc(state.authError)}</div>` : ''}
        <button class="btn-lime" style="width:100%;padding:11px;" type="submit">Verify & Continue</button>
        <div class="grid-2">
          <button type="button" class="btn" data-action="resend-otp">Resend OTP</button>
          <button type="button" class="btn" data-action="auth-method" data-method="otp">Change Number</button>
        </div>
      </form>`;
  }

  return `
    <div class="modal-backdrop">
      <div class="modal">
        <div class="row-between" style="margin-bottom:14px;">
          <strong style="font-size:16px;">${state.authRoleTab === 'owner' ? 'Admin Sign In' : 'Sign In'}</strong>
          <button class="btn" data-action="close-auth">Close</button>
        </div>
        ${bodyHtml}
      </div>
    </div>
  `;
}

const PAGE_TITLES = {
  about: 'About Us',
  book: 'Book a Slot',
  tournaments: 'Tournaments',
  profile: 'My Profile',
  admin: 'Admin',
  contact: 'Contact Us',
  terms: 'Terms & Conditions',
  privacy: 'Privacy Policy',
  refund: 'Refund Policy',
};

function renderPageBanner() {
  if (state.page === 'home') return '';
  const title = PAGE_TITLES[state.page] || '';
  return `
    <div class="page-banner">
      <div class="container">
        <h2 class="page-title" style="color:#ffffff;margin-bottom:4px;">${esc(title)}</h2>
        <div style="font-size:13px;color:#cbd5e1;">
          <span data-action="nav" data-page="home" style="cursor:pointer;color:var(--lime);font-weight:600;">Home</span>
          <span style="margin:0 6px;">&gt;</span>
          <span>${esc(title)}</span>
        </div>
      </div>
    </div>
  `;
}

let cricketTransitionTimer = null;
let lastAnimationIndex = -1;

const SPORT_ANIMATIONS = [
  {
    badge: 'Batting',
    svg: `
      <rect x="12" y="96" width="256" height="8" rx="4" fill="#14532d" />
      <rect x="34" y="96" width="212" height="4" rx="2" fill="#22c55e" opacity="0.55" />
      <g>
        <rect x="224" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect x="233" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect x="242" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect x="223" y="50" width="10" height="3.5" rx="1.5" fill="#f59e0b" />
        <rect x="236" y="50" width="10" height="3.5" rx="1.5" fill="#f59e0b" />
      </g>
      <g class="cricket-bat-drive">
        <rect x="176" y="24" width="6" height="22" rx="3" fill="#a3e635" />
        <rect x="172" y="44" width="14" height="44" rx="5" fill="#f59e0b" />
        <line x1="179" y1="48" x2="179" y2="82" stroke="#fef3c7" stroke-width="1.5" opacity="0.7" />
      </g>
      <g class="cricket-burst">
        <line x1="168" y1="74" x2="154" y2="62" stroke="#a3e635" stroke-width="2.5" stroke-linecap="round" />
        <line x1="166" y1="80" x2="148" y2="80" stroke="#a3e635" stroke-width="2.5" stroke-linecap="round" />
        <line x1="170" y1="86" x2="156" y2="96" stroke="#a3e635" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <g class="cricket-ball-spin">
        <circle cx="0" cy="0" r="8" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2" />
        <path d="M-4 -6.5 Q0 0 -4 6.5" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none" />
        <path d="M4 -6.5 Q0 0 4 6.5" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none" />
      </g>`,
  },
  {
    badge: 'Bowling',
    svg: `
      <rect x="12" y="96" width="256" height="8" rx="4" fill="#14532d" />
      <rect x="34" y="96" width="212" height="4" rx="2" fill="#22c55e" opacity="0.55" />
      <line x1="196" y1="96" x2="254" y2="96" stroke="#ffffff" stroke-width="2" opacity="0.75" />
      <g>
        <rect class="stump-left" x="218" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect x="228" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect class="stump-right" x="238" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect class="bail-left" x="217" y="50" width="10" height="3.5" rx="1.5" fill="#f59e0b" />
        <rect class="bail-right" x="232" y="50" width="10" height="3.5" rx="1.5" fill="#f59e0b" />
      </g>
      <g class="bowl-yorker">
        <circle cx="0" cy="0" r="8" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2" />
        <path d="M-4 -6.5 Q0 0 -4 6.5" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none" />
        <path d="M4 -6.5 Q0 0 4 6.5" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none" />
      </g>`,
  },
  {
    badge: 'Keeping',
    svg: `
      <rect x="12" y="96" width="256" height="8" rx="4" fill="#14532d" />
      <rect x="34" y="96" width="212" height="4" rx="2" fill="#22c55e" opacity="0.55" />
      <g opacity="0.85">
        <rect x="116" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect x="125" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect x="134" y="54" width="4" height="42" rx="2" fill="#fef08a" />
        <rect x="115" y="50" width="10" height="3.5" rx="1.5" fill="#f59e0b" />
        <rect x="128" y="50" width="10" height="3.5" rx="1.5" fill="#f59e0b" />
      </g>
      <g class="keeper-gloves">
        <rect x="0" y="0" width="22" height="24" rx="7" fill="#a3e635" stroke="#ffffff" stroke-width="2" />
        <path d="M5 9 H17 M5 15 H17" stroke="#0f172a" stroke-width="2" stroke-linecap="round" />
      </g>
      <g class="keeper-ball">
        <circle cx="0" cy="0" r="7.5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2" />
        <path d="M-3.5 -6 Q0 0 -3.5 6" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none" />
      </g>`,
  },
  {
    badge: 'Fielding',
    svg: `
      <rect x="12" y="96" width="256" height="8" rx="4" fill="#14532d" />
      <rect x="34" y="96" width="212" height="4" rx="2" fill="#22c55e" opacity="0.55" />
      <rect x="234" y="88" width="10" height="14" rx="5" fill="#a3e635" />
      <line x1="239" y1="74" x2="239" y2="88" stroke="#a3e635" stroke-width="2" stroke-dasharray="3 2" />
      <g class="fielder-dive">
        <rect x="0" y="0" width="24" height="14" rx="7" fill="#ffffff" stroke="#a3e635" stroke-width="2" />
        <circle cx="18" cy="7" r="4" fill="#a3e635" />
      </g>
      <g class="fielding-ball">
        <circle cx="0" cy="0" r="7.5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2" />
        <path d="M-3.5 -6 Q0 0 -3.5 6" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none" />
      </g>`,
  },
  {
    badge: 'Football',
    svg: `
      <rect x="12" y="96" width="256" height="8" rx="4" fill="#14532d" />
      <rect x="34" y="96" width="212" height="4" rx="2" fill="#22c55e" opacity="0.55" />
      <g class="goal-net">
        <path d="M208 96 V40 H252 V96" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        <path d="M214 40 V96 M224 40 V96 M234 40 V96 M244 40 V96 M208 54 H252 M208 68 H252 M208 82 H252" stroke="#cbd5e1" stroke-width="1.2" opacity="0.5" />
      </g>
      <g class="soccer-kick">
        <circle cx="0" cy="0" r="9.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />
        <polygon points="0,-4 3.8,-1.2 2.4,3.2 -2.4,3.2 -3.8,-1.2" fill="#0f172a" />
        <path d="M0,-4 V-9 M3.8,-1.2 L8.5,-3 M2.4,3.2 L5.5,7.5 M-2.4,3.2 L-5.5,7.5 M-3.8,-1.2 L-8.5,-3" stroke="#0f172a" stroke-width="1.2" />
      </g>`,
  },
  {
    badge: 'Football Kickoff',
    svg: `
      <rect x="12" y="96" width="256" height="8" rx="4" fill="#14532d" />
      <rect x="34" y="96" width="212" height="4" rx="2" fill="#22c55e" opacity="0.55" />
      <ellipse cx="140" cy="98" rx="34" ry="4" stroke="#ffffff" stroke-width="1.4" opacity="0.55" fill="none" />
      <g class="soccer-dribble">
        <circle cx="0" cy="0" r="9.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />
        <polygon points="0,-4 3.8,-1.2 2.4,3.2 -2.4,3.2 -3.8,-1.2" fill="#0f172a" />
        <path d="M0,-4 V-9 M3.8,-1.2 L8.5,-3 M2.4,3.2 L5.5,7.5 M-2.4,3.2 L-5.5,7.5 M-3.8,-1.2 L-8.5,-3" stroke="#0f172a" stroke-width="1.2" />
      </g>`,
  },
];

function getRandomPageAnimation() {
  let idx = Math.floor(Math.random() * SPORT_ANIMATIONS.length);
  if (SPORT_ANIMATIONS.length > 1 && idx === lastAnimationIndex) {
    idx = (idx + 1 + Math.floor(Math.random() * (SPORT_ANIMATIONS.length - 1))) % SPORT_ANIMATIONS.length;
  }
  lastAnimationIndex = idx;
  return SPORT_ANIMATIONS[idx];
}

function playCricketTransition(pageKey) {
  const prev = document.getElementById('cricket-transition');
  if (prev) prev.remove();
  clearTimeout(cricketTransitionTimer);

  const label = PAGE_TITLES[pageKey] || 'Home';
  const scene = getRandomPageAnimation();
  const overlay = document.createElement('div');
  overlay.id = 'cricket-transition';
  overlay.className = 'cricket-transition';
  overlay.innerHTML = `
    <div class="cricket-stage">
      <div class="stadium-glow"></div>
      <svg class="cricket-svg" viewBox="0 0 280 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${scene.svg}
      </svg>
      <div class="cricket-caption">
        <span class="cricket-badge">${esc(scene.badge)}</span>
        <span>${esc(label)}</span>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  cricketTransitionTimer = setTimeout(() => {
    overlay.classList.add('is-leaving');
    cricketTransitionTimer = setTimeout(() => {
      overlay.remove();
    }, 180);
  }, 660);
}

export function render() {
  const showReactAdmin =
    state.page === 'admin' && (!state.authConfig.requireOwnerLogin || state.ownerLoggedIn);

  if (showReactAdmin) {
    document.getElementById('app').innerHTML = `<div id="admin-react-root"></div>${renderAuthModal()}`;
    mountAdminDashboard(document.getElementById('admin-react-root'), {
      initialAdminName: state.authConfig.ownerName || state.authConfig.ownerUsername || 'Admin',
      initialTournaments: state.tournaments,
      initialTeams: state.teams,
      onUpdateAdminName: (nextName) => {
        state.authConfig.ownerName = nextName;
        savePersisted();
      },
      onUpdateTournaments: (nextTournaments) => {
        state.tournaments = nextTournaments;
        savePersisted();
      },
      onBackToSite: () => {
        unmountAdminDashboard();
        state.page = 'home';
        render();
      },
      onLogout: () => {
        unmountAdminDashboard();
        state.ownerLoggedIn = false;
        state.page = 'home';
        savePersisted();
        render();
      },
    });
    return;
  }

  unmountAdminDashboard();

  const themeCls = 'theme-dark';
  const minTurfPrice = state.turfs.length
    ? Math.min(...state.turfs.map((t) => Number(t.basePrice || 500)))
    : 500;
  const pageHtml =
    state.page === 'home'
      ? renderHomePage()
      : state.page === 'about'
      ? renderAboutPage()
      : state.page === 'book'
      ? renderBookingPage()
      : state.page === 'tournaments'
      ? renderTournamentsPage()
      : state.page === 'profile'
      ? renderProfilePage()
      : state.page === 'admin'
      ? renderAdminPage()
      : state.page === 'terms'
      ? renderTermsPage()
      : state.page === 'privacy'
      ? renderPrivacyPage()
      : state.page === 'refund'
      ? renderRefundPage()
      : renderContactPage();

  const showMobileStickyBook = state.page !== 'book' && state.page !== 'admin';

  document.getElementById('app').innerHTML = `
    <div class="app-shell ${themeCls} ${showMobileStickyBook ? 'has-mobile-cta' : ''}">
      ${renderHeader()}
      ${renderPageBanner()}
      <main class="page-enter">${pageHtml}</main>
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                <div class="brand-logo" style="width:36px;height:36px;"><img src="${BRAND_LOGO_URL}" alt="" /></div>
                <strong style="color:#ffffff;font-size:15px;">${esc(SITE_CONTACT.brandName)}</strong>
              </div>
              <p class="footer-note">${esc(SITE_CONTACT.address)}</p>
              <p class="footer-note" style="margin-top:4px;">${esc(SITE_CONTACT.openingHours)}</p>
            </div>

            <div class="footer-col">
              <div class="footer-heading">Contact</div>
              <div class="footer-stack">
                <a class="footer-link" href="${esc(SITE_CONTACT.phoneHref)}">${esc(SITE_CONTACT.phoneDisplay)}</a>
                <a class="footer-link" href="mailto:${esc(SITE_CONTACT.email)}">${esc(SITE_CONTACT.email)}</a>
                <a class="footer-link" href="${esc(SITE_CONTACT.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram ${esc(SITE_CONTACT.instagramHandle)}</a>
              </div>
            </div>

            <div class="footer-col">
              <div class="footer-heading">Play &amp; policies</div>
              <div class="footer-links">
                <button type="button" class="footer-link" data-action="nav" data-page="book">Book a slot</button>
                <button type="button" class="footer-link" data-action="nav" data-page="tournaments">Tournaments</button>
                <button type="button" class="footer-link" data-action="nav" data-page="terms">Terms</button>
                <button type="button" class="footer-link" data-action="nav" data-page="privacy">Privacy</button>
                <button type="button" class="footer-link" data-action="nav" data-page="refund">Refund policy</button>
                <button type="button" class="footer-link" data-action="${state.ownerLoggedIn ? 'nav' : 'open-admin-auth'}" data-page="admin">${state.ownerLoggedIn ? 'Admin portal' : 'Staff login'}</button>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} ${esc(SITE_CONTACT.copyrightText)}. All rights reserved.</span>
          </div>
        </div>
      </footer>
      ${
        showMobileStickyBook
          ? `<div class="mobile-sticky-cta" role="region" aria-label="Quick booking bar">
              <div>
                <div style="font-size:11px;color:#94a3b8;">Instant slot lock</div>
                <strong style="font-size:14px;color:#ffffff;">From ₹${minTurfPrice}/hr</strong>
              </div>
              <button type="button" class="btn-lime btn-icon-row" data-action="nav" data-page="book">
                <span>Book a slot</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </button>
            </div>`
          : ''
      }
      ${renderAuthModal()}
    </div>
  `;
}

function readCompressedImage(file, cb) {
  const reader = new FileReader();
  reader.onload = () => {
    const raw = String(reader.result || '');
    const img = new Image();
    img.onload = () => {
      const maxW = 960;
      const scale = img.width > maxW ? maxW / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) { cb(raw); return; }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      cb(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => cb(raw);
    img.src = raw;
  };
  reader.readAsDataURL(file);
}

function sendJoinRequest(team) {
  if (!state.user) return;
  if (team.members.some((m) => m.mobile === state.user.mobile)) {
    state.teamMsg = `You are already a member of ${team.name}.`;
    return;
  }
  if (team.requests.some((r) => r.mobile === state.user.mobile)) {
    state.teamMsg = `Join request already sent to ${team.name}. Waiting for captain acceptance.`;
    return;
  }
  const extra = state.customerProfiles[state.user.mobile] || {};
  team.requests.push({
    id: `REQ-${Date.now()}`,
    mobile: state.user.mobile,
    name: state.user.name,
    position: extra.position || 'Player',
  });
  state.pendingInviteCode = '';
  state.teamMsg = `Join request sent to ${team.name}! Waiting for captain ${team.captainName} to accept.`;
  savePersisted();
}

document.addEventListener('click', (e) => {
  if (e.target.classList?.contains('modal-backdrop') && state.authModalOpen) {
    state.authModalOpen = false;
    state.generatedOtp = '';
    state.authError = '';
    render();
    return;
  }
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'toggle-mobile-nav') {
    state.mobileNavOpen = !state.mobileNavOpen;
    render();
    return;
  }

  if (action === 'hero-sport') {
    state.heroSport = btn.dataset.sport || 'Football';
    render();
    return;
  }
  if (action === 'hero-date') {
    state.heroDate = btn.dataset.date || todayISO();
    render();
    return;
  }
  if (action === 'hero-hour') {
    state.heroHour = Number(btn.dataset.hour || 18);
    render();
    return;
  }
  if (action === 'hero-check-slots') {
    const sport = state.heroSport || 'Football';
    const matchingTurf =
      state.turfs.find((t) => (t.sports || []).includes(sport)) || state.turfs[0];
    const startHour = Number(state.heroHour || 18);
    const openHr = Number(matchingTurf?.openHour ?? 6);
    const closeHr = Number(matchingTurf?.closeHour ?? 23);
    const clampedStart = Math.max(openHr, Math.min(closeHr - 1, startHour));
    state.selectedSport = sport;
    state.selectedTurfId = matchingTurf?.id || state.selectedTurfId;
    state.selectedDate = state.heroDate || todayISO();
    state.selectedStartMin = clampedStart * 60;
    state.selectedEndMin = Math.min(closeHr * 60, (clampedStart + 1) * 60);
    state.splitUpiAmount = null;
    state.bookingStep = 'select';
    state.mobileNavOpen = false;
    state.page = 'book';
    const nextUrl = `${window.location.pathname}?sport=${encodeURIComponent(sport)}&date=${encodeURIComponent(state.selectedDate)}&hour=${clampedStart}`;
    window.history.replaceState(null, '', nextUrl);
    render();
    playCricketTransition('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (action === 'toggle-faq') {
    const idx = Number(btn.dataset.index);
    state.openFaqIndex = state.openFaqIndex === idx ? -1 : idx;
    render();
    return;
  }

  if (action === 'nav') {
    const nextPage = btn.dataset.page;
    const changed = nextPage !== state.page;
    state.page = nextPage;
    state.mobileNavOpen = false;
    state.bookingStep = 'select';
    state.profileMsg = ''; state.loginSettingsMsg = ''; state.teamMsg = ''; state.ownerMsg = ''; state.contactMsg = ''; state.authError = ''; state.settlingBookingId = null;
    if (nextPage === 'home' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    render();
    if (changed) playCricketTransition(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'book-turf') {
    const changed = state.page !== 'book';
    state.page = 'book'; state.mobileNavOpen = false; state.bookingStep = 'select'; state.selectedSport = btn.dataset.sport; state.selectedTurfId = btn.dataset.turf; state.splitUpiAmount = null;
    render();
    if (changed) playCricketTransition('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'booking-step') {
    state.bookingStep = btn.dataset.step === 'checkout' ? 'checkout' : 'select';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'pick-sport') {
    const sport = btn.dataset.sport;
    state.selectedSport = sport;
    const currentTurf = getActiveTurf();
    if (!currentTurf?.sports?.includes(sport)) {
      const nextTurf = state.turfs.find((t) => t.sports.includes(sport));
      if (nextTurf) state.selectedTurfId = nextTurf.id;
    }
    state.splitUpiAmount = null;
    render();
  } else if (action === 'pick-turf') {
    const nextTurf = state.turfs.find((t) => t.id === btn.dataset.turf);
    if (nextTurf) {
      state.selectedTurfId = nextTurf.id;
      const openMin = Number(nextTurf.openHour) * 60;
      const closeMin = Number(nextTurf.closeHour) * 60;
      if (state.selectedStartMin < openMin || state.selectedEndMin > closeMin) {
        state.selectedStartMin = Math.max(openMin, Math.min(closeMin - 60, state.selectedStartMin));
        const dur = state.bookingDurationMins || 60;
        state.selectedEndMin = Math.min(closeMin, state.selectedStartMin + dur);
      }
      state.splitUpiAmount = null;
      render();
    }
  } else if (action === 'pick-book-date') {
    state.selectedDate = btn.dataset.date || todayISO();
    state.splitUpiAmount = null;
    render();
  } else if (action === 'pick-duration') {
    const mins = Number(btn.dataset.mins || 60);
    const turf = getActiveTurf();
    state.bookingDurationMins = mins;
    state.slotPickStep = 'start';
    state.selectedEndMin = Math.min(Number(turf.closeHour) * 60, state.selectedStartMin + mins);
    state.splitUpiAmount = null;
    render();
  } else if (action === 'pick-slot-min') {
    const clickedMin = Number(btn.dataset.min);
    const turf = getActiveTurf();
    const closeMin = Number(turf.closeHour) * 60;
    if (state.slotPickStep === 'end' && clickedMin > state.selectedStartMin) {
      state.selectedEndMin = Math.min(closeMin, clickedMin + 60);
      state.bookingDurationMins = state.selectedEndMin - state.selectedStartMin;
      state.slotPickStep = 'start';
    } else if (state.slotPickStep === 'end' && clickedMin === state.selectedStartMin) {
      state.selectedEndMin = Math.min(closeMin, clickedMin + 60);
      state.bookingDurationMins = 60;
      state.slotPickStep = 'start';
    } else {
      state.selectedStartMin = clickedMin;
      state.selectedEndMin = Math.min(closeMin, clickedMin + 60);
      state.slotPickStep = 'end';
    }
    state.splitUpiAmount = null;
    render();
  } else if (action === 'pick-window') { state.selectedStartMin = Number(btn.dataset.start); state.selectedEndMin = Number(btn.dataset.end); state.splitUpiAmount = null; render();
  } else if (action === 'random-slot') {
    const turf = getActiveTurf();
    const d = new Date(); d.setDate(d.getDate() + Math.floor(Math.random() * 14));
    state.selectedDate = formatDateISO(d);
    const openMin = turf.openHour * 60; const closeMin = turf.closeHour * 60;
    const startMin = openMin + Math.floor(Math.random() * ((closeMin - 60 - openMin) / 15)) * 15;
    state.selectedStartMin = startMin; state.selectedEndMin = Math.min(closeMin, startMin + 60 + Math.floor(Math.random() * 9) * 30); state.splitUpiAmount = null;
    render();
  } else if (action === 'pay-mode') { state.payMode = btn.dataset.mode; render();
  } else if (action === 'pay-method') { state.paymentMethod = btn.dataset.method; state.splitUpiAmount = null; render();
  } else if (action === 'apply-coupon') {
    const code = (document.getElementById('coupon-input')?.value || '').trim().toUpperCase();
    const match = state.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    state.appliedCoupon = match || null; state.couponMsg = match ? `Applied ${match.code}.` : 'Invalid coupon code.'; state.splitUpiAmount = null;
    render();
  } else if (action === 'remove-coupon') {
    state.appliedCoupon = null; state.couponMsg = ''; state.splitUpiAmount = null; render();
  } else if (action === 'confirm-pay') {
    if (!state.user) { state.authModalOpen = true; state.authRoleTab = 'customer'; state.authMethod = 'otp'; state.authStep = 'mobile'; state.generatedOtp = ''; state.authError = ''; render(); }
    else completeBooking(state.user);
  } else if (action === 'dismiss-confirm') { state.lastConfirmed = null; render();
  } else if (action === 'open-auth') { state.mobileNavOpen = false; state.authModalOpen = true; state.authRoleTab = 'customer'; state.authMethod = 'otp'; state.authStep = 'mobile'; state.generatedOtp = ''; state.authError = ''; render();
  } else if (action === 'open-admin-auth') { state.mobileNavOpen = false; state.authModalOpen = true; state.authRoleTab = 'owner'; state.authError = ''; render();
  } else if (action === 'auth-tab') { state.authRoleTab = btn.dataset.role; state.authError = ''; render();
  } else if (action === 'auth-method') { state.authMethod = btn.dataset.method; state.authStep = 'mobile'; state.generatedOtp = ''; state.authError = ''; render();
  } else if (action === 'resend-otp') { state.generatedOtp = generateOtp(); state.authError = ''; render();
  } else if (action === 'close-auth') { state.authModalOpen = false; state.generatedOtp = ''; state.authError = ''; render();
  } else if (action === 'logout') { state.user = null; state.teamMsg = ''; state.teamSetupMode = ''; savePersisted(); render();
  } else if (action === 'team-setup-mode') { state.teamSetupMode = btn.dataset.mode || ''; state.teamMsg = ''; render();
  } else if (action === 'owner-logout') { state.ownerLoggedIn = false; state.adminTab = 'bookings'; state.ownerMsg = ''; state.settlingBookingId = null; if (state.page === 'admin') state.page = 'home'; savePersisted(); render();
  } else if (action === 'admin-tab') { state.adminTab = btn.dataset.tab; state.ownerMsg = ''; render();
  } else if (action === 'profile-tab') { state.profileTab = btn.dataset.tab; render();
  } else if (action === 'tournament-tab') { state.tournamentTab = btn.dataset.tab; render();
  } else if (action === 'pick-tournament') { state.selectedTournamentId = btn.dataset.id; render();
  } else if (action === 'filter-bookings') { state.bookingFilter = btn.dataset.filter; render();
  } else if (action === 'download-invoice') {
    const b = state.bookings.find((x) => x.id === btn.dataset.id);
    if (b) downloadInvoice(b);
  } else if (action === 'download-terms') { downloadTerms();
  } else if (action === 'remove-photo') {
    if (!state.user) return;
    state.customerProfiles[state.user.mobile] = { ...(state.customerProfiles[state.user.mobile] || {}), photo: '' };
    savePersisted(); render();
  } else if (action === 'request-join-team') {
    const team = state.teams.find((t) => t.id === btn.dataset.id);
    if (team) { sendJoinRequest(team); render(); }
  } else if (action === 'dismiss-invite') { state.pendingInviteCode = ''; render();
  } else if (action === 'copy-invite') {
    const input = document.getElementById('team-invite-link-input');
    if (input) { navigator.clipboard?.writeText(input.value); state.teamMsg = 'Invite link copied.'; render(); }
  } else if (action === 'demo-team-request') {
    const myTeam = getUserTeam(state.user?.mobile);
    if (myTeam) {
      myTeam.requests.push({ id: `REQ-${Date.now()}`, mobile: `98${Math.floor(10000000 + Math.random() * 89999999)}`, name: `Player ${Math.floor(10 + Math.random() * 89)}`, position: 'Midfielder' });
      state.teamMsg = 'Test teammate join request added below. Click Accept or Decline.';
      savePersisted(); render();
    }
  } else if (action === 'accept-member') {
    const myTeam = getUserTeam(state.user?.mobile);
    if (!myTeam) return;
    const req = myTeam.requests.find((r) => r.id === btn.dataset.id);
    if (!req) return;
    myTeam.requests = myTeam.requests.filter((r) => r.id !== req.id);
    if (!myTeam.members.some((m) => m.mobile === req.mobile)) {
      myTeam.members.push({ mobile: req.mobile, name: req.name, position: req.position, role: 'Player' });
    }
    state.teamMsg = `Accepted ${req.name} into ${myTeam.name}.`;
    savePersisted(); render();
  } else if (action === 'decline-member') {
    const myTeam = getUserTeam(state.user?.mobile);
    if (!myTeam) return;
    myTeam.requests = myTeam.requests.filter((r) => r.id !== btn.dataset.id);
    state.teamMsg = 'Join request declined.';
    savePersisted(); render();
  } else if (action === 'remove-member') {
    const myTeam = getUserTeam(state.user?.mobile);
    if (!myTeam) return;
    myTeam.members = myTeam.members.filter((m) => m.mobile !== btn.dataset.mobile);
    savePersisted(); render();
  } else if (action === 'leave-team') {
    const myTeam = getUserTeam(state.user?.mobile);
    if (myTeam && state.user) { myTeam.members = myTeam.members.filter((m) => m.mobile !== state.user.mobile); savePersisted(); render(); }
  } else if (action === 'disband-team') {
    const myTeam = getUserTeam(state.user?.mobile);
    if (myTeam && state.user && myTeam.captainMobile === state.user.mobile && confirm(`Disband team "${myTeam.name}"?`)) {
      state.teams = state.teams.filter((t) => t.id !== myTeam.id);
      state.teamSetupMode = '';
      state.teamMsg = `Disbanded team "${myTeam.name}".`;
      savePersisted(); render();
    }
  } else if (action === 'register-my-team') {
    const trn = state.tournaments.find((t) => t.id === btn.dataset.id);
    const myTeam = getUserTeam(state.user?.mobile);
    if (!trn || !myTeam) return;
    trn.teams.push({
      id: `TT-${Date.now()}`,
      name: myTeam.name,
      captain: myTeam.captainName,
      players: myTeam.members.map((m) => ({ name: m.name, position: m.position })),
    });
    state.teamMsg = `Registered "${myTeam.name}" into ${trn.name}!`;
    savePersisted(); render();
  } else if (action === 'admin-filter-bookings') {
    state.adminBookingFilter = btn.dataset.filter;
    render();
  } else if (action === 'toggle-coupon') {
    const c = state.coupons.find((x) => x.code === btn.dataset.code);
    if (c) {
      c.active = !c.active;
      if (!c.active && state.appliedCoupon?.code === c.code) state.appliedCoupon = null;
      state.ownerMsg = `Coupon ${c.code} ${c.active ? 'activated' : 'paused'}.`;
      savePersisted(); render();
    }
  } else if (action === 'delete-coupon') {
    const code = btn.dataset.code;
    state.coupons = state.coupons.filter((x) => x.code !== code);
    if (state.appliedCoupon?.code === code) state.appliedCoupon = null;
    state.ownerMsg = `Deleted coupon ${code}.`;
    savePersisted(); render();
  } else if (action === 'delete-turf') {
    if (state.turfs.length <= 1) return;
    const id = btn.dataset.id;
    state.turfs = state.turfs.filter((t) => t.id !== id);
    if (state.selectedTurfId === id) state.selectedTurfId = state.turfs[0]?.id || '';
    state.ownerMsg = 'Turf removed.';
    savePersisted(); render();
  } else if (action === 'clear-new-turf-photo') {
    state.pendingNewTurfPhoto = '';
    render();
  } else if (action === 'toggle-inquiry-status') {
    const inq = (state.inquiries || []).find((x) => x.id === btn.dataset.id);
    if (inq) {
      inq.status = inq.status === 'Resolved' ? 'New' : 'Resolved';
      state.ownerMsg = `Inquiry from ${inq.name} marked as ${inq.status}.`;
      savePersisted(); render();
    }
  } else if (action === 'delete-inquiry') {
    state.inquiries = (state.inquiries || []).filter((x) => x.id !== btn.dataset.id);
    state.ownerMsg = 'Inquiry deleted.';
    savePersisted(); render();
  } else if (action === 'admin-add-existing-team') {
    const trn = state.tournaments.find((t) => t.id === btn.dataset.tid);
    const team = state.teams.find((tm) => tm.id === btn.dataset.teamid);
    if (!trn || !team) return;
    if (!trn.teams.some((t) => t.name.toLowerCase() === team.name.toLowerCase())) {
      trn.teams.push({
        id: `TT-${Date.now()}`,
        name: team.name,
        captain: team.captainName,
        players: team.members.map((m) => ({ name: m.name, position: m.position })),
      });
      state.ownerMsg = `Added team "${team.name}" to ${trn.name}.`;
      savePersisted(); render();
    }
  } else if (action === 'admin-delete-player-team') {
    const team = state.teams.find((t) => t.id === btn.dataset.teamid);
    if (!team || !confirm(`Delete team "${team.name}"?`)) return;
    state.teams = state.teams.filter((t) => t.id !== team.id);
    state.ownerMsg = `Deleted team "${team.name}".`;
    savePersisted(); render();
  } else if (action === 'admin-remove-team-member') {
    const team = state.teams.find((t) => t.id === btn.dataset.teamid);
    if (!team) return;
    team.members = team.members.filter((m) => m.mobile !== btn.dataset.mobile);
    state.ownerMsg = `Removed player from ${team.name}.`;
    savePersisted(); render();
  } else if (action === 'admin-delete-team') {
    const trn = state.tournaments.find((t) => t.id === btn.dataset.tid);
    if (trn) {
      trn.teams = trn.teams.filter((tm) => tm.id !== btn.dataset.teamid);
      state.ownerMsg = 'Team removed from tournament.';
      savePersisted(); render();
    }
  } else if (action === 'admin-delete-match') {
    const trn = state.tournaments.find((t) => t.id === btn.dataset.tid);
    if (trn) {
      trn.matches = trn.matches.filter((m) => m.id !== btn.dataset.mid);
      state.ownerMsg = 'Match deleted.';
      savePersisted(); render();
    }
  } else if (action === 'owner-approve-booking') {
    const b = state.bookings.find((x) => x.id === btn.dataset.id);
    if (!b) return;
    const turf = state.turfs.find((t) => t.id === b.turfId);
    const check = checkRangeAvailability(turf, b.date, b.startMin, b.endMin);
    if (check.status !== 'available') { alert(`Cannot accept ${b.id}: ${check.reason}`); return; }
    b.status = 'Confirmed'; b.paymentType = 'Cash at Turf (Approved)';
    state.ownerMsg = `Accepted Cash booking ${b.id}.`;
    savePersisted(); render();
  } else if (action === 'mark-paid') {
    const b = state.bookings.find((x) => x.id === btn.dataset.id);
    if (!b) return;
    const payMethod = btn.dataset.paymethod || 'Cash';
    const { total, bal, upiPaid, cashPaid } = getBookingBreakdown(b);
    b.upiPaid = payMethod === 'UPI' ? upiPaid + bal : upiPaid;
    b.cashPaid = payMethod === 'Cash' ? cashPaid + bal : cashPaid;
    b.paidAmount = total; b.balanceDue = 0;
    b.paymentType = b.upiPaid > 0 && b.cashPaid > 0 ? `Split (UPI ₹${b.upiPaid} + Cash ₹${b.cashPaid})` : `Full (${payMethod})`;
    state.settlingBookingId = null; state.ownerMsg = `Marked ${b.id} paid via ${payMethod}.`;
    savePersisted(); render();
  } else if (action === 'open-split-settle') { state.settlingBookingId = btn.dataset.id; render();
  } else if (action === 'close-split-settle') { state.settlingBookingId = null; render();
  } else if (action === 'owner-cancel-booking') {
    const b = state.bookings.find((x) => x.id === btn.dataset.id);
    if (!b) return;
    b.status = 'Cancelled'; state.settlingBookingId = null; state.ownerMsg = `Updated ${b.id} to Cancelled — slot freed.`;
    savePersisted(); render();
  } else if (action === 'owner-delete-booking') {
    const id = btn.dataset.id;
    if (!confirm(`Permanently delete booking ${id}?`)) return;
    state.bookings = state.bookings.filter((x) => x.id !== id);
    if (state.lastConfirmed?.id === id) state.lastConfirmed = null;
    state.ownerMsg = `Deleted booking ${id}.`;
    savePersisted(); render();
  } else if (action === 'cancel-booking') {
    const b = state.bookings.find((x) => x.id === btn.dataset.id);
    if (!b) return;
    if (b.status === 'Confirmed') {
      const h = Math.floor(b.startMin / 60); const m = b.startMin % 60;
      const hoursLeft = (new Date(`${b.date}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`).getTime() - Date.now()) / 3600000;
      if (hoursLeft < state.pricingRules.cancellationCutoffHours) {
        alert(`Cancellation allowed at least ${state.pricingRules.cancellationCutoffHours} hours before start time.`);
        return;
      }
    }
    b.status = 'Cancelled'; savePersisted(); render();
  } else if (action === 'unblock') { state.blocks = state.blocks.filter((x) => x.id !== btn.dataset.id); savePersisted(); render();
  } else if (action === 'reset-demo') {
    localStorage.removeItem(STORAGE_KEY);
    Object.assign(state, DEFAULT_DATA(), { page: 'home', bookingStep: 'select', teamSetupMode: '', profileTab: 'dashboard', tournamentTab: 'teams', adminTab: 'bookings', adminBookingFilter: 'all', adminBookingSearch: '', lastConfirmed: null, ownerMsg: '', teamMsg: '' });
    render();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.authModalOpen) {
    state.authModalOpen = false;
    state.generatedOtp = '';
    state.authError = '';
    render();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'split-upi-input') {
    const total = Number(e.target.dataset.total || 0);
    const upiVal = Math.min(total, Math.max(0, Math.round(Number(e.target.value || 0))));
    const cashVal = Math.max(0, total - upiVal);
    state.splitUpiAmount = upiVal;
    const inlineCash = document.getElementById('split-cash-inline');
    const balEl = document.getElementById('checkout-balance-val');
    const payNowEl = document.getElementById('checkout-paynow-val');
    const btnEl = document.getElementById('confirm-pay-btn');
    if (inlineCash) inlineCash.textContent = `₹${cashVal}`;
    if (balEl) balEl.textContent = `₹${cashVal}`;
    if (payNowEl) payNowEl.textContent = `₹${upiVal}`;
    if (btnEl) btnEl.textContent = state.user ? `Pay ₹${upiVal} via UPI & Lock` : `Sign In & Pay ₹${upiVal}`;
  } else if (e.target.form?.classList.contains('owner-split-settle-form') && (e.target.name === 'cashPart' || e.target.name === 'upiPart')) {
    const form = e.target.form;
    const maxVal = Number(form.cashPart.max || 0);
    const val = Math.min(maxVal, Math.max(0, Math.round(Number(e.target.value || 0))));
    if (e.target.name === 'cashPart') form.upiPart.value = String(maxVal - val);
    else form.cashPart.value = String(maxVal - val);
  } else if (e.target.id === 'admin-booking-search') {
    state.adminBookingSearch = e.target.value;
    const pos = e.target.selectionStart ?? state.adminBookingSearch.length;
    render();
    const el = document.getElementById('admin-booking-search');
    if (el) { el.focus(); el.setSelectionRange(pos, pos); }
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'turf-select') { state.selectedTurfId = e.target.value; state.splitUpiAmount = null; render(); }
  else if (e.target.id === 'hero-date-input') { state.heroDate = e.target.value || todayISO(); render(); }
  else if (e.target.id === 'date-input') { state.selectedDate = e.target.value; state.splitUpiAmount = null; render(); }
  else if (e.target.id === 'start-time-input') { state.selectedStartMin = inputValToMins(e.target.value); state.splitUpiAmount = null; render(); }
  else if (e.target.id === 'end-time-input') { state.selectedEndMin = inputValToMins(e.target.value); state.splitUpiAmount = null; render(); }
  else if (e.target.id === 'profile-photo-input' && e.target.files?.[0] && state.user) {
    readCompressedImage(e.target.files[0], (dataUrl) => {
      state.customerProfiles[state.user.mobile] = { ...(state.customerProfiles[state.user.mobile] || {}), photo: dataUrl };
      savePersisted(); render();
    });
  } else if (e.target.classList?.contains('admin-turf-photo-input') && e.target.files?.[0]) {
    const turf = state.turfs.find((t) => t.id === e.target.dataset.id);
    if (!turf) return;
    readCompressedImage(e.target.files[0], (dataUrl) => {
      turf.image = dataUrl;
      state.ownerMsg = `Updated photo for ${turf.name}.`;
      savePersisted(); render();
    });
  } else if (e.target.id === 'admin-new-turf-photo-input' && e.target.files?.[0]) {
    readCompressedImage(e.target.files[0], (dataUrl) => {
      state.pendingNewTurfPhoto = dataUrl;
      render();
    });
  }
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;

  if (form.classList.contains('owner-split-settle-form')) {
    const b = state.bookings.find((x) => x.id === form.dataset.id);
    if (!b) return;
    const { total, bal, upiPaid, cashPaid } = getBookingBreakdown(b);
    const cashPart = Math.max(0, Math.round(Number(form.cashPart.value || 0)));
    const upiPart = Math.max(0, Math.round(Number(form.upiPart.value || 0)));
    if (cashPart + upiPart !== bal) { alert(`Cash + UPI must equal ₹${bal}.`); return; }
    b.cashPaid = cashPaid + cashPart; b.upiPaid = upiPaid + upiPart; b.paidAmount = total; b.balanceDue = 0;
    b.paymentType = `Split (UPI ₹${b.upiPaid} + Cash ₹${b.cashPaid})`;
    state.settlingBookingId = null; state.ownerMsg = `Settled ${b.id}: Cash ₹${cashPart} + UPI ₹${upiPart}.`;
    savePersisted(); render();
  } else if (form.id === 'otp-send-form') {
    const mobile = form.mobile.value.trim(); const name = form.name.value.trim();
    if (mobile === state.authConfig.ownerUsername) {
      state.pendingMobile = mobile; state.authRoleTab = 'owner'; state.authError = ''; render(); return;
    }
    if (!/^\d{10}$/.test(mobile)) { state.authError = 'Enter a valid 10-digit mobile number.'; render(); return; }
    state.pendingMobile = mobile; state.pendingName = name; state.generatedOtp = generateOtp(); state.authError = ''; state.authStep = 'otp';
    render();
  } else if (form.id === 'otp-verify-form') {
    if (!state.generatedOtp || form.otp.value.trim() !== state.generatedOtp) { state.authError = 'Invalid OTP. Check the generated OTP above.'; render(); return; }
    const saved = getSavedProfile(state.pendingMobile);
    state.user = {
      mobile: state.pendingMobile,
      name: state.pendingName || saved.name || `Player ${state.pendingMobile.slice(-4)}`,
      email: saved.email || '',
    };
    state.ownerLoggedIn = false; state.authModalOpen = false; state.authStep = 'mobile'; state.generatedOtp = ''; state.authError = '';
    savePersisted();
    if (state.page === 'book') completeBooking(state.user); else render();
  } else if (form.id === 'pin-login-form') {
    const mobile = form.mobile.value.trim(); const pin = form.pin.value.trim();
    if (mobile === state.authConfig.ownerUsername && pin === state.authConfig.ownerPassword) {
      state.ownerLoggedIn = true; state.user = null; state.authModalOpen = false; state.authError = ''; state.page = 'admin';
      savePersisted(); render(); return;
    }
    const expectedPin = state.customerPins[mobile];
    if (!expectedPin || pin !== expectedPin) { state.authError = expectedPin ? 'Incorrect PIN.' : 'No PIN set yet. Use OTP first.'; render(); return; }
    const saved = getSavedProfile(mobile);
    state.user = { mobile, name: saved.name || `Player ${mobile.slice(-4)}`, email: saved.email || '' };
    state.ownerLoggedIn = false; state.authModalOpen = false; state.authError = '';
    savePersisted();
    if (state.page === 'book') completeBooking(state.user); else render();
  } else if (form.id === 'owner-login-form') {
    if (form.username.value.trim() !== state.authConfig.ownerUsername || form.password.value !== state.authConfig.ownerPassword) {
      state.authError = 'Invalid admin credentials.'; render(); return;
    }
    state.ownerLoggedIn = true; state.user = null; state.authModalOpen = false; state.authError = ''; state.page = 'admin';
    savePersisted(); render();
  } else if (form.id === 'owner-login-settings-form') {
    state.authConfig.ownerName = form.ownerName?.value.trim() || state.authConfig.ownerName || 'Admin';
    state.authConfig.ownerUsername = form.ownerUsername.value.trim() || state.authConfig.ownerUsername;
    state.authConfig.ownerPassword = form.ownerPassword.value || state.authConfig.ownerPassword;
    state.authConfig.requireOwnerLogin = form.requireOwnerLogin.checked;
    state.ownerMsg = 'Admin settings saved.'; savePersisted(); render();
  } else if (form.id === 'customer-login-settings-form' && state.user) {
    const newMobile = form.mobile.value.trim(); const newPin = form.pin.value.trim();
    if (!/^\d{10}$/.test(newMobile)) { state.loginSettingsMsg = 'Enter a valid 10-digit mobile.'; render(); return; }
    if (newPin && !/^\d{4}$/.test(newPin)) { state.loginSettingsMsg = 'PIN must be 4 digits.'; render(); return; }
    const oldMobile = state.user.mobile;
    if (oldMobile !== newMobile) {
      state.bookings.forEach((b) => { if (b.mobile === oldMobile) b.mobile = newMobile; });
      if (state.customerProfiles[oldMobile]) {
        state.customerProfiles[newMobile] = state.customerProfiles[oldMobile];
        delete state.customerProfiles[oldMobile];
      }
      if (state.customerPins[oldMobile]) {
        state.customerPins[newMobile] = state.customerPins[oldMobile];
        delete state.customerPins[oldMobile];
      }
      state.teams.forEach((t) => {
        if (t.captainMobile === oldMobile) t.captainMobile = newMobile;
        t.members.forEach((m) => { if (m.mobile === oldMobile) m.mobile = newMobile; });
      });
      state.user.mobile = newMobile;
    }
    if (newPin) state.customerPins[newMobile] = newPin; else delete state.customerPins[newMobile];
    state.loginSettingsMsg = 'Login settings saved.'; savePersisted(); render();
  } else if (form.id === 'profile-form' && state.user) {
    state.user.name = form.name.value.trim() || state.user.name;
    state.user.email = form.email.value.trim();
    state.customerProfiles[state.user.mobile] = {
      ...(state.customerProfiles[state.user.mobile] || {}),
      name: state.user.name,
      email: state.user.email,
      position: form.position.value.trim(),
    };
    state.profileMsg = 'Profile saved.'; savePersisted(); render();
  } else if (form.id === 'build-team-form' && state.user) {
    const name = form.teamName.value.trim();
    const sport = form.sport.value;
    const pos = state.customerProfiles[state.user.mobile]?.position || 'Captain';
    const inviteCode = `${name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'TZ'}-${Math.floor(100 + Math.random() * 900)}`;
    state.teams.push({
      id: `TM-${Date.now()}`, name, sport, inviteCode, captainMobile: state.user.mobile, captainName: state.user.name,
      members: [{ mobile: state.user.mobile, name: state.user.name, position: pos, role: 'Captain' }], requests: [],
    });
    state.teamSetupMode = '';
    state.teamMsg = `Team "${name}" built. Share your invite link from Profile Settings.`;
    savePersisted(); render();
  } else if (form.id === 'join-code-form' && state.user) {
    const code = form.inviteCode.value.trim().toUpperCase();
    const team = state.teams.find((t) => t.inviteCode.toUpperCase() === code);
    if (!team) { state.teamMsg = `No team found with invite code "${code}".`; render(); return; }
    state.teamSetupMode = '';
    sendJoinRequest(team); render();
  } else if (form.id === 'owner-block-form') {
    const startMin = inputValToMins(form.startTime.value); const endMin = inputValToMins(form.endTime.value);
    if (startMin === null || endMin === null || endMin <= startMin) { alert('Enter valid time range.'); return; }
    const conflict = getOccupiedIntervals(form.turfId.value, form.date.value).find((o) => startMin < o.endMin && endMin > o.startMin);
    if (conflict) { alert(`Conflicts with ${formatTimeRange(conflict.startMin, conflict.endMin)}.`); return; }
    state.blocks.unshift({ id: `BLK-${Date.now()}`, turfId: form.turfId.value, date: form.date.value, startMin, endMin, blockType: form.blockType.value, reason: form.reason.value.trim() });
    state.ownerMsg = 'Time range blocked.'; savePersisted(); render();
  } else if (form.id === 'owner-pricing-form') {
    state.pricingRules.advancePercent = Number(form.advancePercent.value);
    state.pricingRules.allowCashBooking = form.allowCashBooking.checked;
    state.pricingRules.peakStartHour = Number(form.peakStartHour.value);
    state.pricingRules.peakEndHour = Number(form.peakEndHour.value);
    state.pricingRules.cancellationCutoffHours = Number(form.cancellationCutoffHours.value);
    state.pricingRules.holidayDates = form.holidayDates.value.split(',').map((s) => s.trim()).filter(Boolean);
    state.turfs.forEach((t) => {
      const nextName = form[`name_${t.id}`]?.value.trim();
      const nextImg = form[`image_${t.id}`]?.value.trim();
      if (nextName) t.name = nextName;
      if (nextImg) t.image = nextImg;
      t.basePrice = Number(form[`basePrice_${t.id}`].value); t.peakPrice = Number(form[`peakPrice_${t.id}`].value);
      t.weekendPrice = Number(form[`weekendPrice_${t.id}`].value); t.holidayPrice = Number(form[`holidayPrice_${t.id}`].value);
      t.openHour = Number(form[`openHour_${t.id}`].value); t.closeHour = Number(form[`closeHour_${t.id}`].value);
    });
    state.ownerMsg = 'Turf details, prices, and payment rules saved.'; savePersisted(); render();
  } else if (form.id === 'admin-walkin-form') {
    const turf = state.turfs.find((t) => t.id === form.turfId.value);
    const date = form.date.value;
    const startMin = inputValToMins(form.startTime.value);
    const endMin = inputValToMins(form.endTime.value);
    const check = checkRangeAvailability(turf, date, startMin, endMin);
    if (check.status !== 'available') { alert(check.reason || 'Time range not available.'); return; }
    const { price } = calcRangePrice(turf, date, startMin, endMin);
    const payMethod = form.paymentMethod.value;
    const isCash = payMethod === 'Cash';
    const newBooking = {
      id: `TZ-${Math.floor(1000 + Math.random() * 9000)}`,
      turfId: turf.id,
      sport: form.sport.value,
      date,
      startMin,
      endMin,
      customerName: form.customerName.value.trim(),
      mobile: form.mobile.value.trim(),
      totalAmount: price,
      paidAmount: price,
      upiPaid: isCash ? 0 : price,
      cashPaid: isCash ? price : 0,
      balanceDue: 0,
      paymentType: `Walk-in (${payMethod})`,
      paymentMethod: payMethod,
      status: 'Confirmed',
    };
    state.bookings.unshift(newBooking);
    state.ownerMsg = `Added walk-in booking ${newBooking.id} (₹${price}).`;
    savePersisted(); render();
  } else if (form.id === 'admin-add-coupon-form') {
    const code = form.code.value.trim().toUpperCase();
    const type = form.type.value;
    const value = Math.max(1, Math.round(Number(form.value.value || 0)));
    if (!code) return;
    const existing = state.coupons.find((c) => c.code.toUpperCase() === code);
    if (existing) { existing.type = type; existing.value = value; existing.active = true; }
    else state.coupons.push({ code, type, value, active: true });
    state.ownerMsg = `Saved coupon ${code}.`;
    savePersisted(); render();
  } else if (form.id === 'admin-add-turf-form') {
    const name = form.name.value.trim();
    const checkedSports = Array.from(form.querySelectorAll('input[name="sports"]:checked')).map((el) => el.value);
    const sports = checkedSports.length ? checkedSports : ['Football'];
    const basePrice = Math.max(0, Number(form.basePrice.value || 0));
    const peakPrice = Math.max(0, Number(form.peakPrice.value || basePrice));
    const openHour = Number(form.openHour.value || 6);
    const closeHour = Number(form.closeHour.value || 23);
    if (!name || closeHour <= openHour) { alert('Enter a turf name and valid open/close hours.'); return; }
    const image = state.pendingNewTurfPhoto || form.imageUrl?.value.trim() || '/turf-a.jpg';
    const id = `turf-${Date.now()}`;
    state.turfs.push({
      id,
      name,
      sports,
      basePrice,
      peakPrice,
      weekendPrice: Math.round(basePrice * 1.2),
      holidayPrice: Math.round(peakPrice * 1.1),
      openHour,
      closeHour,
      image,
      surface: form.amenities.value.trim() || 'Standard Turf Surface',
      amenities: form.amenities.value.trim() || 'Floodlights, Drinking Water',
    });
    state.pendingNewTurfPhoto = '';
    state.ownerMsg = `Added turf "${name}".`;
    savePersisted(); render();
  } else if (form.id === 'admin-create-tournament-form') {
    const name = form.name.value.trim();
    if (!name) return;
    const id = `TRN-${Date.now()}`;
    state.tournaments.push({
      id,
      name,
      sport: form.sport.value,
      turfId: form.turfId.value,
      dates: form.dates.value.trim() || todayISO(),
      teams: [],
      matches: [],
    });
    state.selectedTournamentId = id;
    state.ownerMsg = `Created tournament "${name}".`;
    savePersisted(); render();
  } else if (form.id === 'admin-add-match-form') {
    const trn = state.tournaments.find((t) => t.id === form.dataset.id);
    if (!trn) return;
    if (form.teamA.value === form.teamB.value) { alert('Select two different teams for a match.'); return; }
    trn.matches.push({ id: `M-${Date.now()}`, teamA: form.teamA.value, teamB: form.teamB.value, date: form.date.value, time: form.time.value.trim(), turf: form.turf?.value || state.turfs[0]?.name || 'Turf A', scoreA: null, scoreB: null, status: 'Scheduled' });
    state.ownerMsg = 'Match scheduled.'; savePersisted(); render();
  } else if (form.classList.contains('admin-score-form')) {
    const trn = state.tournaments.find((t) => t.id === form.dataset.tid);
    const m = trn?.matches.find((x) => x.id === form.dataset.mid);
    if (!m) return;
    m.scoreA = Number(form.scoreA.value); m.scoreB = Number(form.scoreB.value); m.status = form.status.value;
    state.ownerMsg = `Updated score: ${m.teamA} ${m.scoreA} - ${m.scoreB} ${m.teamB}.`;
    savePersisted(); render();
  } else if (form.id === 'contact-form') {
    state.inquiries.unshift({ id: `INQ-${Date.now()}`, name: form.name.value.trim(), mobile: form.mobile.value.trim(), email: form.email.value.trim(), topic: form.topic.value, message: form.message.value.trim(), status: 'New', createdAt: todayISO() });
    state.contactMsg = 'Thanks! Your inquiry has been sent.'; savePersisted(); render();
  }
});

function initCustomCursor() {
  if (
    typeof window === 'undefined' ||
    !window.matchMedia?.('(pointer: fine)').matches ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }
  if (document.getElementById('tz-cursor-dot')) return;

  document.body.classList?.add('has-custom-cursor');

  const dot = document.createElement('div');
  dot.id = 'tz-cursor-dot';
  dot.className = 'tz-cursor-dot';

  const ring = document.createElement('div');
  ring.id = 'tz-cursor-ring';
  ring.className = 'tz-cursor-ring';

  document.body.append(ring, dot);

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let visible = false;

  const setInteractive = (target) => {
    const hoverEl = target?.closest?.('button, a, select, input, textarea, [data-action]');
    ring.classList.toggle('is-hover', Boolean(hoverEl));
    dot.classList.toggle('is-hover', Boolean(hoverEl));
  };

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!visible) {
      ringX = mouseX;
      ringY = mouseY;
      visible = true;
      dot.classList.add('is-visible');
      ring.classList.add('is-visible');
    }
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    setInteractive(e.target);
  });

  document.addEventListener('mousedown', () => ring.classList.add('is-down'));
  document.addEventListener('mouseup', () => ring.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => {
    visible = false;
    dot.classList.remove('is-visible');
    ring.classList.remove('is-visible');
  });

  function tick() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

initCustomCursor();
render();
hydrateFromRemote(() => render());
