import {
  state,
  SPORTS,
  esc,
  formatTimeRange,
  getBookingBreakdown,
  formatPaidLabel,
  getBookingMatchStatus,
  getUserTeam,
} from '../store.js';

function renderTeamSetupBlock() {
  if (state.teamSetupMode === 'create') {
    return `
      <div class="card">
        <div class="row-between" style="margin-bottom:10px;flex-wrap:wrap;">
          <h3 class="section-heading" style="margin:0;">Create Team (Captain)</h3>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn" style="padding:5px 10px;font-size:12px;" data-action="team-setup-mode" data-mode="join">Join Existing Team</button>
            <button type="button" class="btn" style="padding:5px 10px;font-size:12px;" data-action="team-setup-mode" data-mode=""><- Back</button>
          </div>
        </div>
        <p class="muted" style="margin:0 0 12px;">Create your team to get a shareable invite link and accept or decline teammates.</p>
        <form id="build-team-form" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2">
            <label class="field">Team Name<input type="text" name="teamName" placeholder="e.g. Royal Strikers" required /></label>
            <label class="field">Sport
              <select name="sport">${SPORTS.map((s) => `<option value="${s}">${s}</option>`).join('')}</select>
            </label>
          </div>
          <button class="btn-lime" type="submit" style="align-self:flex-start;padding:10px 20px;">Create Team & Generate Invite Link</button>
        </form>
      </div>
    `;
  }

  if (state.teamSetupMode === 'join') {
    return `
      <div class="card">
        <div class="row-between" style="margin-bottom:10px;flex-wrap:wrap;">
          <h3 class="section-heading" style="margin:0;">Join Existing Team</h3>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn" style="padding:5px 10px;font-size:12px;" data-action="team-setup-mode" data-mode="create">Create Team</button>
            <button type="button" class="btn" style="padding:5px 10px;font-size:12px;" data-action="team-setup-mode" data-mode=""><- Back</button>
          </div>
        </div>
        <p class="muted" style="margin:0 0 12px;">Enter the invite code shared by your team captain to send a join request.</p>
        <form id="join-code-form" style="display:flex;flex-direction:column;gap:12px;">
          <label class="field">Invite Code<input type="text" name="inviteCode" placeholder="e.g. GPS-101" value="${esc(
            state.pendingInviteCode || ''
          )}" required /></label>
          <button class="btn-lime" type="submit" style="align-self:flex-start;padding:10px 20px;">Send Join Request</button>
        </form>
      </div>
    `;
  }

  return `
    <div class="card row-between" style="flex-wrap:wrap;">
      <div>
        <h3 class="section-heading" style="margin-bottom:4px;">Team Setup</h3>
        <div class="muted">First select whether you want to create a new team as Captain or join an existing team.</div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn-lime" data-action="team-setup-mode" data-mode="create">Create Team</button>
        <button type="button" class="btn" data-action="team-setup-mode" data-mode="join">Join Existing Team</button>
      </div>
    </div>
  `;
}

function renderBookingCard(b, isTeammateBooking = false) {
  const turfName = state.turfs.find((t) => t.id === b.turfId)?.name || b.turfId;
  const { paid, bal } = getBookingBreakdown(b);
  const ms = getBookingMatchStatus(b);
  const accentCls =
    ms.key === 'Completed'
      ? 'completed'
      : ms.key === 'Pending Approval'
      ? 'pending'
      : ms.key === 'Cancelled'
      ? 'cancelled'
      : '';
  const badgeCls =
    ms.key === 'Active'
      ? 'badge-ok'
      : ms.key === 'Pending Approval'
      ? 'badge-warn'
      : ms.key === 'Completed'
      ? 'badge-muted'
      : 'badge-cancel';

  return `
    <div class="card booking-accent ${accentCls} row-between" style="flex-wrap:wrap;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:15px;">${esc(turfName)}</strong>
          <span class="badge ${badgeCls}">${esc(ms.label)}</span>
          ${isTeammateBooking ? `<span class="badge badge-lime">Team Match (${esc(b.customerName)})</span>` : ''}
        </div>
        <div style="font-size:13px;font-weight:700;color:var(--accent-text);margin-top:4px;">${esc(ms.detail)}</div>
        <div class="muted" style="margin-top:4px;">
          ${esc(b.id)} • ${esc(b.sport)} • ${esc(b.date)} • ${formatTimeRange(b.startMin, b.endMin)}
        </div>
        <div class="muted" style="margin-top:4px;">
          Paid ₹${paid} (${formatPaidLabel(b)})${bal > 0 ? ` • Due at Turf: ₹${bal}` : ' • Fully Paid'}
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${
          b.status === 'Confirmed'
            ? `<button class="btn" data-action="download-invoice" data-id="${esc(b.id)}">Download Invoice</button>`
            : ''
        }
        ${
          !isTeammateBooking && (ms.key === 'Active' || ms.key === 'Pending Approval')
            ? `<button class="btn-danger-outline" data-action="cancel-booking" data-id="${esc(b.id)}">Cancel Booking</button>`
            : ''
        }
      </div>
    </div>
  `;
}

