import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { History, Plus } from 'lucide-react';
import {
  INITIAL_ACTIVITY,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_BLOCKS,
  INITIAL_BOOKINGS,
  INITIAL_OFFERS,
  INITIAL_PAYMENTS,
  INITIAL_PLAYERS,
  INITIAL_PRICING_CONFIG,
  INITIAL_STAFF,
  INITIAL_SUPPORT,
  INITIAL_TEAMS,
  INITIAL_TOURNAMENTS,
  INITIAL_TURFS,
  TODAY_STR,
} from '../data/adminMockData';
import './admin.css';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DataTable } from './components/DataTable';
import { SlotGrid } from './components/SlotGrid';
import { TurfCard } from './components/TurfCard';
import {
  ActivityLogModal,
  EditTurfModal,
  NewAnnouncementModal,
  NewBookingModal,
  RecordPaymentModal,
  RescheduleModal,
} from './components/Modals';
import { OverviewPage } from './pages/OverviewPage';
import { TournamentsPage } from './pages/TournamentsPage';
import {
  AnnouncementsPage,
  OffersPage,
  PaymentsPage,
  PlayersPage,
  ReportsPage,
  SettingsPage,
  StaffPage,
  SupportPage,
} from './pages/BusinessPages';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatReadableDate() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function SkeletonLoader() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl border border-white/20 tz-skeleton" />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="h-64 xl:col-span-2 rounded-3xl border border-white/20 tz-skeleton" />
        <div className="h-64 rounded-3xl border border-white/20 tz-skeleton" />
      </div>
    </div>
  );
}

