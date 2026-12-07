import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ExternalLink,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  Search,
} from 'lucide-react';

export function Topbar({
  searchQuery,
  onSearchChange,
  onOpenMobileNav,
  onRefresh,
  onNavigate,
  onBackToSite,
  onLogout,
  adminName,
  notifications = [],
  players = [],
}) {
  const inputRef = useRef(null);
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const initials = (adminName || 'Admin')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="relative z-30 bg-white/12 backdrop-blur-xl border border-white/20 rounded-2xl shadow-xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-3 flex-1 min-w-[200px]">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden w-9 h-9 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search bookings, players, turfs..."
            className="w-full appearance-none pl-11 pr-16 py-2 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#a3e635]/70 focus:bg-white/15 transition"
          />
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-semibold text-slate-200 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            ⌘K
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Small rounded avatar cluster */}
        <div className="hidden md:flex items-center -space-x-2 mr-1">
          {players.slice(0, 3).map((p) => (
            <div
              key={p.id}
              title={p.name}
              className={`w-7 h-7 rounded-full bg-gradient-to-br ${p.avatarBg} border-2 border-[#0b1220] flex items-center justify-center text-[10px] font-bold text-slate-950`}
            >
              {p.name.slice(0, 1)}
            </div>
          ))}
        </div>

        {/* Icon cluster */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRefresh}
          title="Refresh dashboard"
          className="w-9 h-9 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition"
        >
          <RefreshCw className="w-4 h-4" />
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onNavigate('support')}
          title="Support & Inquiries"
          className="w-9 h-9 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition"
        >
          <MessageSquare className="w-4 h-4" />
        </motion.button>

        <div className="relative">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setBellOpen((v) => !v)}
            title="Notifications"
            className="relative w-9 h-9 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#a3e635] ring-2 ring-[#0b1220]" />
            )}
          </motion.button>

          <AnimatePresence>
            {bellOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#0b1220]/95 backdrop-blur-2xl border border-white/20 shadow-2xl p-3 z-50"
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/15">
                  <span className="text-xs font-bold text-white">Recent Alerts</span>
                  <button
                    type="button"
                    onClick={() => setBellOpen(false)}
                    className="text-[11px] text-[#a3e635] hover:text-white bg-transparent border-0"
                  >
                    Close
                  </button>
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto tz-scroll">
                  {notifications.slice(0, 4).map((n) => (
                    <div key={n.id} className="p-2 rounded-xl bg-white/10 border border-white/10">
                      <div className="text-xs text-white leading-snug">{n.text}</div>
                      <div className="text-[10px] text-slate-400 mt-1">{n.time}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {onBackToSite && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onBackToSite}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white hover:bg-white/25 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Site
          </motion.button>
        )}

        {/* Admin avatar + name + role */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/20">
          <div className="w-9 h-9 rounded-full bg-[#a3e635] text-slate-950 font-extrabold text-xs flex items-center justify-center shadow">
            {initials}
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-xs font-bold text-white">{adminName || 'Admin'}</div>
            <div className="text-[10px] text-slate-400">Arena Owner</div>
          </div>
          {onLogout && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              title="Sign Out"
              className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white/85 hover:text-white hover:bg-rose-500/30 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}
