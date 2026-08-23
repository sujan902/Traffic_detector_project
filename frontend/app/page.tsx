import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Link from 'next/link';
import {
  Clock,
  CalendarCheck2,
  Users,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
  Building2,
  Coffee,
  Utensils,
  Stethoscope,
  Landmark,
  GraduationCap,
  Scissors,
  Wrench
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative py-20 px-6 max-w-7xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-sky-500/30 text-sky-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-sky-400" />
            Universal Queue Intelligence Platform
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-sky-400">
            QueueLess
          </h1>

          <p className="text-2xl md:text-3xl font-medium text-slate-300">
            "Don't just wait. Know when to wait."
          </p>

          <p className="max-w-2xl mx-auto text-slate-400 text-base md:text-lg leading-relaxed">
            Predict waiting times, reserve your place in advance, join queues remotely, and discover the best time to visit — powered by real-time queue physics and historical operational learning.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/services"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-lg shadow-lg shadow-sky-500/30 transition-all flex items-center justify-center gap-3 hover:scale-105"
            >
              Find a Service
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/business/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-xl glass-panel hover:bg-slate-800 text-slate-200 font-semibold text-lg border border-slate-700 transition-all flex items-center justify-center gap-3"
            >
              <Building2 className="w-5 h-5 text-amber-400" />
              For Businesses
            </Link>
          </div>
        </section>

        {/* 4 CORE CAPABILITIES */}
        <section className="py-16 px-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-sky-500/50 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">PREDICT</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Know your exact estimated wait range (e.g. 45–60 min) with transparent, explainable wait breakdowns considering active counters and dropout rates.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-emerald-500/50 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                <CalendarCheck2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">RESERVE</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Book future time slots with capacity protection. Receive instant reference codes (e.g. QL-4A82K) and queue-integrated best slot recommendations.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-amber-500/50 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">JOIN</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Join queues remotely via Virtual Queue tokens. Track people ahead live on your mobile device and return right when your turn approaches.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-purple-500/50 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                <SlidersHorizontal className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">SIMULATE</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                What-If Simulator allows operations managers to model resource scaling, counter additions, and staffing adjustments with instant percentage wait deltas.
              </p>
            </div>
          </div>
        </section>

        {/* SUPPORTED VERTICALS */}
        <section className="py-16 px-6 max-w-7xl mx-auto border-t border-slate-900">
          <div className="text-center space-y-3 mb-12">
            <h2 className="text-3xl font-extrabold text-white">Service-Agnostic Architecture</h2>
            <p className="text-sm text-slate-400">One universal engine powering queues across all major service industries</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <Coffee className="w-5 h-5 text-amber-400" />
              <span className="text-sm font-semibold text-slate-200">Cafés</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <Utensils className="w-5 h-5 text-emerald-400" />
              <span className="text-sm font-semibold text-slate-200">Restaurants</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <Stethoscope className="w-5 h-5 text-rose-400" />
              <span className="text-sm font-semibold text-slate-200">Hospitals & OPD</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <Landmark className="w-5 h-5 text-sky-400" />
              <span className="text-sm font-semibold text-slate-200">Retail Banks</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <Building2 className="w-5 h-5 text-indigo-400" />
              <span className="text-sm font-semibold text-slate-200">Government Offices</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <GraduationCap className="w-5 h-5 text-purple-400" />
              <span className="text-sm font-semibold text-slate-200">Universities</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <Scissors className="w-5 h-5 text-pink-400" />
              <span className="text-sm font-semibold text-slate-200">Salons & Spas</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex items-center gap-3 border border-slate-800">
              <Wrench className="w-5 h-5 text-teal-400" />
              <span className="text-sm font-semibold text-slate-200">Service Centres</span>
            </div>
          </div>
        </section>

        {/* DEMO ACCOUNTS CALLOUT */}
        <section className="py-12 px-6 max-w-4xl mx-auto my-12 glass-panel rounded-3xl border border-sky-500/30 text-center space-y-4">
          <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/30">
            DEMO ACCOUNT CREDENTIALS
          </span>
          <h3 className="text-2xl font-bold text-white">Experience QueueLess Right Away</h3>
          <p className="text-xs text-slate-300">
            Log in as Business Admin to manage live queues, resource counters, and run What-If simulations:
          </p>
          <div className="inline-block p-4 rounded-xl bg-slate-900 border border-slate-800 text-left text-xs space-y-1 font-mono text-sky-300">
            <div><span className="text-slate-400">Email:</span> admin@beanbrew.demo</div>
            <div><span className="text-slate-400">Password:</span> DemoPassword123!</div>
          </div>
          <div>
            <Link
              href="/business/login"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm transition-all"
            >
              Sign in to Business Portal
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
