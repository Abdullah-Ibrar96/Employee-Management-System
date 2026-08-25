const SummaryCard = ({ label, value, accent = "#4f46e5", icon: Icon }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-2xl font-semibold text-slate-800">{value}</p>
        <p className="mt-1 text-sm text-slate-400">{label}</p>
      </div>
      {Icon && (
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${accent}1A`, color: accent }}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
    <div
      className="mt-4 h-1 w-10 rounded-full"
      style={{ backgroundColor: accent }}
    />
  </div>
);

export default SummaryCard;