'use client';

import { useState } from 'react';
import Navbar from '../../../components/Navbar';
import CustomerSidebar from '../../../components/CustomerSidebar';
import { User, KeyRound, LogOut } from 'lucide-react';
import Link from 'next/link';

export default function CustomerProfilePage() {
  const [fullName, setFullName] = useState('Alex Johnson');
  const [email] = useState('alex@customer.demo');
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
        <CustomerSidebar />

        <main className="flex-1 p-8 space-y-6 max-w-2xl">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Customer Profile</h1>
            <p className="text-xs text-slate-400">Manage your personal settings and account security</p>
          </div>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs text-center">
              Profile updated successfully.
            </div>
          )}

          <form onSubmit={handleSave} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={email}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 cursor-not-allowed"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold transition-all shadow-md shadow-sky-600/30"
            >
              Save Profile Changes
            </button>
          </form>

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-sky-400" />
              Security & Password
            </h2>
            <p className="text-slate-400">Request a password reset link to update your authentication credentials.</p>
            <Link
              href="/forgot-password"
              className="inline-block px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-semibold"
            >
              Reset Password
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
