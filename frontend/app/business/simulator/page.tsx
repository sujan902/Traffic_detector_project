'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import BusinessSidebar from '../../../components/BusinessSidebar';
import QueueHealthBadge from '../../../components/QueueHealthBadge';
import { api } from '../../../lib/api';
import { SimulationResult } from '../../../types';
import { SlidersHorizontal, ArrowDown, ArrowUp, Zap, CheckCircle2 } from 'lucide-react';

export default function BusinessSimulatorPage() {
  const [currentPeople] = useState(50);
  const [currentResources] = useState(3);
  const [currentServiceTime] = useState(4.5);

  const [simPeople, setSimPeople] = useState(50);
  const [simResources, setSimResources] = useState(4);
  const [simServiceTime, setSimServiceTime] = useState(4.5);

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [applying, setApplying] = useState(false);
  const [appliedMsg, setAppliedMsg] = useState('');

  useEffect(() => {
    runSimulation();
  }, [simPeople, simResources, simServiceTime]);

  const runSimulation = async () => {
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
      console.error('Simulation failed', err);
    }
  };

  const handleApplySimulation = async () => {
    setApplying(true);
    setAppliedMsg('');
    try {
      // Apply directly to live queue database state
      const services = await api.getServices();
      if (services.length > 0) {
        await api.applySimulation(services[0].id, {
          current_people_waiting: currentPeople,
          current_active_resources: currentResources,
          current_avg_service_time: currentServiceTime,
          simulated_people_waiting: simPeople,
          simulated_active_resources: simResources,
          simulated_avg_service_time: simServiceTime
        });
        setAppliedMsg('Simulation parameters successfully applied to live operational queue!');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to apply simulation');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <BusinessSidebar />

        <main className="flex-1 p-8 space-y-8">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">PRIMARY DIFFERENTIATOR</span>
              <h1 className="text-3xl font-extrabold text-white mt-1">Operational What-If Simulator</h1>
            </div>

            {result && (
              <button
                onClick={handleApplySimulation}
                disabled={applying}
                className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm transition-all shadow-lg shadow-purple-600/30 flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                {applying ? 'Applying...' : 'Apply Simulation to Live Queue'}
              </button>
            )}
          </div>

          {appliedMsg && (
            <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>{appliedMsg}</span>
            </div>
          )}

          {/* CONTROLS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <label className="text-xs font-bold text-slate-300 block">
                Simulated Counters: <span className="text-sky-400 text-base font-extrabold">{simResources}</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={simResources}
                onChange={(e) => setSimResources(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <span className="text-[10px] text-slate-500 block">Baseline: {currentResources} counters</span>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <label className="text-xs font-bold text-slate-300 block">
                Simulated Queue Length: <span className="text-amber-400 text-base font-extrabold">{simPeople}</span>
              </label>
              <input
                type="range"
                min={0}
                max={150}
                value={simPeople}
                onChange={(e) => setSimPeople(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <span className="text-[10px] text-slate-500 block">Baseline: {currentPeople} people</span>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <label className="text-xs font-bold text-slate-300 block">
                Simulated Service Speed: <span className="text-purple-400 text-base font-extrabold">{simServiceTime} min</span>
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
              <span className="text-[10px] text-slate-500 block">Baseline: {currentServiceTime} min</span>
            </div>
          </div>

          {/* RESULTS */}
          {result && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">CURRENT BASELINE</span>
                <div className="space-y-1">
                  <span className="text-3xl font-black text-white">{result.baseline.estimated_wait_range}</span>
                  <span className="text-xs text-slate-400 block">Average: {result.baseline.estimated_wait_avg} min</span>
                </div>
                <QueueHealthBadge health={result.baseline.health} />
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-purple-500/40 space-y-4 bg-purple-950/20">
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest block">SIMULATED RESULT</span>
                <div className="space-y-1">
                  <span className="text-3xl font-black text-purple-300">{result.simulation.estimated_wait_range}</span>
                  <span className="text-xs text-slate-400 block">Average: {result.simulation.estimated_wait_avg} min</span>
                </div>
                <QueueHealthBadge health={result.simulation.health} />
              </div>

              <div
                className={`glass-panel p-6 rounded-3xl border space-y-4 flex flex-col justify-between ${
                  result.impact.is_improvement ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-rose-500/40 bg-rose-950/20'
                }`}
              >
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest block">OPERATIONAL REDUCTION</span>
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
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
