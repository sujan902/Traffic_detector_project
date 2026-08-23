'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import CustomerSidebar from '../../components/CustomerSidebar';
import Link from 'next/link';
import { api } from '../../lib/api';
import { Reservation, VirtualQueueEntry } from '../../types';
import { Calendar, Users, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

export default function CustomerDashboardPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [virtualQueues, setVirtualQueues] = useState<VirtualQueueEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const resList = await api.getReservations();
      const vqList = await api.getVirtualQueues();
      setReservations(resList);
      setVirtualQueues(vqList);
    } catch (err) {
      console.error('Error loading customer dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const upcomingReservation = reservations.find((r) => r.status === 'CONFIRMED' || r.status === 'PENDING');
  const activeQueue = virtualQueues.find((vq) => vq.status === 'WAITING' || vq.status === 'CALLED');

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <CustomerSidebar />

        <main className="flex-1 p-8 space-y-8">
          <div>
            <span className="text-xs font-bold text-sky-400 uppercase tracking-widest">GOOD AFTERNOON</span>
            <h1 className="text-3xl font-extrabold text-white mt-1">Alex Johnson</h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* UPCOMING RESERVATION CARD (Section 9) */}
            <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                  UPCOMING RESERVATION
                </span>
                <Calendar className="w-5 h-5 text-emerald-400" />
              </div>

              {upcomingReservation ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-xl font-bold text-white">{upcomingReservation.business_name}</h3>
                    <p className="text-xs text-slate-400">{upcomingReservation.service_name}</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-400 block">Date & Time</span>
                      <span className="font-extrabold text-slate-200">{upcomingReservation.date} at {upcomingReservation.time}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block">Party</span>
                      <span className="font-bold text-emerald-400">{upcomingReservation.party_size} people</span>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-sky-400">Ref: {upcomingReservation.reference_code}</div>

                  <Link
                    href="/dashboard/reservations"
                    className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:underline pt-1"
                  >
                    View Reservation Details
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-6 text-center space-y-2">
                  <p>No active upcoming reservations.</p>
                  <Link href="/services" className="text-sky-400 font-semibold hover:underline">Find a service to reserve</Link>
                </div>
              )}
            </div>

            {/* ACTIVE VIRTUAL QUEUE CARD (Section 9 & 11) */}
            <div className="glass-panel p-6 rounded-3xl border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  ACTIVE VIRTUAL QUEUE
                </span>
                <Users className="w-5 h-5 text-amber-400" />
              </div>

              {activeQueue ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-xl font-bold text-white">{activeQueue.business_name}</h3>
                    <p className="text-xs text-slate-400">{activeQueue.service_name}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-center">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Token Number</span>
                    <span className="text-3xl font-black text-amber-400 block">{activeQueue.token_number}</span>
                    <div className="flex justify-around text-xs pt-2 border-t border-slate-800">
                      <div>
                        <span className="text-slate-400 block text-[10px]">People Ahead</span>
                        <span className="font-bold text-slate-100">{activeQueue.people_ahead}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Estimated</span>
                        <span className="font-bold text-sky-400">{activeQueue.estimated_wait_min}–{activeQueue.estimated_wait_max} min</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/dashboard/queues"
                    className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 hover:underline pt-1"
                  >
                    View Live Queue Tracker
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-6 text-center space-y-2">
                  <p>No active virtual queues.</p>
                  <Link href="/services" className="text-sky-400 font-semibold hover:underline">Browse services to join remotely</Link>
                </div>
              )}
            </div>
          </div>

          {/* RECENT ACTIVITY FEED (Section 9) */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">Recent Activity</h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div className="flex-1">
                  <span className="font-bold text-slate-200 block">Reservation confirmed</span>
                  <span className="text-slate-500">Bean & Brew — Ordering & Pickup (Ref: QL-4A82K)</span>
                </div>
                <span className="text-[10px] text-slate-500">2 hours ago</span>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
                <Users className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <div className="flex-1">
                  <span className="font-bold text-slate-200 block">Joined virtual queue</span>
                  <span className="text-slate-500">CityCare Hospital — OPD Registration (Token OPD-#147)</span>
                </div>
                <span className="text-[10px] text-slate-500">4 hours ago</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
