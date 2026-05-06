import { CreditCard, Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AnimatedPage from "../components/AnimatedPage";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { apiError, ordersApi } from "../services/api";
import { formatCurrency } from "../utils/format";

export default function Cart() {
  const { user } = useAuth();
  const { items, subtotal, tax, serviceFee, total, updateQuantity, removeItem, clearCart } = useCart();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function placeOrder() {
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/cart" } } });
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const tableToken = items.find((item) => item.drink.table_token)?.drink.table_token;
      await ordersApi.place(items.map((item) => ({ drink_id: item.drink.id, quantity: item.quantity })), tableToken);
      clearCart();
      navigate("/orders");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <p className="eyebrow">Order Cart</p>
        <h1 className="mt-3 font-display text-5xl font-black text-white">Billing summary</h1>
        {items.length === 0 ? (
          <div className="mt-8">
            <EmptyState title="Your cart is empty" message="Browse the menu and add a few favorites to begin an order." actionLabel="Explore drinks" />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="grid gap-4">
              {items.map((item) => (
                <div key={item.drink.id} className="glass-panel grid gap-4 rounded-lg p-4 sm:grid-cols-[120px_1fr_auto] sm:items-center">
                  <img src={item.drink.image_url} alt={item.drink.name} className="h-28 w-full rounded-md object-cover sm:w-28" />
                  <div>
                    <Link to={`/drinks/${item.drink.id}`} className="font-display text-2xl font-bold text-white hover:text-barrel-ember">
                      {item.drink.name}
                    </Link>
                    <p className="mt-1 text-sm text-white/50">{item.drink.category} · {item.drink.serving_style}</p>
                    <p className="mt-3 font-bold text-barrel-ember">{formatCurrency(item.drink.price)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-md border border-white/10 bg-black/35">
                      <button className="px-3 py-2 text-white/65 hover:text-barrel-ember" type="button" onClick={() => item.quantity === 1 ? removeItem(item.drink.id) : updateQuantity(item.drink.id, item.quantity - 1)}>
                        <Minus size={16} />
                      </button>
                      <span className="min-w-9 text-center font-bold">{item.quantity}</span>
                      <button className="px-3 py-2 text-white/65 hover:text-barrel-ember" type="button" onClick={() => updateQuantity(item.drink.id, item.quantity + 1)}>
                        <Plus size={16} />
                      </button>
                    </div>
                    <button className="ghost-button px-3" type="button" onClick={() => removeItem(item.drink.id)} title="Remove item">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="glass-panel h-fit rounded-lg p-6">
              <h2 className="font-display text-3xl font-bold text-white">Order total</h2>
              <div className="mt-6 grid gap-3 text-sm">
                <div className="flex justify-between text-white/65"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                <div className="flex justify-between text-white/65"><span>Tax</span><span>{formatCurrency(tax)}</span></div>
                <div className="flex justify-between text-white/65"><span>Service</span><span>{formatCurrency(serviceFee)}</span></div>
                <div className="mt-3 flex justify-between border-t border-white/10 pt-4 text-xl font-black text-white">
                  <span>Total</span><span className="text-barrel-ember">{formatCurrency(total)}</span>
                </div>
              </div>
              {error ? <p className="mt-4 text-sm text-barrel-ruby">{error}</p> : null}
              <button className="premium-button mt-6 w-full" type="button" disabled={submitting} onClick={placeOrder}>
                <CreditCard size={18} /> {submitting ? "Placing..." : "Place order"}
              </button>
            </aside>
          </div>
        )}
      </section>
    </AnimatedPage>
  );
}
