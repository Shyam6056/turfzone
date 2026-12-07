import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

function ModalFrame({ title, onClose, children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#0b1220]/95 backdrop-blur-2xl border border-white/25 shadow-2xl p-6 text-white max-h-[90vh] overflow-y-auto tz-scroll"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/15">
          <h3 className="m-0 text-base font-bold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function NewBookingModal({ open, turfs, todayStr, prefill, onClose, onSave }) {
  const [turfId, setTurfId] = useState(prefill?.turfId || turfs[0]?.id || 'turf-a');
  const [sport, setSport] = useState('Football');
  const [date, setDate] = useState(prefill?.date || todayStr);
  const [hour, setHour] = useState(prefill?.hour ?? 18);
  const [playerName, setPlayerName] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [status, setStatus] = useState('Confirmed');

  if (!open) return null;

  const selectedTurf = turfs.find((t) => t.id === turfId) || turfs[0];
  const amount = prefill?.amount || selectedTurf?.pricePerHour || 1200;

  const handleSubmit = (e) => {
    e.preventDefault();
    const hr12 = hour % 12 === 0 ? 12 : hour % 12;
    const end12 = (hour + 1) % 12 === 0 ? 12 : (hour + 1) % 12;
    const sfx1 = hour >= 12 ? 'PM' : 'AM';
    const sfx2 = hour + 1 >= 12 ? 'PM' : 'AM';
    onSave({
      turfId: selectedTurf.id,
      turfName: selectedTurf.name,
      sport,
      date,
      hour: Number(hour),
      time: `${String(hr12).padStart(2, '0')}:00 ${sfx1} - ${String(end12).padStart(2, '0')}:00 ${sfx2}`,
      playerName: playerName.trim() || 'Walk-in Player',
      phone: phone.trim() || '+91 98765 00000',
      amount,
      paidAmount: status === 'Confirmed' ? amount : 0,
      paymentMethod,
      status,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <ModalFrame title="New Turf Booking" onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Turf / Ground
              <select
                value={turfId}
                onChange={(e) => setTurfId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              >
                {turfs.map((t) => (
                  <option key={t.id} value={t.id} className="text-slate-900">
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Sport
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              >
                {['Football', 'Cricket', 'Box Cricket', 'Badminton', 'Pickleball'].map((s) => (
                  <option key={s} value={s} className="text-slate-900">
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Start Hour (6–22)
              <input
                type="number"
                min={6}
                max={22}
                value={hour}
                onChange={(e) => setHour(Number(e.target.value))}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Player Name
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="e.g. Karthik Sharma"
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Phone
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Payment Method
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              >
                {['UPI', 'Card', 'Cash', 'Wallet'].map((m) => (
                  <option key={m} value={m} className="text-slate-900">
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              >
                {['Confirmed', 'Pending'].map((st) => (
                  <option key={st} value={st} className="text-slate-900">
                    {st}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-full bg-slate-950 text-white font-bold">
              Confirm Booking (₹{amount})
            </button>
          </div>
        </form>
      </ModalFrame>
    </AnimatePresence>
  );
}

export function EditTurfModal({ turf, onClose, onSave }) {
  const [name, setName] = useState(turf?.name || '');
  const [size, setSize] = useState(turf?.size || '');
  const [pricePerHour, setPricePerHour] = useState(turf?.pricePerHour || 1000);
  const [peakPrice, setPeakPrice] = useState(turf?.peakPrice || 1400);
  const [image, setImage] = useState(turf?.image || '/turf-a.jpg');

  if (!turf) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...turf,
      name: name.trim() || turf.name,
      size: size.trim() || turf.size,
      pricePerHour: Number(pricePerHour),
      peakPrice: Number(peakPrice),
      image: image.trim() || turf.image,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <ModalFrame title={`Edit ${turf.name}`} onClose={onClose}>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <label className="flex flex-col gap-1 text-slate-300 font-semibold">
            Turf Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              required
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Dimensions / Size
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Photo URL
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Standard ₹/hr
              <input
                type="number"
                min={0}
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Peak ₹/hr
              <input
                type="number"
                min={0}
                value={peakPrice}
                onChange={(e) => setPeakPrice(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-full bg-slate-950 text-white font-bold">
              Save Turf
            </button>
          </div>
        </form>
      </ModalFrame>
    </AnimatePresence>
  );
}

export function ActivityLogModal({ open, items, onClose }) {
  if (!open) return null;
  return (
    <AnimatePresence>
      <ModalFrame title="Recent Admin Activity Log" onClose={onClose}>
        <div className="space-y-2.5">
          {items.map((item) => (
            <div key={item.id} className="p-3 rounded-2xl bg-white/10 border border-white/15">
              <div className="text-xs font-medium text-white">{item.text}</div>
              <div className="text-[11px] text-slate-400 mt-1">{item.time}</div>
            </div>
          ))}
        </div>
      </ModalFrame>
    </AnimatePresence>
  );
}

export function RecordPaymentModal({ open, bookings, onClose, onRecord }) {
  const [player, setPlayer] = useState(bookings[0]?.playerName || 'Walk-in Player');
  const [amount, setAmount] = useState(1200);
  const [method, setMethod] = useState('UPI');
  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    onRecord({ player, amount: Number(amount), method });
    onClose();
  };

  return (
    <AnimatePresence>
      <ModalFrame title="Record Payment" onClose={onClose}>
        <form onSubmit={submit} className="space-y-3 text-xs">
          <label className="flex flex-col gap-1 text-slate-300 font-semibold">
            Player / Payer Name
            <input
              type="text"
              value={player}
              onChange={(e) => setPlayer(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              required
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Amount (₹)
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Method
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              >
                {['UPI', 'Cash', 'Card', 'Wallet'].map((m) => (
                  <option key={m} value={m} className="text-slate-900">
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-full bg-slate-950 text-white font-bold">
              Record ₹{amount}
            </button>
          </div>
        </form>
      </ModalFrame>
    </AnimatePresence>
  );
}

export function RescheduleModal({ booking, onClose, onSave }) {
  const [date, setDate] = useState(booking?.date || '');
  const [hour, setHour] = useState(booking?.hour ?? 18);
  if (!booking) return null;

  const submit = (e) => {
    e.preventDefault();
    const hr12 = hour % 12 === 0 ? 12 : hour % 12;
    const end12 = (hour + 1) % 12 === 0 ? 12 : (hour + 1) % 12;
    const sfx1 = hour >= 12 ? 'PM' : 'AM';
    const sfx2 = hour + 1 >= 12 ? 'PM' : 'AM';
    onSave(booking.id, {
      date,
      hour: Number(hour),
      time: `${String(hr12).padStart(2, '0')}:00 ${sfx1} - ${String(end12).padStart(2, '0')}:00 ${sfx2}`,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <ModalFrame title={`Reschedule ${booking.id}`} onClose={onClose}>
        <form onSubmit={submit} className="space-y-3 text-xs">
          <div className="text-slate-300">
            {booking.playerName} • {booking.turfName}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              New Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Start Hour (6–22)
              <input
                type="number"
                min={6}
                max={22}
                value={hour}
                onChange={(e) => setHour(Number(e.target.value))}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
                required
              />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-full bg-slate-950 text-white font-bold">
              Save Time
            </button>
          </div>
        </form>
      </ModalFrame>
    </AnimatePresence>
  );
}

export function NewAnnouncementModal({ open, initial, onClose, onSave }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [message, setMessage] = useState(initial?.message || '');
  const [schedule, setSchedule] = useState(initial?.schedule || 'Today • 06:00 PM');
  const [status, setStatus] = useState(initial?.status || 'Live');
  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    onSave({ id: initial?.id, title: title.trim(), message: message.trim(), schedule, status });
    onClose();
  };

  return (
    <AnimatePresence>
      <ModalFrame title={initial ? 'Edit Announcement' : 'New Announcement'} onClose={onClose}>
        <form onSubmit={submit} className="space-y-3 text-xs">
          <label className="flex flex-col gap-1 text-slate-300 font-semibold">
            Title
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekend Turf Night Offer"
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-slate-300 font-semibold">
            Message
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write announcement details..."
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              required
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Schedule
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              />
            </label>
            <label className="flex flex-col gap-1 text-slate-300 font-semibold">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
              >
                {['Live', 'Scheduled', 'Draft'].map((st) => (
                  <option key={st} value={st} className="text-slate-900">
                    {st}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-full bg-slate-950 text-white font-bold">
              Publish
            </button>
          </div>
        </form>
      </ModalFrame>
    </AnimatePresence>
  );
}
