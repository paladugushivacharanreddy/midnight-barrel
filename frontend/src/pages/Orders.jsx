import { useEffect, useState } from "react";
import { PackageCheck, ReceiptText } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import EmptyState from "../components/EmptyState";
import LoadingScreen from "../components/LoadingScreen";
import { apiError, ordersApi } from "../services/api";
import { formatCurrency, formatDate, statusTone } from "../utils/format";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    ordersApi.list()
      .then(({ data }) => setOrders(data.orders))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen label="Checking orders" />;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-md border border-barrel-ember/35 bg-barrel-ember/10 text-barrel-ember">
            <ReceiptText />
          </span>
          <div>
            <p className="eyebrow">Order History</p>
            <h1 className="font-display text-5xl font-black text-white">Your previous rounds</h1>
          </div>
        </div>
        {error ? <div className="mt-6 rounded-lg border border-barrel-ruby/30 bg-barrel-ruby/10 p-4 text-barrel-ruby">{error}</div> : null}
        {!orders.length ? (
          <div className="mt-8">
            <EmptyState title="No orders yet" message="Start from the drinks menu and your orders will appear here." actionLabel="Browse drinks" />
          </div>
        ) : (
          <div className="mt-8 grid gap-5">
            {orders.map((order) => (
              <article key={order.id} className="glass-panel rounded-lg p-5">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-md border border-white/10 bg-white/5 text-barrel-ember"><PackageCheck /></span>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">Order #{order.id}</h2>
                      <p className="text-sm text-white/45">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`rounded-md border px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] ${statusTone(order.status)}`}>{order.status}</span>
                    <span className="text-xl font-black text-barrel-ember">{formatCurrency(order.total)}</span>
                  </div>
                </div>
                <div className="mt-5 grid gap-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-4 rounded-md border border-white/10 bg-white/[0.04] p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <img src={item.drink.image_url} alt={item.drink.name} className="h-12 w-12 rounded-md object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">{item.drink.name}</p>
                          <p className="text-xs text-white/45">Qty {item.quantity}</p>
                        </div>
                      </div>
                      <p className="shrink-0 font-bold text-white/75">{formatCurrency(item.line_total)}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AnimatedPage>
  );
}

