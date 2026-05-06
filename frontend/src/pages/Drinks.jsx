import { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import AnimatedPage from "../components/AnimatedPage";
import DrinkCard from "../components/DrinkCard";
import EmptyState from "../components/EmptyState";
import LoadingScreen from "../components/LoadingScreen";
import { useCart } from "../context/CartContext";
import { apiError, drinksApi } from "../services/api";

export default function Drinks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [categories, setCategories] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    drinksApi.categories().then(({ data }) => setCategories(data.categories)).catch((err) => setError(apiError(err)));
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const { data } = await drinksApi.list({
          q: query || undefined,
          category: category !== "all" ? category : undefined,
          available: true,
        });
        if (active) setDrinks(data.drinks);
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
  }, [query, category]);

  function submit(event) {
    event.preventDefault();
    const params = {};
    if (query.trim()) params.q = query.trim();
    if (category !== "all") params.category = category;
    setSearchParams(params);
  }

  function chooseCategory(slug) {
    setCategory(slug);
    const params = {};
    if (query.trim()) params.q = query.trim();
    if (slug !== "all") params.category = slug;
    setSearchParams(params);
  }

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Drink Discovery</p>
            <h1 className="mt-3 font-display text-5xl font-black text-white">Explore the menu</h1>
            <p className="mt-4 max-w-2xl text-white/60">
              Search by ingredient, style, or name, then filter by the bar categories that matter tonight.
            </p>
          </div>
          <form onSubmit={submit} className="glass-panel flex w-full max-w-xl items-center gap-3 rounded-lg p-2">
            <Search className="ml-2 text-barrel-ember" />
            <input
              className="min-w-0 flex-1 bg-transparent py-3 text-white outline-none placeholder:text-white/35"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search drinks..."
            />
            <button className="premium-button px-4" type="submit">Search</button>
          </form>
        </div>

        <div className="glass-panel mb-8 rounded-lg p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-white/45">
            <SlidersHorizontal size={16} /> Categories
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => chooseCategory("all")}
              className={`rounded-md border px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] transition ${
                category === "all" ? "border-barrel-ember bg-barrel-ember text-barrel-black" : "border-white/10 bg-white/5 text-white/65"
              }`}
            >
              All
            </button>
            {categories.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => chooseCategory(item.slug)}
                className={`rounded-md border px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] transition ${
                  category === item.slug ? "border-barrel-ember bg-barrel-ember text-barrel-black" : "border-white/10 bg-white/5 text-white/65 hover:border-barrel-ember/50"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>

        {error ? <div className="mb-6 rounded-lg border border-barrel-ruby/30 bg-barrel-ruby/10 p-4 text-barrel-ruby">{error}</div> : null}
        {loading ? (
          <LoadingScreen label="Loading menu" />
        ) : drinks.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {drinks.map((drink) => (
              <DrinkCard key={drink.id} drink={drink} onAdd={addItem} />
            ))}
          </div>
        ) : (
          <EmptyState title="No drinks found" message="Try a different search term or category filter." />
        )}
      </section>
    </AnimatedPage>
  );
}

