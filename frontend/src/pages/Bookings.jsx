import { useEffect, useState } from "react";
import { CalendarDays, Clock3, Users } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import EmptyState from "../components/EmptyState";
import LoadingScreen from "../components/LoadingScreen";
import { useToast } from "../context/ToastContext";
import { apiError, bookingsApi } from "../services/api";
import { formatDate, statusTone } from "../utils/format";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  booking_date: "",
  booking_time: "21:00",
  guests: 2,
  table_type: "Lounge Table",
  special_requests: "",
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  async function load() {
    try {
      const { data } = await bookingsApi.list();
      setBookings(data.bookings);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await bookingsApi.create(form);
      setForm(initialForm);
      toast.success("Booking request sent to the host team.");
      await load();
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingScreen label="Opening reservations" />;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="grid gap-8 xl:grid-cols-[420px_1fr]">
          <form onSubmit={submit} className="glass-panel h-fit rounded-lg p-6 sm:p-8">
            <p className="eyebrow">Table Booking</p>
            <h1 className="mt-3 font-display text-4xl font-bold text-white">Reserve the night</h1>
            <div className="mt-6 grid gap-4">
              <input className="field" placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              <input className="field" type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
              <input className="field" placeholder="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
              <div className="grid grid-cols-2 gap-3">
                <input className="field" type="date" value={form.booking_date} onChange={(event) => setForm({ ...form, booking_date: event.target.value })} required />
                <input className="field" type="time" value={form.booking_time} onChange={(event) => setForm({ ...form, booking_time: event.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input className="field" type="number" min="1" max="24" value={form.guests} onChange={(event) => setForm({ ...form, guests: event.target.value })} required />
                <select className="field" value={form.table_type} onChange={(event) => setForm({ ...form, table_type: event.target.value })}>
                  <option>Lounge Table</option>
                  <option>VIP Booth</option>
                  <option>Window Lounge</option>
                  <option>Private Corner</option>
                </select>
              </div>
              <textarea className="field min-h-28" placeholder="Special requests" value={form.special_requests} onChange={(event) => setForm({ ...form, special_requests: event.target.value })} />
            </div>
            <button className="premium-button mt-6 w-full" type="submit" disabled={saving}>{saving ? "Sending..." : "Reserve table"}</button>
          </form>

          <div className="grid gap-4">
            <div className="glass-panel rounded-lg p-6">
              <p className="eyebrow">Booking History</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">Upcoming requests</h2>
            </div>
            {bookings.length ? bookings.map((booking) => (
              <article key={booking.id} className="glass-panel rounded-lg p-5">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">{booking.table_type}</h3>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-white/60">
                      <span className="inline-flex items-center gap-2"><CalendarDays size={16} /> {booking.booking_date}</span>
                      <span className="inline-flex items-center gap-2"><Clock3 size={16} /> {booking.booking_time}</span>
                      <span className="inline-flex items-center gap-2"><Users size={16} /> {booking.guests} guests</span>
                    </div>
                  </div>
                  <span className={`rounded-md border px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] ${statusTone(booking.status)}`}>{booking.status}</span>
                </div>
                {booking.special_requests ? <p className="mt-4 text-sm leading-6 text-white/58">{booking.special_requests}</p> : null}
                <p className="mt-3 text-xs uppercase tracking-[0.16em] text-white/35">Requested {formatDate(booking.created_at)}</p>
              </article>
            )) : <EmptyState title="No bookings yet" message="Your reservation requests will appear here once submitted." />}
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}

