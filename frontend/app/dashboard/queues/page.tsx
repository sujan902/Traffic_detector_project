'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import CustomerSidebar from '../../../components/CustomerSidebar';
import { api } from '../../../lib/api';
import { VirtualQueueEntry } from '../../../types';
import { Users, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function CustomerVirtualQueuesPage() {
  const [entries, setEntries] = useState<VirtualQueueEntry[]>([]);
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

  const handleLeaveQueue = async (id: string) => {
    if (!confirm('Are you sure you want to leave this virtual queue?')) return;
    try {
      await api.leaveVirtualQueue(id);
      loadQueues();
    } catch (err: any) {
      alert(err.message || 'Failed to leave queue');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <CustomerSidebar />

        <main className="flex-1 p-8 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">Active Virtual Queues</h1>
              <p className="text-xs text-slate-400">Track your real-time token numbers and estimated arrival times</p>
            </div>
            <button
              onClick={loadQueues}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300"
              title="Refresh live queue status"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">Updating token positions...</div>
          ) : entries.length === 0 ? (
            <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-2 text-xs text-slate-400">
              <Users className="w-8 h-8 text-slate-600 mx-auto" />
              <p>You are not currently in any virtual queue.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {entries.map((vq) => (
                <div key={vq.id} className="glass-panel p-8 rounded-3xl border border-amber-500/30 space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                        VIRTUAL QUEUE ENTRY
                      </span>
                      <h2 className="text-2xl font-extrabold text-white mt-1">{vq.business_name}</h2>
                      <p className="text-xs text-slate-400 font-medium">{vq.service_name}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block uppercase">Status</span>
                      <span className="text-sm font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                        {vq.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div>
                      <span className="text-xs text-slate-400 uppercase block font-semibold">TOKEN NUMBER</span>
                      <span className="text-3xl font-black text-amber-400 block font-mono">{vq.token_number}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 uppercase block font-semibold">PEOPLE AHEAD</span>
                      <span className="text-3xl font-extrabold text-slate-100 block">{vq.people_ahead}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 uppercase block font-semibold">ESTIMATED WAIT</span>
                      <span className="text-3xl font-extrabold text-sky-400 block">{vq.estimated_wait_min}–{vq.estimated_wait_max} min</span>
                    </div>
                  </div>

                  {/* ARRIVAL GUIDANCE (Section 36) */}
                  <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-800/80 text-amber-200 text-xs flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400" />
                    <span>Arrival Guidance: Consider returning to the service location when approximately 5 people remain ahead.</span>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={() => handleLeaveQueue(vq.id)}
                      className="px-4 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-semibold transition-colors flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      Leave Virtual Queue
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
