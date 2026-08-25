import { Wallet, CheckCircle2, Clock3 } from "lucide-react";

const formatCurrency = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n || 0);

const monthName = (m) =>
  new Date(2000, m - 1, 1).toLocaleString("default", { month: "short" });

const EmployeePayrollWidget = ({ data }) => {
  const isPaid = data.current?.status === "paid";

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

      {/* Current payslip */}
      {!data.current ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">
            No payslip generated for this month yet.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3">
            <span className="text-xs font-medium text-slate-400">Net Salary</span>
            <span className="text-lg font-semibold text-slate-800">
              {formatCurrency(data.current.netSalary)}
            </span>
          </div>

          <ul className="mt-2 divide-y divide-slate-100">
            <li className="flex items-center justify-between py-2 text-sm">
              <span className="text-slate-400">Basic Salary</span>
              <span className="font-medium text-slate-700">
                {formatCurrency(data.current.basicSalary)}
              </span>
            </li>
            <li className="flex items-center justify-between py-2 text-sm">
              <span className="text-slate-400">Deductions</span>
              <span className="font-medium text-red-600">
                -{formatCurrency(data.current.deductions)}
              </span>
            </li>
            <li className="flex items-center justify-between py-2 text-sm">
              <span className="text-slate-400">Bonus</span>
              <span className="font-medium text-emerald-600">
                +{formatCurrency(data.current.bonus)}
              </span>
            </li>
            <li className="flex items-center justify-between py-2.5">
              <span className="text-sm text-slate-400">Status</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                  isPaid
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {isPaid ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Clock3 className="h-3.5 w-3.5" />
                )}
                {data.current.status}
              </span>
            </li>
          </ul>
        </>
      )}

      {/* History */}
      {data.history.length > 1 && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="mb-2 text-xs font-medium text-slate-400">Recent history</p>
          <ul className="space-y-1.5">
            {data.history.slice(0, 4).map((p) => (
              <li key={p._id} className="flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  {monthName(p.month)} {p.year}
                </span>
                <span className="font-medium text-slate-700">
                  {formatCurrency(p.netSalary)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default EmployeePayrollWidget;