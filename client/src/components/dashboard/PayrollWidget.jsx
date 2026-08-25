import { Wallet, CheckCircle2, Clock3 } from "lucide-react";

const formatCurrency = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n || 0);

const STATUS_CONFIG = {
  paid: {
    label: "Paid",
    icon: CheckCircle2,
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
  },
  pending: {
    label: "Pending",
    icon: Clock3,
    dot: "bg-amber-500",
    text: "text-amber-700",
    bg: "bg-amber-50",
  },
};

const PayrollWidget = ({ data }) => {
  const totalCount = (data.paid?.count || 0) + (data.pending?.count || 0);
  const totalAmount = (data.paid?.total || 0) + (data.pending?.total || 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Payroll Summary</h3>
          <p className="text-xs text-slate-400">This month</p>
        </div>
      </div>

      {/* Body */}
      {totalCount === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">
            No payroll generated for this month yet.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
            const Icon = cfg.icon;
            const entry = data[key] || {};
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
                <div className="text-right">
                  <span className={`text-sm font-semibold ${cfg.text}`}>
                    {entry.count || 0}
                  </span>
                  <span className="ml-1.5 text-xs text-slate-400">
                    ({formatCurrency(entry.total)})
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Footer total */}
      {totalCount > 0 && (
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-slate-400">Total this month</span>
          <span className="text-sm font-semibold text-slate-700">
            {totalCount} ({formatCurrency(totalAmount)})
          </span>
        </div>
      )}
    </div>
  );
};

export default PayrollWidget;