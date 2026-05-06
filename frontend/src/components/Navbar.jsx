import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, LogOut, Menu, Shield, ShoppingBag, User, Wine, X } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/drinks", label: "Drinks" },
  { to: "/bookings", label: "Bookings" },
  { to: "/ai-bar", label: "AI Bar" },
  { to: "/orders", label: "Orders" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

function navClass({ isActive }) {
  return `rounded-md px-3 py-2 text-sm font-semibold transition ${
    isActive ? "bg-white/10 text-barrel-ember" : "text-white/70 hover:bg-white/5 hover:text-white"
  }`;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-barrel-black/72 backdrop-blur-2xl">
      <nav className="section-shell flex h-20 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-11 w-11 place-items-center rounded-md border border-barrel-ember/35 bg-barrel-ember/10 text-barrel-ember shadow-glow">
            <Wine size={23} />
          </span>
          <span>
            <span className="block font-display text-xl font-bold leading-none text-white">Midnight Barrel</span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.28em] text-barrel-smoke/70">
              Lounge OS
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass}>
              {item.label}
            </NavLink>
          ))}
          {isAdmin ? (
            <>
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
              <NavLink to="/analytics" className={navClass}>
                Analytics
              </NavLink>
            </>
          ) : null}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/cart" className="ghost-button relative px-3" title="Cart">
            <ShoppingBag size={18} />
            {count ? (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-barrel-ruby px-1 text-[11px] font-black text-white">
                {count}
              </span>
            ) : null}
          </Link>
          {user ? (
            <button onClick={handleLogout} className="ghost-button" type="button">
              <LogOut size={17} />
              Sign out
            </button>
          ) : (
            <Link to="/login" className="premium-button">
              <User size={17} />
              Login
            </Link>
          )}
          {isAdmin ? (
            <Link to="/admin" className="ghost-button px-3" title="Admin panel">
              <Shield size={18} />
            </Link>
          ) : (
            <Link to="/notifications" className="ghost-button px-3" title="Notifications">
              <Bell size={18} />
            </Link>
          )}
        </div>

        <button className="ghost-button px-3 lg:hidden" onClick={() => setOpen((value) => !value)} type="button">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open ? (
        <div className="border-t border-white/10 bg-barrel-black/95 px-4 pb-5 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 pt-4">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            {isAdmin ? (
              <>
                <NavLink to="/admin" className={navClass} onClick={() => setOpen(false)}>
                  Admin
                </NavLink>
                <NavLink to="/analytics" className={navClass} onClick={() => setOpen(false)}>
                  Analytics
                </NavLink>
              </>
            ) : null}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link to="/cart" onClick={() => setOpen(false)} className="ghost-button">
                <ShoppingBag size={17} />
                Cart {count ? `(${count})` : ""}
              </Link>
              {user ? (
                <button onClick={handleLogout} className="ghost-button" type="button">
                  <LogOut size={17} />
                  Sign out
                </button>
              ) : (
                <Link to="/login" onClick={() => setOpen(false)} className="premium-button">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
