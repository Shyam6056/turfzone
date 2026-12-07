import { state, esc, computePointsTable, getUserTeam } from '../store.js';

export function renderTournamentsPage() {
  const list = state.tournaments || [];
  if (list.length === 0) {
    return `<div class="container page-body"><div class="card muted">No tournaments scheduled right now.</div></div>`;
  }
  const trn = list.find((t) => t.id === state.selectedTournamentId) || list[0];
  const turfName = state.turfs.find((t) => t.id === trn.turfId)?.name || '';
  const points = computePointsTable(trn);
  const myTeam = getUserTeam(state.user?.mobile);
  const isMyTeamRegistered =
    myTeam && trn.teams.some((t) => t.name.toLowerCase() === myTeam.name.toLowerCase());

  let bodyHtml = '';
  if (state.tournamentTab === 'teams') {
    bodyHtml = `
      ${
        myTeam && !isMyTeamRegistered
          ? `<div class="card row-between" style="flex-wrap:wrap;">
              <div>
                <strong>Your Team: ${esc(myTeam.name)}</strong>
                <div class="muted">Register your team squad into ${esc(trn.name)}</div>
              </div>
              <button class="btn-lime" data-action="register-my-team" data-id="${esc(trn.id)}">Register My Team</button>
            </div>`
          : ''
      }
      <div class="grid-2">
        ${
          trn.teams.length === 0
            ? `<div class="card muted" style="grid-column:1 / -1;">No teams registered in this tournament yet.</div>`
            : trn.teams
                .map(
                  (team) => `
            <div class="card" style="margin-bottom:0;">
              <div class="row-between" style="margin-bottom:10px;">
                <h3 style="margin:0;font-size:17px;">${esc(team.name)}</h3>
                <span class="badge badge-lime">${team.players.length} Players</span>
              </div>
              <div class="muted" style="margin-bottom:12px;">Captain: <strong>${esc(team.captain)}</strong></div>
              <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:8px;">PLAYERS IN TEAM</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${team.players
                  .map(
                    (p) =>
                      `<span class="player-chip">${esc(p.name)}${
                        p.position ? ` • ${esc(p.position)}` : ''
                      }</span>`
                  )
                  .join('')}
              </div>
            </div>`
          )
          .join('')
        }
      </div>
    `;
  } else if (state.tournamentTab === 'schedules') {
    bodyHtml = `
      <div>
        ${
          trn.matches.length === 0
            ? `<div class="card muted">No matches scheduled yet.</div>`
            : trn.matches
                .map(
                  (m) => `
            <div class="card row-between" style="flex-wrap:wrap;">
              <div>
                <div class="muted">${esc(m.date)} • ${esc(m.time)} • ${esc(m.turf)}</div>
                <div style="font-size:16px;font-weight:700;margin-top:4px;">${esc(m.teamA)} vs ${esc(m.teamB)}</div>
              </div>
              <span class="badge ${
                m.status === 'Completed' ? 'badge-ok' : m.status === 'Live' ? 'badge-warn' : 'badge-lime'
              }">${esc(m.status)}</span>
            </div>`
          )
          .join('')
        }
      </div>
    `;
  } else if (state.tournamentTab === 'scores') {
    bodyHtml = `
      <div class="grid-2">
        ${
          trn.matches.length === 0
            ? `<div class="card muted" style="grid-column:1 / -1;">No match scores yet.</div>`
            : trn.matches
                .map((m) => {
            const hasScore = m.scoreA !== null && m.scoreB !== null;
            let result = 'Match upcoming';
            if (hasScore) {
              const a = Number(m.scoreA);
              const b = Number(m.scoreB);
              result = a > b ? `Winner: ${m.teamA}` : b > a ? `Winner: ${m.teamB}` : 'Match Drawn';
            }
            return `
              <div class="card" style="margin-bottom:0;">
                <div class="row-between" style="margin-bottom:10px;">
                  <span class="muted">${esc(m.date)} • ${esc(m.time)}</span>
                  <span class="badge ${m.status === 'Completed' ? 'badge-ok' : 'badge-warn'}">${esc(m.status)}</span>
                </div>
                <div class="row-between" style="font-size:17px;font-weight:800;padding:10px 0;">
                  <span>${esc(m.teamA)}</span>
                  <span style="color:var(--accent-text);">${hasScore ? `${m.scoreA} - ${m.scoreB}` : 'vs'}</span>
                  <span>${esc(m.teamB)}</span>
                </div>
                <div class="muted">${esc(result)}</div>
              </div>`;
          })
          .join('')
        }
      </div>
    `;
  } else {
    bodyHtml = points.length === 0
      ? `<div class="card muted">No teams or completed matches in the points table yet.</div>`
      : `
      <div class="card" style="padding:0;">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Pos</th>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>D</th>
                <th>L</th>
                <th>GF</th>
                <th>GA</th>
                <th>GD</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody>
              ${points
                .map(
                  (r, i) => `
                  <tr>
                    <td><strong>${i + 1}</strong></td>
                    <td><strong>${esc(r.team)}</strong></td>
                    <td>${r.played}</td>
                    <td>${r.won}</td>
                    <td>${r.draw}</td>
                    <td>${r.lost}</td>
                    <td>${r.gf}</td>
                    <td>${r.ga}</td>
                    <td>${r.gf - r.ga}</td>
                    <td><strong>${r.pts}</strong></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return `
    <div class="container page-body">
      <div class="row-between" style="flex-wrap:wrap;margin-bottom:18px;">
        <div>
          <h2 class="page-title">${esc(trn.name)}</h2>
          <p class="muted" style="margin:0;">${esc(trn.sport)}${turfName ? ` • ${esc(turfName)}` : ''} • ${esc(trn.dates)}</p>
        </div>
        <div class="pills" style="margin:0;">
          ${list
            .map(
              (t) =>
                `<button class="pill ${t.id === trn.id ? 'active' : ''}" data-action="pick-tournament" data-id="${esc(
                  t.id
                )}">${esc(t.name)}</button>`
            )
            .join('')}
        </div>
      </div>

      ${state.teamMsg ? `<div class="status-line" style="margin:0 0 16px;">${esc(state.teamMsg)}</div>` : ''}

      <div class="tab-bar">
        ${[
          { id: 'teams', label: 'Teams & Players' },
          { id: 'schedules', label: 'Match Schedules' },
          { id: 'scores', label: 'Scores' },
          { id: 'points', label: 'Points Table' },
        ]
          .map(
            (tab) =>
              `<button class="tab-link ${state.tournamentTab === tab.id ? 'active' : ''}" data-action="tournament-tab" data-tab="${
                tab.id
              }">${tab.label}</button>`
          )
          .join('')}
      </div>

      ${bodyHtml}
    </div>
  `;
}