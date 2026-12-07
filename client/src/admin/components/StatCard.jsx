import React, { useEffect, useState } from 'react';
import { animate, motion } from 'framer-motion';

function AnimatedNumber({ value, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, Number(value) || 0, {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

export function StatCard({
  title,
  value,
  prefix = '',
  suffix = '',
  subtitle,
  trend,
  trendUp = true,
  icon: Icon,
  index = 0,
  light = false,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={`rounded-2xl p-5 border backdrop-blur-xl transition-shadow ${
        light
          ? 'bg-white/75 border-white/60 text-slate-900 shadow-xl hover:shadow-2xl'
          : 'bg-white/14 border-white/20 text-white shadow-xl hover:shadow-2xl hover:bg-white/20'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={`text-xs font-semibold ${light ? 'text-slate-600' : 'text-slate-300'}`}>
          {title}
        </span>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              light
                ? 'bg-slate-900/10 text-slate-900'
                : 'bg-white/15 border border-white/20 text-[#a3e635]'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2 flex-wrap">
        <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          <AnimatedNumber value={value} prefix={prefix} suffix={suffix} />
        </div>
        {trend && (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              trendUp
                ? 'bg-[#a3e635]/20 text-[#bef264] border border-[#a3e635]/40'
                : 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
            } ${light && trendUp ? '!bg-emerald-100 !text-emerald-800 !border-emerald-200' : ''}`}
          >
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <div className={`mt-1.5 text-xs ${light ? 'text-slate-500' : 'text-slate-400'}`}>
          {subtitle}
        </div>
      )}
    </motion.div>
  );
}
