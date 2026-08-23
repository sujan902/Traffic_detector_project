'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { api } from '../../../lib/api';
import { Sliders, Plus, Edit3, Power } from 'lucide-react';

export default function BusinessResourcesPage() {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    setLoading(true);
    try {
      const data = await api.getResources();
      setResources(data);
    } catch (err) {
      console.error('Failed to load resources', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (resourceId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'BREAK' : 'ACTIVE';
    try {
      await api.updateResource(resourceId, { status: nextStatus });
      loadResources();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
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
              <h1 className="text-2xl font-bold text-white">Resource & Counter Management</h1>
              <p className="text-xs text-slate-400">Generic operational resources (Doctors, Cashiers, Stylists, Desks, Tables)</p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">Loading operational resources...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {resources.map((res) => (
                <div key={res.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/30">
                        {res.type}
                      </span>
                      <h3 className="text-lg font-bold text-white mt-1">{res.name}</h3>
                    </div>

                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        res.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : res.status === 'BREAK'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400">
                    Average Service Speed: <strong className="text-slate-200">{res.average_service_time} min/person</strong>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={() => handleToggleStatus(res.id, res.status)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold transition-colors flex items-center gap-1.5"
                    >
                      <Power className="w-3.5 h-3.5 text-amber-400" />
                      Toggle Status ({res.status === 'ACTIVE' ? 'Set Break' : 'Set Active'})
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
