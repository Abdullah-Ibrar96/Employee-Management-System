import { useState } from "react";
import { ListTodo, Clock3, Loader2, CheckCircle2 } from "lucide-react";
import api from "../../api/axios";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    icon: Clock3,
    dot: "bg-amber-500",
    text: "text-amber-700",
    bg: "bg-amber-50",
  },
  "in-progress": {
    label: "In Progress",
    icon: Loader2,
    dot: "bg-slate-400",
    text: "text-slate-600",
    bg: "bg-slate-50",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
  },
};

const EmployeeTasksWidget = ({ data, onUpdated }) => {
  const [busyId, setBusyId] = useState(null);

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    try {
      await api.put(`/tasks/${id}/status`, { status });
      onUpdated();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <ListTodo className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Assigned Tasks</h3>
          <p className="text-xs text-slate-400">{data.total} total</p>
        </div>
      </div>

      {/* Status counts */}
      <ul className="mb-4 grid grid-cols-3 gap-2">
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <li
              key={key}
              className={`flex flex-col items-center gap-1 rounded-lg px-2 py-2.5 ${cfg.bg}`}
            >
              <Icon className={`h-4 w-4 ${cfg.text}`} />
              <span className={`text-sm font-semibold ${cfg.text}`}>
                {data.counts[key]}
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                {cfg.label}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Recent tasks */}
      {data.recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">No tasks assigned yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.recent.map((t) => (
            <li key={t._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-700">{t.title}</p>
                <p className="truncate text-xs text-slate-400">
                  from {t.assignedBy?.name || "unknown"}
                </p>
              </div>
              <select
                value={t.status}
                disabled={busyId === t._id}
                onChange={(e) => handleStatusChange(t._id, e.target.value)}
                className="flex-shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default EmployeeTasksWidget;