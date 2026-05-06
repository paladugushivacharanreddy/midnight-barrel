export default function StatCard({ label, value, detail, icon: Icon }) {
  return (
    <div className="premium-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/45">{label}</p>
          <p className="mt-3 text-3xl font-black text-white">{value}</p>
          {detail ? <p className="mt-2 text-sm text-white/55">{detail}</p> : null}
        </div>
        {Icon ? (
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-barrel-ember/30 bg-barrel-ember/10 text-barrel-ember">
            <Icon size={21} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

