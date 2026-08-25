import { CalendarDays, Clock3, CheckCircle2, XCircle } from "lucide-react";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    icon: Clock3,
    dot: "bg-amber-500",
    text: "text-amber-700",
    bg: "bg-amber-50",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    dot: "bg-red-500",
    text: "text-red-700",
    bg: "bg-red-50",
  },
};

const LeaveWidget = ({ data }) => {
  const total = Object.values(data).reduce((sum, n) => sum + n, 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <CalendarDays className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Leave Summary</h3>
          <p className="text-xs text-slate-400">All requests</p>
        </div>
      </div>

      {/* Body */}
      {total === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">No leave requests yet.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
            const Icon = cfg.icon;
            return (
              <li
                key={key}
                className={`flex items-center justify-between rounded-lg px-3 py-2 ${cfg.bg}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                  <Icon className={`h-4 w-4 ${cfg.text}`} />
                  <span className="text-sm font-medium text-slate-700">
                    {cfg.label}
                  </span>
                </div>
                <span className={`text-sm font-semibold ${cfg.text}`}>
                  {data[key]}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {/* Footer total */}
      {total > 0 && (
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-slate-400">Total requests</span>
          <span className="text-sm font-semibold text-slate-700">{total}</span>
        </div>
      )}
    </div>
  );
};

export default LeaveWidget;