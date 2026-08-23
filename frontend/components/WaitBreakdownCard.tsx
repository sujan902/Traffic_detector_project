'use client';

import { Info, Clock } from 'lucide-react';

interface WaitBreakdownProps {
  peopleAhead: number;
  activeResources: number;
  avgServiceTime: number;
  estimatedWaitRange: string;
}

export default function WaitBreakdownCard({
  peopleAhead,
  activeResources,
  avgServiceTime,
  estimatedWaitRange,
}: WaitBreakdownProps) {
  const baseImpact = Math.round(peopleAhead * avgServiceTime);
  const resourceMitigation = Math.round(baseImpact - baseImpact / Math.max(1, activeResources));
  const dropoutReduction = Math.round((peopleAhead * 0.05 * avgServiceTime) / Math.max(1, activeResources));

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-sky-400" />
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">Explainable Estimate</h3>
        </div>
        <span className="text-xl font-extrabold text-sky-400">{estimatedWaitRange}</span>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
        <div className="flex justify-between items-center py-1">
          <span className="text-slate-400">{peopleAhead} people ahead in queue</span>
          <span className="font-semibold text-rose-400">+{baseImpact} min</span>
        </div>

        <div className="flex justify-between items-center py-1">
          <span className="text-slate-400">{activeResources} active operational resources</span>
          <span className="font-semibold text-emerald-400">-{resourceMitigation} min</span>
        </div>

        <div className="flex justify-between items-center py-1">
          <span className="text-slate-400">Expected queue dropouts (~5%)</span>
          <span className="font-semibold text-emerald-400">-{dropoutReduction} min</span>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2 text-[11px] text-slate-400">
        <Info className="w-4 h-4 text-sky-400 flex-shrink-0" />
        <span>Formula: (People Ahead × Service Speed) ÷ Active Counters with dropout adjustment.</span>
      </div>
    </div>
  );
}
