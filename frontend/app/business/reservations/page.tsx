'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { api } from '../../../lib/api';
import { Reservation } from '../../../types';
import { Calendar, CheckCircle2, UserCheck, XCircle } from 'lucide-react';

export default function BusinessReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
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

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Reservation Management</h1>
            <p className="text-xs text-slate-400">View upcoming bookings, check in arriving guests, and update visit completion statuses</p>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">Loading reservations table...</div>
          ) : (
            <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <tr>
                      <th className="px-6 py-4">Reference</th>
                      <th className="px-6 py-4">Service</th>
                      <th className="px-6 py-4">Date & Time</th>
                      <th className="px-6 py-4">Party</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {reservations.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-900/40">
                        <td className="px-6 py-4 font-mono font-bold text-sky-400">{r.reference_code}</td>
                        <td className="px-6 py-4 text-slate-200 font-medium">{r.service_name}</td>
                        <td className="px-6 py-4 text-slate-300">{r.date} at {r.time}</td>
                        <td className="px-6 py-4 text-slate-300">{r.party_size} people</td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold uppercase text-[10px]">
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
