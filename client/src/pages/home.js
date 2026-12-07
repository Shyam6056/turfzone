import {
  state,
  SPORTS,
  esc,
  formatTime,
  formatTimeRange,
  todayISO,
  getOccupiedIntervals,
} from '../store.js';
import {
  SITE_CONTACT,
  HERO_QUICK_HOURS,
  HOW_IT_WORKS_STEPS,
  FACILITIES,
  PLAYER_REVIEWS,
  HOME_FAQS,
} from '../data/siteConfig.js';

const ICON_ARROW = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
const ICON_PHONE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
const ICON_WHATSAPP = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
const ICON_PIN = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
const ICON_CLOCK = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const ICON_STAR = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
const ICON_CHEVRON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

const FACILITY_ICONS = {
  floodlights: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
  changing: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`,
  parking: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>`,
  water: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  equipment: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M11.93 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10"/><path d="M2.5 9h19"/><path d="M2.5 15h19"/></svg>`,
  'first-aid': `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="14" x="3" y="6" rx="2"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M12 10v6"/><path d="M9 13h6"/></svg>`,
  seating: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0Z"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>`,
  canteen: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>`,
};

function getNextFreeSlotToday(turf) {
  const today = todayISO();
  const nowHour = new Date().getHours();
  const occupied = getOccupiedIntervals(turf.id, today);
  const startHour = Math.max(Number(turf.openHour), nowHour + 1);
  const closeHour = Number(turf.closeHour);

  for (let hr = startHour; hr < closeHour; hr++) {
    const sMin = hr * 60;
    const eMin = (hr + 1) * 60;
    const blocked = occupied.some((o) => sMin < o.endMin && eMin > o.startMin);
    if (!blocked) {
      return formatTimeRange(sMin, eMin);
    }
  }
  return '';
}

export function renderHomePage() {
  const selectedHeroDate = state.heroDate || todayISO();
  const isEveningFloodlights = Number(state.heroHour) >= 18;
  const whatsappUrl = `https://wa.me/${SITE_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    SITE_CONTACT.whatsappPrefill
  )}`;

  const turfCards = state.turfs
    .map((t) => {
      const nextFree = getNextFreeSlotToday(t);
      const imgSrc = t.image?.startsWith('/') && !t.image.includes('?') ? `${t.image}?v=2` : t.image;
      return `
      <article class="turf-card">
        <div class="turf-banner">
          <img
            src="${esc(imgSrc)}"
            alt="${esc(t.name)} — ${esc(t.surface || t.sports.join(', '))}"
            loading="lazy"
            decoding="async"
            onerror="this.style.display='none'"
          />
        </div>
        <div class="turf-body">
          <div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              ${t.sports.map((s) => `<span class="badge badge-lime">${esc(s)}</span>`).join('')}
            </div>
            <h3 style="margin:0 0 6px;font-size:17px;">${esc(t.name)}</h3>
            <div class="muted">Open ${formatTime(t.openHour * 60)} – ${formatTime(t.closeHour * 60)}</div>
            ${t.surface ? `<div class="muted" style="margin-top:6px;font-size:12px;">${esc(t.surface)}</div>` : ''}
            ${t.amenities ? `<div class="muted" style="margin-top:4px;font-size:12px;">${esc(t.amenities)}</div>` : ''}
            ${
              nextFree
                ? `<div class="next-slot-line">
                    <span class="next-slot-dot" aria-hidden="true"></span>
                    <span>Next free slot today: <strong>${esc(nextFree)}</strong></span>
                  </div>`
                : ''
            }
          </div>
          <div class="row-between" style="border-top:1px solid var(--border);padding-top:12px;">
            <div>
              <div class="muted">Starting at</div>
              <div class="turf-price">₹${t.basePrice}<span class="muted">/hr</span></div>
              <div class="muted" style="font-size:11px;">Peak ₹${t.peakPrice}/hr • Weekend ₹${t.weekendPrice}/hr</div>
            </div>
            <button
              type="button"
              class="btn-lime btn-icon-row"
              data-action="book-turf"
              data-turf="${esc(t.id)}"
              data-sport="${esc(t.sports[0])}"
            >
              <span>Book a slot</span>
              ${ICON_ARROW}
            </button>
          </div>
        </div>
      </article>`;
    })
    .join('');

  return `
    <section class="hero-full ${isEveningFloodlights ? 'floodlights-on' : ''}">
      <div class="hero-floodlight hero-floodlight-left" aria-hidden="true"></div>
      <div class="hero-floodlight hero-floodlight-right" aria-hidden="true"></div>
      <div class="hero-inner">
        <div class="hero-left">
          <span class="hero-kicker">Football • Box Cricket • Badminton</span>
          <h2 class="hero-title">
            <span class="line-white">OWN</span>
            <span class="line-lime">THE</span>
            <span class="line-solid">PITCH</span>
          </h2>
          <p class="hero-sub">
            Pick exact custom match hours in seconds. Lock your turf with a ${state.pricingRules.advancePercent}% UPI advance or request a cash booking for staff approval.
          </p>
          <div class="hero-cta-row" style="margin-top:22px;">
            <button type="button" class="btn-lime btn-icon-row" data-action="nav" data-page="book">
              <span>Book a slot</span>
              ${ICON_ARROW}
            </button>
            <button type="button" class="btn-white btn-icon-row" data-action="nav" data-page="contact">
              <span>Contact us</span>
              ${ICON_ARROW}
            </button>
          </div>
        </div>
      </div>
    </section>

    <div class="container page-body home-sections">
      <!-- Compact Quick-Booking Strip (kept below hero so stadium photo stays clear) -->
      <section class="quick-finder-band" aria-label="Quick slot finder">
        <div class="row-between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h2 style="margin:0;font-size:17px;font-weight:700;color:#ffffff;">Quick availability</h2>
            <p class="muted" style="margin:2px 0 0;font-size:12px;">Pick your sport, day, and session start time to jump straight to open slots.</p>
          </div>
          <span class="floodlight-badge ${isEveningFloodlights ? 'is-active' : ''}">
            <span class="floodlight-dot" aria-hidden="true"></span>
            ${isEveningFloodlights ? 'Floodlights on' : 'Daylight session'}
          </span>
        </div>

        <div class="quick-finder-grid">
          <div class="quick-group" style="margin-bottom:0;">
            <span class="quick-label">Sport</span>
            <div class="quick-pills" role="group" aria-label="Choose sport">
              ${SPORTS.map(
                (sport) => `
                <button
                  type="button"
                  class="quick-chip ${state.heroSport === sport ? 'active' : ''}"
                  data-action="hero-sport"
                  data-sport="${esc(sport)}"
                  aria-pressed="${state.heroSport === sport ? 'true' : 'false'}"
                >
                  ${esc(sport)}
                </button>`
              ).join('')}
            </div>
          </div>

          <div class="quick-group" style="margin-bottom:0;">
            <span class="quick-label">Date</span>
            <input
              id="hero-date-input"
              type="date"
              min="${todayISO()}"
              value="${esc(selectedHeroDate)}"
              aria-label="Choose date"
              style="height:36px;padding:6px 10px;font-size:13px;"
            />
          </div>

          <div class="quick-group" style="margin-bottom:0;">
            <span class="quick-label">Start time <span class="muted" style="font-weight:500;">(6 PM+ evening lights)</span></span>
            <div class="quick-pills" role="group" aria-label="Choose start hour">
              ${HERO_QUICK_HOURS.map(
                (slot) => `
                <button
                  type="button"
                  class="quick-chip ${Number(state.heroHour) === slot.hour ? 'active' : ''}"
                  data-action="hero-hour"
                  data-hour="${slot.hour}"
                  aria-pressed="${Number(state.heroHour) === slot.hour ? 'true' : 'false'}"
                >
                  ${esc(slot.label)}
                </button>`
              ).join('')}
            </div>
          </div>

          <div class="quick-cta-col">
            <button
              type="button"
              class="btn-lime btn-icon-row"
              style="padding:11px 20px;font-size:14px;white-space:nowrap;"
              data-action="hero-check-slots"
            >
              <span>Check slots</span>
              ${ICON_ARROW}
            </button>
          </div>
        </div>
      </section>
      <!-- Venue Cards -->
      <section aria-labelledby="venues-heading">
        <div class="section-header-row">
          <div>
            <h2 id="venues-heading" class="section-heading" style="margin-bottom:4px;">Our turfs &amp; courts</h2>
            <p class="muted" style="margin:0;">Real playing surfaces ready for casual kickabouts, box cricket, and indoor badminton.</p>
          </div>
          <button type="button" class="btn btn-icon-row" data-action="nav" data-page="book">
            <span>Compare all slots</span>
            ${ICON_ARROW}
          </button>
        </div>
        <div class="grid-3-equal">${turfCards}</div>
      </section>

      <!-- Lighter Feature Strip (visually distinct from bookable turf cards) -->
      <section class="features-band" aria-labelledby="more-heading">
        <h2 id="more-heading" class="section-heading" style="margin-bottom:14px;">More than just booking</h2>
        <div class="grid-3-equal">
          <div class="feature-lite-card">
            <div>
              <span class="feature-lite-tag">Flexible pay</span>
              <h3>Custom hours &amp; split pay</h3>
              <p>Pick your exact start and finish time, lock in with a ${state.pricingRules.advancePercent}% UPI advance, or split UPI + cash at the desk.</p>
            </div>
            <button type="button" class="feature-link-btn" data-action="nav" data-page="book">
              <span>Book custom hours</span>
              ${ICON_ARROW}
            </button>
          </div>

          <div class="feature-lite-card">
            <div>
              <span class="feature-lite-tag">Squads &amp; captains</span>
              <h3>Team roster &amp; invites</h3>
              <p>Build your squad in My Profile, share a join link with teammates, and keep everyone synced on match bookings.</p>
            </div>
            <button type="button" class="feature-link-btn" data-action="nav" data-page="profile">
              <span>Manage team</span>
              ${ICON_ARROW}
            </button>
          </div>

          <div class="feature-lite-card">
            <div>
              <span class="feature-lite-tag">League play</span>
              <h3>Live tournaments</h3>
              <p>${state.tournaments.length ? `${esc(state.tournaments[0].name)} (${esc(state.tournaments[0].sport)}) — live points tables and schedules.` : 'Arena leagues, fixtures, and live points tables.'}</p>
            </div>
            <button type="button" class="feature-link-btn" data-action="nav" data-page="tournaments">
              <span>View tournaments</span>
              ${ICON_ARROW}
            </button>
          </div>
        </div>
      </section>

      <!-- How It Works -->
      <section aria-labelledby="how-heading">
        <h2 id="how-heading" class="section-heading" style="margin-bottom:4px;">How it works</h2>
        <p class="muted" style="margin:0 0 16px;">Book your court in under a minute with zero phone tag.</p>
        <div class="grid-3-equal">
          ${HOW_IT_WORKS_STEPS.map(
            (item) => `
            <div class="step-card">
              <div class="step-card-num">${esc(item.step)}</div>
              <h3 style="margin:10px 0 6px;font-size:16px;">${esc(item.title)}</h3>
              <p class="muted" style="margin:0;line-height:1.6;">${esc(item.description)}</p>
            </div>`
          ).join('')}
        </div>
      </section>

      <!-- Facilities -->
      <section aria-labelledby="facilities-heading">
        <h2 id="facilities-heading" class="section-heading" style="margin-bottom:4px;">Arena facilities</h2>
        <p class="muted" style="margin:0 0 16px;">Everything players need before, during, and after the match.</p>
        <div class="facilities-grid">
          ${FACILITIES.map(
            (fac) => `
            <div class="facility-card">
              <div class="facility-icon">${FACILITY_ICONS[fac.id] || ''}</div>
              <div>
                <h3 style="margin:0 0 4px;font-size:14px;">${esc(fac.name)}</h3>
                <p class="muted" style="margin:0;font-size:12px;line-height:1.5;">${esc(fac.detail)}</p>
              </div>
            </div>`
          ).join('')}
        </div>
      </section>

      <!-- Reviews -->
      <section aria-labelledby="reviews-heading">
        <h2 id="reviews-heading" class="section-heading" style="margin-bottom:4px;">Player reviews</h2>
        <p class="muted" style="margin:0 0 16px;">Feedback from regular squads who play here every week.</p>
        <div class="grid-3-equal">
          ${PLAYER_REVIEWS.map(
            (rev) => `
            <blockquote class="review-card">
              <div class="review-stars" aria-label="${rev.rating} out of 5 stars">
                ${Array.from({ length: rev.rating }, () => ICON_STAR).join('')}
              </div>
              <p class="review-quote">“${esc(rev.quote)}”</p>
              <footer class="review-author">
                <strong>${esc(rev.name)}</strong>
                <span class="muted" style="font-size:12px;">${esc(rev.sportTag)} • ${esc(rev.dateLabel)}</span>
              </footer>
            </blockquote>`
          ).join('')}
        </div>
      </section>

      <!-- FAQ Accordion -->
      <section aria-labelledby="faq-heading">
        <h2 id="faq-heading" class="section-heading" style="margin-bottom:4px;">Common questions</h2>
        <p class="muted" style="margin:0 0 16px;">Quick answers on team sizes, rain reschedules, cancellations, and payments.</p>
        <div class="faq-list">
          ${HOME_FAQS.map((faq, idx) => {
            const isOpen = Number(state.openFaqIndex) === idx;
            return `
            <div class="faq-item ${isOpen ? 'is-open' : ''}">
              <button
                type="button"
                class="faq-trigger"
                data-action="toggle-faq"
                data-index="${idx}"
                aria-expanded="${isOpen ? 'true' : 'false'}"
                aria-controls="faq-panel-${esc(faq.id)}"
              >
                <span>${esc(faq.question)}</span>
                <span class="faq-chevron" aria-hidden="true">${ICON_CHEVRON}</span>
              </button>
              <div id="faq-panel-${esc(faq.id)}" class="faq-panel" ${isOpen ? '' : 'hidden'}>
                <p class="muted" style="margin:0;line-height:1.65;">${esc(faq.answer)}</p>
              </div>
            </div>`;
          }).join('')}
        </div>
      </section>

      <!-- Location & Contact -->
      <section aria-labelledby="location-heading">
        <h2 id="location-heading" class="section-heading" style="margin-bottom:4px;">Location &amp; contact</h2>
        <p class="muted" style="margin:0 0 16px;">Visit the ground or message our desk for group bookings and events.</p>
        <div class="home-location-grid">
          <div class="card" style="padding:0;overflow:hidden;margin-bottom:0;">
            <iframe
              class="map-frame"
              title="${esc(SITE_CONTACT.brandName)} Location Map"
              src="${esc(SITE_CONTACT.mapEmbedUrl)}"
              loading="lazy"
            ></iframe>
          </div>

          <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;gap:18px;">
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="location-info-row">
                <span class="location-icon">${ICON_PIN}</span>
                <div>
                  <strong style="font-size:14px;">Ground address</strong>
                  <div class="muted" style="margin-top:2px;">${esc(SITE_CONTACT.address)}</div>
                </div>
              </div>

              <div class="location-info-row">
                <span class="location-icon">${ICON_CLOCK}</span>
                <div>
                  <strong style="font-size:14px;">Opening hours</strong>
                  <div class="muted" style="margin-top:2px;">${esc(SITE_CONTACT.openingHours)}</div>
                </div>
              </div>

              <div class="location-info-row">
                <span class="location-icon">${ICON_PHONE}</span>
                <div>
                  <strong style="font-size:14px;">Turf desk</strong>
                  <div class="muted" style="margin-top:2px;">${esc(SITE_CONTACT.phoneDisplay)} • ${esc(SITE_CONTACT.email)}</div>
                </div>
              </div>
            </div>

            <div class="hero-cta-row">
              <a href="${esc(SITE_CONTACT.phoneHref)}" class="btn-lime btn-icon-row" style="text-decoration:none;">
                ${ICON_PHONE}
                <span>Call now</span>
              </a>
              <a
                href="${esc(whatsappUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-icon-row"
                style="text-decoration:none;"
              >
                ${ICON_WHATSAPP}
                <span>WhatsApp</span>
              </a>
              <a
                href="${esc(SITE_CONTACT.mapQueryUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-icon-row"
                style="text-decoration:none;"
              >
                <span>Open map</span>
                ${ICON_ARROW}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}
