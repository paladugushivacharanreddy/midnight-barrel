export function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value || 0));
}

export function formatDate(value) {
  if (!value) return "Pending";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function statusTone(status) {
  const tones = {
    received: "border-sky-300/30 bg-sky-300/10 text-sky-100",
    preparing: "border-barrel-ember/35 bg-barrel-ember/10 text-barrel-ember",
    ready: "border-barrel-mint/35 bg-barrel-mint/10 text-barrel-mint",
    served: "border-emerald-300/35 bg-emerald-300/10 text-emerald-100",
    completed: "border-white/15 bg-white/10 text-white",
    cancelled: "border-barrel-ruby/35 bg-barrel-ruby/10 text-barrel-ruby",
  };
  return tones[status] || tones.received;
}

