import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Lock, Mail, Shield, User } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import AnimatedPage from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get("mode") === "admin" ? "admin" : "user");
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, adminLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const demo = useMemo(
    () =>
      mode === "admin"
        ? { email: "admin@midnightbarrel.com", password: "Admin@12345" }
        : { email: "guest@midnightbarrel.com", password: "Guest@12345" },
    [mode],
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await (mode === "admin" ? adminLogin(form) : login(form));
      navigate(from || (mode === "admin" ? "/admin" : "/dashboard"), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatedPage>
      <section className="section-shell grid min-h-[calc(100vh-10rem)] items-center gap-10 py-12 lg:grid-cols-[1fr_0.9fr]">
        <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} className="max-w-2xl">
          <p className="eyebrow">Secure Access</p>
          <h1 className="mt-3 font-display text-5xl font-black text-white">Enter the lounge command layer.</h1>
          <p className="mt-5 text-lg leading-8 text-white/62">
            Guests can manage orders and favorites. Admins get inventory, order control, and analytics in the same
            polished interface.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              className={`glass-panel rounded-lg p-5 text-left transition ${mode === "user" ? "border-barrel-ember/50" : ""}`}
              onClick={() => setMode("user")}
            >
              <User className="text-barrel-ember" />
              <p className="mt-3 font-bold text-white">Guest Login</p>
              <p className="mt-1 text-sm text-white/50">Orders, favorites, profile, recommendations</p>
            </button>
            <button
              type="button"
              className={`glass-panel rounded-lg p-5 text-left transition ${mode === "admin" ? "border-barrel-ember/50" : ""}`}
              onClick={() => setMode("admin")}
            >
              <Shield className="text-barrel-ruby" />
              <p className="mt-3 font-bold text-white">Admin Login</p>
              <p className="mt-1 text-sm text-white/50">Inventory, users, orders, revenue intelligence</p>
            </button>
          </div>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-lg p-6 sm:p-8"
        >
          <p className="eyebrow">{mode === "admin" ? "Admin" : "Guest"} Session</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">Welcome back</h2>
          {error ? <div className="mt-5 rounded-md border border-barrel-ruby/30 bg-barrel-ruby/10 p-3 text-sm text-barrel-ruby">{error}</div> : null}
          <div className="mt-6 grid gap-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-white/70">Email</span>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-white/35" size={18} />
                <input
                  className="field pl-10"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-white/70">Password</span>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 text-white/35" size={18} />
                <input
                  className="field pl-10"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  minLength={8}
                  required
                />
              </div>
            </label>
          </div>
          <button className="premium-button mt-6 w-full" disabled={submitting} type="submit">
            {submitting ? "Opening..." : "Login"}
          </button>
          <button
            className="ghost-button mt-3 w-full"
            type="button"
            onClick={() => setForm(demo)}
          >
            Use demo credentials
          </button>
          <p className="mt-5 text-center text-sm text-white/55">
            New here? <Link to="/signup" className="font-bold text-barrel-ember">Create a guest account</Link>
          </p>
        </motion.form>
      </section>
    </AnimatedPage>
  );
}

