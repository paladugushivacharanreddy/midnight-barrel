import { Link } from "react-router-dom";
import { Search } from "lucide-react";

export default function EmptyState({ title, message, actionLabel, to = "/drinks" }) {
  return (
    <div className="glass-panel rounded-lg px-6 py-12 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-white/10 bg-white/5 text-barrel-ember">
        <Search />
      </div>
      <h2 className="mt-5 font-display text-2xl font-bold text-white">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/60">{message}</p>
      {actionLabel ? (
        <Link to={to} className="premium-button mt-7">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

