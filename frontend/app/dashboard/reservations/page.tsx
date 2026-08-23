'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import CustomerSidebar from '../../../components/CustomerSidebar';
import { api } from '../../../lib/api';
import { Reservation } from '../../../types';
import { Calendar, XCircle, CheckCircle2 } from 'lucide-react';

export default function CustomerReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tab, setTab] = useState<'UPCOMING' | 'COMPLETED' | 'CANCELLED'>('UPCOMING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    setLoading(true);
    try {
      const data = await api.getReservations();
      setReservations(data);
    } catch (err) {
      console.error('Failed to load reservations', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await api.cancelReservation(id);
      loadReservations();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel reservation');
    }
  };

  const filtered = reservations.filter((r) => {
    if (tab === 'UPCOMING') return r.status === 'CONFIRMED' || r.status === 'PENDING' || r.status === 'CHECKED_IN';
    if (tab === 'COMPLETED') return r.status === 'COMPLETED';
    return r.status === 'CANCELLED' || r.status === 'NO_SHOW';
  });

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <CustomerSidebar />

        <main className="flex-1 p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">My Reservations</h1>
            <p className="text-xs text-slate-400">View and manage your upcoming or historical booked slots</p>
          </div>

          {/* TABS (Section 10) */}
          <div className="flex gap-2 border-b border-slate-800 pb-2">
            {(['UPCOMING', 'COMPLETED', 'CANCELLED'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  tab === t
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">Loading reservations...</div>
          ) : filtered.length === 0 ? (
            <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-2 text-xs text-slate-400">
              <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
              <p>No reservations found under {tab.toLowerCase()} tab.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((r) => (
                <div key={r.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-white">{r.business_name}</h3>
                      <p className="text-xs text-slate-400">{r.service_name}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono">
                      {r.reference_code}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                    <div><span className="text-slate-400">Date & Time:</span> <strong>{r.date} at {r.time}</strong></div>
                    <div><span className="text-slate-400">Party Size:</span> <strong>{r.party_size} people</strong></div>
                    <div><span className="text-slate-400">Status:</span> <strong className="text-sky-400">{r.status}</strong></div>
                  </div>

                  {tab === 'UPCOMING' && (
                    <div className="pt-2 border-t border-slate-800 flex justify-end gap-2">
                      <button
                        onClick={() => handleCancel(r.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
