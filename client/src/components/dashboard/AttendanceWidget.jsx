import { Users, UserCheck, UserX, CalendarClock, Clock3 } from "lucide-react";

const STATUS_CONFIG = {
  present: {
    label: "Present",
    icon: UserCheck,
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
  },
  absent: {
    label: "Absent",
    icon: UserX,
    dot: "bg-red-500",
    text: "text-red-700",
    bg: "bg-red-50",
  },
  leave: {
    label: "On Leave",
    icon: CalendarClock,
    dot: "bg-amber-500",
    text: "text-amber-700",
    bg: "bg-amber-50",
  },
  "half-day": {
    label: "Half-day",
    icon: Clock3,
    dot: "bg-slate-400",
    text: "text-slate-600",
    bg: "bg-slate-50",
  },
};

const AttendanceWidget = ({ data }) => {
  const total = Object.values(data).reduce((sum, n) => sum + n, 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Attendance Summary
          </h3>
          <p className="text-xs text-slate-400">Today</p>
        </div>
      </div>

      {/* Body */}
      {total === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">No attendance marked yet today.</p>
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
          <span className="text-xs font-medium text-slate-400">
            Total marked
          </span>
          <span className="text-sm font-semibold text-slate-700">{total}</span>
        </div>
      )}
    </div>
  );
};

export default AttendanceWidget;