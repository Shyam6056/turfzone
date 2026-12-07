import { state, esc } from '../store.js';

const ICON_MAIL = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/></svg>`;
const ICON_PHONE = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
const ICON_PIN = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;

export function renderContactPage() {
  const preName = state.user?.name || '';
  const preMobile = state.user?.mobile || '';
  const preEmail = state.user?.email || '';
  return `
    <div class="container page-body">
      <h3 style="text-align:center;font-size:24px;font-weight:800;margin:4px 0 22px;">Contact Information</h3>

      <div class="grid-3-equal" style="margin-bottom:24px;">
        <div class="contact-info-card">
          <div class="contact-svg-box">${ICON_MAIL}</div>
          <div>
            <strong style="font-size:15px;">Email Address</strong>
            <div class="muted" style="margin-top:3px;">bookings@turfzone.demo</div>
          </div>
        </div>

        <div class="contact-info-card">
          <div class="contact-svg-box">${ICON_PHONE}</div>
          <div>
            <strong style="font-size:15px;">Phone Number</strong>
            <div class="muted" style="margin-top:3px;">+91 98765 43210</div>
          </div>
        </div>

        <div class="contact-info-card">
          <div class="contact-svg-box">${ICON_PIN}</div>
          <div>
            <strong style="font-size:15px;">Location</strong>
            <div class="muted" style="margin-top:3px;">42 Stadium Ring Road, Green Park, Bengaluru 560001</div>
          </div>
        </div>
      </div>

      <div class="card" style="padding:0;overflow:hidden;margin-bottom:24px;">
        <iframe
          class="map-frame"
          title="TurfZone Location Map"
          src="https://maps.google.com/maps?q=Bengaluru%20560001&t=&z=14&ie=UTF8&iwloc=&output=embed"
          loading="lazy"
        ></iframe>
        <div class="row-between" style="padding:12px 18px;border-top:1px solid var(--border);flex-wrap:wrap;">
          <span class="muted">Ground Hours: Open Daily • 6:00 AM – 11:00 PM</span>
          <a
            href="https://maps.google.com/?q=Bengaluru+560001"
            target="_blank"
            rel="noopener noreferrer"
            class="btn"
            style="text-decoration:none;"
          >
            Open in Maps
          </a>
        </div>
      </div>

      <div class="card" style="max-width:760px;margin:0 auto;">
        <h3 class="section-heading">Send a Message / Event Inquiry</h3>
        ${state.contactMsg ? `<div class="status-line" style="margin-top:0;margin-bottom:14px;">${esc(state.contactMsg)}</div>` : ''}
        <form id="contact-form" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <label class="field">Your Name<input type="text" name="name" placeholder="e.g. Karthik" value="${esc(preName)}" required /></label>
            <label class="field">Mobile Number<input type="text" name="mobile" placeholder="9876543210" value="${esc(preMobile)}" required /></label>
          </div>
          <div class="grid-2">
            <label class="field">Email (optional)<input type="email" name="email" placeholder="you@example.com" value="${esc(preEmail)}" /></label>
            <label class="field">Topic
              <select name="topic">
                <option value="Slot Booking Help">Slot Booking Help</option>
                <option value="Private Event / Corporate Match">Private Event / Corporate Match</option>
                <option value="Tournament Inquiry">Tournament Inquiry</option>
              </select>
            </label>
          </div>
          <label class="field">Message<textarea name="message" rows="4" placeholder="Tell us your date, sport, or question..." required></textarea></label>
          <button class="btn-lime" type="submit" style="align-self:flex-start;padding:10px 24px;">Send Message</button>
        </form>
      </div>
    </div>
  `;
}