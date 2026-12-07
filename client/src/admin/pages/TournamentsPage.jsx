import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Plus,
  Shield,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { StatCard } from '../components/StatCard';

function computeStandings(tournament) {
  const table = new Map();
  for (const t of tournament.teams || []) {
    table.set(t.name, { team: t.name, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, pts: 0 });
  }
  for (const m of tournament.matches || []) {
    if (m.status !== 'Completed') continue;
    const rowA = table.get(m.teamA);
    const rowB = table.get(m.teamB);
    if (!rowA || !rowB) continue;
    const sA = Number(m.scoreA || 0);
    const sB = Number(m.scoreB || 0);
    rowA.played += 1;
    rowB.played += 1;
    rowA.gf += sA;
    rowA.ga += sB;
    rowB.gf += sB;
    rowB.ga += sA;
    if (sA > sB) {
      rowA.won += 1;
      rowB.lost += 1;
      rowA.pts += 3;
    } else if (sB > sA) {
      rowB.won += 1;
      rowA.lost += 1;
      rowB.pts += 3;
    } else {
      rowA.drawn += 1;
      rowB.drawn += 1;
      rowA.pts += 1;
      rowB.pts += 1;
    }
  }
  return Array.from(table.values()).sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga));
}

export function TournamentsPage({
  tournaments,
  playerTeams = [],
  turfs = [],
  todayStr,
  onCreateTournament,
  onDeleteTournament,
  onAddTeamToTournament,
  onRemoveTeamFromTournament,
  onScheduleMatch,
  onUpdateMatchScore,
  onDeleteMatch,
}) {
  const [selectedId, setSelectedId] = useState(tournaments[0]?.id || '');
  const activeTrn = tournaments.find((t) => t.id === selectedId) || tournaments[0] || null;

  // Create tournament form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [trnName, setTrnName] = useState('');
  const [trnSport, setTrnSport] = useState('Football');
  const [trnTurfId, setTrnTurfId] = useState(turfs[0]?.id || 'turf-a');
  const [trnDates, setTrnDates] = useState(`${todayStr} to ${todayStr}`);

  // Add custom team to active tournament
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamCaptain, setNewTeamCaptain] = useState('');

  // Schedule match form
  const teamNames = (activeTrn?.teams || []).map((t) => t.name);
  const [matchTeamA, setMatchTeamA] = useState('');
  const [matchTeamB, setMatchTeamB] = useState('');
  const [matchDate, setMatchDate] = useState(todayStr);
  const [matchTime, setMatchTime] = useState('7:30 PM');
  const [matchTurf, setMatchTurf] = useState(turfs[0]?.name || 'Arena A — 7v7 FIFA Turf');

  // Local score edits keyed by match ID
  const [scoreDrafts, setScoreDrafts] = useState({});

  const standings = useMemo(
    () => (activeTrn ? computeStandings(activeTrn) : []),
    [activeTrn]
  );

  const totalTeams = tournaments.reduce((sum, t) => sum + (t.teams?.length || 0), 0);
  const totalMatches = tournaments.reduce((sum, t) => sum + (t.matches?.length || 0), 0);
  const completedMatches = tournaments.reduce(
    (sum, t) => sum + (t.matches || []).filter((m) => m.status === 'Completed').length,
    0
  );

  const effectiveTeamA = teamNames.includes(matchTeamA) ? matchTeamA : teamNames[0] || '';
  const effectiveTeamB =
    teamNames.includes(matchTeamB) && matchTeamB !== effectiveTeamA
      ? matchTeamB
      : teamNames.find((n) => n !== effectiveTeamA) || teamNames[0] || '';

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!trnName.trim()) return;
    const created = onCreateTournament({
      name: trnName.trim(),
      sport: trnSport,
      turfId: trnTurfId,
      dates: trnDates.trim() || todayStr,
    });
    if (created?.id) setSelectedId(created.id);
    setTrnName('');
    setShowCreateForm(false);
  };

  const handleQuickAddTeam = (e) => {
    e.preventDefault();
    if (!activeTrn || !newTeamName.trim()) return;
    onAddTeamToTournament(activeTrn.id, {
      name: newTeamName.trim(),
      captain: newTeamCaptain.trim() || 'Captain',
      players: [],
    });
    setNewTeamName('');
    setNewTeamCaptain('');
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    if (!activeTrn || !effectiveTeamA || !effectiveTeamB || effectiveTeamA === effectiveTeamB) return;
    onScheduleMatch(activeTrn.id, {
      teamA: effectiveTeamA,
      teamB: effectiveTeamB,
      date: matchDate || todayStr,
      time: matchTime.trim() || '7:30 PM',
      turf: matchTurf || turfs[0]?.name || 'Main Turf',
    });
  };

  const getDraft = (m) =>
    scoreDrafts[m.id] || {
      scoreA: m.scoreA ?? 0,
      scoreB: m.scoreB ?? 0,
      status: m.status || 'Scheduled',
    };

  const updateDraft = (id, m, patch) => {
    setScoreDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraft(m), ...patch },
    }));
  };

  return (
    <div className="space-y-4">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Active Tournaments" value={tournaments.length} trend="+1" icon={Trophy} delay={0} />
        <StatCard label="Enrolled Teams" value={totalTeams} trend="Squads" icon={Users} delay={0.05} />
        <StatCard label="Total Matches" value={totalMatches} icon={Calendar} delay={0.1} />
        <StatCard
          label="Completed Matches"
          value={completedMatches}
          trend={totalMatches ? `${Math.round((completedMatches / totalMatches) * 100)}%` : '0%'}
          icon={CheckCircle2}
          delay={0.15}
        />
      </div>

      {/* Tournament Switcher + Create Button */}
      <div className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/20 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 mr-1">Leagues:</span>
          {tournaments.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                activeTrn?.id === t.id
                  ? 'bg-[#a3e635] text-slate-950 shadow-md shadow-lime-400/20'
                  : 'bg-white/12 text-white border border-white/20 hover:bg-white/20'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {activeTrn && (
            <button
              type="button"
              onClick={() => {
                onDeleteTournament(activeTrn.id);
                setSelectedId('');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xs font-semibold hover:bg-rose-500/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete League
            </button>
          )}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-bold shadow-lg"
          >
            <Plus className="w-3.5 h-3.5 text-[#a3e635]" />
            New Tournament
          </motion.button>
        </div>
      </div>

      {/* Create New Tournament Drawer Card */}
      {showCreateForm && (
        <motion.form
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleCreateSubmit}
          className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/25 p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <label className="text-xs text-slate-300 font-semibold flex flex-col gap-1">
            Tournament Name
            <input
              type="text"
              value={trnName}
              onChange={(e) => setTrnName(e.target.value)}
              placeholder="e.g. Weekend Box Cricket Bash"
              required
              className="px-3.5 py-2 rounded-full bg-white/15 border border-white/25 text-xs text-white placeholder:text-slate-400"
            />
          </label>
          <label className="text-xs text-slate-300 font-semibold flex flex-col gap-1">
            Sport
            <select
              value={trnSport}
              onChange={(e) => setTrnSport(e.target.value)}
              className="px-3.5 py-2 rounded-full bg-white/15 border border-white/25 text-xs text-white"
            >
              {['Football', 'Cricket', 'Box Cricket', 'Badminton', 'Pickleball'].map((s) => (
                <option key={s} value={s} className="text-slate-900">
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-300 font-semibold flex flex-col gap-1">
            Venue Turf
            <select
              value={trnTurfId}
              onChange={(e) => setTrnTurfId(e.target.value)}
              className="px-3.5 py-2 rounded-full bg-white/15 border border-white/25 text-xs text-white"
            >
              {turfs.map((t) => (
                <option key={t.id} value={t.id} className="text-slate-900">
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2 items-end">
            <label className="flex-1 text-xs text-slate-300 font-semibold flex flex-col gap-1">
              Dates
              <input
                type="text"
                value={trnDates}
                onChange={(e) => setTrnDates(e.target.value)}
                placeholder="YYYY-MM-DD to YYYY-MM-DD"
                className="px-3.5 py-2 rounded-full bg-white/15 border border-white/25 text-xs text-white"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[#a3e635] text-slate-950 text-xs font-bold whitespace-nowrap"
            >
              Create
            </button>
          </div>
        </motion.form>
      )}

      {!activeTrn ? (
        <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-8 text-center text-slate-600 text-sm">
          No tournaments created yet. Click <strong>New Tournament</strong> to launch your first league.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Left Column: Standings + Match Schedule & Live Scores */}
          <div className="xl:col-span-2 space-y-4">
            {/* Active Tournament Header + Points Table */}
            <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 shadow-2xl p-5 text-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="m-0 text-base font-extrabold text-slate-900">{activeTrn.name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-950 text-[#a3e635] text-[10px] font-bold">
                      {activeTrn.sport}
                    </span>
                  </div>
                  <p className="m-0 text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {turfs.find((t) => t.id === activeTrn.turfId)?.name || 'Arena Venue'}
                    </span>
                    <span>•</span>
                    <span>{activeTrn.dates}</span>
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-600">
                  {activeTrn.teams.length} Teams • {activeTrn.matches.length} Matches
                </span>
              </div>

              <div className="overflow-x-auto tz-scroll">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/5 text-slate-500 uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 px-3 font-semibold">#</th>
                      <th className="py-2.5 px-3 font-semibold">Team</th>
                      <th className="py-2.5 px-3 font-semibold">P</th>
                      <th className="py-2.5 px-3 font-semibold">W</th>
                      <th className="py-2.5 px-3 font-semibold">D</th>
                      <th className="py-2.5 px-3 font-semibold">L</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70">
                    {standings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-5 text-center text-slate-400">
                          Add teams to generate the live points table.
                        </td>
                      </tr>
                    ) : (
                      standings.map((row, idx) => (
                        <tr key={row.team} className="hover:bg-white/60 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-500">{idx + 1}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{row.team}</td>
                          <td className="py-2.5 px-3 text-slate-600">{row.played}</td>
                          <td className="py-2.5 px-3 text-emerald-700 font-semibold">{row.won}</td>
                          <td className="py-2.5 px-3 text-slate-600">{row.drawn}</td>
                          <td className="py-2.5 px-3 text-rose-600">{row.lost}</td>
                          <td className="py-2.5 px-3 text-right font-extrabold text-slate-950">{row.pts}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Schedule Match + Score Updates */}
            <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 shadow-2xl p-5 text-slate-900 space-y-4">
              <div>
                <h4 className="m-0 text-sm font-bold text-slate-900">Schedule Match</h4>
                <p className="m-0 text-xs text-slate-500">Pick two tournament squads and assign a date & time slot</p>
              </div>

              {teamNames.length < 2 ? (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  Enroll at least 2 teams in this tournament to schedule a match.
                </div>
              ) : (
                <form onSubmit={handleScheduleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-center">
                  <select
                    value={effectiveTeamA}
                    onChange={(e) => setMatchTeamA(e.target.value)}
                    className="px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-800"
                  >
                    {teamNames.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <select
                    value={effectiveTeamB}
                    onChange={(e) => setMatchTeamB(e.target.value)}
                    className="px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-800"
                  >
                    {teamNames.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                    className="px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800"
                  />
                  <input
                    type="text"
                    value={matchTime}
                    onChange={(e) => setMatchTime(e.target.value)}
                    placeholder="7:30 PM"
                    className="px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800"
                  />
                  <select
                    value={matchTurf}
                    onChange={(e) => setMatchTurf(e.target.value)}
                    className="px-3 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800"
                  >
                    {turfs.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-bold hover:bg-slate-800"
                  >
                    Schedule
                  </button>
                </form>
              )}

              <div className="border-t border-slate-200/80 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="m-0 text-sm font-bold text-slate-900">Matches & Live Scores</h4>
                  <span className="text-[11px] text-slate-500">Completed matches auto-update points table</span>
                </div>

                {activeTrn.matches.length === 0 ? (
                  <div className="text-xs text-slate-500 py-4 text-center">No matches scheduled yet.</div>
                ) : (
                  <div className="space-y-2.5">
                    {activeTrn.matches.map((m) => {
                      const draft = getDraft(m);
                      return (
                        <div
                          key={m.id}
                          className="p-3 rounded-2xl bg-white/80 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-[190px]">
                            <div className="text-xs font-bold text-slate-900">
                              {m.teamA} <span className="text-slate-400">vs</span> {m.teamB}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {m.date} • {m.time} • {m.turf}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <input
                              type="number"
                              min="0"
                              value={draft.scoreA}
                              onChange={(e) => updateDraft(m.id, m, { scoreA: Number(e.target.value) })}
                              className="w-14 px-2 py-1 rounded-full bg-white border border-slate-200 text-center text-xs font-bold text-slate-900"
                            />
                            <span className="text-xs font-bold text-slate-400">-</span>
                            <input
                              type="number"
                              min="0"
                              value={draft.scoreB}
                              onChange={(e) => updateDraft(m.id, m, { scoreB: Number(e.target.value) })}
                              className="w-14 px-2 py-1 rounded-full bg-white border border-slate-200 text-center text-xs font-bold text-slate-900"
                            />
                            <select
                              value={draft.status}
                              onChange={(e) => updateDraft(m.id, m, { status: e.target.value })}
                              className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-800"
                            >
                              {['Scheduled', 'Live', 'Completed'].map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateMatchScore(
                                  activeTrn.id,
                                  m.id,
                                  draft.scoreA,
                                  draft.scoreB,
                                  draft.status
                                )
                              }
                              className="px-3 py-1 rounded-full bg-[#a3e635] text-slate-950 text-xs font-bold hover:bg-[#bef264]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteMatch(activeTrn.id, m.id)}
                              className="p-1.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"
                              title="Delete match"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Enrolled Teams + Add Registered Squads */}
          <div className="space-y-4">
            {/* Add / Enroll Teams */}
            <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 shadow-2xl p-5 text-slate-900 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="m-0 text-sm font-bold text-slate-900">Enrolled Teams ({activeTrn.teams.length})</h4>
                <Shield className="w-4 h-4 text-slate-500" />
              </div>

              <form onSubmit={handleQuickAddTeam} className="space-y-2 pb-3 border-b border-slate-200/80">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="Add team name..."
                    className="flex-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-900"
                  />
                  <input
                    type="text"
                    value={newTeamCaptain}
                    onChange={(e) => setNewTeamCaptain(e.target.value)}
                    placeholder="Captain"
                    className="w-24 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-1.5 rounded-full bg-slate-950 text-white text-xs font-bold hover:bg-slate-800"
                >
                  + Add Team to League
                </button>
              </form>

              <div className="space-y-2 max-h-64 overflow-y-auto tz-scroll">
                {activeTrn.teams.map((tm) => (
                  <div
                    key={tm.id}
                    className="p-3 rounded-2xl bg-white/80 border border-slate-200/80 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{tm.name}</div>
                      <div className="text-[11px] text-slate-500">
                        Captain: {tm.captain} • {tm.players?.length || 0} players
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveTeamFromTournament(activeTrn.id, tm.id)}
                      className="p-1.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 shrink-0"
                      title="Remove team"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Player-Registered Squads Ready to Import */}
            <div className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/25 p-5 text-white space-y-3">
              <div>
                <h4 className="m-0 text-sm font-bold text-white">Registered Player Squads</h4>
                <p className="m-0 text-[11px] text-slate-300 mt-0.5">
                  One-click enroll teams created by customers
                </p>
              </div>
              <div className="space-y-2">
                {playerTeams.map((team) => {
                  const alreadyAdded = activeTrn.teams.some(
                    (x) => x.name.toLowerCase() === team.name.toLowerCase()
                  );
                  return (
                    <div
                      key={team.id}
                      className="p-3 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{team.name}</div>
                        <div className="text-[11px] text-slate-300">
                          {team.sport} • Capt: {team.captainName} ({team.members?.length || 0})
                        </div>
                      </div>
                      {alreadyAdded ? (
                        <span className="px-2.5 py-1 rounded-full bg-[#a3e635]/20 text-[#a3e635] border border-[#a3e635]/35 text-[10px] font-bold shrink-0">
                          Enrolled
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onAddTeamToTournament(activeTrn.id, {
                              name: team.name,
                              captain: team.captainName,
                              players: (team.members || []).map((m) => ({
                                name: m.name,
                                position: m.position || '',
                              })),
                            })
                          }
                          className="px-3 py-1 rounded-full bg-[#a3e635] text-slate-950 text-[11px] font-bold shrink-0 hover:bg-[#bef264]"
                        >
                          + Enroll
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
