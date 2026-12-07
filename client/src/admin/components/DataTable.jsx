import React from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, XCircle } from 'lucide-react';

const STATUS_STYLES = {
  Confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
  Completed: 'bg-sky-100 text-sky-800 border-sky-200',
};

export function DataTable({
  bookings,
  turfs,
  filters,
  onFilterChange,
  onConfirm,
  onCancel,
  onReschedule,
}) {
  const sports = ['All', 'Football', 'Cricket', 'Box Cricket', 'Badminton', 'Pickleball'];
  const statuses = ['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38 }}
      className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 shadow-2xl text-slate-900 overflow-hidden"
    >
      {/* Filters Bar */}
      <div className="p-5 border-b border-slate-200/70 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="m-0 text-base font-bold text-slate-900">Bookings Directory</h3>
          <p className="m-0 text-xs text-slate-500 mt-0.5">
            Showing {bookings.length} booking(s) matching current filters
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={filters.date}
            onChange={(e) => onFilterChange({ ...filters, date: e.target.value })}
            className="px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800"
          />
          {filters.date && (
            <button
              type="button"
              onClick={() => onFilterChange({ ...filters, date: '' })}
              className="px-2.5 py-1.5 rounded-full bg-slate-200/80 text-[11px] font-semibold text-slate-700 hover:bg-slate-300"
            >
              All Dates
            </button>
          )}

          <select
            value={filters.turfId}
            onChange={(e) => onFilterChange({ ...filters, turfId: e.target.value })}
            className="px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800"
          >
            <option value="All">All Turfs</option>
            {turfs.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            value={filters.sport}
            onChange={(e) => onFilterChange({ ...filters, sport: e.target.value })}
            className="px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800"
          >
            {sports.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Sports' : s}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
            className="px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800"
          >
            {statuses.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Status' : st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto tz-scroll">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-900/5 text-slate-500 uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4 font-bold">Booking ID</th>
              <th className="py-3.5 px-4 font-bold">Player</th>
              <th className="py-3.5 px-4 font-bold">Turf & Sport</th>
              <th className="py-3.5 px-4 font-bold">Date & Time</th>
              <th className="py-3.5 px-4 font-bold">Amount</th>
              <th className="py-3.5 px-4 font-bold">Status</th>
              <th className="py-3.5 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70">
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500 text-sm">
                  No bookings found for the selected filters.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/60 transition">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{b.id}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{b.playerName}</div>
                    <div className="text-[11px] text-slate-500">{b.phone}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-800">{b.turfName}</div>
                    <div className="text-[11px] text-slate-500">{b.sport}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-800">{b.date}</div>
                    <div className="text-[11px] text-slate-500">{b.time}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">₹{b.amount.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-slate-500">
                      Paid ₹{b.paidAmount.toLocaleString('en-IN')} ({b.paymentMethod})
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        STATUS_STYLES[b.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      {b.status === 'Pending' && (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onConfirm(b.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950 text-white text-[11px] font-semibold"
                        >
                          <CheckCircle2 className="w-3 h-3 text-[#a3e635]" />
                          Confirm
                        </motion.button>
                      )}
                      {(b.status === 'Confirmed' || b.status === 'Pending') && (
                        <>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onReschedule(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold hover:bg-slate-100"
                          >
                            <CalendarClock className="w-3 h-3" />
                            Reschedule
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onCancel(b.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold hover:bg-rose-100"
                          >
                            <XCircle className="w-3 h-3" />
                            Cancel
                          </motion.button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
