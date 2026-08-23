'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { api } from '../../../lib/api';
import { Layers, Plus, Minus, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function BusinessQueuePage() {
  const [services, setServices] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [peopleWaiting, setPeopleWaiting] = useState(18);
  const [currentToken, setCurrentToken] = useState('#147');
  const [activeResources, setActiveResources] = useState(2);
  const [avgServiceTime, setAvgServiceTime] = useState(2.5);
  const [updating, setUpdating] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const data = await api.getServices();
      setServices(data);
      if (data.length > 0) {
        const s = data[0];
        setSelectedService(s);
        setPeopleWaiting(s.current_people_waiting || 18);
      }
    } catch (err) {
      console.error('Failed to load services', err);
    }
  };

  const handleUpdate = async () => {
    if (!selectedService) return;
    setUpdating(true);
    try {
      await api.updateLiveQueue(selectedService.id, {
        people_waiting: peopleWaiting,
        current_token: currentToken,
        active_resources: activeResources,
        average_service_time: avgServiceTime
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      loadServices();
    } catch (err: any) {
      alert(err.message || 'Failed to update live queue');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Live Queue Operations</h1>
            <p className="text-xs text-slate-400">Update people waiting, active counters, and token calls in real time</p>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Live queue status updated! Customer-facing wait estimates recalculating instantly.</span>
            </div>
          )}

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 max-w-2xl">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">Select Service Queue</label>
              <select
                value={selectedService?.id || ''}
                onChange={(e) => {
                  const s = services.find((srv) => srv.id === e.target.value);
                  if (s) {
                    setSelectedService(s);
                    setPeopleWaiting(s.current_people_waiting);
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.business_name} — {s.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <span className="text-slate-400 font-semibold block">People Waiting in Line</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPeopleWaiting(Math.max(0, peopleWaiting - 1))}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-3xl font-black text-white">{peopleWaiting}</span>
                  <button
                    onClick={() => setPeopleWaiting(peopleWaiting + 1)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <span className="text-slate-400 font-semibold block">Active Counters / Resources</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveResources(Math.max(1, activeResources - 1))}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-3xl font-black text-emerald-400">{activeResources}</span>
                  <button
                    onClick={() => setActiveResources(activeResources + 1)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Currently Called Token</label>
                <input
                  type="text"
                  value={currentToken}
                  onChange={(e) => setCurrentToken(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-amber-400 font-mono font-bold text-base"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Average Service Speed (minutes/person)</label>
                <input
                  type="number"
                  step="0.5"
                  value={avgServiceTime}
                  onChange={(e) => setAvgServiceTime(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono"
                />
              </div>

              <button
                onClick={handleUpdate}
                disabled={updating}
                className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2"
              >
                {updating ? 'Updating Database...' : 'Save & Publish Live Queue State'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
