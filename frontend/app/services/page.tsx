'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import QueueHealthBadge from '../../components/QueueHealthBadge';
import Link from 'next/link';
import { api } from '../../lib/api';
import { ServiceSummary } from '../../types';
import { Search, Filter, Clock, CalendarCheck2, Users, ArrowRight, Building2 } from 'lucide-react';

export default function ServicesDiscoveryPage() {
  const [services, setServices] = useState<ServiceSummary[]>([]);
  const [search, setSearch] = useState('');
  const [businessType, setBusinessType] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, [search, businessType]);

  const loadServices = async () => {
    setLoading(true);
    try {
      const data = await api.getServices({ search, business_type: businessType });
      setServices(data);
    } catch (err) {
      console.error('Failed to load services', err);
    } finally {
      setLoading(false);
    }
  };

  const businessTypes = ['All', 'Café', 'Restaurant', 'Hospital', 'Bank', 'Government Office', 'University'];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full space-y-8 flex-1">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white">Find a Service</h1>
          <p className="text-sm text-slate-400">Discover live waiting times, reserve slots, or join virtual queues remotely</p>
        </div>

        {/* SEARCH & FILTERS */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="Search business or service name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {businessTypes.map((type) => (
              <button
                key={type}
                onClick={() => setBusinessType(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  businessType === type
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* SERVICE GRID */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading real-time queue intelligence...</div>
        ) : services.length === 0 ? (
          <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-3">
            <Building2 className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-300">No Services Found</h3>
            <p className="text-xs text-slate-500">Try adjusting your search query or business category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <div
                key={s.id}
                className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between hover:border-sky-500/50 transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/30">
                        {s.business_type}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1">{s.business_name}</h3>
                      <p className="text-xs font-medium text-slate-300">{s.name}</p>
                    </div>
                    <QueueHealthBadge health={s.queue_health} />
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2">{s.description}</p>

                  <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex justify-between items-center text-xs">
                    <div>
                      <span className="block text-[10px] text-slate-500 uppercase font-semibold">Current Wait</span>
                      <span className="text-base font-extrabold text-sky-400">{s.estimated_wait_range}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-500 uppercase font-semibold">In Line</span>
                      <span className="text-sm font-bold text-slate-200">{s.current_people_waiting} people</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-400">
                    {s.reservation_enabled && <span title="Reservations Available"><CalendarCheck2 className="w-4 h-4 text-emerald-400" /></span>}
                    {s.virtual_queue_enabled && <span title="Virtual Queue Enabled"><Users className="w-4 h-4 text-amber-400" /></span>}
                  </div>

                  <Link
                    href={`/services/${s.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition-all shadow-md shadow-sky-600/30"
                  >
                    View Queue
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
