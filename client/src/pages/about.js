import { state, SPORTS, TERMS_LIST, esc, formatTime } from '../store.js';

export function renderAboutPage() {
  const turfCards = state.turfs
    .map(
      (t) => `
      <div class="turf-card">
        <div class="turf-banner">
          <img src="${esc(t.image?.startsWith('/') && !t.image.includes('?') ? `${t.image}?v=2` : t.image)}" alt="${esc(t.name)}" onerror="this.style.display='none'" />
        </div>
        <div class="turf-body">
          <div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              ${t.sports.map((s) => `<span class="badge badge-lime">${esc(s)}</span>`).join('')}
            </div>
            <h3 style="margin:0 0 6px;font-size:16px;">${esc(t.name)}</h3>
            <div class="muted">${esc(t.surface || 'Pro Turf Surface')}</div>
            <div class="muted" style="margin-top:4px;font-size:12px;">${esc(t.amenities || '')}</div>
          </div>
          <div class="row-between" style="border-top:1px solid var(--border);padding-top:10px;">
            <span class="muted">${formatTime(t.openHour * 60)} – ${formatTime(t.closeHour * 60)}</span>
            <button class="btn-lime" data-action="book-turf" data-turf="${esc(t.id)}" data-sport="${esc(t.sports[0])}">
              Book Slot ->
            </button>
          </div>
        </div>
      </div>`
    )
    .join('');

  return `
    <div class="container page-body">
      <div class="card">
        <span class="badge badge-lime" style="margin-bottom:10px;">Who We Are</span>
        <h2 class="page-title">Built for Players, Teams & Match Nights</h2>
        <p class="about-lead">
          TurfZone brings players, teams, and local leagues together on well-maintained Cricket, Football, and Badminton courts.
          Pick your exact custom hours, lock your slot in seconds with flexible payment options, and keep your squad match-ready every week.
        </p>
      </div>

      <h3 class="section-heading">Inside TurfZone</h3>
      <div class="grid-3-equal" style="margin-bottom:24px;">
        <div class="about-photo-card">
          <img src="/about-football.jpg" alt="7v7 FIFA Football Turf under Floodlights" />
          <div class="about-photo-caption">
            <strong>7v7 FIFA Turf Arena</strong>
            <div class="muted">Night floodlights & 50mm artificial grass</div>
          </div>
        </div>
        <div class="about-photo-card">
          <img src="/about-cricket.jpg" alt="Box Cricket Pro Cage" />
          <div class="about-photo-caption">
            <strong>Box Cricket Pro Cage</strong>
            <div class="muted">High-bounce astro turf & enclosed netting</div>
          </div>
        </div>
        <div class="about-photo-card">
          <img src="/about-badminton.jpg" alt="Indoor Badminton Court" />
          <div class="about-photo-caption">
            <strong>Indoor Badminton Courts</strong>
            <div class="muted">BWF-grade mat & anti-glare LED lighting</div>
          </div>
        </div>
      </div>

      <div class="owner-stats">
        <div class="stat-card">
          <div class="muted">Turfs & Courts</div>
          <div class="stat-val">${state.turfs.length}</div>
        </div>
        <div class="stat-card">
          <div class="muted">Sports Offered</div>
          <div class="stat-val">${SPORTS.length}</div>
        </div>
        <div class="stat-card">
          <div class="muted">Daily Hours</div>
          <div class="stat-val">6 AM – 11 PM</div>
        </div>
        <div class="stat-card">
          <div class="muted">Active Leagues</div>
          <div class="stat-val">${state.tournaments.length}</div>
        </div>
      </div>

      <h3 class="section-heading">Why Play at TurfZone</h3>
      <div class="grid-3-equal" style="margin-bottom:24px;">
        <div class="card" style="margin-bottom:0;">
          <h4 style="margin:0 0 6px;font-size:15px;">Pro-Grade Surfaces</h4>
          <p class="muted" style="margin:0;">FIFA-grade 50mm artificial grass, high-bounce box cricket cages, and BWF-approved indoor badminton flooring.</p>
        </div>
        <div class="card" style="margin-bottom:0;">
          <h4 style="margin:0 0 6px;font-size:15px;">Flexible Booking & Split Pay</h4>
          <p class="muted" style="margin:0;">Book any custom start and end duration, lock immediately with a ${state.pricingRules.advancePercent}% UPI advance, or split UPI + Cash.</p>
        </div>
        <div class="card" style="margin-bottom:0;">
          <h4 style="margin:0 0 6px;font-size:15px;">Squads & Tournaments</h4>
          <p class="muted" style="margin:0;">Create your team roster, invite players with a shareable code, and compete in arena leagues with live points tables.</p>
        </div>
      </div>

      <h3 class="section-heading">Our Arena Facilities</h3>
      <div class="grid-3-equal" style="margin-bottom:24px;">${turfCards}</div>

      <div class="card">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h3 class="section-heading" style="margin-bottom:6px;">Visit or Book a Session</h3>
            <div class="muted"><strong>Location:</strong> 42 Stadium Ring Road, Green Park, Bengaluru 560001</div>
            <div class="muted" style="margin-top:4px;"><strong>Support:</strong> +91 98765 43210 • bookings@turfzone.demo</div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn-lime" data-action="nav" data-page="book">Book a Slot -></button>
            <button class="btn" data-action="nav" data-page="contact">Contact Us</button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:0;">
        <h3 class="section-heading">Turf Terms & Conditions</h3>
        <ol style="margin:0;padding-left:18px;font-size:13px;color:var(--muted);">
          ${TERMS_LIST.map((item) => `<li style="margin-bottom:6px;">${esc(item)}</li>`).join('')}
        </ol>
      </div>
    </div>
  `;
}
