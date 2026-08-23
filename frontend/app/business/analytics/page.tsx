'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { api } from '../../../lib/api';
import { BarChart3, TrendingUp, Users, Percent, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function BusinessAnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [range, setRange] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [range]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await api.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col">
        <Navbar />
        <div className="text-center py-24 text-slate-400 text-xs">Loading historical operational analytics...</div>
      </div>
    );
  }

  const { summary } = analytics;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">Historical Analytics & Metrics</h1>
              <p className="text-xs text-slate-400">Queue performance, abandonment trends, resource utilization, and peak period breakdown</p>
            </div>

            {/* DATE RANGE FILTERS (Section 50) */}
            <div className="flex gap-2">
              {[7, 30, 90].map((d) => (
                <button
                  key={d}
                  onClick={() => setRange(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    range === d
                      ? 'bg-sky-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  Last {d} Days
                </button>
              ))}
            </div>
          </div>

          {/* SUMMARY CARDS (Section 50) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-slate-400 block font-semibold">Average Wait Time</span>
              <span className="text-2xl font-black text-sky-400">{summary.avg_wait_minutes} min</span>
              <span className="text-[10px] text-slate-500 block">Median: {summary.median_wait_minutes} min</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-slate-400 block font-semibold">Total People Served</span>
              <span className="text-2xl font-black text-emerald-400">{summary.total_people_served}</span>
              <span className="text-[10px] text-slate-500 block">Across 30 days</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-slate-400 block font-semibold">Abandonment Rate</span>
              <span className="text-2xl font-black text-rose-400">{summary.abandonment_rate_percent}%</span>
              <span className="text-[10px] text-slate-500 block">Queue dropouts</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-slate-400 block font-semibold">Resource Utilization</span>
              <span className="text-2xl font-black text-purple-400">{summary.resource_utilization_percent}%</span>
              <span className="text-[10px] text-slate-500 block">Counter efficiency</span>
            </div>
          </div>

          {/* CHARTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-400" />
                Hourly Average Wait Curve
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
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Daily Visitor Volume
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.daily_throughput_chart}>
                    <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
                    <Bar dataKey="served" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
