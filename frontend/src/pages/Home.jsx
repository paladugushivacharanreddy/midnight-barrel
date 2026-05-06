import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Search, Sparkles, TrendingUp, Quote, PlayCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import AnimatedPage from "../components/AnimatedPage";
import DrinkCard from "../components/DrinkCard";
import LoadingScreen from "../components/LoadingScreen";
import { useCart } from "../context/CartContext";
import { apiError, drinksApi } from "../services/api";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats] = useState([
    { label: "Signature pours", value: "40+" },
    { label: "Weekly reservations", value: "280" },
    { label: "VIP repeat rate", value: "89%" },
  ]);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [featuredResponse, trendingResponse, categoriesResponse] = await Promise.all([
          drinksApi.list({ featured: true, available: true }),
          drinksApi.trending(),
          drinksApi.categories(),
        ]);
        if (!active) return;
        setFeatured(featuredResponse.data.drinks);
        setTrending(trendingResponse.data.drinks);
        setCategories(categoriesResponse.data.categories);
      } catch (err) {
        if (active) setError(apiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/drinks${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  }

  if (loading) return <LoadingScreen />;

  return (
    <AnimatedPage className="pt-20">
      <section className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster="https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=2200&q=85"
          >
            <source src="https://cdn.coverr.co/videos/coverr-bartender-pouring-a-cocktail-1562140670566?download=1080p" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/72 to-black/30" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-barrel-black to-transparent" />
        </div>

        <div className="section-shell flex min-h-[calc(100vh-5rem)] items-center py-16">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="eyebrow mb-5 flex items-center gap-2">
              <Sparkles size={16} /> Bar Management and Discovery
            </p>
            <h1 className="font-display text-5xl font-black leading-tight text-white sm:text-6xl lg:text-7xl">
              Midnight Barrel
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72">
              Explore signature pours, build orders, revisit favorites, and give staff a polished command center for
              inventory, guests, and revenue.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/bookings" className="premium-button"><PlayCircle size={17} /> Reserve a table</Link>
              <Link to="/ai-bar" className="ghost-button">Ask AI bartender</Link>
            </div>
            <form onSubmit={submitSearch} className="mt-9 flex max-w-2xl flex-col gap-3 rounded-lg border border-white/10 bg-black/45 p-2 backdrop-blur-xl sm:flex-row">
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search className="text-barrel-ember" size={20} />
                <input
                  className="w-full bg-transparent py-3 text-white outline-none placeholder:text-white/40"
                  placeholder="Search whiskey, martini, zero-proof..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <button className="premium-button" type="submit">
                Discover <ArrowRight size={17} />
              </button>
            </form>
            <div className="mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
              {stats.map((stat, index) => (
                <motion.div key={stat.label} className="glass-panel rounded-lg p-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 * index }}>
                  <p className="text-3xl font-black text-barrel-ember">{stat.value}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/45">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-shell -mt-10 pb-16">
        {error ? <div className="mb-6 rounded-lg border border-barrel-ruby/30 bg-barrel-ruby/10 p-4 text-barrel-ruby">{error}</div> : null}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((category) => (
            <Link
              key={category.id}
              to={`/drinks?category=${category.slug}`}
              className="glass-panel rounded-lg p-5 transition hover:border-barrel-ember/45 hover:bg-white/10"
            >
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-barrel-ember">{category.name}</p>
              <p className="mt-3 text-sm leading-6 text-white/58">{category.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-shell pb-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Featured</p>
            <h2 className="mt-2 font-display text-4xl font-bold text-white">House signatures</h2>
          </div>
          <Link to="/drinks" className="ghost-button">
            Full menu <ArrowRight size={17} />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {featured.slice(0, 6).map((drink) => (
            <DrinkCard key={drink.id} drink={drink} onAdd={addItem} />
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-black/35 py-16">
        <div className="section-shell">
          <div className="mb-8 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-md border border-barrel-ruby/30 bg-barrel-ruby/10 text-barrel-ruby">
              <TrendingUp />
            </span>
            <div>
              <p className="eyebrow">Trending</p>
              <h2 className="font-display text-3xl font-bold text-white">Most requested tonight</h2>
            </div>
          </div>
          <div className="flex snap-x gap-5 overflow-x-auto pb-4">
            {trending.map((drink) => (
              <div key={drink.id} className="min-w-[280px] max-w-[320px] snap-start">
                <DrinkCard drink={drink} onAdd={addItem} compact />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell py-16">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="glass-panel rounded-lg p-6 sm:p-8">
            <div className="flex items-center gap-3 text-barrel-ember"><Quote size={18} /> Testimonials</div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                "The best-looking ordering experience I have seen in hospitality software.",
                "Guests move from discovery to payment without friction, and the staff dashboard is sharp.",
              ].map((quote) => (
                <div key={quote} className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-sm leading-7 text-white/68">{quote}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-panel rounded-lg p-6 sm:p-8">
            <p className="eyebrow">Newsletter</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">After-hours drops</h2>
            <p className="mt-3 text-sm leading-6 text-white/60">Preview seasonal cocktails, lounge events, and premium tasting nights.</p>
            <form className="mt-6 grid gap-3">
              <input className="field" type="email" placeholder="Email address" />
              <button className="premium-button" type="button">Join the list</button>
            </form>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
