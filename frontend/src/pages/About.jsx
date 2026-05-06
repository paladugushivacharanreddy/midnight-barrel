import { BarChart3, GlassWater, ShieldCheck } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";

export default function About() {
  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow">About</p>
            <h1 className="mt-3 font-display text-5xl font-black text-white">A luxury lounge system with operational bite.</h1>
            <p className="mt-5 text-lg leading-8 text-white/62">
              Midnight Barrel blends a premium drink discovery experience with the tools staff need behind the bar:
              inventory visibility, order tracking, guest profiles, and analytics that turn nightly service into clear
              decisions.
            </p>
          </div>
          <div className="overflow-hidden rounded-lg border border-white/10">
            <img
              src="https://images.unsplash.com/photo-1575444758702-4a6b9222336e?auto=format&fit=crop&w=1600&q=85"
              alt="Premium cocktail service"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <div className="premium-card p-6">
            <GlassWater className="text-barrel-ember" />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">Drink intelligence</h2>
            <p className="mt-3 text-sm leading-6 text-white/58">Every drink carries ingredients, ABV, serving style, calories, availability, reviews, and origin notes.</p>
          </div>
          <div className="premium-card p-6">
            <ShieldCheck className="text-barrel-mint" />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">Secure workflows</h2>
            <p className="mt-3 text-sm leading-6 text-white/58">JWT sessions, hashed passwords, protected routes, and admin-only APIs keep guest and staff features separate.</p>
          </div>
          <div className="premium-card p-6">
            <BarChart3 className="text-barrel-ruby" />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">Revenue clarity</h2>
            <p className="mt-3 text-sm leading-6 text-white/58">Chart.js dashboards surface most ordered drinks, revenue reports, customer activity, and category mix.</p>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}

