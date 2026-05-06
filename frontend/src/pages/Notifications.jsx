import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import LoadingScreen from "../components/LoadingScreen";
import { useToast } from "../context/ToastContext";
import { apiError, experienceApi } from "../services/api";
import { formatDate } from "../utils/format";

export default function Notifications() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  async function load() {
    try {
      const { data } = await experienceApi.notifications();
      setRows(data.notifications);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id) {
    try {
      await experienceApi.markNotificationRead(id);
      setRows((current) => current.map((row) => row.id === id ? { ...row, is_read: true } : row));
    } catch (error) {
      toast.error(apiError(error));
    }
  }

  if (loading) return <LoadingScreen label="Loading notifications" />;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-md border border-barrel-ember/30 bg-barrel-ember/10 text-barrel-ember"><Bell /></span>
          <div>
            <p className="eyebrow">Notifications</p>
            <h1 className="font-display text-5xl font-black text-white">Lounge updates</h1>
          </div>
        </div>
        <div className="mt-8 grid gap-4">
          {rows.map((row) => (
            <article key={row.id} className={`glass-panel rounded-lg p-5 ${row.is_read ? "opacity-80" : "border-barrel-ember/25"}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">{row.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-white/60">{row.message}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.16em] text-white/35">{formatDate(row.created_at)}</p>
                </div>
                {!row.is_read ? <button className="ghost-button" type="button" onClick={() => markRead(row.id)}><CheckCheck size={16} /> Read</button> : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </AnimatedPage>
  );
}

