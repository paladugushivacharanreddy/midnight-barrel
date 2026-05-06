import { useEffect, useState } from "react";
import { Heart, PackageCheck, Sparkles, UserRound } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import DrinkCard from "../components/DrinkCard";
import EmptyState from "../components/EmptyState";
import LoadingScreen from "../components/LoadingScreen";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { apiError, userApi } from "../services/api";
import { formatCurrency, formatDate, statusTone } from "../utils/format";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [profile, setProfile] = useState({ name: "", phone: "", preferred_categories: "" });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const { setUser } = useAuth();
  const { addItem } = useCart();

  useEffect(() => {
    userApi.dashboard()
      .then(({ data: payload }) => {
        setData(payload);
        setProfile({
          name: payload.user.name,
          phone: payload.user.phone || "",
          preferred_categories: (payload.user.preferred_categories || []).join(", "),
          alcohol_preference: payload.user.alcohol_preference || "",
        });
      })
      .catch((err) => setMessage(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  async function updateProfile(event) {
    event.preventDefault();
    setMessage("");
    try {
      const preferred = profile.preferred_categories.split(",").map((item) => item.trim()).filter(Boolean);
      const { data: payload } = await userApi.profile({ ...profile, preferred_categories: preferred });
      setUser(payload.user);
      setData((current) => ({ ...current, user: payload.user }));
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  if (loading) return <LoadingScreen label="Loading dashboard" />;
  if (!data) return <AnimatedPage><section className="section-shell py-12"><EmptyState title="Dashboard unavailable" message={message || "Please try again."} /></section></AnimatedPage>;

  const orderTotal = data.orders.reduce((sum, order) => sum + Number(order.total || 0), 0);

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <p className="eyebrow">Guest Dashboard</p>
        <h1 className="mt-3 font-display text-5xl font-black text-white">Welcome, {data.user.name}</h1>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <StatCard icon={PackageCheck} label="Recent Orders" value={data.orders.length} detail={`${formatCurrency(orderTotal)} recent spend`} />
          <StatCard icon={Heart} label="Favorites" value={data.favorites.length} detail="Saved drinks" />
          <StatCard icon={Sparkles} label="Recommendations" value={data.recommendations.length} detail="Taste-based picks" />
        </div>

        {message ? <div className="mt-6 rounded-lg border border-barrel-ember/25 bg-barrel-ember/10 p-4 text-sm text-barrel-ember">{message}</div> : null}

        <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
          <form onSubmit={updateProfile} className="glass-panel h-fit rounded-lg p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-md border border-barrel-ember/35 bg-barrel-ember/10 text-barrel-ember"><UserRound /></span>
              <h2 className="font-display text-3xl font-bold text-white">Profile</h2>
            </div>
            <div className="mt-6 grid gap-4">
              <label>
                <span className="mb-2 block text-sm font-semibold text-white/70">Name</span>
                <input className="field" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold text-white/70">Phone</span>
                <input className="field" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} />
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold text-white/70">Preferred categories</span>
                <input className="field" value={profile.preferred_categories} onChange={(event) => setProfile({ ...profile, preferred_categories: event.target.value })} />
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold text-white/70">Alcohol preference</span>
                <select className="field" value={profile.alcohol_preference} onChange={(event) => setProfile({ ...profile, alcohol_preference: event.target.value })}>
                  <option value="">Select preference</option>
                  <option value="spirit-forward">Spirit-forward</option>
                  <option value="low">Low ABV</option>
                  <option value="zero-proof">Zero-proof</option>
                </select>
              </label>
            </div>
            <button className="premium-button mt-6 w-full" type="submit">Save profile</button>
          </form>

          <div className="grid gap-8">
            <section>
              <h2 className="font-display text-3xl font-bold text-white">Recommended drinks</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {data.recommendations.map((drink) => <DrinkCard key={drink.id} drink={drink} onAdd={addItem} compact />)}
              </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-2">
              <div className="glass-panel rounded-lg p-6">
                <h2 className="font-display text-3xl font-bold text-white">Previous orders</h2>
                <div className="mt-5 grid gap-3">
                  {data.orders.map((order) => (
                    <div key={order.id} className="rounded-md border border-white/10 bg-white/[0.04] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-white">Order #{order.id}</p>
                          <p className="text-xs text-white/45">{formatDate(order.created_at)}</p>
                        </div>
                        <span className={`rounded-md border px-2 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${statusTone(order.status)}`}>{order.status}</span>
                      </div>
                      <p className="mt-3 font-black text-barrel-ember">{formatCurrency(order.total)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel rounded-lg p-6">
                <h2 className="font-display text-3xl font-bold text-white">Favorite drinks</h2>
                <div className="mt-5 grid gap-3">
                  {data.favorites.map((favorite) => (
                    <div key={favorite.id} className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.04] p-3">
                      <img src={favorite.drink.image_url} alt={favorite.drink.name} className="h-14 w-14 rounded-md object-cover" />
                      <div>
                        <p className="font-bold text-white">{favorite.drink.name}</p>
                        <p className="text-sm text-white/45">{formatCurrency(favorite.drink.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