export function renderProfilePage() {
  if (!state.user) {
    return `
      <div class="container page-body">
        <div class="card" style="max-width:460px;margin:24px auto;text-align:center;padding:34px 24px;">
          ${
            state.pendingInviteCode
              ? `<div class="status-line" style="margin:0 0 16px;text-align:left;">Team Invite Detected: <strong>${esc(
                  state.pendingInviteCode
                )}</strong>. Sign in to send your join request to the captain.</div>`
              : ''
          }
          <span class="badge badge-lime" style="margin-bottom:10px;">My Profile</span>
          <h2 class="page-title" style="font-size:22px;">Sign In with Mobile Number</h2>
          <p class="muted" style="margin:6px 0 18px;">View your Dashboard, active/completed bookings, team roster, and invoices.</p>
          <button class="btn-lime" data-action="open-auth" style="width:100%;padding:12px;">Sign In / Register</button>
          <p class="muted" style="margin:14px 0 0;font-size:12px;">Demo tip: Use mobile <strong>9876543210</strong> (random OTP generated) or any 10-digit number.</p>
        </div>
      </div>
    `;
  }

  const profileExtra = state.customerProfiles[state.user.mobile] || {};
  const photo = profileExtra.photo || '';
  const position = profileExtra.position || state.user.position || '';
  const initials = (state.user.name || 'P').slice(0, 2).toUpperCase();

  const myBookings = state.bookings.filter((b) => b.mobile === state.user.mobile);
  const myTeam = getUserTeam(state.user.mobile);
  const teamMobiles = myTeam ? myTeam.members.map((m) => m.mobile) : [];
  const teamBookings = myTeam
    ? state.bookings.filter((b) => b.mobile !== state.user.mobile && teamMobiles.includes(b.mobile) && b.status === 'Confirmed')
    : [];

  const activeBookings = myBookings
    .filter((b) => getBookingMatchStatus(b).key === 'Active')
    .sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin);
  const pendingBookings = myBookings.filter((b) => getBookingMatchStatus(b).key === 'Pending Approval');
  const completedBookings = myBookings.filter((b) => getBookingMatchStatus(b).key === 'Completed');
  const paidBookings = myBookings.filter((b) => b.status === 'Confirmed' && getBookingBreakdown(b).paid > 0);
  const totalPaid = paidBookings.reduce((s, b) => s + getBookingBreakdown(b).paid, 0);

  const inviteTeamMatch = state.pendingInviteCode
    ? state.teams.find((t) => t.inviteCode.toUpperCase() === state.pendingInviteCode)
    : null;

  let tabHtml = '';
  if (state.profileTab === 'dashboard') {
    const nextMatch = activeBookings[0];
    tabHtml = `
      <div class="owner-stats">
        <div class="stat-card"><div class="muted">Total Bookings</div><div class="stat-val">${myBookings.length}</div></div>
        <div class="stat-card"><div class="muted">Active Matches</div><div class="stat-val">${activeBookings.length}</div>${pendingBookings.length ? `<div class="muted" style="font-size:11px;margin-top:4px;">${pendingBookings.length} pending approval</div>` : ''}</div>
        <div class="stat-card"><div class="muted">Completed</div><div class="stat-val">${completedBookings.length}</div></div>
        <div class="stat-card"><div class="muted">Total Paid</div><div class="stat-val">₹${totalPaid}</div>${paidBookings.length ? `<div class="muted" style="font-size:11px;margin-top:4px;">${paidBookings.length} paid invoice(s)</div>` : ''}</div>
      </div>

      ${!myTeam ? renderTeamSetupBlock() : ''}

      ${
        myTeam
          ? `<div class="card row-between" style="flex-wrap:wrap;">
              <div>
                <h3 class="section-heading" style="margin-bottom:4px;">Your Team: ${esc(myTeam.name)}</h3>
                <div class="muted">${esc(myTeam.sport)} • Captain: ${esc(myTeam.captainName)} • ${
              myTeam.members.length
            } Members</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${
                  myTeam.captainMobile === state.user.mobile && myTeam.requests.length > 0
                    ? `<span class="badge badge-warn">${myTeam.requests.length} Pending Request(s)</span>`
                    : ''
                }
                <button class="btn" data-action="profile-tab" data-tab="settings">Manage Team & Invite Link</button>
              </div>
            </div>`
          : ''
      }

      ${
        nextMatch
          ? `<div><h3 class="section-heading">Next Upcoming Match</h3>${renderBookingCard(nextMatch)}</div>`
          : `<div class="card row-between"><div><strong>No active upcoming matches</strong><div class="muted">Book a slot to schedule your next match.</div></div><button class="btn-lime" data-action="nav" data-page="book">Book Now</button></div>`
      }

      <div class="card" style="margin-bottom:0;">
        <div class="row-between" style="margin-bottom:10px;flex-wrap:wrap;">
          <h3 class="section-heading" style="margin:0;">Paid Bills & Invoices (${paidBookings.length})</h3>
          ${myBookings.length > 0 ? `<button class="btn" data-action="profile-tab" data-tab="bookings">View All Bookings</button>` : ''}
        </div>
        ${
          paidBookings.length > 0
            ? paidBookings
                .map((b) => {
                  const turfName = state.turfs.find((t) => t.id === b.turfId)?.name || b.turfId;
                  const { paid, bal } = getBookingBreakdown(b);
                  const ms = getBookingMatchStatus(b);
                  return `
                    <div class="row-between" style="padding:10px 0;border-top:1px solid var(--border);flex-wrap:wrap;">
                      <div>
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                          <strong>${esc(b.id)}</strong>
                          <span>• ${esc(turfName)}</span>
                          <span class="badge ${ms.key === 'Completed' ? 'badge-muted' : 'badge-ok'}">${esc(ms.label)}</span>
                        </div>
                        <div class="muted" style="margin-top:3px;">
                          ${esc(b.date)} • ${formatTimeRange(b.startMin, b.endMin)} • Paid ₹${paid} (${formatPaidLabel(b)})${bal > 0 ? ` • Due ₹${bal}` : ''}
                        </div>
                      </div>
                      <button class="btn" data-action="download-invoice" data-id="${esc(b.id)}">Download Invoice</button>
                    </div>`;
                })
                .join('')
            : `<div class="muted">No paid invoices yet. Once you pay for a slot, your downloadable invoice bill will appear here.</div>`
        }
      </div>
    `;
  } else if (state.profileTab === 'bookings') {
    const combined = [
      ...myBookings.map((b) => ({ b, teammate: false })),
      ...teamBookings.map((b) => ({ b, teammate: true })),
    ];
    const filtered =
      state.bookingFilter === 'all'
        ? combined
        : combined.filter((item) => getBookingMatchStatus(item.b).key === state.bookingFilter);

    tabHtml = `
      <div class="row-between" style="flex-wrap:wrap;margin-bottom:14px;">
        <div class="pills" style="margin:0;">
          ${['all', 'Active', 'Completed', 'Pending Approval', 'Cancelled']
            .map(
              (f) =>
                `<button class="pill ${state.bookingFilter === f ? 'active' : ''}" data-action="filter-bookings" data-filter="${f}">${
                  f === 'all' ? `All (${combined.length})` : f
                }</button>`
            )
            .join('')}
        </div>
        <button class="btn-lime" data-action="nav" data-page="book">+ New Booking</button>
      </div>
      ${
        filtered.length === 0
          ? `<div class="card muted" style="text-align:center;padding:32px;">No bookings found in this filter.</div>`
          : filtered.map((item) => renderBookingCard(item.b, item.teammate)).join('')
      }
    `;
  } else {
    const inviteLink = myTeam ? `${window.location.origin}/?team=${myTeam.inviteCode}` : '';
    const isCaptain = myTeam && myTeam.captainMobile === state.user.mobile;

    tabHtml = `
      <div class="grid-2" style="align-items:start;">
        <div>
          <div class="card">
            <h3 class="section-heading">Add / Edit Profile</h3>
            <form id="profile-form" style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;align-items:center;gap:14px;">
                ${photo ? `<img src="${esc(photo)}" alt="Profile" class="avatar" />` : `<div class="avatar">${esc(initials)}</div>`}
                <div style="flex:1;">
                  <label class="field">Profile Photo
                    <input id="profile-photo-input" type="file" accept="image/*" />
                  </label>
                  ${photo ? `<button type="button" class="btn" style="margin-top:6px;padding:4px 8px;font-size:11px;" data-action="remove-photo">Remove Photo</button>` : ''}
                </div>
              </div>
              <label class="field">Full Name<input type="text" name="name" value="${esc(state.user.name)}" required /></label>
              <label class="field">Email (for receipts)<input type="email" name="email" placeholder="player@example.com" value="${esc(state.user.email || '')}" /></label>
              <label class="field">Player Position<input type="text" name="position" placeholder="e.g. Striker / All-Rounder / Keeper" value="${esc(position)}" /></label>
              ${state.profileMsg ? `<div style="font-size:12px;color:var(--accent-text);">${esc(state.profileMsg)}</div>` : ''}
              <button class="btn-lime" type="submit">Save Profile</button>
            </form>
          </div>

          <div class="card">
            <h3 class="section-heading">Login Settings</h3>
            <form id="customer-login-settings-form" style="display:flex;flex-direction:column;gap:12px;">
              <label class="field">Registered Mobile<input type="text" name="mobile" value="${esc(state.user.mobile)}" required /></label>
              <label class="field">4-Digit Login PIN (optional)
                <input type="text" name="pin" maxlength="4" placeholder="e.g. 4321" value="${esc(state.customerPins[state.user.mobile] || '')}" />
              </label>
              ${state.loginSettingsMsg ? `<div style="font-size:12px;color:var(--accent-text);">${esc(state.loginSettingsMsg)}</div>` : ''}
              <button class="btn" type="submit">Save Login Settings</button>
            </form>
          </div>
        </div>

        <div>
          ${
            !myTeam
              ? renderTeamSetupBlock()
              : `<div class="card">
                  <div class="row-between" style="margin-bottom:8px;flex-wrap:wrap;">
                    <h3 class="section-heading" style="margin:0;">Team: ${esc(myTeam.name)}</h3>
                    <span class="badge badge-lime">${esc(myTeam.sport)}</span>
                  </div>
                  <div class="muted" style="margin-bottom:12px;">Captain: <strong>${esc(myTeam.captainName)}</strong> • Invite Code: <strong>${esc(myTeam.inviteCode)}</strong></div>

                  ${
                    isCaptain
                      ? `<div style="padding:12px;background:var(--surface-soft);border-radius:10px;margin-bottom:14px;">
                          <div style="font-size:12px;font-weight:700;margin-bottom:6px;">Share Invite Link with Teammates</div>
                          <input id="team-invite-link-input" type="text" readonly value="${esc(inviteLink)}" style="margin-bottom:8px;font-size:12px;" />
                          <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button type="button" class="btn-lime" data-action="copy-invite">Copy Invite Link</button>
                            <button type="button" class="btn" data-action="demo-team-request">Test Teammate Request</button>
                          </div>
                        </div>

                        <div style="margin-bottom:14px;">
                          <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;">PENDING JOIN REQUESTS (${myTeam.requests.length})</div>
                          ${
                            myTeam.requests.length === 0
                              ? `<div class="muted">No pending requests.</div>`
                              : myTeam.requests
                                  .map(
                                    (req) => `
                                    <div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;">
                                      <div>
                                        <strong>${esc(req.name)}</strong> <span class="muted">(${esc(req.mobile)})</span>
                                        <div class="muted" style="font-size:12px;">${esc(req.position || 'Player')}</div>
                                      </div>
                                      <div style="display:flex;gap:6px;">
                                        <button class="btn-lime" style="padding:5px 10px;font-size:12px;" data-action="accept-member" data-id="${esc(req.id)}">Accept</button>
                                        <button class="btn-danger-outline" style="padding:5px 10px;font-size:12px;" data-action="decline-member" data-id="${esc(req.id)}">Decline</button>
                                      </div>
                                    </div>`
                                  )
                                  .join('')
                          }
                        </div>`
                      : `<div style="margin-bottom:12px;"><button class="btn-danger-outline" data-action="leave-team">Leave Team</button></div>`
                  }

                  <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;">TEAM ROSTER (${myTeam.members.length})</div>
                  ${myTeam.members
                    .map(
                      (m) => `
                      <div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);">
                        <div>
                          <strong>${esc(m.name)}</strong> ${m.role === 'Captain' ? `<span class="badge badge-lime">Captain</span>` : ''}
                          <div class="muted" style="font-size:12px;">${esc(m.position || 'Player')} • ${esc(m.mobile)}</div>
                        </div>
                        ${
                          isCaptain && m.mobile !== state.user.mobile
                            ? `<button class="btn-danger-outline" style="padding:4px 8px;font-size:11px;" data-action="remove-member" data-mobile="${esc(m.mobile)}">Remove</button>`
                            : ''
                        }
                      </div>`
                    )
                    .join('')}
                  ${isCaptain ? `<div style="margin-top:12px;"><button class="btn-danger-outline" data-action="disband-team">Disband Team</button></div>` : ''}
                </div>`
          }
        </div>
      </div>
    `;
  }

  return `
    <div class="container page-body">
      <div class="row-between" style="flex-wrap:wrap;margin-bottom:16px;">
        <div style="display:flex;align-items:center;gap:14px;">
          ${photo ? `<img src="${esc(photo)}" alt="Profile" class="avatar" />` : `<div class="avatar">${esc(initials)}</div>`}
          <div>
            <h2 class="page-title" style="margin:0;">${esc(state.user.name)}</h2>
            <div class="muted">+91 ${esc(state.user.mobile)}${position ? ` • ${esc(position)}` : ''}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn" data-action="reset-demo">Reset Demo</button>
          <button class="btn-danger-outline" data-action="logout">Sign Out</button>
        </div>
      </div>

      ${state.teamMsg ? `<div class="status-line" style="margin:0 0 16px;">${esc(state.teamMsg)}</div>` : ''}

      ${
        inviteTeamMatch && (!myTeam || myTeam.id !== inviteTeamMatch.id)
          ? `<div class="card row-between" style="flex-wrap:wrap;">
              <div>
                <strong>Team Invite: ${esc(inviteTeamMatch.name)}</strong>
                <div class="muted">Captain: ${esc(inviteTeamMatch.captainName)} • Sport: ${esc(inviteTeamMatch.sport)}</div>
              </div>
              <div style="display:flex;gap:8px;">
                <button class="btn-lime" data-action="request-join-team" data-id="${esc(inviteTeamMatch.id)}">Send Join Request</button>
                <button class="btn" data-action="dismiss-invite">Dismiss</button>
              </div>
            </div>`
          : ''
      }

      <div class="tab-bar">
        ${[
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'bookings', label: 'My Booking' },
          { id: 'settings', label: 'Profile Settings' },
        ]
          .map(
            (t) =>
              `<button class="tab-link ${state.profileTab === t.id ? 'active' : ''}" data-action="profile-tab" data-tab="${
                t.id
              }">${t.label}</button>`
          )
          .join('')}
      </div>

      ${tabHtml}
    </div>
  `;
}