export function AdminDashboard({
  initialAdminName = 'Admin',
  initialTournaments,
  initialTeams,
  onUpdateTournaments,
  onUpdateAdminName,
  onBackToSite,
  onLogout,
}) {
  const [activePage, setActivePage] = useState('overview');
  const [loadingPage, setLoadingPage] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [adminName, setAdminName] = useState(initialAdminName);

  // Mock / PHP-MySQL replaceable state
  const [turfs, setTurfs] = useState(INITIAL_TURFS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [blocks, setBlocks] = useState(INITIAL_BLOCKS);
  const [players] = useState(INITIAL_PLAYERS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [offers, setOffers] = useState(INITIAL_OFFERS);
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [supportItems, setSupportItems] = useState(INITIAL_SUPPORT);
  const [activityLog, setActivityLog] = useState(INITIAL_ACTIVITY);
  const [pricingConfig, setPricingConfig] = useState(INITIAL_PRICING_CONFIG);
  const [tournaments, setTournaments] = useState(
    initialTournaments?.length ? initialTournaments : INITIAL_TOURNAMENTS
  );
  const [registeredTeams] = useState(
    initialTeams?.length ? initialTeams : INITIAL_TEAMS
  );

  const updateTournaments = (updater) => {
    setTournaments((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      onUpdateTournaments?.(next);
      return next;
    });
  };

  const [bookingFilters, setBookingFilters] = useState({
    date: '',
    turfId: 'All',
    sport: 'All',
    status: 'All',
  });

  // Modals
  const [newBookingOpen, setNewBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [recordPaymentOpen, setRecordPaymentOpen] = useState(false);
  const [editingTurf, setEditingTurf] = useState(null);
  const [reschedulingBooking, setReschedulingBooking] = useState(null);
  const [announcementModal, setAnnouncementModal] = useState({ open: false, initial: null });

  const switchPage = (nextPage) => {
    if (nextPage === activePage) return;
    setLoadingPage(true);
    setActivePage(nextPage);
  };

  useEffect(() => {
    if (!loadingPage) return;
    const t = setTimeout(() => setLoadingPage(false), 180);
    return () => clearTimeout(t);
  }, [loadingPage, activePage]);

  const addActivity = (text) => {
    setActivityLog((prev) => [{ id: `ACT-${Date.now()}`, time: 'Just now', text }, ...prev]);
  };

  const todayBookingsCount = bookings.filter(
    (b) => b.date === TODAY_STR && b.status !== 'Cancelled'
  ).length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingFilters.date && b.date !== bookingFilters.date) return false;
      if (bookingFilters.turfId !== 'All' && b.turfId !== bookingFilters.turfId) return false;
      if (bookingFilters.sport !== 'All' && b.sport !== bookingFilters.sport) return false;
      if (bookingFilters.status !== 'All' && b.status !== bookingFilters.status) return false;
      if (q) {
        return (
          b.id.toLowerCase().includes(q) ||
          b.playerName.toLowerCase().includes(q) ||
          b.turfName.toLowerCase().includes(q) ||
          b.sport.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, bookingFilters, searchQuery]);

  const handleConfirmBooking = (id) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'Confirmed', paidAmount: b.amount } : b))
    );
    addActivity(`Confirmed booking ${id}`);
  };

  const handleCancelBooking = (id) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b)));
    addActivity(`Cancelled booking ${id}`);
  };

  const handleRescheduleSave = (id, patch) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    addActivity(`Rescheduled ${id} to ${patch.date} (${patch.time})`);
  };

  const handleCreateBooking = (data) => {
    const id = `TZ-${Math.floor(2500 + Math.random() * 7000)}`;
    setBookings((prev) => [{ id, ...data }, ...prev]);
    addActivity(`Created booking ${id} for ${data.playerName} (${data.turfName})`);
  };

  const handleToggleBlockSlot = (turfId, date, hour, reason = 'Maintenance') => {
    const existing = blocks.find((blk) => blk.turfId === turfId && blk.date === date && blk.hour === hour);
    if (existing) {
      setBlocks((prev) => prev.filter((blk) => blk.id !== existing.id));
      addActivity(`Unblocked slot on ${date} (${hour}:00)`);
    } else {
      setBlocks((prev) => [
        { id: `BLK-${Date.now()}`, turfId, date, hour, reason: reason || 'Maintenance' },
        ...prev,
      ]);
      addActivity(`Blocked slot on ${date} (${hour}:00) — ${reason}`);
    }
  };

  const handleUpdateTurfPrice = (turfId, field, value) => {
    setTurfs((prev) => prev.map((t) => (t.id === turfId ? { ...t, [field]: value } : t)));
  };

  const handleResetDemo = () => {
    setTurfs(INITIAL_TURFS);
    setBookings(INITIAL_BOOKINGS);
    setBlocks(INITIAL_BLOCKS);
    setStaff(INITIAL_STAFF);
    setPayments(INITIAL_PAYMENTS);
    setOffers(INITIAL_OFFERS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setSupportItems(INITIAL_SUPPORT);
    setActivityLog(INITIAL_ACTIVITY);
    setPricingConfig(INITIAL_PRICING_CONFIG);
    updateTournaments(INITIAL_TOURNAMENTS);
    addActivity('Reset demo data to defaults');
  };

  const renderPageBody = () => {
    if (loadingPage) return <SkeletonLoader />;

    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            bookings={bookings}
            turfs={turfs}
            players={players}
            todayStr={TODAY_STR}
            onOpenRecordPayment={() => setRecordPaymentOpen(true)}
            onOpenBookings={() => switchPage('bookings')}
          />
        );
      case 'bookings':
        return (
          <DataTable
            bookings={filteredBookings}
            turfs={turfs}
            filters={bookingFilters}
            onFilterChange={setBookingFilters}
            onConfirm={handleConfirmBooking}
            onCancel={handleCancelBooking}
            onReschedule={(b) => setReschedulingBooking(b)}
          />
        );
      case 'slots':
        return (
          <SlotGrid
            turfs={turfs}
            bookings={bookings}
            blocks={blocks}
            pricingConfig={pricingConfig}
            todayStr={TODAY_STR}
            onUpdatePricing={setPricingConfig}
            onUpdateTurfPrice={handleUpdateTurfPrice}
            onToggleBlockSlot={handleToggleBlockSlot}
            onQuickBookSlot={(prefill) => {
              setBookingPrefill(prefill);
              setNewBookingOpen(true);
            }}
          />
        );
      case 'turfs':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {turfs.map((turf, idx) => (
              <TurfCard
                key={turf.id}
                turf={turf}
                index={idx}
                onToggleActive={(id) =>
                  setTurfs((prev) => prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t)))
                }
                onEdit={(t) => setEditingTurf(t)}
              />
            ))}
          </div>
        );
      case 'tournaments':
        return (
          <TournamentsPage
            tournaments={tournaments}
            registeredTeams={registeredTeams}
            turfs={turfs}
            todayStr={TODAY_STR}
            onCreateTournament={(payload) => {
              const id = `TRN-${Date.now()}`;
              const created = {
                id,
                ...payload,
                teams: [],
                matches: [],
              };
              updateTournaments((prev) => [created, ...prev]);
              addActivity(`Created tournament "${created.name}"`);
              return id;
            }}
            onDeleteTournament={(tid) => {
              updateTournaments((prev) => prev.filter((t) => t.id !== tid));
              addActivity(`Removed tournament ${tid}`);
            }}
            onAddRegisteredTeam={(tid, team) => {
              updateTournaments((prev) =>
                prev.map((t) => {
                  if (t.id !== tid) return t;
                  if (t.teams.some((x) => x.name.toLowerCase() === team.name.toLowerCase())) return t;
                  return {
                    ...t,
                    teams: [
                      ...t.teams,
                      {
                        id: `TT-${Date.now()}`,
                        name: team.name,
                        captain: team.captainName || 'Captain',
                        players: (team.members || []).map((m) => ({
                          name: m.name,
                          position: m.position || '',
                        })),
                      },
                    ],
                  };
                })
              );
              addActivity(`Enrolled squad "${team.name}" in tournament`);
            }}
            onCreateTournamentTeam={(tid, { name, captain }) => {
              updateTournaments((prev) =>
                prev.map((t) => {
                  if (t.id !== tid) return t;
                  if (t.teams.some((x) => x.name.toLowerCase() === name.toLowerCase())) return t;
                  return {
                    ...t,
                    teams: [
                      ...t.teams,
                      {
                        id: `TT-${Date.now()}`,
                        name,
                        captain,
                        players: [{ name: captain, position: 'Captain' }],
                      },
                    ],
                  };
                })
              );
              addActivity(`Added team "${name}" to tournament`);
            }}
            onRemoveTournamentTeam={(tid, teamId) => {
              updateTournaments((prev) =>
                prev.map((t) =>
                  t.id === tid ? { ...t, teams: t.teams.filter((x) => x.id !== teamId) } : t
                )
              );
              addActivity(`Removed team ${teamId} from tournament`);
            }}
            onScheduleMatch={(tid, match) => {
              updateTournaments((prev) =>
                prev.map((t) =>
                  t.id === tid
                    ? {
                        ...t,
                        matches: [
                          {
                            id: `M-${Date.now()}`,
                            ...match,
                            scoreA: 0,
                            scoreB: 0,
                            status: 'Scheduled',
                          },
                          ...t.matches,
                        ],
                      }
                    : t
                )
              );
              addActivity(`Scheduled match: ${match.teamA} vs ${match.teamB}`);
            }}
            onSaveScore={(tid, mid, draft) => {
              updateTournaments((prev) =>
                prev.map((t) =>
                  t.id === tid
                    ? {
                        ...t,
                        matches: t.matches.map((m) =>
                          m.id === mid
                            ? {
                                ...m,
                                scoreA: draft.scoreA,
                                scoreB: draft.scoreB,
                                status: draft.status,
                              }
                            : m
                        ),
                      }
                    : t
                )
              );
              addActivity(
                `Updated match ${mid} score (${draft.scoreA} - ${draft.scoreB}, ${draft.status})`
              );
            }}
            onDeleteMatch={(tid, mid) => {
              updateTournaments((prev) =>
                prev.map((t) =>
                  t.id === tid ? { ...t, matches: t.matches.filter((m) => m.id !== mid) } : t
                )
              );
              addActivity(`Deleted match ${mid}`);
            }}
          />
        );
      case 'players':
        return <PlayersPage players={players} searchQuery={searchQuery} />;
      case 'staff':
        return (
          <StaffPage
            staff={staff}
            onToggleStatus={(id) =>
              setStaff((prev) =>
                prev.map((s) =>
                  s.id === id ? { ...s, status: s.status === 'On Duty' ? 'Off Shift' : 'On Duty' } : s
                )
              )
            }
            onAddStaff={(item) =>
              setStaff((prev) => [
                {
                  id: `ST-${Date.now()}`,
                  ...item,
                  shift: '9:00 AM – 6:00 PM',
                  phone: '+91 98451 20099',
                  status: 'On Duty',
                },
                ...prev,
              ])
            }
          />
        );
      case 'payments':
        return (
          <PaymentsPage
            payments={payments}
            onMarkPaid={(id) => {
              setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Paid' } : p)));
              addActivity(`Marked payment ${id} as Paid`);
            }}
          />
        );
      case 'offers':
        return (
          <OffersPage
            offers={offers}
            onToggleOffer={(id) =>
              setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o)))
            }
            onAddOffer={(o) =>
              setOffers((prev) => [
                { id: `OFR-${Date.now()}`, ...o, validTill: '2026-12-31', usedCount: 0, active: true },
                ...prev,
              ])
            }
            onDeleteOffer={(id) => setOffers((prev) => prev.filter((o) => o.id !== id))}
          />
        );
      case 'reports':
        return <ReportsPage turfs={turfs} bookings={bookings} />;
      case 'announcements':
        return (
          <AnnouncementsPage
            announcements={announcements}
            onNew={() => setAnnouncementModal({ open: true, initial: null })}
            onEdit={(a) => setAnnouncementModal({ open: true, initial: a })}
            onDelete={(id) => setAnnouncements((prev) => prev.filter((a) => a.id !== id))}
          />
        );
      case 'support':
        return (
          <SupportPage
            items={supportItems}
            onToggle={(id) =>
              setSupportItems((prev) =>
                prev.map((i) =>
                  i.id === id ? { ...i, status: i.status === 'Resolved' ? 'Open' : 'Resolved' } : i
                )
              )
            }
            onDelete={(id) => setSupportItems((prev) => prev.filter((i) => i.id !== id))}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            adminName={adminName}
            onSaveAdminName={(nextName) => {
              setAdminName(nextName);
              onUpdateAdminName?.(nextName);
            }}
            pricingConfig={pricingConfig}
            onUpdatePricing={setPricingConfig}
            onResetDemo={handleResetDemo}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="tz-admin-shell">
      {/* Soft blurred ambient blobs */}
      <div className="tz-blob tz-blob-1" />
      <div className="tz-blob tz-blob-2" />
      <div className="tz-blob tz-blob-3" />

      <div className="relative z-10 max-w-[1440px] mx-auto p-3 sm:p-4 lg:p-5 flex gap-4 lg:gap-5 items-start">
        <Sidebar
          activePage={activePage}
          onSelect={switchPage}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
          badges={{
            bookings: pendingCount,
            turfs: turfs.filter((t) => t.active).length,
            tournaments: tournaments.length,
            players: players.length,
            offers: offers.filter((o) => o.active).length,
            announcements: announcements.filter((a) => a.status === 'Live').length,
            support: supportItems.filter((s) => s.status !== 'Resolved').length,
          }}
        />

        <div className="flex-1 min-w-0 space-y-4">
          <Topbar
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              if (val && activePage === 'overview') switchPage('bookings');
            }}
            onOpenMobileNav={() => setMobileNavOpen(true)}
            onRefresh={() => {
              setLoadingPage(true);
              addActivity('Refreshed dashboard metrics');
            }}
            onNavigate={switchPage}
            onBackToSite={onBackToSite}
            onLogout={onLogout}
            adminName={adminName}
            notifications={activityLog}
            players={players}
          />

          {/* Main Area Greeting + Action Cluster */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36 }}
            className="rounded-3xl bg-white/12 backdrop-blur-xl border border-white/20 px-5 py-4 shadow-xl flex items-center justify-between gap-4 flex-wrap"
          >
            <div>
              <h1 className="m-0 text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {getGreeting()}, {adminName}
              </h1>
              <p className="m-0 mt-1 text-xs text-slate-300">
                {formatReadableDate()} •{' '}
                <span className="font-semibold text-white">
                  {todayBookingsCount} bookings today, {pendingCount} pending
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActivityOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-xs font-semibold text-white hover:bg-white/25"
              >
                <History className="w-3.5 h-3.5 text-[#a3e635]" />
                Activity log
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setBookingPrefill(null);
                  setNewBookingOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-bold shadow-lg"
              >
                <Plus className="w-3.5 h-3.5 text-[#a3e635]" />
                New booking
              </motion.button>
            </div>
          </motion.div>

          {/* Animated Page Transition Area */}
          <AnimatePresence mode="wait">
            <motion.main
              key={loadingPage ? 'loading' : activePage}
              initial={{ opacity: 0, filter: 'blur(6px)', y: 8 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              exit={{ opacity: 0, filter: 'blur(6px)', y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {renderPageBody()}
            </motion.main>
          </AnimatePresence>
        </div>
      </div>

      {/* Modals */}
      <NewBookingModal
        key={bookingPrefill ? `${bookingPrefill.turfId}-${bookingPrefill.hour}` : 'new'}
        open={newBookingOpen}
        turfs={turfs}
        todayStr={TODAY_STR}
        prefill={bookingPrefill}
        onClose={() => setNewBookingOpen(false)}
        onSave={handleCreateBooking}
      />

      <EditTurfModal
        key={editingTurf?.id || 'edit-turf'}
        turf={editingTurf}
        onClose={() => setEditingTurf(null)}
        onSave={(updated) => {
          setTurfs((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
          addActivity(`Updated turf ${updated.name}`);
        }}
      />

      <ActivityLogModal
        open={activityOpen}
        items={activityLog}
        onClose={() => setActivityOpen(false)}
      />

      <RecordPaymentModal
        open={recordPaymentOpen}
        bookings={bookings}
        onClose={() => setRecordPaymentOpen(false)}
        onRecord={({ player, amount, method }) => {
          const id = `PAY-${Math.floor(810 + Math.random() * 180)}`;
          setPayments((prev) => [
            {
              id,
              bookingId: 'MANUAL',
              player,
              turf: turfs[0]?.name || 'Arena A',
              date: TODAY_STR,
              amount,
              method,
              status: 'Paid',
            },
            ...prev,
          ]);
          addActivity(`Recorded ₹${amount} (${method}) payment from ${player}`);
        }}
      />

      <RescheduleModal
        key={reschedulingBooking?.id || 'resched'}
        booking={reschedulingBooking}
        onClose={() => setReschedulingBooking(null)}
        onSave={handleRescheduleSave}
      />

      <NewAnnouncementModal
        key={announcementModal.initial?.id || (announcementModal.open ? 'new-ann' : 'closed-ann')}
        open={announcementModal.open}
        initial={announcementModal.initial}
        onClose={() => setAnnouncementModal({ open: false, initial: null })}
        onSave={(payload) => {
          if (payload.id) {
            setAnnouncements((prev) => prev.map((a) => (a.id === payload.id ? { ...a, ...payload } : a)));
            addActivity(`Updated announcement "${payload.title}"`);
          } else {
            setAnnouncements((prev) => [{ ...payload, id: `ANN-${Date.now()}` }, ...prev]);
            addActivity(`Published announcement "${payload.title}"`);
          }
        }}
      />
    </div>
  );
}
