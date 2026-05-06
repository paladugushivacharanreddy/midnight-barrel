import { useEffect, useState } from "react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { Activity, DollarSign, ReceiptText, Users } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import LoadingScreen from "../components/LoadingScreen";
import StatCard from "../components/StatCard";
import { analyticsApi, apiError } from "../services/api";
import { formatCurrency } from "../utils/format";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: "rgba(255,255,255,0.72)" } },
  },
  scales: {
    x: { ticks: { color: "rgba(255,255,255,0.55)" }, grid: { color: "rgba(255,255,255,0.06)" } },
    y: { ticks: { color: "rgba(255,255,255,0.55)" }, grid: { color: "rgba(255,255,255,0.06)" } },
  },
};

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    analyticsApi.summary()
      .then(({ data }) => setAnalytics(data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen label="Reading analytics" />;

  const mostOrdered = analytics?.most_ordered || [];
  const revenue = analytics?.revenue_by_day || [];
  const categoryMix = analytics?.category_mix || [];
  const activity = analytics?.customer_activity || [];
  const peakHours = analytics?.peak_hours || [];
  const inventoryAlerts = analytics?.inventory_alerts || [];
  const paymentStatus = analytics?.payment_status || [];
  const bookingStatus = analytics?.booking_status || [];

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <p className="eyebrow">Analytics</p>
        <h1 className="mt-3 font-display text-5xl font-black text-white">Revenue and guest intelligence</h1>
        {error ? <div className="mt-6 rounded-lg border border-barrel-ruby/30 bg-barrel-ruby/10 p-4 text-barrel-ruby">{error}</div> : null}

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={DollarSign} label="Revenue" value={formatCurrency(analytics?.totals?.revenue || 0)} />
          <StatCard icon={ReceiptText} label="Orders" value={analytics?.totals?.orders || 0} />
          <StatCard icon={Users} label="Customers" value={analytics?.totals?.customers || 0} />
          <StatCard icon={Activity} label="Avg Order" value={formatCurrency(analytics?.totals?.average_order_value || 0)} />
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <div className="glass-panel rounded-lg p-6">
            <h2 className="font-display text-3xl font-bold text-white">Most ordered drinks</h2>
            <div className="mt-5 h-80">
              <Bar
                options={chartOptions}
                data={{
                  labels: mostOrdered.map((item) => item.name),
                  datasets: [
                    {
                      label: "Orders",
                      data: mostOrdered.map((item) => item.quantity),
                      backgroundColor: "rgba(240,179,90,0.72)",
                      borderColor: "#f0b35a",
                      borderWidth: 1,
                      borderRadius: 6,
                    },
                  ],
                }}
              />
            </div>
          </div>

          <div className="glass-panel rounded-lg p-6">
            <h2 className="font-display text-3xl font-bold text-white">Revenue trend</h2>
            <div className="mt-5 h-80">
              <Line
                options={chartOptions}
                data={{
                  labels: revenue.map((item) => item.day),
                  datasets: [
                    {
                      label: "Revenue",
                      data: revenue.map((item) => item.revenue),
                      borderColor: "#4fd1c5",
                      backgroundColor: "rgba(79,209,197,0.12)",
                      fill: true,
                      tension: 0.38,
                    },
                  ],
                }}
              />
            </div>
          </div>

          <div className="glass-panel rounded-lg p-6">
            <h2 className="font-display text-3xl font-bold text-white">Menu category mix</h2>
            <div className="mt-5 h-80">
              <Doughnut
                data={{
                  labels: categoryMix.map((item) => item.category),
                  datasets: [
                    {
                      data: categoryMix.map((item) => item.count),
                      backgroundColor: ["#f0b35a", "#8c1d40", "#4fd1c5", "#d94665", "#f7f0e8", "#7c6a4b", "#b8b0a7", "#34251f"],
                      borderColor: "rgba(255,255,255,0.12)",
                    },
                  ],
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: "rgba(255,255,255,0.72)" } } } }}
              />
            </div>
          </div>

          <div className="glass-panel rounded-lg p-6">
            <h2 className="font-display text-3xl font-bold text-white">Customer activity</h2>
            <div className="mt-5 grid gap-3">
              {activity.map((item) => (
                <div key={item.customer} className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] p-4">
                  <span className="font-bold text-white">{item.customer}</span>
                  <span className="text-barrel-ember">{item.orders} orders</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-lg p-6">
            <h2 className="font-display text-3xl font-bold text-white">Peak ordering hours</h2>
            <div className="mt-5 h-80">
              <Bar
                options={chartOptions}
                data={{
                  labels: peakHours.map((item) => `${item.hour}:00`),
                  datasets: [
                    {
                      label: "Orders",
                      data: peakHours.map((item) => item.orders),
                      backgroundColor: "rgba(217,70,101,0.75)",
                      borderRadius: 6,
                    },
                  ],
                }}
              />
            </div>
          </div>

          <div className="glass-panel rounded-lg p-6">
            <h2 className="font-display text-3xl font-bold text-white">Payment and booking mix</h2>
            <div className="mt-5 h-80">
              <Doughnut
                data={{
                  labels: [...paymentStatus.map((item) => `Payment: ${item.status}`), ...bookingStatus.map((item) => `Booking: ${item.status}`)],
                  datasets: [
                    {
                      data: [...paymentStatus.map((item) => item.count), ...bookingStatus.map((item) => item.count)],
                      backgroundColor: ["#f1c27d", "#4fd1c5", "#d94665", "#f7f0e8", "#8d2339", "#7c6a4b"],
                      borderColor: "rgba(255,255,255,0.12)",
                    },
                  ],
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: "rgba(255,255,255,0.72)" } } } }}
              />
            </div>
          </div>
        </div>

        <div className="mt-8 glass-panel rounded-lg p-6">
          <h2 className="font-display text-3xl font-bold text-white">Inventory alerts</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {inventoryAlerts.map((item) => (
              <div key={item.id} className="rounded-md border border-rose-400/20 bg-rose-400/10 p-4">
                <p className="font-bold text-white">{item.drink_name}</p>
                <p className="mt-2 text-sm text-white/55">{item.category}</p>
                <p className="mt-3 text-sm text-rose-100">{item.quantity} left · reorder at {item.reorder_level}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
