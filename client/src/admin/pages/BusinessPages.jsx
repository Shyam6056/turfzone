import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Edit3,
  IndianRupee,
  Megaphone,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Tag,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { MONTHLY_REVENUE_SERIES } from '../../data/adminMockData';
import { ChartCard } from '../components/ChartCard';
import { StatCard } from '../components/StatCard';

function exportToCsv(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

export function PlayersPage({ players, searchQuery }) {
  const [localSearch, setLocalSearch] = useState('');
  const q = (localSearch || searchQuery || '').trim().toLowerCase();
  const filtered = players.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.sport.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/20 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="m-0 text-base font-bold text-white">Players Directory ({filtered.length})</h3>
          <p className="m-0 text-xs text-slate-300">Frequent players, contact details, and booking history</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter players..."
            className="w-full appearance-none pl-9 pr-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs text-white placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p, idx) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-5 shadow-xl text-slate-900"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${p.avatarBg} text-slate-950 font-extrabold text-sm flex items-center justify-center shadow`}
              >
                {p.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm truncate">{p.name}</div>
                <div className="text-xs text-slate-500 inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {p.phone}
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-[#a3e635] text-[10px] font-bold">
                {p.sport}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200/70 text-center">
              <div>
                <div className="text-[10px] text-slate-500 font-semibold">Bookings</div>
                <div className="text-sm font-extrabold">{p.totalBookings}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-semibold">Spent</div>
                <div className="text-sm font-extrabold">₹{p.totalSpent.toLocaleString('en-IN')}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-semibold">Last Visit</div>
                <div className="text-xs font-bold mt-0.5">{p.lastVisit}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function StaffPage({ staff, onToggleStatus, onAddStaff }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [turf, setTurf] = useState('All Turfs');

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddStaff({ name: name.trim(), role: role.trim() || 'Turf Coordinator', turf });
    setName('');
    setRole('');
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={submit}
        className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/20 p-4 flex flex-wrap items-center gap-2.5"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Coach / staff name..."
          className="flex-1 min-w-[160px] px-3.5 py-2 rounded-full bg-white/15 border border-white/20 text-xs text-white placeholder:text-slate-400"
          required
        />
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Role (e.g. Cricket Coach)"
          className="flex-1 min-w-[160px] px-3.5 py-2 rounded-full bg-white/15 border border-white/20 text-xs text-white placeholder:text-slate-400"
        />
        <input
          type="text"
          value={turf}
          onChange={(e) => setTurf(e.target.value)}
          placeholder="Assigned turf"
          className="w-44 px-3.5 py-2 rounded-full bg-white/15 border border-white/20 text-xs text-white placeholder:text-slate-400"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5 text-[#a3e635]" /> Add Staff
        </motion.button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {staff.map((st, idx) => (
          <motion.div
            key={st.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-5 shadow-xl text-slate-900 flex items-center justify-between gap-3 flex-wrap"
          >
            <div>
              <div className="text-sm font-bold">{st.name}</div>
              <div className="text-xs text-slate-600 font-medium">{st.role}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                {st.turf} • {st.shift} • {st.phone}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleStatus(st.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                st.status === 'On Duty'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : 'bg-slate-200 text-slate-700 border-slate-300'
              }`}
            >
              {st.status}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function PaymentsPage({ payments, onMarkPaid }) {
  const totalCollected = payments
    .filter((p) => p.status === 'Paid')
    .reduce((s, p) => s + p.amount, 0);
  const totalPending = payments
    .filter((p) => p.status === 'Pending')
    .reduce((s, p) => s + p.amount, 0);
  const totalRefunds = payments
    .filter((p) => p.status === 'Refunded')
    .reduce((s, p) => s + p.amount, 0);
  const avgVal = payments.length
    ? Math.round(payments.reduce((s, p) => s + p.amount, 0) / payments.length)
    : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard index={0} title="Total collected" value={totalCollected} prefix="₹" trend="+16%" icon={IndianRupee} />
        <StatCard index={1} title="Pending" value={totalPending} prefix="₹" subtitle="Due at turf counter" icon={Clock} />
        <StatCard index={2} title="Refunds" value={totalRefunds} prefix="₹" trendUp={false} icon={RotateCcw} />
        <StatCard index={3} title="Average booking value" value={avgVal} prefix="₹" trend="+4%" icon={TrendingUp} />
      </div>

      <ChartCard
        index={4}
        title="Monthly collections"
        subtitle="Revenue trend across all turfs"
        action={
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => exportToCsv('turfzone-payments.csv', payments)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5 text-[#a3e635]" /> Export CSV
          </motion.button>
        }
      >
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY_REVENUE_SERIES} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Collected']} />
              <Bar dataKey="revenue" fill="#0f172a" radius={[8, 8, 2, 2]} isAnimationActive animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 shadow-2xl overflow-hidden text-slate-900">
        <div className="p-4 border-b border-slate-200/70 flex items-center justify-between">
          <h3 className="m-0 text-sm font-bold">Payment Ledger</h3>
          <span className="text-xs text-slate-500">{payments.length} transactions</span>
        </div>
        <div className="overflow-x-auto tz-scroll">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900/5 text-slate-500 text-[10px] uppercase">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Turf</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-white/60">
                  <td className="py-3 px-4 font-bold">{p.id}</td>
                  <td className="py-3 px-4 font-semibold">{p.player}</td>
                  <td className="py-3 px-4 text-slate-600">{p.turf}</td>
                  <td className="py-3 px-4">{p.method}</td>
                  <td className="py-3 px-4 font-bold">₹{p.amount.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        p.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {p.status === 'Pending' && (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onMarkPaid(p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-950 text-white text-[11px] font-semibold"
                      >
                        <CheckCircle2 className="w-3 h-3 text-[#a3e635]" /> Mark as paid
                      </motion.button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function OffersPage({ offers, onToggleOffer, onAddOffer, onDeleteOffer }) {
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('15% OFF');
  const [description, setDescription] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    onAddOffer({
      code: code.trim().toUpperCase(),
      discount: discount.trim() || '10% OFF',
      description: description.trim() || 'Limited time turf discount',
    });
    setCode('');
    setDescription('');
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={submit}
        className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/20 p-4 flex flex-wrap items-center gap-2.5"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Coupon code (e.g. TURF20)"
          className="w-44 px-3.5 py-2 rounded-full bg-white/15 border border-white/20 text-xs text-white placeholder:text-slate-400"
          required
        />
        <input
          type="text"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
          placeholder="Discount label"
          className="w-36 px-3.5 py-2 rounded-full bg-white/15 border border-white/20 text-xs text-white placeholder:text-slate-400"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description..."
          className="flex-1 min-w-[180px] px-3.5 py-2 rounded-full bg-white/15 border border-white/20 text-xs text-white placeholder:text-slate-400"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-semibold"
        >
          <Tag className="w-3.5 h-3.5 text-[#a3e635]" /> Create Offer
        </motion.button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {offers.map((o, idx) => (
          <motion.div
            key={o.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-5 shadow-xl text-slate-900 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-slate-950 text-[#a3e635] text-xs font-extrabold tracking-wide">
                  {o.code}
                </span>
                <span className="text-xs font-extrabold text-lime-700">{o.discount}</span>
              </div>
              <p className="text-xs text-slate-600 mt-3 mb-1">{o.description}</p>
              <div className="text-[11px] text-slate-500">
                Valid till {o.validTill} • Used {o.usedCount} times
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
              <button
                type="button"
                onClick={() => onToggleOffer(o.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  o.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {o.active ? 'Active' : 'Paused'}
              </button>
              <button
                type="button"
                onClick={() => onDeleteOffer(o.id)}
                className="p-1.5 rounded-full text-rose-600 hover:bg-rose-50"
                title="Delete offer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function AnnouncementsPage({ announcements, onNew, onEdit, onDelete }) {
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/20 p-4 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="m-0 text-base font-bold text-white">Announcements & Broadcasts</h3>
          <p className="m-0 text-xs text-slate-300">Keep players informed about tournaments, floodlights, and offers</p>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-semibold shadow-lg"
        >
          <Megaphone className="w-3.5 h-3.5 text-[#a3e635]" /> New announcement
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {announcements.map((a, idx) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-5 shadow-xl text-slate-900 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="m-0 text-sm font-bold">{a.title}</h4>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    a.status === 'Live'
                      ? 'bg-emerald-100 text-emerald-800'
                      : a.status === 'Scheduled'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {a.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2 mb-0 leading-relaxed">{a.message}</p>
            </div>

            <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs">
              <span className="text-slate-500">{a.schedule}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEdit(a)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(a.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-semibold hover:bg-rose-100"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function ReportsPage({ turfs, bookings }) {
  const chartData = turfs.map((t) => ({
    name: t.name.split('—')[0].trim(),
    utilization: t.utilization,
    bookings: bookings.filter((b) => b.turfId === t.id && b.status !== 'Cancelled').length * 10,
  }));

  return (
    <div className="space-y-5">
      <ChartCard
        index={0}
        title="Turf Utilization & Demand Report"
        subtitle="Occupancy percentage per ground"
        action={
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => exportToCsv('turfzone-bookings-report.csv', bookings)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5 text-[#a3e635]" /> Export Bookings CSV
          </motion.button>
        }
      >
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="utilization" name="Utilization %" fill="#65a30d" radius={[8, 8, 2, 2]} isAnimationActive />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}

export function SupportPage({ items, onToggle, onDelete }) {
  return (
    <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-5 shadow-2xl text-slate-900 space-y-3">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
        <div>
          <h3 className="m-0 text-base font-bold">Support & Customer Inquiries</h3>
          <p className="m-0 text-xs text-slate-500">{items.length} total messages</p>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">All caught up — no support tickets.</div>
      ) : (
        items.map((item) => (
          <div key={item.id} className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <strong className="text-sm">{item.name}</strong>
                <span className="text-xs text-slate-500">({item.mobile})</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    item.status === 'Resolved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                {item.topic} • {item.createdAt}
              </div>
              <p className="text-xs text-slate-700 mt-1.5 mb-0">{item.message}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggle(item.id)}
                className="px-3 py-1.5 rounded-full bg-slate-950 text-white text-[11px] font-semibold"
              >
                {item.status === 'Resolved' ? 'Reopen' : 'Resolve'}
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function SettingsPage({
  adminName,
  onSaveAdminName,
  pricingConfig,
  onUpdatePricing,
  onResetDemo,
}) {
  const [nameInput, setNameInput] = useState(adminName);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    onSaveAdminName(nameInput.trim() || 'Admin');
    setSavedMsg('Settings saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/60 p-6 shadow-2xl text-slate-900 space-y-4"
      >
        <h3 className="m-0 text-base font-bold">Admin Profile & Rules</h3>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
          Admin Display Name
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
            Advance Deposit (%)
            <input
              type="number"
              min={10}
              max={100}
              value={pricingConfig.advancePercent}
              onChange={(e) => onUpdatePricing({ ...pricingConfig, advancePercent: Number(e.target.value) })}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
            Cancel Cutoff (hrs)
            <input
              type="number"
              min={0}
              max={48}
              value={pricingConfig.cancellationCutoffHours}
              onChange={(e) =>
                onUpdatePricing({ ...pricingConfig, cancellationCutoffHours: Number(e.target.value) })
              }
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
            />
          </label>
        </div>
        {savedMsg && <div className="text-xs font-bold text-emerald-700">{savedMsg}</div>}
        <button type="submit" className="px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-bold">
          Save Settings
        </button>
      </form>

      <div className="rounded-3xl bg-white/14 backdrop-blur-xl border border-white/20 p-6 shadow-2xl text-white flex flex-col justify-between gap-4">
        <div>
          <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center mb-3">
            <CreditCard className="w-5 h-5 text-[#a3e635]" />
          </div>
          <h3 className="m-0 text-base font-bold">API & Mock Data Ready</h3>
          <p className="text-xs text-slate-300 mt-2 leading-relaxed">
            All state is powered by <code className="text-[#a3e635]">src/data/adminMockData.js</code> so you can swap in your PHP/MySQL endpoints cleanly later.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="self-start px-4 py-2 rounded-full bg-white/15 border border-white/25 text-xs font-semibold hover:bg-white/25"
        >
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
