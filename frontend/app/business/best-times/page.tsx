'use client';

import { useState } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { Clock, Sparkles, CheckCircle2 } from 'lucide-react';

export default function BusinessBestTimesPage() {
  const [startTime, setStartTime] = useState('15:00');
  const [endTime, setEndTime] = useState('17:00');
  const [notes, setNotes] = useState('Staffing is highest between 3–5 PM.');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-6 max-w-3xl">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Best-Time Configuration</h1>
            <p className="text-xs text-slate-400">Manually define preferred visiting hours and compare against QueueLess historical observations</p>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Business preferred best-time window saved! Published to customer service details.</span>
            </div>
          )}

          <form onSubmit={handleSave} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Explanation / Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition-all shadow-lg shadow-amber-600/30"
            >
              Save Preferred Window
            </button>
          </form>

          {/* HISTORICAL OBSERVATION CARD */}
          <div className="glass-panel p-6 rounded-3xl border border-sky-500/30 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>QueueLess Empirical Learning Comparison</span>
            </div>
            <p className="text-slate-300">
              QueueLess history observed the lowest average wait times around <strong>4:00 PM – 5:00 PM</strong> (1,247 observations, 16 min average wait).
            </p>
            <span className="inline-block px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/30 font-semibold">
              ⭐ High Confidence Dataset (1,200+ events recorded)
            </span>
          </div>
        </main>
      </div>
    </div>
  );
}
