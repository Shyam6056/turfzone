import { state, SPORTS, todayISO, esc, formatTimeRange, getBookingBreakdown, formatPaidLabel } from '../store.js';

export function renderAdminPage() {
  if (state.authConfig.requireOwnerLogin && !state.ownerLoggedIn) {
    return `
      <div class="container page-body">
        <div class="card" style="max-width:440px;margin:24px auto;padding:28px;">
          <span class="badge badge-lime" style="margin-bottom:10px;">Admin Access Required</span>
          <h2 class="page-title" style="font-size:22px;">Admin Sign In</h2>
          <p class="muted" style="margin:6px 0 16px;">Sign in to approve Cash bookings, settle splits, manage tournaments, and set turf prices.</p>
          <form id="owner-login-form" style="display:flex;flex-direction:column;gap:12px;">
            <label class="field">Username<input type="text" name="username" placeholder="admin" required /></label>
            <label class="field">Password<input type="text" name="password" placeholder="admin123" required /></label>
            ${state.authError ? `<div style="color:var(--danger);font-size:12px;">${esc(state.authError)}</div>` : ''}
            <button class="btn-lime" type="submit" style="width:100%;padding:12px;">Sign In to Admin</button>
          </form>
          <p class="muted" style="margin:14px 0 0;font-size:12px;">
            Default Demo: <strong>${esc(state.authConfig.ownerUsername)}</strong> / <strong>${esc(state.authConfig.ownerPassword)}</strong>
          </p>
        </div>
      </div>
    `;
  }

  const today = todayISO();
  const monthPrefix = today.slice(0, 7);
  const confirmed = state.bookings.filter((b) => b.status === 'Confirmed');
  const pendingApprovals = state.bookings.filter((b) => b.status === 'Pending Approval');
  const daily = confirmed.filter((b) => b.date === today);
  const monthly = confirmed.filter((b) => b.date.startsWith(monthPrefix));

  const dailyOnline = daily.reduce((s, b) => s + getBookingBreakdown(b).upiPaid, 0);
  const dailyCash = daily.reduce((s, b) => s + getBookingBreakdown(b).cashPaid, 0);
  const dailyCollected = dailyOnline + dailyCash;
  const monthlyCollected = monthly.reduce((s, b) => s + getBookingBreakdown(b).paid, 0);
  const pendingAtTurf = confirmed.reduce((s, b) => s + getBookingBreakdown(b).bal, 0);

  const turfOptions = state.turfs.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
  const activeTrn = state.tournaments.find((t) => t.id === state.selectedTournamentId) || state.tournaments[0];
  const searchQ = (state.adminBookingSearch || '').trim().toLowerCase();
  const filteredBookings = state.bookings.filter((b) => {
    const statusMatch = state.adminBookingFilter === 'all' || b.status === state.adminBookingFilter;
    if (!statusMatch) return false;
    if (!searchQ) return true;
    const tName = state.turfs.find((t) => t.id === b.turfId)?.name || '';
    return (
      b.id.toLowerCase().includes(searchQ) ||
      (b.customerName || '').toLowerCase().includes(searchQ) ||
      (b.mobile || '').toLowerCase().includes(searchQ) ||
      tName.toLowerCase().includes(searchQ)
    );
  });
  const inquiries = state.inquiries || [];
  const openInquiriesCount = inquiries.filter((i) => i.status !== 'Resolved').length;

  let tabHtml = '';

  if (state.adminTab === 'bookings') {
    tabHtml = `
      <div class="card" style="padding:0;margin-bottom:20px;">
        <div class="row-between" style="padding:16px 20px;border-bottom:1px solid var(--border);flex-wrap:wrap;">
          <h3 class="section-heading" style="margin:0;">All Customer Bookings (${filteredBookings.length} / ${state.bookings.length})</h3>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input id="admin-booking-search" type="search" placeholder="Search ID, name, mobile..." value="${esc(state.adminBookingSearch || '')}" style="width:210px;height:34px;padding:6px 10px;font-size:12px;" />
            <div class="pills" style="margin:0;">
              ${['all', 'Pending Approval', 'Confirmed', 'Cancelled']
                .map(
                  (f) =>
                    `<button class="pill ${state.adminBookingFilter === f ? 'active' : ''}" style="padding:5px 10px;font-size:12px;" data-action="admin-filter-bookings" data-filter="${f}">${
                      f === 'all' ? 'All' : f
                    }</button>`
                )
                .join('')}
            </div>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Turf & Time</th>
                <th>Total / Paid</th>
                <th>Due at Turf</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                filteredBookings.length === 0
                  ? `<tr><td colspan="7" class="muted" style="text-align:center;padding:24px;">No bookings match this filter.</td></tr>`
                  : filteredBookings
                      .map((b) => {
                        const tName = state.turfs.find((t) => t.id === b.turfId)?.name || b.turfId;
                        const { total, paid, bal } = getBookingBreakdown(b);
                        const isPending = b.status === 'Pending Approval';
                        const isSettling = state.settlingBookingId === b.id;

                        let dueHtml = `<span class="muted">₹0</span>`;
                        if (isPending) {
                          dueHtml = `<span style="color:var(--warn);font-weight:700;">₹${bal} (Cash)</span>`;
                        } else if (bal > 0 && b.status === 'Confirmed') {
                          if (isSettling) {
                            const half = Math.round(bal / 2);
                            dueHtml = `
                              <form class="owner-split-settle-form" data-id="${esc(b.id)}" style="display:flex;flex-direction:column;gap:6px;min-width:160px;">
                                <input type="number" name="cashPart" min="0" max="${bal}" value="${half}" required style="height:32px;padding:5px 8px;font-size:12px;" />
                                <input type="number" name="upiPart" min="0" max="${bal}" value="${bal - half}" required style="height:32px;padding:5px 8px;font-size:12px;" />
                                <div style="display:flex;gap:6px;">
                                  <button type="submit" class="btn-lime" style="padding:4px 8px;font-size:11px;">Save</button>
                                  <button type="button" class="btn" style="padding:4px 8px;font-size:11px;" data-action="close-split-settle">Cancel</button>
                                </div>
                              </form>`;
                          } else {
                            dueHtml = `
                              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                <strong style="color:var(--warn);">₹${bal}</strong>
                                <button class="btn" style="padding:4px 8px;font-size:11px;" data-action="mark-paid" data-id="${esc(b.id)}" data-paymethod="Cash">Paid Cash</button>
                                <button class="btn" style="padding:4px 8px;font-size:11px;" data-action="mark-paid" data-id="${esc(b.id)}" data-paymethod="UPI">Paid UPI</button>
                                <button class="btn" style="padding:4px 8px;font-size:11px;" data-action="open-split-settle" data-id="${esc(b.id)}">Split</button>
                              </div>`;
                          }
                        }

                        return `
                          <tr>
                            <td><strong>${esc(b.id)}</strong></td>
                            <td><div>${esc(b.customerName)}</div><div class="muted">${esc(b.mobile)}</div></td>
                            <td><div>${esc(tName)}</div><div class="muted">${esc(b.date)} • ${formatTimeRange(b.startMin, b.endMin)}</div></td>
                            <td><div>Total: ₹${total}</div><div style="color:var(--accent-text);font-weight:700;">Paid: ₹${paid}</div><div class="muted" style="font-size:11px;">${formatPaidLabel(b)}</div></td>
                            <td>${dueHtml}</td>
                            <td><span class="badge ${b.status === 'Confirmed' ? 'badge-ok' : isPending ? 'badge-warn' : 'badge-cancel'}">${esc(b.status)}</span></td>
                            <td>
                              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                ${
                                  isPending
                                    ? `<button class="btn-lime" style="padding:5px 9px;font-size:11px;" data-action="owner-approve-booking" data-id="${esc(b.id)}">Accept</button>
                                       <button class="btn" style="padding:5px 9px;font-size:11px;" data-action="owner-cancel-booking" data-id="${esc(b.id)}">Reject</button>`
                                    : b.status === 'Confirmed'
                                    ? `<button class="btn" style="padding:5px 9px;font-size:11px;" data-action="owner-cancel-booking" data-id="${esc(b.id)}">Cancel Slot</button>`
                                    : ''
                                }
                                <button class="btn-danger-outline" style="padding:5px 9px;font-size:11px;" data-action="owner-delete-booking" data-id="${esc(b.id)}">Delete</button>
                              </div>
                            </td>
                          </tr>`;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="margin-bottom:0;">
        <h3 class="section-heading">Add Walk-In / Manual Booking</h3>
        <form id="admin-walkin-form" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <label class="field">Turf<select name="turfId">${turfOptions}</select></label>
            <label class="field">Sport<select name="sport">${SPORTS.map((s) => `<option value="${s}">${s}</option>`).join('')}</select></label>
            <label class="field">Date<input type="date" name="date" min="${today}" value="${today}" required /></label>
            <label class="field">Payment<select name="paymentMethod"><option value="Cash">Cash (Paid at Turf)</option><option value="UPI">UPI</option><option value="Card">Card</option></select></label>
            <label class="field">Start Time<input type="time" name="startTime" value="16:00" required /></label>
            <label class="field">End Time<input type="time" name="endTime" value="17:00" required /></label>
            <label class="field">Customer Name<input type="text" name="customerName" placeholder="e.g. Walk-in Player" required /></label>
            <label class="field">Mobile<input type="text" name="mobile" placeholder="9876543210" required /></label>
          </div>
          <button class="btn-lime" type="submit" style="align-self:flex-start;padding:10px 20px;">Create Confirmed Booking</button>
        </form>
      </div>
    `;
  } else if (state.adminTab === 'pricing') {
    tabHtml = `
      <div class="grid-2" style="align-items:start;">
        <form id="owner-pricing-form" class="card" style="margin-bottom:0;">
          <h3 class="section-heading">Turf Prices & Payment Rules</h3>
          <div class="grid-2" style="margin-bottom:12px;">
            <label class="field">Advance %<input type="number" min="10" max="100" name="advancePercent" value="${state.pricingRules.advancePercent}" required /></label>
            <label class="field">Cancel Cutoff (hrs)<input type="number" min="0" max="48" name="cancellationCutoffHours" value="${state.pricingRules.cancellationCutoffHours}" required /></label>
            <label class="field">Peak Start (0-23)<input type="number" min="0" max="23" name="peakStartHour" value="${state.pricingRules.peakStartHour}" required /></label>
            <label class="field">Peak End (1-24)<input type="number" min="1" max="24" name="peakEndHour" value="${state.pricingRules.peakEndHour}" required /></label>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:12px;">
            <input type="checkbox" name="allowCashBooking" ${state.pricingRules.allowCashBooking ? 'checked' : ''} style="width:auto;" />
            Allow Cash (Admin Approval) bookings
          </label>
          <label class="field" style="margin-bottom:12px;">Holiday Dates (comma separated)
            <input type="text" name="holidayDates" value="${esc(state.pricingRules.holidayDates.join(', '))}" />
          </label>
          ${state.turfs
            .map(
              (t) => `
              <div style="padding:12px 0;border-top:1px solid var(--border);">
                <div class="row-between" style="margin-bottom:8px;">
                  <strong style="font-size:13px;">${esc(t.name)}</strong>
                  ${state.turfs.length > 1 ? `<button type="button" class="btn-danger-outline" style="padding:3px 8px;font-size:11px;" data-action="delete-turf" data-id="${esc(t.id)}">Remove</button>` : ''}
                </div>
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;flex-wrap:wrap;">
                  ${
                    t.image
                      ? `<img src="${esc(t.image)}" alt="${esc(t.name)}" style="width:84px;height:56px;object-fit:cover;border-radius:8px;border:1px solid var(--border);flex-shrink:0;" onerror="this.style.display='none'" />`
                      : ''
                  }
                  <div style="flex:1;min-width:180px;">
                    <label class="field">Upload Photo
                      <input type="file" accept="image/*" class="admin-turf-photo-input" data-id="${esc(t.id)}" />
                    </label>
                  </div>
                </div>
                <div class="grid-2" style="margin-bottom:8px;">
                  <label class="field">Turf Name<input type="text" name="name_${t.id}" value="${esc(t.name)}" required /></label>
                  <label class="field">Photo URL<input type="text" name="image_${t.id}" value="${esc(t.image || '')}" placeholder="/turf-a.jpg or https://..." /></label>
                </div>
                <div class="grid-2" style="margin-top:8px;">
                  <label class="field">Weekday ₹/hr<input type="number" min="0" name="basePrice_${t.id}" value="${t.basePrice}" required /></label>
                  <label class="field">Peak ₹/hr<input type="number" min="0" name="peakPrice_${t.id}" value="${t.peakPrice}" required /></label>
                  <label class="field">Weekend ₹/hr<input type="number" min="0" name="weekendPrice_${t.id}" value="${t.weekendPrice}" required /></label>
                  <label class="field">Holiday ₹/hr<input type="number" min="0" name="holidayPrice_${t.id}" value="${t.holidayPrice}" required /></label>
                  <label class="field">Open Hour<input type="number" min="0" max="23" name="openHour_${t.id}" value="${t.openHour}" required /></label>
                  <label class="field">Close Hour<input type="number" min="1" max="24" name="closeHour_${t.id}" value="${t.closeHour}" required /></label>
                </div>
              </div>`
            )
            .join('')}
          <button class="btn-lime" style="width:100%;margin-top:10px;" type="submit">Save Prices & Rules</button>
        </form>

        <div class="card" style="margin-bottom:0;">
          <h3 class="section-heading">Add New Turf / Court</h3>
          <form id="admin-add-turf-form" style="display:flex;flex-direction:column;gap:12px;">
            <label class="field">Turf / Court Name<input type="text" name="name" placeholder="e.g. Arena C — Futsal Cage" required /></label>
            <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;">
              ${SPORTS.map((s) => `<label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" name="sports" value="${s}" ${s === 'Football' ? 'checked' : ''} style="width:auto;" />${s}</label>`).join('')}
            </div>
            <div class="grid-2">
              <label class="field">Base ₹/hr<input type="number" min="0" name="basePrice" value="900" required /></label>
              <label class="field">Peak ₹/hr<input type="number" min="0" name="peakPrice" value="1200" required /></label>
              <label class="field">Open Hour<input type="number" min="0" max="23" name="openHour" value="6" required /></label>
              <label class="field">Close Hour<input type="number" min="1" max="24" name="closeHour" value="23" required /></label>
            </div>
            <label class="field">Surface & Amenities<input type="text" name="amenities" placeholder="e.g. FIFA Turf • Floodlights, Parking" /></label>
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              ${
                state.pendingNewTurfPhoto
                  ? `<img src="${esc(state.pendingNewTurfPhoto)}" alt="New turf preview" style="width:84px;height:56px;object-fit:cover;border-radius:8px;border:1px solid var(--border);flex-shrink:0;" />`
                  : ''
              }
              <label class="field" style="flex:1;min-width:180px;">Upload Turf Photo
                <input id="admin-new-turf-photo-input" type="file" accept="image/*" />
              </label>
              ${state.pendingNewTurfPhoto ? `<button type="button" class="btn" style="padding:6px 10px;font-size:12px;" data-action="clear-new-turf-photo">Clear Photo</button>` : ''}
            </div>
            <label class="field">Or Photo URL (optional)<input type="text" name="imageUrl" placeholder="/turf-a.jpg or https://..." /></label>
            <button class="btn-lime" type="submit">Add Turf / Court</button>
          </form>
        </div>
      </div>
    `;
  } else if (state.adminTab === 'blocks') {
    tabHtml = `
      <div class="grid-2" style="align-items:start;">
        <div class="card" style="margin-bottom:0;">
          <h3 class="section-heading">Block Booking (Events / Maintenance)</h3>
          <form id="owner-block-form" style="display:flex;flex-direction:column;gap:12px;">
            <div class="grid-2">
              <label class="field">Turf<select name="turfId">${turfOptions}</select></label>
              <label class="field">Date<input type="date" name="date" min="${today}" value="${today}" required /></label>
              <label class="field">Start Time<input type="time" name="startTime" value="10:30" required /></label>
              <label class="field">End Time<input type="time" name="endTime" value="15:30" required /></label>
            </div>
            <div class="grid-2">
              <label class="field">Block Type
                <select name="blockType"><option value="Maintenance Work">Maintenance Work</option><option value="Private Event">Private Event</option><option value="Tournament">Tournament</option></select>
              </label>
              <label class="field">Reason<input type="text" name="reason" placeholder="e.g. Turf maintenance" required /></label>
            </div>
            <button class="btn-lime" type="submit">Block Time Range</button>
          </form>
          <div style="margin-top:14px;">
            ${
              state.blocks.length === 0
                ? `<div class="muted">No active time blocks.</div>`
                : state.blocks
                    .map((blk) => {
                      const tName = state.turfs.find((t) => t.id === blk.turfId)?.name || blk.turfId;
                      return `<div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;">
                        <span style="font-size:13px;"><strong>${esc(tName)}</strong> • ${esc(blk.date)} (${formatTimeRange(blk.startMin, blk.endMin)}) — ${esc(blk.reason)}</span>
                        <button class="btn-danger-outline" data-action="unblock" data-id="${esc(blk.id)}">Unblock</button>
                      </div>`;
                    })
                    .join('')
            }
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <h3 class="section-heading">Promo Coupons (${state.coupons.length})</h3>
          <form id="admin-add-coupon-form" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <input type="text" name="code" placeholder="Code (e.g. SAVE15)" required style="flex:1;min-width:110px;" />
            <select name="type" style="width:auto;">
              <option value="percent">% Off</option>
              <option value="flat">Flat ₹ Off</option>
            </select>
            <input type="number" name="value" min="1" placeholder="Value" required style="width:90px;" />
            <button class="btn-lime" type="submit">Add</button>
          </form>
          <div>
            ${
              state.coupons.length === 0
                ? `<div class="muted">No coupons configured.</div>`
                : state.coupons
                    .map(
                      (c) => `
                      <div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;">
                        <div>
                          <strong>${esc(c.code)}</strong>
                          <span class="muted"> — ${c.type === 'percent' ? `${c.value}% off` : `₹${c.value} off`}</span>
                          <span class="badge ${c.active ? 'badge-ok' : 'badge-muted'}" style="margin-left:6px;">${c.active ? 'Active' : 'Paused'}</span>
                        </div>
                        <div style="display:flex;gap:6px;">
                          <button class="btn" style="padding:4px 8px;font-size:11px;" data-action="toggle-coupon" data-code="${esc(c.code)}">${c.active ? 'Pause' : 'Activate'}</button>
                          <button class="btn-danger-outline" style="padding:4px 8px;font-size:11px;" data-action="delete-coupon" data-code="${esc(c.code)}">Delete</button>
                        </div>
                      </div>`
                    )
                    .join('')
            }
          </div>
        </div>
      </div>
    `;
  } else if (state.adminTab === 'tournaments') {
    tabHtml = `
      <div class="card" style="margin-bottom:20px;">
        <h3 class="section-heading">Create New Tournament</h3>
        <form id="admin-create-tournament-form" class="grid-2" style="align-items:end;">
          <label class="field">Tournament Name<input type="text" name="name" placeholder="e.g. Weekend Box Cricket Bash" required /></label>
          <label class="field">Sport<select name="sport">${SPORTS.map((s) => `<option value="${s}">${s}</option>`).join('')}</select></label>
          <label class="field">Venue Turf<select name="turfId">${turfOptions}</select></label>
          <label class="field">Dates<input type="text" name="dates" placeholder="e.g. 2026-12-15 to 2026-12-20" value="${today}" required /></label>
          <button class="btn-lime" type="submit" style="grid-column:1 / -1;justify-self:start;">Create Tournament</button>
        </form>
      </div>

      ${
        activeTrn
          ? `<div class="card" style="margin-bottom:0;">
              <div class="row-between" style="flex-wrap:wrap;margin-bottom:14px;">
                <h3 class="section-heading" style="margin:0;">Manage Tournament: ${esc(activeTrn.name)}</h3>
                <div class="pills" style="margin:0;">
                  ${state.tournaments
                    .map((t) => `<button class="pill ${t.id === activeTrn.id ? 'active' : ''}" style="padding:5px 10px;font-size:12px;" data-action="pick-tournament" data-id="${esc(t.id)}">${esc(t.name)}</button>`)
                    .join('')}
                </div>
              </div>
              <div class="grid-2" style="margin-bottom:16px;align-items:start;">
                <div>
                  <strong style="font-size:13px;">Player-Created Teams (${state.teams.length})</strong>
                  <div class="muted" style="font-size:12px;margin:4px 0 10px;">Select any registered team below to add its squad to this tournament.</div>
                  ${
                    state.teams.length === 0
                      ? `<div class="muted">No player teams created yet.</div>`
                      : state.teams
                          .map((team) => {
                            const alreadyIn = activeTrn.teams.some(
                              (t) => t.name.toLowerCase() === team.name.toLowerCase()
                            );
                            return `
                              <div style="padding:10px 0;border-bottom:1px solid var(--border);">
                                <div class="row-between" style="flex-wrap:wrap;">
                                  <div>
                                    <strong>${esc(team.name)}</strong>
                                    <span class="badge badge-lime" style="margin-left:6px;">${esc(team.sport)}</span>
                                    <div class="muted" style="font-size:12px;margin-top:2px;">Captain: ${esc(team.captainName)} • ${team.members.length} Players</div>
                                  </div>
                                  <div style="display:flex;gap:6px;align-items:center;">
                                    ${
                                      alreadyIn
                                        ? `<span class="badge badge-ok">Added</span>`
                                        : `<button type="button" class="btn-lime" style="padding:5px 10px;font-size:12px;" data-action="admin-add-existing-team" data-tid="${esc(activeTrn.id)}" data-teamid="${esc(team.id)}">Add to Tournament</button>`
                                    }
                                    <button type="button" class="btn-danger-outline" style="padding:4px 8px;font-size:11px;" data-action="admin-delete-player-team" data-teamid="${esc(team.id)}">Delete</button>
                                  </div>
                                </div>
                                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
                                  ${team.members
                                    .map((m) => `<span class="player-chip">${esc(m.name)}${m.position ? ` • ${esc(m.position)}` : ''}</span>`)
                                    .join('')}
                                </div>
                              </div>`;
                          })
                          .join('')
                  }
                </div>

                <form id="admin-add-match-form" data-id="${esc(activeTrn.id)}" style="display:flex;flex-direction:column;gap:10px;">
                  <strong style="font-size:13px;">Schedule Match</strong>
                  <div class="grid-2">
                    <select name="teamA">${activeTrn.teams.map((t) => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}</select>
                    <select name="teamB">${activeTrn.teams.map((t) => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}</select>
                    <input type="date" name="date" value="${today}" required />
                    <input type="text" name="time" placeholder="e.g. 7:30 PM" required />
                  </div>
                  <select name="turf">${state.turfs.map((t) => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}</select>
                  <button class="btn" type="submit">Schedule Match</button>
                </form>
              </div>

              ${
                activeTrn.teams.length
                  ? `<div style="margin-bottom:16px;">
                      <strong style="font-size:13px;">Tournament Teams & Players (${activeTrn.teams.length})</strong>
                      <div class="grid-2" style="margin-top:8px;">
                        ${activeTrn.teams
                          .map(
                            (t) => `
                              <div style="padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-soft);">
                                <div class="row-between" style="margin-bottom:6px;">
                                  <div>
                                    <strong>${esc(t.name)}</strong>
                                    <div class="muted" style="font-size:12px;">Captain: ${esc(t.captain)} • ${t.players.length} Players</div>
                                  </div>
                                  <button type="button" class="btn-danger-outline" style="padding:3px 8px;font-size:11px;" data-action="admin-delete-team" data-tid="${esc(activeTrn.id)}" data-teamid="${esc(t.id)}">Remove</button>
                                </div>
                                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                  ${t.players
                                    .map((p) => `<span class="player-chip">${esc(p.name)}${p.position ? ` • ${esc(p.position)}` : ''}</span>`)
                                    .join('')}
                                </div>
                              </div>`
                          )
                          .join('')}
                      </div>
                    </div>`
                  : ''
              }

              <strong style="font-size:13px;">Update Match Scores (auto-updates Points Table)</strong>
              ${
                activeTrn.matches.length === 0
                  ? `<div class="muted" style="margin-top:8px;">No matches scheduled in this tournament yet.</div>`
                  : activeTrn.matches
                      .map(
                        (m) => `
                        <form class="admin-score-form row-between" data-tid="${esc(activeTrn.id)}" data-mid="${esc(m.id)}" style="padding:10px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;">
                          <span style="min-width:220px;font-size:13px;"><strong>${esc(m.teamA)}</strong> vs <strong>${esc(m.teamB)}</strong> (${esc(m.date)})</span>
                          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                            <input type="number" name="scoreA" min="0" value="${m.scoreA ?? 0}" style="width:70px;height:34px;padding:6px;" />
                            <span>-</span>
                            <input type="number" name="scoreB" min="0" value="${m.scoreB ?? 0}" style="width:70px;height:34px;padding:6px;" />
                            <select name="status" style="width:auto;height:34px;padding:6px;">
                              ${['Scheduled', 'Live', 'Completed'].map((st) => `<option value="${st}" ${m.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                            </select>
                            <button class="btn-lime" type="submit" style="padding:6px 12px;">Save Score</button>
                            <button class="btn-danger-outline" type="button" style="padding:6px 10px;" data-action="admin-delete-match" data-tid="${esc(activeTrn.id)}" data-mid="${esc(m.id)}">Delete</button>
                          </div>
                        </form>`
                      )
                      .join('')
              }
            </div>`
          : ''
      }
    `;
  } else if (state.adminTab === 'teams') {
    const teamsList = state.teams || [];
    tabHtml = `
      <div class="card" style="margin-bottom:0;">
        <div class="row-between" style="margin-bottom:14px;flex-wrap:wrap;">
          <h3 class="section-heading" style="margin:0;">All Teams & Squads (${teamsList.length})</h3>
          <span class="muted" style="font-size:12px;">Teams created by captains & players</span>
        </div>
        ${
          teamsList.length === 0
            ? `<div class="muted">No teams created yet.</div>`
            : `<div class="grid-2">
                ${teamsList
                  .map(
                    (team) => `
                    <div style="padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--surface-soft);">
                      <div class="row-between" style="margin-bottom:8px;flex-wrap:wrap;">
                        <div>
                          <strong style="font-size:15px;">${esc(team.name)}</strong>
                          <span class="badge badge-lime" style="margin-left:6px;">${esc(team.sport)}</span>
                          <div class="muted" style="font-size:12px;margin-top:3px;">
                            Captain: <strong>${esc(team.captainName)}</strong> (${esc(team.captainMobile)}) • Invite: <strong>${esc(team.inviteCode)}</strong>
                          </div>
                        </div>
                        <button type="button" class="btn-danger-outline" style="padding:5px 10px;font-size:11px;" data-action="admin-delete-player-team" data-teamid="${esc(team.id)}">Delete Team</button>
                      </div>
                      <div style="font-size:11px;font-weight:700;color:var(--muted);margin:10px 0 6px;">PLAYERS (${team.members.length})</div>
                      ${team.members
                        .map(
                          (m) => `
                          <div class="row-between" style="padding:6px 0;border-top:1px solid var(--border);font-size:13px;">
                            <div>
                              <strong>${esc(m.name)}</strong> ${m.role === 'Captain' ? `<span class="badge badge-lime">Captain</span>` : ''}
                              <div class="muted" style="font-size:11px;">${esc(m.position || 'Player')} • ${esc(m.mobile)}</div>
                            </div>
                            ${
                              m.mobile !== team.captainMobile
                                ? `<button type="button" class="btn-danger-outline" style="padding:3px 7px;font-size:11px;" data-action="admin-remove-team-member" data-teamid="${esc(team.id)}" data-mobile="${esc(m.mobile)}">Remove</button>`
                                : ''
                            }
                          </div>`
                        )
                        .join('')}
                    </div>`
                  )
                  .join('')}
              </div>`
        }
      </div>
    `;
  } else if (state.adminTab === 'inquiries') {
    tabHtml = `
      <div class="card" style="margin-bottom:0;">
        <div class="row-between" style="margin-bottom:12px;">
          <h3 class="section-heading" style="margin:0;">Customer Inquiries (${inquiries.length})</h3>
          ${openInquiriesCount > 0 ? `<span class="badge badge-warn">${openInquiriesCount} Open</span>` : ''}
        </div>
        ${
          inquiries.length === 0
            ? `<div class="muted">No contact messages yet. Submissions from the Contact Us page appear here.</div>`
            : inquiries
                .map(
                  (inq) => `
                  <div style="padding:12px 0;border-bottom:1px solid var(--border);">
                    <div class="row-between" style="flex-wrap:wrap;">
                      <div>
                        <strong>${esc(inq.name)}</strong> <span class="muted">(${esc(inq.mobile)}${inq.email ? ` • ${esc(inq.email)}` : ''})</span>
                        <div class="muted" style="font-size:12px;">${esc(inq.topic)} • ${esc(inq.createdAt)}</div>
                      </div>
                      <span class="badge ${inq.status === 'Resolved' ? 'badge-ok' : 'badge-warn'}">${esc(inq.status || 'New')}</span>
                    </div>
                    <div style="font-size:13px;margin:8px 0;">${esc(inq.message)}</div>
                    <div style="display:flex;gap:6px;">
                      <button class="btn" style="padding:4px 8px;font-size:11px;" data-action="toggle-inquiry-status" data-id="${esc(inq.id)}">${inq.status === 'Resolved' ? 'Reopen' : 'Mark Resolved'}</button>
                      <button class="btn-danger-outline" style="padding:4px 8px;font-size:11px;" data-action="delete-inquiry" data-id="${esc(inq.id)}">Delete</button>
                    </div>
                  </div>`
                )
                .join('')
        }
      </div>
    `;
  } else {
    tabHtml = `
      <div class="grid-2" style="align-items:start;">
        <div class="card" style="margin-bottom:0;">
          <h3 class="section-heading">Admin Login Settings</h3>
          <form id="owner-login-settings-form" style="display:flex;flex-direction:column;gap:12px;">
            <label class="field">Admin Name<input type="text" name="ownerName" value="${esc(state.authConfig.ownerName || 'Admin')}" required /></label>
            <div class="grid-2">
              <label class="field">Admin Username<input type="text" name="ownerUsername" value="${esc(state.authConfig.ownerUsername)}" required /></label>
              <label class="field">Admin Password<input type="text" name="ownerPassword" value="${esc(state.authConfig.ownerPassword)}" required /></label>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;">
              <input type="checkbox" name="requireOwnerLogin" ${state.authConfig.requireOwnerLogin ? 'checked' : ''} style="width:auto;" />
              Require Admin Login
            </label>
            <button class="btn-lime" type="submit" style="align-self:flex-start;">Save Admin Settings</button>
          </form>
        </div>

        <div class="card" style="margin-bottom:0;">
          <h3 class="section-heading">Demo & Session Controls</h3>
          <p class="muted" style="margin:0 0 14px;">Reset local demo bookings, blocks, teams, and settings back to defaults or lock the Admin session.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn" data-action="reset-demo">Reset Demo Data</button>
            <button class="btn-danger-outline" data-action="owner-logout">Lock / Sign Out</button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="container page-body">
      <div class="row-between" style="flex-wrap:wrap;margin-bottom:20px;">
        <div>
          <h2 class="page-title">Admin Dashboard</h2>
          <p class="muted" style="margin:0;">Manage bookings, pricing, blocked hours, tournaments, inquiries, and settings.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn" data-action="reset-demo">Reset Demo</button>
          <button class="btn-danger-outline" data-action="owner-logout">Lock / Sign Out</button>
        </div>
      </div>

      ${state.ownerMsg ? `<div class="status-line" style="margin-bottom:16px;">${esc(state.ownerMsg)}</div>` : ''}
      ${
        pendingApprovals.length > 0
          ? `<div class="status-line warn" style="margin-bottom:16px;"><strong>${pendingApprovals.length} Cash Request(s) awaiting acceptance</strong> — open Bookings to review and accept.</div>`
          : ''
      }

      <div class="owner-stats">
        <div class="stat-card"><div class="muted">Today's Confirmed</div><div class="stat-val">${daily.length}</div></div>
        <div class="stat-card">
          <div class="muted">Collected Today</div>
          <div class="stat-val">₹${dailyCollected}</div>
          <div class="muted" style="font-size:11px;margin-top:4px;">UPI/Online ₹${dailyOnline} • Cash ₹${dailyCash}</div>
        </div>
        <div class="stat-card"><div class="muted">Pending at Turf</div><div class="stat-val">₹${pendingAtTurf}</div></div>
        <div class="stat-card"><div class="muted">Monthly Collected</div><div class="stat-val">₹${monthlyCollected}</div></div>
      </div>

      <div class="tab-bar">
        ${[
          { id: 'bookings', label: `Bookings${pendingApprovals.length ? ` (${pendingApprovals.length} Pending)` : ''}` },
          { id: 'pricing', label: 'Turfs & Pricing' },
          { id: 'blocks', label: 'Blocks & Coupons' },
          { id: 'teams', label: `Teams (${state.teams.length})` },
          { id: 'tournaments', label: 'Tournaments' },
          { id: 'inquiries', label: `Inquiries${openInquiriesCount ? ` (${openInquiriesCount})` : ''}` },
          { id: 'settings', label: 'Settings' },
        ]
          .map(
            (tab) =>
              `<button class="tab-link ${state.adminTab === tab.id ? 'active' : ''}" data-action="admin-tab" data-tab="${tab.id}">${esc(tab.label)}</button>`
          )
          .join('')}
      </div>

      ${tabHtml}
    </div>
  `;
}
