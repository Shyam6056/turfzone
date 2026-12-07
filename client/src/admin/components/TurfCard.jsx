import React from 'react';
import { motion } from 'framer-motion';
import { Edit3, Maximize2 } from 'lucide-react';

export function TurfCard({ turf, index = 0, onToggleActive, onEdit }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 shadow-2xl overflow-hidden text-slate-900 flex flex-col"
    >
      <div className="relative h-44 bg-slate-900 overflow-hidden">
        <img
          src={turf.image}
          alt={turf.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {turf.sports.map((s) => (
            <span
              key={s}
              className="px-2.5 py-0.5 rounded-full bg-slate-950/75 backdrop-blur-md text-[#a3e635] text-[10px] font-bold border border-white/15"
            >
              {s}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onToggleActive(turf.id)}
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold backdrop-blur-md border transition ${
            turf.active
              ? 'bg-emerald-400/90 text-slate-950 border-emerald-200'
              : 'bg-slate-800/80 text-slate-200 border-white/20'
          }`}
        >
          {turf.active ? 'Active' : 'Inactive'}
        </button>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-950/55 px-2.5 py-1 rounded-full backdrop-blur-md">
            <Maximize2 className="w-3 h-3 text-[#a3e635]" />
            {turf.size}
          </span>
          <span className="text-[11px] font-bold bg-slate-950/55 px-2.5 py-1 rounded-full backdrop-blur-md">
            {turf.utilization}% util
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h4 className="m-0 text-sm font-bold text-slate-900">{turf.name}</h4>
          <p className="m-0 mt-1 text-xs text-slate-500">{turf.surface}</p>
        </div>

        <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
          <div>
            <div className="text-lg font-extrabold text-slate-900">
              ₹{turf.pricePerHour.toLocaleString('en-IN')}
              <span className="text-xs font-medium text-slate-500">/hr</span>
            </div>
            <div className="text-[11px] text-slate-500">Peak ₹{turf.peakPrice}/hr</div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onEdit(turf)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-950 text-white text-xs font-semibold shadow-md"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#a3e635]" />
            Edit
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
