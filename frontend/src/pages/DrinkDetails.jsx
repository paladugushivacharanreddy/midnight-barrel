import { useEffect, useState } from "react";
import { Heart, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import AnimatedPage from "../components/AnimatedPage";
import DrinkCard from "../components/DrinkCard";
import EmptyState from "../components/EmptyState";
import LoadingScreen from "../components/LoadingScreen";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { apiError, drinksApi } from "../services/api";
import { formatCurrency, formatDate } from "../utils/format";

export default function DrinkDetails() {
  const { id } = useParams();
  const [drink, setDrink] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const { data } = await drinksApi.details(id);
        if (!active) return;
        setDrink(data.drink);
        setSimilar(data.similar);
        setIsFavorite(data.is_favorite);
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
  }, [id]);

  async function toggleFavorite() {
    if (!user) {
      navigate("/login");
      return;
    }
    setMessage("");
    try {
      if (isFavorite) {
        await drinksApi.unfavorite(drink.id);
        setIsFavorite(false);
      } else {
        await drinksApi.favorite(drink.id);
        setIsFavorite(true);
      }
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const { data } = await drinksApi.review(drink.id, review);
      setDrink(data.drink);
      setReview({ rating: 5, comment: "" });
      setMessage("Review published.");
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  if (loading) return <LoadingScreen label="Pouring details" />;
  if (error || !drink) return <AnimatedPage><section className="section-shell py-12"><EmptyState title="Drink unavailable" message={error || "This drink could not be found."} /></section></AnimatedPage>;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="overflow-hidden rounded-lg border border-white/10 bg-black/30">
            <img src={drink.image_url} alt={drink.name} className="aspect-[5/4] h-full w-full object-cover lg:aspect-auto" />
          </div>

          <div className="glass-panel rounded-lg p-6 sm:p-8">
            <p className="eyebrow">{drink.category}</p>
            <h1 className="mt-3 font-display text-5xl font-black text-white">{drink.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <span className="flex items-center gap-1 rounded-md bg-barrel-ember px-3 py-1 font-black text-barrel-black">
                <Star size={15} fill="currentColor" /> {Number(drink.rating || 0).toFixed(1)}
              </span>
              <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1 text-white/70">{drink.alcohol_percentage}% ABV</span>
              <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1 text-white/70">{drink.calories} cal</span>
              <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1 text-white/70">{drink.stock_quantity} in stock</span>
            </div>
            <p className="mt-6 text-lg leading-8 text-white/68">{drink.description}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Serving</p>
                <p className="mt-2 text-white">{drink.serving_style}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Price</p>
                <p className="mt-2 text-2xl font-black text-barrel-ember">{formatCurrency(drink.price)}</p>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/40">Ingredients</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {drink.ingredients.map((item) => (
                  <span key={item} className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70">{item}</span>
                ))}
              </div>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center rounded-md border border-white/10 bg-black/35">
                <button type="button" className="px-4 py-3 text-white/70 hover:text-barrel-ember" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={18} /></button>
                <span className="min-w-10 text-center font-bold text-white">{quantity}</span>
                <button type="button" className="px-4 py-3 text-white/70 hover:text-barrel-ember" onClick={() => setQuantity((value) => value + 1)}><Plus size={18} /></button>
              </div>
              <button type="button" className="premium-button flex-1" onClick={() => addItem(drink, quantity)} disabled={!drink.is_available}>
                <ShoppingBag size={18} /> Add to cart
              </button>
              <button type="button" className="ghost-button" onClick={toggleFavorite}>
                <Heart size={18} fill={isFavorite ? "currentColor" : "none"} /> {isFavorite ? "Saved" : "Favorite"}
              </button>
            </div>
            {message ? <p className="mt-4 text-sm text-barrel-ember">{message}</p> : null}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="glass-panel rounded-lg p-6">
            <p className="eyebrow">Origin</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">Drink history</h2>
            <p className="mt-4 leading-7 text-white/62">{drink.origin_history}</p>
          </div>
          <div className="glass-panel rounded-lg p-6">
            <p className="eyebrow">Reviews</p>
            <div className="mt-4 grid gap-4">
              {drink.reviews?.length ? (
                drink.reviews.map((item) => (
                  <div key={item.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-white">{item.user}</p>
                      <span className="text-sm text-white/45">{formatDate(item.created_at)}</span>
                    </div>
                    <p className="mt-2 text-sm text-barrel-ember">{"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}</p>
                    <p className="mt-2 text-sm leading-6 text-white/62">{item.comment}</p>
                  </div>
                ))
              ) : (
                <p className="text-white/55">No reviews yet.</p>
              )}
            </div>
            <form onSubmit={submitReview} className="mt-6 grid gap-3">
              <select className="field" value={review.rating} onChange={(event) => setReview({ ...review, rating: Number(event.target.value) })}>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
              </select>
              <textarea className="field min-h-28 resize-y" value={review.comment} onChange={(event) => setReview({ ...review, comment: event.target.value })} placeholder="Share your notes..." required />
              <button className="premium-button" type="submit">Publish review</button>
            </form>
          </div>
        </div>

        {similar.length ? (
          <div className="mt-12">
            <p className="eyebrow">Similar</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">You may also like</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {similar.map((item) => <DrinkCard key={item.id} drink={item} onAdd={addItem} compact />)}
            </div>
          </div>
        ) : null}
      </section>
    </AnimatedPage>
  );
}

