'use client';

import { useState } from 'react';
import Navbar from '../../../components/Navbar';
import CustomerSidebar from '../../../components/CustomerSidebar';
import { History, CheckCircle2 } from 'lucide-react';

export default function CustomerHistoryPage() {
  const [filter, setFilter] = useState('ALL');

  const historyItems = [
    {
      id: 'h1',
      business_name: 'Bean & Brew',
      service_name: 'Ordering & Pickup',
      date: '2026-08-20',
      type: 'RESERVATION',
      status: 'COMPLETED',
      wait_time: '12 min'
    },
    {
      id: 'h2',
      business_name: 'MetroBank',
      service_name: 'General Banking',
      date: '2026-08-18',
      type: 'VIRTUAL_QUEUE',
      status: 'COMPLETED',
      wait_time: '18 min'
    },
    {
      id: 'h3',
      business_name: 'CityCare Hospital',
      service_name: 'OPD Registration',
      date: '2026-08-12',
      type: 'RESERVATION',
      status: 'CANCELLED',
      wait_time: '-'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <CustomerSidebar />

        <main className="flex-1 p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Visit History</h1>
            <p className="text-xs text-slate-400">Record of your past reservations and completed virtual queue visits</p>
          </div>

          <div className="space-y-3">
            {historyItems.map((item) => (
              <div key={item.id} className="glass-panel p-5 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className={`w-5 h-5 ${item.status === 'COMPLETED' ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <div>
                    <h3 className="font-bold text-slate-200 text-sm">{item.business_name}</h3>
                    <p className="text-slate-400">{item.service_name} • {item.date}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-semibold text-slate-300 block">{item.type}</span>
                  <span className="text-[11px] text-slate-500">{item.status} ({item.wait_time})</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
