export default function StatsCard({ icon: Icon, label, value, color = "text-primary" }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-5 flex items-center gap-3 md:gap-4">
      {Icon && (
        <div className={`p-2.5 md:p-3 rounded-lg bg-slate-50 flex-shrink-0 ${color}`}>
          <Icon size={20} />
        </div>
      )}
      <div className="min-w-0">
        <div className="text-xl md:text-2xl font-bold text-slate-800 truncate">{value}</div>
        <div className="text-xs md:text-sm text-slate-500 truncate">{label}</div>
      </div>
    </div>
  );
}
