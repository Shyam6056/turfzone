import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  MapPin,
  Megaphone,
  Settings,
  Tag,
  Ticket,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

const ICON_MAP = {
  overview: LayoutDashboard,
  bookings: Ticket,
  slots: CalendarClock,
  turfs: MapPin,
  tournaments: Trophy,
  players: Users,
  staff: UserCheck,
  payments: CreditCard,
  offers: Tag,
  reports: BarChart3,
  announcements: Megaphone,
  support: LifeBuoy,
  settings: Settings,
};

export function Sidebar({
  activePage,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  badges = {},
}) {
  const groups = [
    {
      label: 'DASHBOARD',
      items: [{ id: 'overview', label: 'Overview' }],
    },
    {
      label: 'BOOKINGS',
      items: [
        { id: 'bookings', label: 'Bookings', badge: badges.bookings },
        { id: 'slots', label: 'Slots & Calendar' },
        { id: 'turfs', label: 'Turfs/Grounds', badge: badges.turfs },
        { id: 'tournaments', label: 'Tournaments', badge: badges.tournaments },
      ],
    },
    {
      label: 'PEOPLE',
      items: [
        { id: 'players', label: 'Players', badge: badges.players },
        { id: 'staff', label: 'Coaches/Staff' },
      ],
    },
    {
      label: 'BUSINESS',
      items: [
        { id: 'payments', label: 'Payments' },
        { id: 'offers', label: 'Offers & Coupons', badge: badges.offers },
        { id: 'reports', label: 'Reports' },
        { id: 'announcements', label: 'Announcements', badge: badges.announcements },
        { id: 'support', label: 'Support', badge: badges.support },
        { id: 'settings', label: 'Settings' },
      ],
    },
  ];

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 px-3 pt-4 pb-3 border-b border-white/15">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 shrink-0 drop-shadow-[0_4px_12px_rgba(163,230,53,0.28)]">
            <img src="/favicon.svg?v=2" alt="TurfZone logo" className="w-full h-full block object-contain" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="font-bold text-sm text-white tracking-tight truncate">Turf Admin</div>
              <div className="text-[11px] text-slate-400 truncate">TurfZone Control</div>
            </div>
          )}
        </div>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto tz-scroll px-2.5 py-3 space-y-4">
        {groups.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="px-3 mb-1.5 text-[10px] font-bold tracking-widest uppercase text-slate-400">
                {group.label}
              </div>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = ICON_MAP[item.id] || LayoutDashboard;
                const isActive = activePage === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      onSelect(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={`relative w-full flex items-center ${
                      collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-3'
                    } py-2.5 rounded-full text-xs font-semibold transition-colors border-0 bg-transparent ${
                      isActive ? 'text-slate-950' : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={isMobile ? 'sidebarActivePillMobile' : 'sidebarActivePill'}
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#a3e635] to-[#bef264] shadow-lg shadow-lime-400/25"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </span>
                    {(!collapsed || isMobile) && item.badge > 0 && (
                      <span
                        className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-slate-950/90 text-white'
                            : 'bg-white/15 text-slate-200 border border-white/15'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Floating Glass Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        } bg-white/12 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl h-[calc(100vh-2rem)] sticky top-4`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 backdrop-blur-sm flex p-3"
            onClick={onCloseMobile}
          >
            <motion.aside
              initial={{ x: -280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 340, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[268px] max-w-[85vw] h-full bg-[#0b1220]/95 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden"
            >
              {renderNavContent(true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
