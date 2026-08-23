import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-12 px-6 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-white font-bold text-lg mb-2">QueueLess</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            "Don't just wait. Know when to wait." Universal queue intelligence, smart wait prediction, remote virtual queues, and What-If operation simulation.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">For Customers</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/services" className="hover:text-sky-400">Discover Services</Link></li>
            <li><Link href="/dashboard" className="hover:text-sky-400">My Dashboard</Link></li>
            <li><Link href="/dashboard/reservations" className="hover:text-sky-400">Reservations</Link></li>
            <li><Link href="/dashboard/queues" className="hover:text-sky-400">Virtual Queues</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">For Businesses</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/business/login" className="hover:text-sky-400">Business Login</Link></li>
            <li><Link href="/business/dashboard" className="hover:text-sky-400">Live Operations Dashboard</Link></li>
            <li><Link href="/business/simulator" className="hover:text-sky-400">What-If Simulator</Link></li>
            <li><Link href="/business/analytics" className="hover:text-sky-400">Analytics & Historical Trends</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Supported Verticals</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Cafés, Restaurants, Hospitals, Outpatient Clinics, Retail Banks, Government Offices, University Registrars, Diagnostic Centers, and Service Desks.
          </p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-slate-900 text-center text-xs text-slate-600">
        © 2026 QueueLess Platform. Service-Agnostic Queue Intelligence Architecture. Production Ready MVP.
      </div>
    </footer>
  );
}
