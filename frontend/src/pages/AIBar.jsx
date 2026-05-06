import { useEffect, useState } from "react";
import { Bot, Search, Send, Sparkles } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import DrinkCard from "../components/DrinkCard";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { apiError, experienceApi } from "../services/api";

export default function AIBar() {
  const [mood, setMood] = useState("celebration");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [drinks, setDrinks] = useState([]);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const { addItem } = useCart();
  const toast = useToast();

  useEffect(() => {
    experienceApi.aiRecommendations({ mood, limit: 6 })
      .then(({ data }) => setDrinks(data.drinks))
      .catch((error) => toast.error(apiError(error)));
  }, [mood]);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(() => {
      experienceApi.aiSuggestions(query)
        .then(({ data }) => setSuggestions(data.suggestions))
        .catch(() => {});
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  async function askBartender(event) {
    event.preventDefault();
    try {
      const { data } = await experienceApi.bartender({ message, mood });
      setReply(data.reply);
      setDrinks(data.drinks);
      setMessage("");
    } catch (error) {
      toast.error(apiError(error));
    }
  }

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="grid gap-8 xl:grid-cols-[420px_1fr]">
          <div className="glass-panel h-fit rounded-lg p-6 sm:p-8">
            <p className="eyebrow">AI Bartender</p>
            <h1 className="mt-3 font-display text-4xl font-bold text-white">Ask for a better pour</h1>
            <div className="mt-6 flex flex-wrap gap-2">
              {["celebration", "bold", "fresh", "calm", "premium"].map((option) => (
                <button key={option} type="button" onClick={() => setMood(option)} className={`rounded-md border px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] ${mood === option ? "border-barrel-ember bg-barrel-ember text-barrel-black" : "border-white/10 bg-white/5 text-white/65"}`}>
                  {option}
                </button>
              ))}
            </div>
            <div className="mt-6">
              <div className="relative">
                <Search className="absolute left-3 top-3.5 text-white/35" size={16} />
                <input className="field pl-9" placeholder="Search ingredients or drinks" value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
              {suggestions.length ? (
                <div className="mt-3 grid gap-2 rounded-lg border border-white/10 bg-black/30 p-3">
                  {suggestions.map((item) => <div key={item.id} className="text-sm text-white/70">{item.name} <span className="text-white/35">· {item.category}</span></div>)}
                </div>
              ) : null}
            </div>
            <form onSubmit={askBartender} className="mt-6 grid gap-3">
              <textarea className="field min-h-28" placeholder="I want something smooth, smoky, and VIP-worthy..." value={message} onChange={(event) => setMessage(event.target.value)} required />
              <button className="premium-button" type="submit"><Send size={16} /> Ask bartender</button>
            </form>
            {reply ? (
              <div className="mt-6 rounded-lg border border-barrel-ember/25 bg-barrel-ember/10 p-4">
                <div className="flex items-center gap-2 text-barrel-ember"><Bot size={16} /> Concierge reply</div>
                <p className="mt-3 text-sm leading-6 text-white/70">{reply}</p>
              </div>
            ) : null}
          </div>

          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-md border border-barrel-ember/25 bg-barrel-ember/10 text-barrel-ember"><Sparkles /></span>
              <div>
                <p className="eyebrow">Recommendations</p>
                <h2 className="font-display text-3xl font-bold text-white">You may also like</h2>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {drinks.map((drink) => <DrinkCard key={drink.id} drink={drink} onAdd={addItem} />)}
            </div>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}

