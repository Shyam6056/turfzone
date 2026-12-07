import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, CalendarCheck2, IndianRupee, Plus, UserPlus } from 'lucide-react';
import { MONTHLY_REVENUE_SERIES, SPORT_COLORS } from '../../data/adminMockData';
import { ChartCard } from '../components/ChartCard';
import { StatCard } from '../components/StatCard';

export function OverviewPage({
  bookings,
  turfs,
  players,
  todayStr,
  onOpenRecordPayment,
  onOpenBookings,
}) {
  const [monthsRange, setMonthsRange] = useState(6);

  const todaysBookings = bookings.filter((b) => b.date === todayStr && b.status !== 'Cancelled');
  const revenueToday = todaysBookings.reduce((sum, b) => sum + Number(b.paidAmount || b.amount || 0), 0);
  const avgUtilization = turfs.length
    ? Math.round(turfs.reduce((s, t) => s + Number(t.utilization || 70), 0) / turfs.length)
    : 75;

  const revenueSlice = useMemo(
    () => MONTHLY_REVENUE_SERIES.slice(-monthsRange),
    [monthsRange]
  );

  const sportData = useMemo(() => {
    const counts = {};
    bookings.forEach((b) => {
      if (b.status === 'Cancelled') return;
      counts[b.sport] = (counts[b.sport] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: SPORT_COLORS[name] || '#a3e635',
    }));
  }, [bookings]);

  const upcomingBookings = bookings
    .filter((b) => b.date >= todayStr && (b.status === 'Confirmed' || b.status === 'Pending'))
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          index={0}
          title="Today's bookings"
          value={todaysBookings.length}
          trend="+18%"
          subtitle="Across active turfs & courts"
          icon={CalendarCheck2}
        />
        <StatCard
          index={1}
          title="Revenue today"
          value={revenueToday}
          prefix="₹"
          trend="+14%"
          subtitle="UPI, Card & Cash settled"
          icon={IndianRupee}
        />
        <StatCard
          index={2}
          title="Slot utilization"
          value={avgUtilization}
          suffix="%"
          trend="+6%"
          subtitle="Peak & off-peak average"
          icon={Activity}
        />
        <StatCard
          index={3}
          title="New players"
          value={players.length + 18}
          trend="+9%"
          subtitle="Registered this month"
          icon={UserPlus}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <ChartCard
          index={4}
          className="xl:col-span-2"
          title="Revenue"
          subtitle={`Last ${monthsRange} months turf collection`}
          action={
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex rounded-full bg-slate-900/8 p-1 border border-slate-200">
                {[3, 6, 9].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMonthsRange(m)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                      monthsRange === m
                        ? 'bg-[#a3e635] text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m}M
                  </button>
                ))}
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenRecordPayment}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-950 text-white text-xs font-semibold shadow-md"
              >
                <Plus className="w-3.5 h-3.5 text-[#a3e635]" />
                Record payment
              </motion.button>
            </div>
          }
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueSlice} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a3e635" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#0f172a" stopOpacity={0.9} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid rgba(255,255,255,0.5)',
                    background: 'rgba(15,23,42,0.92)',
                    color: '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill="url(#revBarGrad)"
                  radius={[10, 10, 4, 4]}
                  isAnimationActive
                  animationDuration={750}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          index={5}
          title="Bookings by sport"
          subtitle="Active distribution across courts"
        >
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sportData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={54}
                  outerRadius={80}
                  paddingAngle={4}
                  startAngle={90}
                  endAngle={-270}
                  isAnimationActive
                  animationDuration={850}
                >
                  {sportData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="rgba(255,255,255,0.8)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    background: 'rgba(15,23,42,0.92)',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-2">
            {sportData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="font-bold text-slate-900">{s.value} slots</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Upcoming Bookings List */}
      <ChartCard
        index={6}
        title="Upcoming bookings"
        subtitle="Next confirmed & pending matches"
        action={
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenBookings}
            className="px-3.5 py-1.5 rounded-full bg-slate-900/10 text-slate-900 text-xs font-bold hover:bg-slate-900/15"
          >
            View all
          </motion.button>
        }
      >
        <div className="divide-y divide-slate-200/70">
          {upcomingBookings.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">No upcoming bookings right now.</div>
          ) : (
            upcomingBookings.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-slate-950 text-[#a3e635] text-xs font-extrabold flex items-center justify-center">
                    {b.sport.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {b.playerName} • <span className="text-slate-500 font-semibold">{b.turfName}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {b.date} • {b.time} • {b.sport}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold text-slate-900">
                    ₹{b.amount.toLocaleString('en-IN')}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      b.status === 'Confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </ChartCard>
    </div>
  );
}
