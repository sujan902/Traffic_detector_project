'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '../../../../components/Navbar';
import Footer from '../../../../components/Footer';
import QueueHealthBadge from '../../../../components/QueueHealthBadge';
import { api } from '../../../../lib/api';
import { SimulationResult } from '../../../../types';
import { SlidersHorizontal, ArrowDown, ArrowUp, Zap } from 'lucide-react';

export default function WhatIfSimulatorPage() {
  const params = useParams();
  const serviceId = params?.serviceId as string;

  const [currentPeople, setCurrentPeople] = useState(50);
  const [currentResources, setCurrentResources] = useState(3);
  const [currentServiceTime, setCurrentServiceTime] = useState(4.5);

  const [simPeople, setSimPeople] = useState(50);
  const [simResources, setSimResources] = useState(4);
  const [simServiceTime, setSimServiceTime] = useState(4.5);

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    runSimulation();
  }, [simPeople, simResources, simServiceTime]);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await api.simulateQueue({
        current_people_waiting: currentPeople,
        current_active_resources: currentResources,
        current_avg_service_time: currentServiceTime,
        simulated_people_waiting: simPeople,
        simulated_active_resources: simResources,
        simulated_avg_service_time: simServiceTime
      });
      setResult(res);
    } catch (err) {
      console.error('Simulation error', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-10 w-full space-y-8 flex-1">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-semibold border border-purple-500/30">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Operational Decision Engine
          </div>
          <h1 className="text-3xl font-extrabold text-white">What-If Queue Simulator</h1>
          <p className="text-sm text-slate-400">Simulate staff scaling, counter changes, or surge traffic to predict wait reductions.</p>
        </div>

        {/* CONTROLS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <label className="text-xs font-bold text-slate-300 block">
              Active Resources / Counters: <span className="text-sky-400 text-base font-extrabold">{simResources}</span>
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={simResources}
              onChange={(e) => setSimResources(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">Current baseline: {currentResources} counters</span>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <label className="text-xs font-bold text-slate-300 block">
              People Waiting in Queue: <span className="text-amber-400 text-base font-extrabold">{simPeople}</span>
            </label>
            <input
              type="range"
              min={0}
              max={150}
              value={simPeople}
              onChange={(e) => setSimPeople(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">Current baseline: {currentPeople} people</span>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <label className="text-xs font-bold text-slate-300 block">
              Average Service Speed: <span className="text-purple-400 text-base font-extrabold">{simServiceTime} min</span>
            </label>
            <input
              type="range"
              min={1.0}
              max={15.0}
              step={0.5}
              value={simServiceTime}
              onChange={(e) => setSimServiceTime(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 block">Current baseline: {currentServiceTime} min/person</span>
          </div>
        </div>

        {/* RESULTS COMPARISON */}
        {result && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* BASELINE CARD */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">CURRENT BASELINE</span>
              <div className="space-y-1">
                <span className="text-3xl font-black text-white">{result.baseline.estimated_wait_range}</span>
                <span className="text-xs text-slate-400 block">Average: {result.baseline.estimated_wait_avg} min</span>
              </div>
              <QueueHealthBadge health={result.baseline.health} />
              <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-800">
                <div>• Resources: {result.baseline.active_resources}</div>
                <div>• Waiting: {result.baseline.people_waiting}</div>
              </div>
            </div>

            {/* SIMULATION CARD */}
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/40 space-y-4 bg-purple-950/20">
              <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest block">SIMULATED RESULT</span>
              <div className="space-y-1">
                <span className="text-3xl font-black text-purple-300">{result.simulation.estimated_wait_range}</span>
                <span className="text-xs text-slate-400 block">Average: {result.simulation.estimated_wait_avg} min</span>
              </div>
              <QueueHealthBadge health={result.simulation.health} />
              <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-800">
                <div>• Resources: {result.simulation.active_resources}</div>
                <div>• Waiting: {result.simulation.people_waiting}</div>
              </div>
            </div>

            {/* DELTA IMPACT CARD */}
            <div
              className={`glass-panel p-6 rounded-3xl border space-y-4 flex flex-col justify-between ${
                result.impact.is_improvement ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-rose-500/40 bg-rose-950/20'
              }`}
            >
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest block">PROJECTED IMPACT</span>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {result.impact.is_improvement ? (
                    <ArrowDown className="w-8 h-8 text-emerald-400" />
                  ) : (
                    <ArrowUp className="w-8 h-8 text-rose-400" />
                  )}
                  <span
                    className={`text-4xl font-black ${
                      result.impact.is_improvement ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {result.impact.percentage_change}%
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200">{result.impact.summary}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400">
                <span>Calculated via Queue Physics engine comparing baseline resource scaling.</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
