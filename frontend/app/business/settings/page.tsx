'use client';

import { useState } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import { Building2, CheckCircle2 } from 'lucide-react';

export default function BusinessSettingsPage() {
  const [businessName, setBusinessName] = useState('Bean & Brew');
  const [businessType, setBusinessType] = useState('Café');
  const [description, setDescription] = useState('Artisanal espresso, fresh pastries, and comfortable workspace.');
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

        <main className="flex-1 p-8 space-y-6 max-w-2xl">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Business Settings</h1>
            <p className="text-xs text-slate-400">Update business profile, service categories, and operational parameters</p>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Business settings saved successfully!</span>
            </div>
          )}

          <form onSubmit={handleSave} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Business Name</label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Industry Vertical / Category</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
              >
                {['Café', 'Restaurant', 'Hospital', 'Bank', 'Government Office', 'University', 'Diagnostic Centre', 'Salon', 'Service Centre'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Business Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition-all shadow-md shadow-amber-600/30"
            >
              Save Settings
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
