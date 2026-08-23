'use client';

import Link from 'next/link';
import { Clock, User, Building2, LogIn, Sparkles } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="glass-panel sticky top-0 z-50 border-b border-slate-800 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-sky-400">
              QueueLess
            </span>
            <span className="block text-[10px] text-sky-400 tracking-wider font-semibold uppercase">
              Queue Intelligence
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">
          <Link href="/services" className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-sky-400" />
            Find Services
          </Link>
          
          <Link href="/dashboard" className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
            <User className="w-4 h-4 text-emerald-400" />
            Customer Portal
          </Link>

          <Link href="/business/dashboard" className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-amber-400" />
            For Businesses
          </Link>

          <div className="pl-4 border-l border-slate-800 flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-all shadow-md shadow-sky-600/30 hover:scale-105"
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
