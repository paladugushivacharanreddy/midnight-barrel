import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Phone, Wine } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/55 py-10">
      <div className="section-shell grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md border border-barrel-ember/35 bg-barrel-ember/10 text-barrel-ember">
              <Wine size={21} />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-white">Midnight Barrel</p>
              <p className="text-xs uppercase tracking-[0.22em] text-white/45">Premium Bar Management</p>
            </div>
          </div>
          <p className="mt-5 max-w-md text-sm leading-6 text-white/55">
            A polished lounge platform for discovery, ordering, inventory control, and revenue intelligence.
          </p>
        </div>
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-white/45">Explore</p>
          <div className="grid gap-2 text-sm text-white/65">
            <Link className="hover:text-barrel-ember" to="/drinks">Drinks</Link>
            <Link className="hover:text-barrel-ember" to="/dashboard">Dashboard</Link>
            <Link className="hover:text-barrel-ember" to="/analytics">Analytics</Link>
            <Link className="hover:text-barrel-ember" to="/about">About</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-white/45">Contact</p>
          <div className="grid gap-3 text-sm text-white/65">
            <span className="flex items-center gap-2"><MapPin size={16} /> 88 Velvet Row, Night District</span>
            <span className="flex items-center gap-2"><Phone size={16} /> +1 555 0201</span>
            <span className="flex items-center gap-2"><Mail size={16} /> hello@midnightbarrel.com</span>
            <span className="flex items-center gap-2"><Instagram size={16} /> @midnightbarrel</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

