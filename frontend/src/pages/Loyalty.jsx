import { useEffect, useState } from "react";
import { Crown, Gift, Sparkles, TicketPercent } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import LoadingScreen from "../components/LoadingScreen";
import StatCard from "../components/StatCard";
import { apiError, experienceApi } from "../services/api";
import { formatDate } from "../utils/format";

export default function Loyalty() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    experienceApi.loyalty()
      .then(({ data }) => setData(data))
      .catch((error) => setError(apiError(error)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen label="Opening loyalty lounge" />;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <p className="eyebrow">Loyalty Club</p>
        <h1 className="mt-3 font-display text-5xl font-black text-white">Midnight Society</h1>
        {error ? <div className="mt-6 rounded-lg border border-rose-400/30 bg-rose-400/10 p-4 text-rose-100">{error}</div> : null}
        {data ? (
          <>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <StatCard icon={Sparkles} label="Points" value={data.points} detail="Earned from paid orders" />
              <StatCard icon={Crown} label="Tier" value={data.membership_level} detail={data.next_level_points ? `${data.next_level_points} to next level` : "Top tier reached"} />
              <StatCard icon={TicketPercent} label="Offers" value={data.coupons.length} detail="Available lounge promotions" />
            </div>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
              <div className="glass-panel rounded-lg p-6">
                <h2 className="font-display text-3xl font-bold text-white">Points history</h2>
                <div className="mt-5 grid gap-3">
                  {data.history.map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] p-4">
                      <div>
                        <p className="font-semibold text-white">{item.reason}</p>
                        <p className="text-xs uppercase tracking-[0.16em] text-white/35">{formatDate(item.created_at)}</p>
                      </div>
                      <span className={`font-black ${item.points >= 0 ? "text-barrel-ember" : "text-rose-200"}`}>{item.points > 0 ? `+${item.points}` : item.points}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel rounded-lg p-6">
                <h2 className="font-display text-3xl font-bold text-white">Active offers</h2>
                <div className="mt-5 grid gap-3">
                  {data.coupons.map((coupon) => (
                    <div key={coupon.id} className="rounded-md border border-barrel-ember/25 bg-barrel-ember/10 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-bold text-white">{coupon.code}</p>
                        <Gift size={16} className="text-barrel-ember" />
                      </div>
                      <p className="mt-2 text-sm text-white/60">{coupon.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </section>
    </AnimatedPage>
  );
}

