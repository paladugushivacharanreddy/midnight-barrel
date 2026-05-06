import { useEffect, useState } from "react";
import { CreditCard, Receipt } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import LoadingScreen from "../components/LoadingScreen";
import { useToast } from "../context/ToastContext";
import { apiError, paymentsApi } from "../services/api";
import { formatCurrency, formatDate } from "../utils/format";

export default function Payments() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("2500");
  const toast = useToast();

  async function load() {
    try {
      const { data } = await paymentsApi.history();
      setRows(data.payments);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function demoPayment() {
    try {
      const { data } = await paymentsApi.create({ amount });
      await paymentsApi.success({ payment_id: data.payment.id, provider_payment_id: `demo_capture_${Date.now()}`, method: "razorpay" });
      toast.success("Demo payment captured successfully.");
      await load();
    } catch (error) {
      toast.error(apiError(error));
    }
  }

  if (loading) return <LoadingScreen label="Loading payments" />;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="grid gap-8 xl:grid-cols-[380px_1fr]">
          <div className="glass-panel h-fit rounded-lg p-6">
            <p className="eyebrow">Payment Gateway</p>
            <h1 className="mt-3 font-display text-4xl font-bold text-white">Razorpay checkout</h1>
            <p className="mt-3 text-sm leading-6 text-white/60">This build includes a demo-safe payment creation and capture flow, ready to swap to live Razorpay keys.</p>
            <input className="field mt-6" type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)} />
            <button className="premium-button mt-4 w-full" type="button" onClick={demoPayment}><CreditCard size={16} /> Run demo payment</button>
          </div>
          <div className="grid gap-4">
            {rows.map((row) => (
              <article key={row.id} className="glass-panel rounded-lg p-5">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-md border border-barrel-ember/25 bg-barrel-ember/10 text-barrel-ember"><Receipt /></span>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">{row.receipt_number}</h2>
                      <p className="text-sm text-white/45">{formatDate(row.created_at)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-barrel-ember">{formatCurrency(row.amount)}</p>
                    <p className="text-xs uppercase tracking-[0.16em] text-white/35">{row.status}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}

