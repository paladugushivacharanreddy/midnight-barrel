import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AnimatedPage from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { apiError, drinksApi } from "../services/api";

export default function Signup() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    preferred_categories: [],
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    drinksApi.categories().then(({ data }) => setCategories(data.categories)).catch((err) => setError(apiError(err)));
  }, []);

  function toggleCategory(name) {
    setForm((current) => ({
      ...current,
      preferred_categories: current.preferred_categories.includes(name)
        ? current.preferred_categories.filter((item) => item !== name)
        : [...current.preferred_categories, name],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await signup(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatedPage>
      <section className="section-shell grid min-h-[calc(100vh-10rem)] items-center gap-10 py-12 lg:grid-cols-[0.9fr_1fr]">
        <div>
          <p className="eyebrow">Guest Profile</p>
          <h1 className="mt-3 font-display text-5xl font-black text-white">Build a taste profile that gets smarter.</h1>
          <p className="mt-5 text-lg leading-8 text-white/62">
            Your dashboard learns from preferred categories, favorites, and previous orders to surface better drink
            recommendations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-panel rounded-lg p-6 sm:p-8">
          <h2 className="font-display text-3xl font-bold text-white">Create account</h2>
          {error ? <div className="mt-5 rounded-md border border-barrel-ruby/30 bg-barrel-ruby/10 p-3 text-sm text-barrel-ruby">{error}</div> : null}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-semibold text-white/70">Name</span>
              <input className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold text-white/70">Phone</span>
              <input className="field" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold text-white/70">Email</span>
              <input className="field" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            </label>
            <label>
              <span className="mb-2 block text-sm font-semibold text-white/70">Password</span>
              <input className="field" type="password" minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
            </label>
          </div>
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold text-white/70">Favorite categories</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => {
                const selected = form.preferred_categories.includes(category.name);
                return (
                  <button
                    type="button"
                    key={category.id}
                    onClick={() => toggleCategory(category.name)}
                    className={`rounded-md border px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] transition ${
                      selected
                        ? "border-barrel-ember bg-barrel-ember text-barrel-black"
                        : "border-white/10 bg-white/5 text-white/65 hover:border-barrel-ember/50"
                    }`}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>
          <button className="premium-button mt-7 w-full" disabled={submitting} type="submit">
            {submitting ? "Creating..." : "Create profile"}
          </button>
          <p className="mt-5 text-center text-sm text-white/55">
            Already have an account? <Link to="/login" className="font-bold text-barrel-ember">Login</Link>
          </p>
        </form>
      </section>
    </AnimatedPage>
  );
}

