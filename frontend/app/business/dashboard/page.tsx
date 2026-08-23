'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import QueueHealthBadge from '../../../components/QueueHealthBadge';
import { api } from '../../../lib/api';
import { Users, Clock, Calendar, Layers, Sliders, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function BusinessDashboardPage() {
  const [overview, setOverview] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const ov = await api.getBusinessOverview();
      const an = await api.getAnalytics();
      setOverview(ov);
      setAnalytics(an);
    } catch (err) {
      console.error('Error loading business overview', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !overview) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col">
        <Navbar />
        <div className="text-center py-24 text-slate-400 text-sm">Loading business operations center...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-8">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">LIVE OPERATIONAL OVERVIEW</span>
              <h1 className="text-3xl font-extrabold text-white mt-1">Bean & Brew Operations</h1>
            </div>
            <QueueHealthBadge health={overview.queue_health} />
          </div>

          {/* STATS CARDS (Section 40) */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-semibold">People Waiting</span>
              <span className="text-3xl font-black text-white">{overview.people_waiting}</span>
              <span className="text-[10px] text-slate-500 block">Across active services</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-semibold">Average Wait</span>
              <span className="text-3xl font-black text-sky-400">{overview.average_wait_minutes} min</span>
              <span className="text-[10px] text-slate-500 block">Current queue speed</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-semibold">Reservations</span>
              <span className="text-3xl font-black text-emerald-400">{overview.reservations_today}</span>
              <span className="text-[10px] text-slate-500 block">Booked today</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-semibold">Virtual Queue</span>
              <span className="text-3xl font-black text-amber-400">{overview.virtual_queue_active}</span>
              <span className="text-[10px] text-slate-500 block">Remote waiting users</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-semibold">Active Resources</span>
              <span className="text-3xl font-black text-purple-400">{overview.active_resources}</span>
              <span className="text-[10px] text-slate-500 block">Open counters/desks</span>
            </div>
          </div>

          {/* CHARTS (Section 40) */}
          {analytics && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-sky-400" />
                  Hourly Waiting Time Trend (Minutes)
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.hourly_wait_chart}>
                      <XAxis dataKey="hour" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
                      <Line type="monotone" dataKey="avg_wait" stroke="#0284c7" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-400" />
                  Daily Customer Throughput (Served vs Abandoned)
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.daily_throughput_chart}>
                      <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
                      <Bar dataKey="served" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="abandoned" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
