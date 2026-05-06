import { useEffect, useState } from "react";
import { QrCode, ScanLine } from "lucide-react";
import { useParams } from "react-router-dom";

import AnimatedPage from "../components/AnimatedPage";
import DrinkCard from "../components/DrinkCard";
import LoadingScreen from "../components/LoadingScreen";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { apiError, drinksApi, experienceApi } from "../services/api";

export default function QRMenu() {
  const { token } = useParams();
  const [table, setTable] = useState(null);
  const [drinks, setDrinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const toast = useToast();

  useEffect(() => {
    async function load() {
      try {
        const [tableResponse, drinksResponse] = await Promise.all([
          experienceApi.qrTable(token),
          drinksApi.list({ available: true }),
        ]);
        setTable(tableResponse.data.table);
        setDrinks(drinksResponse.data.drinks);
      } catch (error) {
        toast.error(apiError(error));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  if (loading) return <LoadingScreen label="Opening QR menu" />;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="glass-panel rounded-lg p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow">QR Menu</p>
              <h1 className="mt-2 font-display text-4xl font-bold text-white">Table {table?.table_number}</h1>
              <p className="mt-2 text-sm text-white/55">{table?.zone} · {table?.seats} seats</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-md border border-barrel-ember/25 bg-barrel-ember/10 px-4 py-3 text-barrel-ember">
              <ScanLine size={18} />
              Direct mobile ordering active
            </div>
          </div>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {drinks.map((drink) => <DrinkCard key={drink.id} drink={drink} onAdd={(item) => addItem({ ...item, table_token: token })} />)}
        </div>
      </section>
    </AnimatedPage>
  );
}

