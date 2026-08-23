'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { api } from '../../../lib/api';
import { Settings2, CalendarCheck2, Users } from 'lucide-react';

export default function BusinessServicesPage() {
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const data = await api.getServices();
      setServices(data);
    } catch (err) {
      console.error('Failed to load services', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Service Configurator</h1>
            <p className="text-xs text-slate-400">Configure operating parameters, capacities, and customer access modes per service</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((s) => (
              <div key={s.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/30">
                      {s.business_type}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1">{s.name}</h3>
                  </div>
                </div>

                <p className="text-xs text-slate-400">{s.description}</p>

                <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                  <div><span className="text-slate-400">Average Service Time:</span> <strong>{s.average_service_time} min/person</strong></div>
                  <div><span className="text-slate-400">Slot Capacity Limit:</span> <strong>40 max visitors</strong></div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                  <span className="text-slate-400 font-semibold block">Enabled Customer Access Modes</span>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
                      ✓ Reservation Mode
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                      ✓ Virtual Queue Mode
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/30 font-semibold">
                      ✓ Walk-In Mode
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
