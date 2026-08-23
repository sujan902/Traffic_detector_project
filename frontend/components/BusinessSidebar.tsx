'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Layers,
  Calendar,
  Users,
  Settings2,
  Sliders,
  Clock,
  SlidersHorizontal,
  BarChart3,
  LogOut
} from 'lucide-react';

export default function BusinessSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Overview', href: '/business/dashboard', icon: LayoutDashboard },
    { name: 'Live Queue', href: '/business/queue', icon: Layers },
    { name: 'Reservations', href: '/business/reservations', icon: Calendar },
    { name: 'Virtual Queue', href: '/business/virtual-queue', icon: Users },
    { name: 'Services', href: '/business/services', icon: Settings2 },
    { name: 'Resources', href: '/business/resources', icon: Sliders },
    { name: 'Best Times', href: '/business/best-times', icon: Clock },
    { name: 'What-If Simulator', href: '/business/simulator', icon: SlidersHorizontal },
    { name: 'Analytics', href: '/business/analytics', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800 p-4 min-h-[calc(100vh-73px)] flex flex-col justify-between">
      <div>
        <div className="px-3 py-2 mb-4">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
            BUSINESS PORTAL
          </span>
          <h2 className="text-sm font-bold text-white mt-1">Bean & Brew</h2>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-800">
        <Link
          href="/business/login"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Business Logout
        </Link>
      </div>
    </aside>
  );
}
