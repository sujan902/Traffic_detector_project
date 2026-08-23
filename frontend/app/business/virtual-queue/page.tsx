'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { api } from '../../../lib/api';
import { VirtualQueueEntry } from '../../../types';
import { Users, PhoneCall, CheckCircle2, RefreshCw } from 'lucide-react';

export default function BusinessVirtualQueuePage() {
  const [entries, setEntries] = useState<VirtualQueueEntry[]>([]);
  const [calling, setCalling] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQueues();
  }, []);

  const loadQueues = async () => {
    setLoading(true);
    try {
      const data = await api.getVirtualQueues();
      setEntries(data);
    } catch (err) {
      console.error('Failed to load virtual queues', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCallNext = async () => {
    if (entries.length === 0) return;
    setCalling(true);
    try {
      const serviceId = entries[0].service_id;
      const res = await api.callNextVirtualQueue(serviceId);
      alert(`Successfully called next customer token: ${res.entry?.token_number || 'Next Customer'}`);
      loadQueues();
    } catch (err: any) {
      alert(err.message || 'No waiting customers in virtual queue.');
    } finally {
      setCalling(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">Virtual Queue Dispatcher</h1>
              <p className="text-xs text-slate-400">Call next tokens, manage remote customer arrivals, and update live line speeds</p>
            </div>

            <button
              onClick={handleCallNext}
              disabled={calling}
              className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-lg shadow-amber-600/30 flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              {calling ? 'Calling Customer...' : 'Call Next Token'}
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">Loading virtual queue entries...</div>
          ) : (
            <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <tr>
                      <th className="px-6 py-4">Token</th>
                      <th className="px-6 py-4">Service</th>
                      <th className="px-6 py-4">People Ahead</th>
                      <th className="px-6 py-4">Estimated Wait</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {entries.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-900/40">
                        <td className="px-6 py-4 font-mono font-black text-amber-400 text-sm">{e.token_number}</td>
                        <td className="px-6 py-4 text-slate-200 font-medium">{e.service_name}</td>
                        <td className="px-6 py-4 text-slate-300">{e.people_ahead} people</td>
                        <td className="px-6 py-4 text-sky-400 font-semibold">{e.estimated_wait_min}–{e.estimated_wait_max} min</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              e.status === 'CALLED'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                            }`}
                          >
                            {e.status}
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
