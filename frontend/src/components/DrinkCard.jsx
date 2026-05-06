import { motion } from "framer-motion";
import { Heart, ShoppingBag, Sparkles, Star } from "lucide-react";
import { Link } from "react-router-dom";

import { formatCurrency } from "../utils/format";

export default function DrinkCard({ drink, onAdd, onFavorite, compact = false }) {
  return (
    <motion.article
      className="premium-card group overflow-hidden"
      whileHover={{ y: -8, rotateX: 4, rotateY: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      style={{ transformStyle: "preserve-3d" }}
    >
      <Link to={`/drinks/${drink.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-white/5">
          <img
            src={drink.image_url}
            alt={drink.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute left-3 top-3 rounded-md border border-white/15 bg-black/45 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-xl">
            {drink.category}
          </div>
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-barrel-ember px-2.5 py-1 text-xs font-black text-barrel-black">
            <Star size={13} fill="currentColor" />
            {Number(drink.rating || 0).toFixed(1)}
          </div>
          {drink.trending ? (
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              <Sparkles size={12} />
              Trending
            </div>
          ) : null}
        </div>
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link to={`/drinks/${drink.id}`} className="font-display text-xl font-bold text-white hover:text-barrel-ember">
              {drink.name}
            </Link>
            <p className="mt-1 text-sm text-white/50">{drink.serving_style}</p>
          </div>
          <p className="shrink-0 text-lg font-black text-barrel-ember">{formatCurrency(drink.price)}</p>
        </div>
        {!compact ? (
          <p className="mt-3 min-h-12 text-sm leading-6 text-white/60">{drink.description}</p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span
            className={`rounded-md border px-2.5 py-1 text-xs font-bold uppercase tracking-[0.14em] ${
              drink.is_available
                ? "border-barrel-mint/35 bg-barrel-mint/10 text-barrel-mint"
                : "border-barrel-ruby/35 bg-barrel-ruby/10 text-barrel-ruby"
            }`}
          >
            {drink.is_available ? "Available" : "Sold out"}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" className="ghost-button px-3 py-2" title="Favorite" onClick={() => onFavorite?.(drink)}>
              <Heart size={16} />
            </button>
            <button
              type="button"
              className="premium-button px-3 py-2"
              onClick={() => onAdd?.(drink)}
              disabled={!drink.is_available}
              title="Add to cart"
            >
              <ShoppingBag size={16} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
