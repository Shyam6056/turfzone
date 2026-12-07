import { TERMS_LIST, esc } from '../store.js';
import { SITE_CONTACT } from '../data/siteConfig.js';

export function renderTermsPage() {
  return `
    <div class="container page-body">
      <div class="card">
        <span class="badge badge-lime" style="margin-bottom:10px;">Arena rules</span>
        <h2 class="page-title">Terms &amp; conditions</h2>
        <p class="muted" style="margin:6px 0 18px;">Please review these ground and booking guidelines before reserving a slot at ${esc(SITE_CONTACT.brandName)}.</p>
        <ol style="margin:0 0 18px;padding-left:20px;line-height:1.7;color:var(--text);font-size:14px;">
          ${TERMS_LIST.map((item) => `<li style="margin-bottom:8px;">${esc(item)}</li>`).join('')}
        </ol>
        <button class="btn-lime" type="button" data-action="download-terms">Download terms</button>
      </div>
    </div>
  `;
}

export function renderPrivacyPage() {
  return `
    <div class="container page-body">
      <div class="card">
        <span class="badge badge-lime" style="margin-bottom:10px;">Privacy</span>
        <h2 class="page-title">Privacy policy</h2>
        <p class="muted" style="margin:6px 0 16px;">How ${esc(SITE_CONTACT.brandName)} handles your player profile and booking details.</p>
        <div style="display:flex;flex-direction:column;gap:14px;font-size:14px;line-height:1.65;">
          <div>
            <strong>1. Information we collect</strong>
            <p class="muted" style="margin:4px 0 0;">When you book a slot, register a team, or submit an inquiry, we collect your name, mobile number, optional email, and booking timestamps.</p>
          </div>
          <div>
            <strong>2. How we use your details</strong>
            <p class="muted" style="margin:4px 0 0;">We use your mobile number solely to confirm slot bookings, coordinate match reschedules, manage tournament team rosters, and send invoice details.</p>
          </div>
          <div>
            <strong>3. Contact &amp; data removal</strong>
            <p class="muted" style="margin:4px 0 0;">You can request updates or removal of your saved profile anytime by emailing ${esc(SITE_CONTACT.email)} or calling ${esc(SITE_CONTACT.phoneDisplay)}.</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderRefundPage() {
  return `
    <div class="container page-body">
      <div class="card">
        <span class="badge badge-lime" style="margin-bottom:10px;">Cancellations &amp; refunds</span>
        <h2 class="page-title">Refund policy</h2>
        <p class="muted" style="margin:6px 0 16px;">Clear rules for advance deposits, weather interruptions, and slot changes.</p>
        <div style="display:flex;flex-direction:column;gap:14px;font-size:14px;line-height:1.65;">
          <div>
            <strong>1. Cancellations 4+ hours before kickoff</strong>
            <p class="muted" style="margin:4px 0 0;">Confirmed bookings cancelled at least 4 hours before the scheduled start time are eligible for a full refund of the paid UPI advance or a 100% credit reschedule.</p>
          </div>
          <div>
            <strong>2. Late cancellations (under 4 hours)</strong>
            <p class="muted" style="margin:4px 0 0;">Advance deposits are non-refundable within 4 hours of kickoff unless our staff can fill the slot or approve an emergency shift.</p>
          </div>
          <div>
            <strong>3. Rain or maintenance reschedules</strong>
            <p class="muted" style="margin:4px 0 0;">If heavy rain or ground maintenance prevents play, your booking is moved to a mutually convenient open slot or refunded to your original UPI source within 3–5 working days.</p>
          </div>
        </div>
      </div>
    </div>
  `;
}
