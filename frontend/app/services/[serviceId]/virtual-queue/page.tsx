'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '../../../../components/Navbar';
import Footer from '../../../../components/Footer';
import { api } from '../../../../lib/api';
import { Users, ArrowRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default function JoinVirtualQueuePage() {
  const params = useParams();
  const router = useRouter();
  const serviceId = params?.serviceId as string;

  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [joinedEntry, setJoinedEntry] = useState<any>(null);

  useEffect(() => {
    if (serviceId) {
      loadService();
    }
  }, [serviceId]);

  const loadService = async () => {
    setLoading(true);
    try {
      const data = await api.getServiceDetails(serviceId);
      setDetails(data);
    } catch (err) {
      console.error('Failed to load service', err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinQueue = async () => {
    setSubmitting(true);
    try {
      const entry = await api.joinVirtualQueue(serviceId);
      setJoinedEntry(entry);
    } catch (err: any) {
      alert(err.message || 'Failed to join virtual queue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar />

      <main className="max-w-xl mx-auto px-6 py-10 w-full space-y-8 flex-1">
        {joinedEntry ? (
          <div className="glass-panel p-8 rounded-3xl border border-amber-500/40 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h1 className="text-3xl font-extrabold text-white">Joined Virtual Queue!</h1>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 font-mono">
              <span className="text-xs text-slate-400 uppercase tracking-widest block font-sans">Your Virtual Token</span>
              <span className="text-4xl font-black text-amber-400 block">{joinedEntry.token_number}</span>
              <div className="pt-3 border-t border-slate-800 text-xs text-slate-300 font-sans space-y-1">
                <div><strong>People Ahead:</strong> {joinedEntry.people_ahead} people</div>
                <div><strong>Estimated Wait:</strong> {joinedEntry.estimated_wait_min}–{joinedEntry.estimated_wait_max} minutes</div>
              </div>
            </div>

            {/* ARRIVAL GUIDANCE (Section 36) */}
            <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-800 text-amber-200 text-xs flex items-center gap-3 text-left">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400" />
              <span>Arrival Guidance: Consider returning to the location when approximately 5 people remain ahead.</span>
            </div>

            <button
              onClick={() => router.push('/dashboard/queues')}
              className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-lg shadow-amber-600/30"
            >
              Track Live Token in Dashboard
            </button>
          </div>
        ) : (
          <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
              <Users className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold text-white">Remote Virtual Queue</h1>
              <p className="text-xs text-slate-400">Join line remotely and wait wherever you feel comfortable</p>
            </div>

            {loading ? (
              <div className="text-slate-400 text-xs py-4">Checking live queue state...</div>
            ) : (
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-800">
                  <span className="text-slate-400">Current Wait Estimate</span>
                  <span className="font-extrabold text-sky-400 text-base">{details?.live_queue?.estimated_wait_range}</span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-800">
                  <span className="text-slate-400">People Ahead in Line</span>
                  <span className="font-bold text-slate-200">{details?.live_queue?.people_waiting} people</span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400">Active Counters / Desks</span>
                  <span className="font-bold text-emerald-400">{details?.live_queue?.active_resources} active</span>
                </div>
              </div>
            )}

            <button
              onClick={handleJoinQueue}
              disabled={submitting || loading}
              className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2"
            >
              {submitting ? 'Joining Queue...' : 'Join Virtual Queue Now'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
