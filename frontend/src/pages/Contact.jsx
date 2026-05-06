import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", topic: "Private event", message: "" });
  const [sent, setSent] = useState(false);

  function submit(event) {
    event.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", topic: "Private event", message: "" });
  }

  return (
    <AnimatedPage>
      <section className="section-shell grid min-h-[calc(100vh-10rem)] items-center gap-10 py-12 lg:grid-cols-[0.9fr_1fr]">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="mt-3 font-display text-5xl font-black text-white">Reserve the room, plan the pour.</h1>
          <p className="mt-5 text-lg leading-8 text-white/62">
            Midnight Barrel handles private tastings, corporate lounge nights, brand activations, and premium table
            service.
          </p>
          <div className="mt-8 grid gap-4">
            <div className="flex items-center gap-3 text-white/70"><MapPin className="text-barrel-ember" /> 88 Velvet Row, Night District</div>
            <div className="flex items-center gap-3 text-white/70"><Phone className="text-barrel-ember" /> +1 555 0201</div>
            <div className="flex items-center gap-3 text-white/70"><Mail className="text-barrel-ember" /> hello@midnightbarrel.com</div>
          </div>
        </div>

        <form onSubmit={submit} className="glass-panel rounded-lg p-6 sm:p-8">
          <h2 className="font-display text-3xl font-bold text-white">Send a request</h2>
          {sent ? <div className="mt-5 rounded-md border border-barrel-mint/30 bg-barrel-mint/10 p-3 text-sm text-barrel-mint">Request received. The lounge team will follow up shortly.</div> : null}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <input className="field" placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            <input className="field" type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            <select className="field sm:col-span-2" value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })}>
              <option>Private event</option>
              <option>Inventory partnership</option>
              <option>Guest support</option>
              <option>Press inquiry</option>
            </select>
            <textarea className="field min-h-36 resize-y sm:col-span-2" placeholder="Message" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required />
          </div>
          <button className="premium-button mt-6 w-full" type="submit">Send request</button>
        </form>
      </section>
    </AnimatedPage>
  );
}

