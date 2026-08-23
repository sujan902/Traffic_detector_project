'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '../../../../components/Navbar';
import Footer from '../../../../components/Footer';
import { api } from '../../../../lib/api';
import { CalendarCheck2, Users, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ReserveSlotPage() {
  const params = useParams();
  const router = useRouter();
  const serviceId = params?.serviceId as string;

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [partySize, setPartySize] = useState(3);
  const [availability, setAvailability] = useState<any>(null);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState<any>(null);

  useEffect(() => {
    if (serviceId) {
      loadSlots();
    }
  }, [serviceId, date]);

  const loadSlots = async () => {
    setLoading(true);
    try {
      const data = await api.getReservationSlots(serviceId, date);
      setAvailability(data);
      if (data.slots && data.slots.length > 0) {
        setSelectedSlot(data.slots[0]);
      }
    } catch (err) {
      console.error('Failed to load slots', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReservation = async () => {
    if (!selectedSlot) return;
    setSubmitting(true);
    try {
      const res = await api.createReservation({
        service_id: serviceId,
        slot_id: selectedSlot.id,
        party_size: partySize
      });
      setConfirmedReservation(res);
    } catch (err: any) {
      alert(err.message || 'Failed to create reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-10 w-full space-y-8 flex-1">
        {confirmedReservation ? (
          <div className="glass-panel p-8 rounded-3xl border border-emerald-500/40 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h1 className="text-3xl font-extrabold text-white">Reservation Confirmed!</h1>
            
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 font-mono">
              <span className="text-xs text-slate-400 uppercase tracking-widest block font-sans">Reference Number</span>
              <span className="text-3xl font-black text-emerald-400 block">{confirmedReservation.reference_code}</span>
              <div className="pt-3 border-t border-slate-800 text-xs text-slate-300 font-sans space-y-1">
                <div><strong>Business:</strong> {confirmedReservation.business_name}</div>
                <div><strong>Service:</strong> {confirmedReservation.service_name}</div>
                <div><strong>Date & Time:</strong> {confirmedReservation.date} at {confirmedReservation.time}</div>
                <div><strong>Party Size:</strong> {confirmedReservation.party_size} people</div>
              </div>
            </div>

            <button
              onClick={() => router.push('/dashboard/reservations')}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/30"
            >
              View in My Dashboard
            </button>
          </div>
        ) : (
          <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CalendarCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white">Reserve a Time Slot</h1>
                <p className="text-xs text-slate-400">Lock in your visit with guaranteed slot capacity</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Party / Visitor Size</label>
                <select
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-sky-500"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                    <option key={num} value={num}>{num} {num === 1 ? 'person' : 'people'}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-2">Available Time Windows</label>
                {loading ? (
                  <div className="text-slate-400 py-4">Checking slot capacity...</div>
                ) : !availability?.slots || availability.slots.length === 0 ? (
                  <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300">
                    No available reservation slots for this date.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {availability.slots.map((slot: any) => {
                      const remaining = slot.capacity - slot.reserved_count;
                      const isSelected = selectedSlot?.id === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'bg-sky-600/20 border-sky-500 text-white shadow-md'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <div className="font-extrabold text-sm text-sky-400">{slot.start_time}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{remaining} slots remaining</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {availability?.recommendation?.recommended_slot && (
                <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-800 text-sky-200 text-xs flex items-center justify-between">
                  <span>{availability.recommendation.badge}: {availability.recommendation.reasoning}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmReservation}
                disabled={submitting || !selectedSlot}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
              >
                {submitting ? 'Confirming...' : 'Confirm Reservation'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
