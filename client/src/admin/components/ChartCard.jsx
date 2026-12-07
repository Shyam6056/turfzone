import React from 'react';
import { motion } from 'framer-motion';

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  index = 0,
  light = true,
  className = '',
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={`rounded-3xl p-5 sm:p-6 border backdrop-blur-xl shadow-2xl transition-shadow ${
        light
          ? 'bg-white/75 border-white/60 text-slate-900'
          : 'bg-white/14 border-white/20 text-white'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
        <div>
          <h3 className="m-0 text-base font-bold tracking-tight">{title}</h3>
          {subtitle && (
            <p className={`m-0 mt-0.5 text-xs ${light ? 'text-slate-500' : 'text-slate-400'}`}>
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="flex items-center gap-2 flex-wrap">{action}</div>}
      </div>
      {children}
    </motion.section>
  );
}
