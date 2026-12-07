import {
  state,
  SPORTS,
  todayISO,
  esc,
  minsToInputVal,
  formatTime,
  formatTimeRange,
  formatDuration,
  getActiveTurf,
  getOccupiedIntervals,
  findFreeWindows,
  calcHourPrice,
  checkRangeAvailability,
  calcRangePrice,
  calcCoupon,
  calcAdvanceSplit,
} from '../store.js';

const ICON_ARROW = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
const ICON_BACK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`;

const DURATION_OPTIONS = [
  { mins: 60, label: '1 hr' },
  { mins: 90, label: '1.5 hrs' },
  { mins: 120, label: '2 hrs' },
  { mins: 180, label: '3 hrs' },
];

function renderSlotMatrix(turf, dateStr) {
  const openMin = Number(turf.openHour ?? 6) * 60;
  const closeMin = Number(turf.closeHour ?? 23) * 60;
  const occupied = getOccupiedIntervals(turf.id, dateStr);
  const today = todayISO();
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const periods = [
    { key: 'morning', label: 'Morning', sub: '6:00 AM – 12:00 PM', fromMin: 6 * 60, toMin: 12 * 60 },
    { key: 'afternoon', label: 'Afternoon', sub: '12:00 PM – 5:00 PM', fromMin: 12 * 60, toMin: 17 * 60 },
    { key: 'evening', label: 'Evening & Floodlights', sub: '5:00 PM – Close', fromMin: 17 * 60, toMin: 24 * 60 },
  ];

  const isPickingEnd = state.slotPickStep === 'end';

  const periodHtml = periods
    .map((p) => {
      const startM = Math.max(openMin, p.fromMin);
      const endM = Math.min(closeMin, p.toMin);
      if (endM <= startM) return '';

      const cells = [];
      for (let sMin = startM; sMin < endM; sMin += 60) {
        const eMin = Math.min(closeMin, sMin + 60);
        const hr = Math.floor(sMin / 60);
        const hit = occupied.find((o) => sMin < o.endMin && eMin > o.startMin);
        const isPastToday = dateStr === today && sMin <= nowMins;
        const isStartTile = sMin <= state.selectedStartMin && eMin > state.selectedStartMin;
        const isInSelected = sMin < state.selectedEndMin && eMin > state.selectedStartMin;
        const { price, tags } = calcHourPrice(turf, dateStr, hr);
        const isPeak = tags.some((t) => t.toLowerCase().includes('peak'));

        let statusCls = 'is-open';
        let statusTag = isPeak ? `Peak • ₹${price}` : `₹${price}/hr`;
        let disabledAttr = '';

        if (hit?.kind === 'blocked') {
          statusCls = 'is-blocked';
          statusTag = hit.label || 'Blocked';
          disabledAttr = 'disabled';
        } else if (hit?.kind === 'booked') {
          statusCls = 'is-booked';
          statusTag = 'Booked';
          disabledAttr = 'disabled';
        } else if (isPastToday) {
          statusCls = 'is-past';
          statusTag = 'Passed';
          disabledAttr = 'disabled';
        } else if (isInSelected) {
          statusCls = isStartTile ? 'is-selected is-start-tile' : 'is-selected';
          statusTag = isPickingEnd && isStartTile ? 'Start' : `Until ${formatTime(eMin)}`;
        } else if (isPickingEnd && sMin > state.selectedStartMin) {
          statusCls = isPeak ? 'is-peak is-end-candidate' : 'is-open is-end-candidate';
          statusTag = `End ${formatTime(eMin)}`;
        } else if (isPeak) {
          statusCls = 'is-peak';
        }

        cells.push(`
          <button
            type="button"
            class="slot-cell ${statusCls}"
            data-action="pick-slot-min"
            data-min="${sMin}"
            ${disabledAttr}
          >
            <span class="slot-cell-time">${formatTime(sMin)}</span>
            <span class="slot-cell-meta">${esc(statusTag)}</span>
          </button>
        `);
      }

      return `
        <div class="slot-period-block">
          <div class="slot-period-head">
            <strong>${esc(p.label)}</strong>
            <span class="muted" style="font-size:11px;">${esc(p.sub)}</span>
          </div>
          <div class="slot-matrix-grid">${cells.join('')}</div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="slot-table-shell">
      <div class="row-between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <span class="quick-label" style="margin-bottom:2px;">Slot timetable (${esc(dateStr)})</span>
          <div class="slot-guide-banner ${isPickingEnd ? 'is-picking-end' : ''}">
            ${
              isPickingEnd
                ? `Start set at <strong>${formatTime(state.selectedStartMin)}</strong> — click your <strong>last hour slot</strong> below to set end time, or pick a duration chip above.`
                : 'Click a <strong>start slot</strong> then click an <strong>end slot</strong>, or use duration presets and Start/End time pickers.'
            }
          </div>
        </div>
        <div class="tl-legend">
          <span><span class="dot" style="background:var(--lime);"></span>Selected</span>
          <span><span class="dot" style="background:#334155;border:1px solid rgba(255,255,255,0.28);"></span>Open</span>
          <span><span class="dot" style="background:#fbbf24;"></span>Peak</span>
          <span><span class="dot" style="background:#64748b;"></span>Booked</span>
          <span><span class="dot" style="background:#f87171;"></span>Blocked</span>
        </div>
      </div>

      <div class="slot-periods-wrap">${periodHtml}</div>
    </div>
  `;
}

function renderStepper(step) {
  const isCheckout = step === 'checkout';
  return `
    <div class="booking-stepper">
      <button type="button" class="step-pill ${!isCheckout ? 'active' : 'done'}" data-action="booking-step" data-step="select">
        <span class="step-num">1</span>
        <span>Choose slot</span>
      </button>
      <div class="step-line"></div>
      <div class="step-pill ${isCheckout ? 'active' : ''}">
        <span class="step-num">2</span>
        <span>Pay &amp; book</span>
      </div>
    </div>
  `;
}

export function renderBookingPage() {
  if (!state.pricingRules.allowCashBooking && state.paymentMethod === 'Cash') state.paymentMethod = 'UPI';

  const matchingTurfs = state.turfs.filter((t) => t.sports.includes(state.selectedSport));
  const activeTurf = getActiveTurf();
  const check = checkRangeAvailability(activeTurf, state.selectedDate, state.selectedStartMin, state.selectedEndMin);
  const isAvailable = check.status === 'available';

  if (state.bookingStep === 'checkout' && !isAvailable) {
    state.bookingStep = 'select';
  }

  let confirmHtml = '';
  if (state.lastConfirmed) {
    const b = state.lastConfirmed;
    const tName = state.turfs.find((t) => t.id === b.turfId)?.name || b.turfId;
    const isPending = b.status === 'Pending Approval';
    confirmHtml = `
      <div class="card booking-accent ${isPending ? 'pending' : ''}" style="max-width:960px;margin:0 auto 18px;">
        <div class="row-between" style="flex-wrap:wrap;">
          <strong>${isPending ? `Cash Request Sent (${esc(b.id)}) — Waiting for Admin Approval` : `Slot Locked & Confirmed (${esc(b.id)})`}</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${!isPending ? `<button class="btn" data-action="download-invoice" data-id="${esc(b.id)}">Download Invoice</button>` : ''}
            <button class="btn" data-action="nav" data-page="profile">View in My Profile</button>
            <button class="btn" data-action="dismiss-confirm">Close</button>
          </div>
        </div>
        <div class="muted" style="margin-top:6px;">
          ${esc(tName)} • ${esc(b.sport)} • ${esc(b.date)} (${formatTimeRange(b.startMin, b.endMin)})
        </div>
        <div style="margin-top:4px;font-size:13px;">
          Paid Now: <strong>₹${b.paidAmount}</strong> (${esc(b.paymentType)}) • Due at Turf: <strong>₹${b.balanceDue}</strong>
        </div>
      </div>
    `;
  }

  let bodyHtml = '';

  if (state.bookingStep === 'checkout' && isAvailable) {
    const { price, tags } = calcRangePrice(activeTurf, state.selectedDate, state.selectedStartMin, state.selectedEndMin);
    const { discount, total } = calcCoupon(price, state.appliedCoupon);
    const advSplit = calcAdvanceSplit(total, 'advance', 'UPI');
    const activeSplit = calcAdvanceSplit(total, state.payMode, state.paymentMethod);
    const duration = formatDuration(state.selectedStartMin, state.selectedEndMin);
    const onlineMethods = ['UPI', 'Card', 'Wallet'];
    const flexMethods = state.pricingRules.allowCashBooking ? ['UPI + Cash', 'Cash'] : ['UPI + Cash'];
    const isCash = state.paymentMethod === 'Cash';
    const isSplit = state.paymentMethod === 'UPI + Cash';

    const confirmBtnText = isCash
      ? state.user
        ? `Request Cash Booking (₹${total})`
        : 'Sign In & Request Cash'
      : state.user
      ? `Pay ₹${activeSplit.payNow} via ${isSplit ? 'UPI' : state.paymentMethod} & Lock`
      : `Sign In & Pay ₹${activeSplit.payNow}`;

    let modeHtml = '';
    if (isCash) {
      modeHtml = `<div class="status-line warn" style="font-size:12px;">Cash bookings stay Pending until approved by Admin.</div>`;
    } else if (isSplit) {
      modeHtml = `
        <div style="margin-top:16px;">
          <label class="field">
            UPI Amount Now (min ₹${advSplit.minAdvance} to lock)
            <input id="split-upi-input" type="number" min="${advSplit.minAdvance}" max="${total}" data-total="${total}" value="${activeSplit.payNow}" />
          </label>
          <div class="muted" style="margin-top:6px;">Cash Due at Turf: <strong id="split-cash-inline">₹${activeSplit.balanceDue}</strong></div>
        </div>`;
    } else {
      modeHtml = `
        <div style="margin-top:16px;">
          <label class="field">Lock Option</label>
          <div class="grid-2" style="margin-top:6px;">
            <button class="pay-btn ${state.payMode === 'advance' ? 'active' : ''}" data-action="pay-mode" data-mode="advance">
              <span>Advance (${advSplit.pct}%)</span>
              <strong>₹${advSplit.payNow}</strong>
            </button>
            <button class="pay-btn ${state.payMode === 'full' ? 'active' : ''}" data-action="pay-mode" data-mode="full">
              <span>Pay Full (100%)</span>
              <strong>₹${total}</strong>
            </button>
          </div>
        </div>`;
    }

    const activeCoupons = (state.coupons || []).filter((c) => c.active);
    const couponHint = activeCoupons.length ? activeCoupons.map((c) => c.code).join(' or ') : 'None';

    bodyHtml = `
      <div class="card booking-single-card" style="max-width:660px;">
        <div class="row-between" style="margin-bottom:16px;flex-wrap:wrap;">
          <h2 class="section-heading" style="margin:0;">2. Payment &amp; Confirm Booking</h2>
          <button class="btn btn-icon-row" data-action="booking-step" data-step="select">
            ${ICON_BACK}
            <span>Change slot</span>
          </button>
        </div>

        <div style="padding:14px;background:var(--surface-soft);border-radius:10px;border:1px solid var(--border);margin-bottom:18px;">
          <div class="row-between" style="flex-wrap:wrap;gap:8px;">
            <div>
              <strong style="font-size:15px;">${esc(activeTurf.name)}</strong>
              <div class="muted" style="margin-top:3px;">${esc(state.selectedSport)} • ${esc(state.selectedDate)}</div>
              <div class="muted" style="margin-top:2px;">${formatTimeRange(state.selectedStartMin, state.selectedEndMin)} (${duration})</div>
            </div>
            <div style="font-size:22px;font-weight:800;color:var(--accent-text);">₹${price}</div>
          </div>
        </div>

        <label class="field">Coupon Code (${esc(couponHint)})</label>
        <div style="display:flex;gap:8px;margin-top:6px;">
          <input id="coupon-input" type="text" placeholder="Enter coupon" style="flex:1;" value="${state.appliedCoupon ? esc(state.appliedCoupon.code) : ''}" />
          <button class="btn" style="flex-shrink:0;height:42px;" data-action="apply-coupon">Apply</button>
          ${state.appliedCoupon ? `<button class="btn" style="flex-shrink:0;height:42px;" data-action="remove-coupon">Clear</button>` : ''}
        </div>
        ${state.couponMsg ? `<div style="font-size:12px;color:var(--accent-text);margin-top:6px;">${esc(state.couponMsg)}</div>` : ''}

        <div style="margin-top:16px;">
          <label class="field">Payment Method</label>
          <div class="pay-grid-3" style="margin-top:6px;">
            ${onlineMethods
              .map(
                (m) =>
                  `<button class="pay-btn ${state.paymentMethod === m ? 'active' : ''}" data-action="pay-method" data-method="${m}">${m}</button>`
              )
              .join('')}
          </div>
          <div class="${flexMethods.length === 2 ? 'grid-2' : ''}" style="margin-top:8px;">
            ${flexMethods
              .map(
                (m) =>
                  `<button class="pay-btn ${state.paymentMethod === m ? 'active' : ''}" style="width:100%;" data-action="pay-method" data-method="${m}">${
                    m === 'Cash' ? 'Cash (Admin Approval)' : 'Split (UPI + Cash)'
                  }</button>`
              )
              .join('')}
          </div>
        </div>

        ${modeHtml}

        <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);">
          <div class="receipt-row"><span class="muted">Rate (${duration})</span><span>${tags.join(', ')}</span></div>
          <div class="receipt-row"><span class="muted">Slot Total</span><span>₹${price}</span></div>
          ${discount > 0 ? `<div class="receipt-row" style="color:var(--accent-text);"><span>Coupon Discount</span><span>-₹${discount}</span></div>` : ''}
          <div class="receipt-row"><span class="muted">${isCash || isSplit ? 'Cash Due at Turf' : 'Balance Due at Turf'}</span><span id="checkout-balance-val">₹${activeSplit.balanceDue}</span></div>
          <div class="receipt-row" style="border-bottom:none;font-size:17px;font-weight:800;padding-top:12px;padding-bottom:2px;">
            <span>${isCash ? 'Pay Now Online' : isSplit ? 'Pay Now via UPI' : 'Pay Now to Lock'}</span>
            <span id="checkout-paynow-val" style="color:var(--accent-text);">₹${activeSplit.payNow}</span>
          </div>
        </div>

        <button id="confirm-pay-btn" class="btn-lime" style="width:100%;padding:13px 16px;margin-top:14px;font-size:14px;" data-action="confirm-pay">${confirmBtnText}</button>
      </div>
    `;
  } else {
    const currentDurationMins = state.selectedEndMin - state.selectedStartMin;
    let statusHtml = '';
    if (isAvailable) {
      const { price, tags } = calcRangePrice(activeTurf, state.selectedDate, state.selectedStartMin, state.selectedEndMin);
      const duration = formatDuration(state.selectedStartMin, state.selectedEndMin);
      statusHtml = `
        <div class="status-line booking-summary-bar">
          <div class="row-between" style="flex-wrap:wrap;gap:12px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="badge badge-ok">Available</span>
                <strong style="font-size:15px;">${esc(activeTurf.name)}</strong>
              </div>
              <div style="margin-top:5px;font-size:14px;font-weight:700;color:#ffffff;">
                ${formatTimeRange(state.selectedStartMin, state.selectedEndMin)} (${duration})
              </div>
              <div class="muted" style="margin-top:2px;">${esc(state.selectedSport)} • ${esc(state.selectedDate)} • ${esc(tags.join(' / '))}</div>
            </div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
              <div style="text-align:right;">
                <div class="muted" style="font-size:11px;">Total rate</div>
                <div style="font-size:24px;font-weight:800;color:var(--accent-text);line-height:1.1;">₹${price}</div>
              </div>
              <button class="btn-lime btn-icon-row" style="padding:12px 20px;font-size:14px;" data-action="booking-step" data-step="checkout">
                <span>Continue to payment</span>
                ${ICON_ARROW}
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      const freeWindows = findFreeWindows(activeTurf, state.selectedDate);
      statusHtml = `
        <div class="status-line ${check.status === 'blocked' ? 'warn' : 'bad'}">
          <span class="badge ${check.status === 'blocked' ? 'badge-warn' : 'badge-cancel'}">
            ${check.status === 'blocked' ? 'Maintenance / Event Block' : 'Unavailable'}
          </span>
          <div style="margin-top:6px;font-size:13px;">${esc(check.reason)}</div>
          ${
            freeWindows.length > 0
              ? `<div style="margin-top:10px;font-size:12px;font-weight:600;">Open Windows (click to select):</div>
                 <div class="alt-slots">
                   ${freeWindows
                     .map((w) => {
                       const { price } = calcRangePrice(activeTurf, state.selectedDate, w.startMin, w.endMin);
                       return `<button class="alt-slot-pill" data-action="pick-window" data-start="${w.startMin}" data-end="${w.endMin}">${formatTimeRange(w.startMin, w.endMin)} • ₹${price}</button>`;
                     })
                     .join('')}
                 </div>`
              : `<div class="muted" style="margin-top:6px;">No free windows left on ${esc(state.selectedDate)}.</div>`
          }
        </div>
      `;
    }

    bodyHtml = `
      <div class="card booking-single-card" style="max-width:960px;">
        <!-- Row 1: Sport & Quick Controls -->
        <div class="row-between" style="margin-bottom:16px;flex-wrap:wrap;gap:10px;">
          <div class="pills" style="margin:0;">
            ${SPORTS.map((s) => `<button class="pill ${state.selectedSport === s ? 'active' : ''}" data-action="pick-sport" data-sport="${s}">${s}</button>`).join('')}
          </div>
          <button class="btn" data-action="random-slot">Try random slot</button>
        </div>

        <!-- Row 2: Visual Venue Cards + Date Bar -->
        <div class="booking-top-split">
          <div>
            <span class="quick-label">Choose ground / court</span>
            <div class="venue-pick-list">
              ${matchingTurfs
                .map(
                  (t) => `
                <button
                  type="button"
                  class="venue-pick-card ${t.id === activeTurf.id ? 'active' : ''}"
                  data-action="pick-turf"
                  data-turf="${esc(t.id)}"
                >
                  <div class="row-between" style="width:100%;">
                    <strong>${esc(t.name)}</strong>
                    <span class="venue-pick-price">₹${t.basePrice}/hr</span>
                  </div>
                  <div class="muted" style="font-size:11px;margin-top:3px;">
                    Peak ₹${t.peakPrice}/hr • Open ${formatTime(t.openHour * 60)} – ${formatTime(t.closeHour * 60)}
                  </div>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div>
            <span class="quick-label">Choose date</span>
            <label class="field">Date
              <input id="date-input" type="date" min="${todayISO()}" value="${esc(state.selectedDate)}" />
            </label>
          </div>
        </div>

        <!-- Row 3: Quick Duration & Exact Custom Time Controls -->
        <div class="duration-bar-wrap">
          <div class="row-between" style="flex-wrap:wrap;gap:12px;margin-bottom:12px;">
            <div>
              <span class="quick-label" style="margin-bottom:2px;">Quick duration presets</span>
              <span class="muted" style="font-size:12px;">Resize from start time (${formatTime(state.selectedStartMin)}) or pick any exact minutes below</span>
            </div>
            <div class="quick-pills">
              ${DURATION_OPTIONS.map(
                (opt) => `
                <button
                  type="button"
                  class="quick-chip ${currentDurationMins === opt.mins ? 'active' : ''}"
                  data-action="pick-duration"
                  data-mins="${opt.mins}"
                >
                  ${esc(opt.label)}
                </button>`
              ).join('')}
            </div>
          </div>

          <div class="grid-2">
            <label class="field">Start Time
              <input id="start-time-input" type="time" value="${minsToInputVal(state.selectedStartMin)}" />
            </label>
            <label class="field">End Time
              <input id="end-time-input" type="time" value="${minsToInputVal(state.selectedEndMin)}" />
            </label>
          </div>
        </div>

        <!-- Row 4: Interactive 30-Min Start -> End Slot Timetable Grid -->
        ${renderSlotMatrix(activeTurf, state.selectedDate)}

        <!-- Row 5: Selection Summary + Checkout Action -->
        ${statusHtml}
      </div>
    `;
  }

  return `
    <div class="container page-body">
      <div style="max-width:960px;margin:0 auto 18px;">
        <h2 class="page-title">Book custom hours &amp; slots</h2>
        <p class="muted" style="margin:0 0 14px;">Select any duration or tap a Start &amp; End slot on the schedule table below.</p>
        ${renderStepper(state.bookingStep)}
      </div>
      ${confirmHtml}
      ${bodyHtml}
    </div>
  `;
}
