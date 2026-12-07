import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Ban, Check, Clock, Plus, Sparkles } from 'lucide-react';

const HOURS = Array.from({ length: 17 }, (_, i) => 6 + i); // 6 AM to 10 PM

function formatHr(h) {
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr12 = h % 12 === 0 ? 12 : h % 12;
  return `${hr12}:00 ${suffix}`;
}

function addDays(baseIso, delta) {
  const d = new Date(`${baseIso}T00:00:00`);
  d.setDate(d.getDate() + delta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function SlotGrid({
  turfs,
  bookings,
  blocks,
  pricingConfig,
  todayStr,
  onUpdatePricing,
  onUpdateTurfPrice,
  onQuickBookSlot,
  onToggleBlockSlot,
}) {
  const [selectedTurfId, setSelectedTurfId] = useState(turfs[0]?.id || 'turf-a');
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'weekly'
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [activeSlot, setActiveSlot] = useState(null);
  const [blockReason, setBlockReason] = useState('Maintenance');

  const activeTurf = turfs.find((t) => t.id === selectedTurfId) || turfs[0];
  const dates = viewMode === 'daily' ? [selectedDate] : Array.from({ length: 7 }, (_, i) => addDays(selectedDate, i));

  const getSlotStatus = (dateStr, hour) => {
    const isPeak = hour >= pricingConfig.peakStartHour && hour < pricingConfig.peakEndHour;
    const block = blocks.find((blk) => blk.turfId === activeTurf.id && blk.date === dateStr && blk.hour === hour);
    if (block) return { kind: 'blocked', block, isPeak };
    const booking = bookings.find(
      (b) =>
        b.turfId === activeTurf.id &&
        b.date === dateStr &&
        b.hour === hour &&
        b.status !== 'Cancelled'
    );
    if (booking) return { kind: 'booked', booking, isPeak };
    if (isPeak) return { kind: 'peak', isPeak: true };
    return { kind: 'available', isPeak: false };
  };

  return (
    <div className="space-y-4">
      {/* Top Controls + Pricing Rule Strip */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/20 p-5 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedTurfId}
              onChange={(e) => {
                setSelectedTurfId(e.target.value);
                setActiveSlot(null);
              }}
              className="px-3.5 py-2 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white"
            >
              {turfs.map((t) => (
                <option key={t.id} value={t.id} className="text-slate-900">
                  {t.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3.5 py-2 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white"
            />

            <div className="inline-flex rounded-full bg-white/10 p-1 border border-white/20">
              {['daily', 'weekly'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition ${
                    viewMode === mode ? 'bg-[#a3e635] text-slate-950' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Color Legend */}
          <div className="flex items-center gap-3 flex-wrap text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-400" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-300" /> Peak
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-slate-300" /> Booked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-400" /> Blocked
            </span>
          </div>
        </div>

        {/* Peak & Price Settings */}
        <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <label className="text-[11px] font-semibold text-slate-300 flex flex-col gap-1">
            Off-Peak Price (₹/hr)
            <input
              type="number"
              min={0}
              value={activeTurf.pricePerHour}
              onChange={(e) => onUpdateTurfPrice(activeTurf.id, 'pricePerHour', Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs text-white font-bold"
            />
          </label>
          <label className="text-[11px] font-semibold text-slate-300 flex flex-col gap-1">
            Peak Price (₹/hr)
            <input
              type="number"
              min={0}
              value={activeTurf.peakPrice}
              onChange={(e) => onUpdateTurfPrice(activeTurf.id, 'peakPrice', Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs text-white font-bold"
            />
          </label>
          <label className="text-[11px] font-semibold text-slate-300 flex flex-col gap-1">
            Peak Start Hour (0–23)
            <input
              type="number"
              min={0}
              max={23}
              value={pricingConfig.peakStartHour}
              onChange={(e) => onUpdatePricing({ ...pricingConfig, peakStartHour: Number(e.target.value) })}
              className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs text-white font-bold"
            />
          </label>
          <label className="text-[11px] font-semibold text-slate-300 flex flex-col gap-1">
            Peak End Hour (1–24)
            <input
              type="number"
              min={1}
              max={24}
              value={pricingConfig.peakEndHour}
              onChange={(e) => onUpdatePricing({ ...pricingConfig, peakEndHour: Number(e.target.value) })}
              className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs text-white font-bold"
            />
          </label>
        </div>
      </motion.div>

      {/* Grid Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06 }}
        className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-5 shadow-2xl text-slate-900 overflow-x-auto tz-scroll"
      >
        <div
          className={`grid gap-2.5 ${
            viewMode === 'daily'
              ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
              : 'min-w-[780px]'
          }`}
        >
          {viewMode === 'daily' ? (
            HOURS.map((hr) => {
              const info = getSlotStatus(selectedDate, hr);
              const price = info.isPeak ? activeTurf.peakPrice : activeTurf.pricePerHour;
              const tileStyle =
                info.kind === 'blocked'
                  ? 'bg-rose-100 border-rose-300 text-rose-900'
                  : info.kind === 'booked'
                  ? 'bg-slate-200 border-slate-400 text-slate-900'
                  : info.kind === 'peak'
                  ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950 hover:bg-emerald-100';

              return (
                <motion.button
                  key={hr}
                  type="button"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveSlot({ date: selectedDate, hour: hr, info, price })}
                  className={`p-3 rounded-2xl border text-left transition ${tileStyle}`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{formatHr(hr)}</span>
                    {info.isPeak && <Sparkles className="w-3.5 h-3.5 text-amber-600" />}
                  </div>
                  <div className="text-[11px] font-semibold mt-1 capitalize">
                    {info.kind === 'booked'
                      ? info.booking.playerName
                      : info.kind === 'blocked'
                      ? info.block.reason
                      : info.isPeak
                      ? `Peak • ₹${price}`
                      : `Open • ₹${price}`}
                  </div>
                </motion.button>
              );
            })
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-slate-500 text-[11px]">
                  <th className="py-2 px-2 text-left">Time</th>
                  {dates.map((d) => (
                    <th key={d} className="py-2 px-2 text-center font-bold">
                      {d.slice(5)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {HOURS.map((hr) => (
                  <tr key={hr}>
                    <td className="py-1.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                      {formatHr(hr)}
                    </td>
                    {dates.map((d) => {
                      const info = getSlotStatus(d, hr);
                      const price = info.isPeak ? activeTurf.peakPrice : activeTurf.pricePerHour;
                      const chipCls =
                        info.kind === 'blocked'
                          ? 'bg-rose-200/80 text-rose-900'
                          : info.kind === 'booked'
                          ? 'bg-slate-200 text-slate-900'
                          : info.kind === 'peak'
                          ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                          : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200';
                      return (
                        <td key={d} className="p-1">
                          <button
                            type="button"
                            onClick={() => setActiveSlot({ date: d, hour: hr, info, price })}
                            className={`w-full py-1.5 px-2 rounded-lg text-[10px] font-bold transition ${chipCls}`}
                          >
                            {info.kind === 'booked'
                              ? 'Booked'
                              : info.kind === 'blocked'
                              ? 'Blocked'
                              : `₹${price}`}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Selected Slot Action Bar */}
        {activeSlot && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <Clock className="w-4 h-4 text-[#a3e635]" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {activeTurf.name} • {activeSlot.date} at {formatHr(activeSlot.hour)}
                </div>
                <div className="text-xs text-slate-500">
                  {activeSlot.info.kind === 'booked'
                    ? `Booked by ${activeSlot.info.booking.playerName} (${activeSlot.info.booking.status})`
                    : activeSlot.info.kind === 'blocked'
                    ? `Blocked: ${activeSlot.info.block.reason}`
                    : `Available (${activeSlot.info.isPeak ? 'Peak' : 'Standard'} rate: ₹${activeSlot.price}/hr)`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {(activeSlot.info.kind === 'available' || activeSlot.info.kind === 'peak') && (
                <>
                  <input
                    type="text"
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="Block reason..."
                    className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onToggleBlockSlot(activeTurf.id, activeSlot.date, activeSlot.hour, blockReason);
                      setActiveSlot(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-semibold"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    Block Slot
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onQuickBookSlot({
                        turfId: activeTurf.id,
                        date: activeSlot.date,
                        hour: activeSlot.hour,
                        amount: activeSlot.price,
                      });
                      setActiveSlot(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-950 text-white text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#a3e635]" />
                    Book Slot (₹{activeSlot.price})
                  </motion.button>
                </>
              )}

              {activeSlot.info.kind === 'blocked' && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    onToggleBlockSlot(activeTurf.id, activeSlot.date, activeSlot.hour);
                    setActiveSlot(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-950 text-white text-xs font-semibold"
                >
                  <Check className="w-3.5 h-3.5 text-[#a3e635]" />
                  Unblock Slot
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
