'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import QueueHealthBadge from '../../../components/QueueHealthBadge';
import WaitBreakdownCard from '../../../components/WaitBreakdownCard';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { BestTimeRecommendation } from '../../../types';
import {
  Clock,
  CalendarCheck2,
  Users,
  SlidersHorizontal,
  Sparkles,
  Info,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';

export default function ServiceDetailsPage() {
  const params = useParams();
  const serviceId = params?.serviceId as string;

  const [details, setDetails] = useState<any>(null);
  const [bestTimes, setBestTimes] = useState<BestTimeRecommendation | null>(null);
  const [loading, setLoading] = useState(true);

  // "Should I Wait?" Calculator State
  const [availableTime, setAvailableTime] = useState(30);
  const [recommendation, setRecommendation] = useState<any>(null);

  useEffect(() => {
    if (serviceId) {
      loadDetails();
    }
  }, [serviceId]);

  const loadDetails = async () => {
    setLoading(true);
    try {
      const data = await api.getServiceDetails(serviceId);
      setDetails(data);

      const btData = await api.getBestTimes(serviceId);
      setBestTimes(btData);

      evaluateWaitRecommendation(availableTime, data.live_queue.estimated_wait_min, data.live_queue.estimated_wait_max);
    } catch (err) {
      console.error('Failed to load service details', err);
    } finally {
      setLoading(false);
    }
  };

  const evaluateWaitRecommendation = async (timeMinutes: number, minWait: number, maxWait: number) => {
    const res = await api.estimateQueue({
      people_ahead: details?.live_queue?.people_waiting || 15,
      avg_service_time: details?.live_queue?.avg_service_time || 2.5,
      active_resources: details?.live_queue?.active_resources || 2,
      available_time_minutes: timeMinutes
    });
    setRecommendation(res.recommendation);
  };

  const handleAvailableTimeChange = (timeMin: number) => {
    setAvailableTime(timeMin);
    if (details?.live_queue) {
      evaluateWaitRecommendation(timeMin, details.live_queue.estimated_wait_min, details.live_queue.estimated_wait_max);
    }
  };

  if (loading || !details) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
        <Navbar />
        <div className="text-center py-24 text-slate-400 text-sm">Loading service queue intelligence...</div>
        <Footer />
      </div>
    );
  }

  const { service, live_queue } = details;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full space-y-8 flex-1">
        {/* HEADER HERO */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-xs font-bold text-sky-400 uppercase tracking-widest bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/30">
                {service.business_type}
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">{service.business_name}</h1>
              <p className="text-lg text-slate-300 font-medium">{service.name}</p>
            </div>
            <QueueHealthBadge health={live_queue.health} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-800">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-xs text-slate-400 block font-medium">Estimated Wait</span>
              <span className="text-2xl font-extrabold text-sky-400">{live_queue.estimated_wait_range}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-xs text-slate-400 block font-medium">People Ahead</span>
              <span className="text-2xl font-extrabold text-slate-100">{live_queue.people_waiting}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-xs text-slate-400 block font-medium">Active Resources</span>
              <span className="text-2xl font-extrabold text-emerald-400">{live_queue.active_resources}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-xs text-slate-400 block font-medium">Current Token</span>
              <span className="text-2xl font-extrabold text-amber-400">{live_queue.current_token}</span>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap gap-4 pt-2">
            {service.reservation_enabled && (
              <Link
                href={`/services/${serviceId}/reserve`}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-2"
              >
                <CalendarCheck2 className="w-4 h-4" />
                Reserve Time Slot
              </Link>
            )}

            {service.virtual_queue_enabled && (
              <Link
                href={`/services/${serviceId}/virtual-queue`}
                className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all shadow-lg shadow-amber-600/30 flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                Join Virtual Queue
              </Link>
            )}

            <Link
              href={`/services/${serviceId}/simulate`}
              className="px-6 py-3 rounded-xl glass-panel hover:bg-slate-800 text-purple-300 font-semibold text-sm border border-purple-500/30 flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4 text-purple-400" />
              What-If Simulator
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* "SHOULD I WAIT?" WIDGET */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">"Should I Wait?" Decision Engine</h2>
            </div>
            <p className="text-xs text-slate-400">Specify your available time to receive an instant recommendation based on queue physics.</p>

            <div className="space-y-3">
              <label className="text-xs text-slate-300 font-semibold block">How much time do you have available?</label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 30, 60, 120].map((t) => (
                  <button
                    key={t}
                    onClick={() => handleAvailableTimeChange(t)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      availableTime === t
                        ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {t >= 60 ? `${t / 60} hr` : `${t} min`}
                  </button>
                ))}
              </div>
            </div>

            {recommendation && (
              <div
                className={`p-4 rounded-2xl border space-y-2 text-xs transition-all ${
                  recommendation.action === 'DONT_WAIT'
                    ? 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                    : recommendation.action === 'WAIT_TIGHT'
                    ? 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                    : 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  {recommendation.action === 'DONT_WAIT' ? (
                    <XCircle className="w-5 h-5 text-rose-400" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  )}
                  <span>{recommendation.recommendation}</span>
                </div>
                <p>{recommendation.reasoning}</p>
                <p className="font-medium text-[11px] opacity-90">{recommendation.suggestion}</p>
              </div>
            )}
          </div>

          {/* EXPLAINABLE BREAKDOWN */}
          <WaitBreakdownCard
            peopleAhead={live_queue.people_waiting}
            activeResources={live_queue.active_resources}
            avgServiceTime={live_queue.avg_service_time}
            estimatedWaitRange={live_queue.estimated_wait_range}
          />
        </div>

        {/* BEST TIME RECOMMENDATION SECTION */}
        {bestTimes && (
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <h2 className="text-lg font-bold text-white">Best-Time Recommendation</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* BUSINESS DEFINED RECOMMENDATION */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  BUSINESS RECOMMENDS
                </span>
                <div className="text-2xl font-extrabold text-white mt-1">
                  {bestTimes.business_recommendation.window}
                </div>
                <p className="text-xs text-slate-400">{bestTimes.business_recommendation.notes}</p>
              </div>

              {/* QUEUELESS HISTORICAL OBSERVED */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/30">
                  QUEUELESS HISTORICAL OBSERVED
                </span>
                {bestTimes.queueless_observed ? (
                  <>
                    <div className="text-2xl font-extrabold text-sky-400 mt-1">
                      {bestTimes.queueless_observed.window}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>Observations: <strong>{bestTimes.queueless_observed.observations}</strong></span>
                      <span>Avg Wait: <strong>{bestTimes.queueless_observed.average_wait_minutes} min</strong></span>
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-slate-400 pt-2 space-y-1">
                    <p className="font-semibold text-slate-300">Not enough historical data yet.</p>
                    <p>As more queue data is collected, QueueLess will learn this service's actual queue patterns.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-sky-950/40 border border-sky-800/80 text-sky-200 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold block text-sm">{bestTimes.combined_recommendation.badge}</span>
                <span>{bestTimes.combined_recommendation.explanation}</span>
              </div>
              <span className="text-lg font-extrabold">{bestTimes.combined_recommendation.window}</span>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
