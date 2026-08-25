import { useState } from "react";
import { CalendarDays, Clock3, CheckCircle2, XCircle, Plus, X } from "lucide-react";
import api from "../../api/axios";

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

const BADGE_CLASSES = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const inputClasses =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";

const EmployeeLeaveWidget = ({ data, onUpdated }) => {
  const [formData, setFormData] = useState({
    leaveType: "casual",
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/leaves", formData);
      setFormData({ leaveType: "casual", startDate: "", endDate: "", reason: "" });
      setShowForm(false);
      onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to apply for leave");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Leave Status</h3>
            <p className="text-xs text-slate-400">Your requests</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
            showForm
              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
              : "bg-indigo-600 text-white hover:bg-indigo-500"
          }`}
        >
          {showForm ? (
            <>
              <X className="h-3.5 w-3.5" /> Cancel
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" /> Apply for Leave
            </>
          )}
        </button>
      </div>

      {/* Apply form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
        >
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">
              Leave type
            </label>
            <select
              name="leaveType"
              value={formData.leaveType}
              onChange={handleChange}
              className={inputClasses}
            >
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
              <option value="annual">Annual</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Start date
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                className={inputClasses}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                End date
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">
              Reason (optional)
            </label>
            <input
              type="text"
              name="reason"
              placeholder="e.g. Family event"
              value={formData.reason}
              onChange={handleChange}
              className={inputClasses}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      )}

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

      {/* Recent requests */}
      {data.recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">No leave requests yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.recent.map((l) => (
            <li key={l._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <span className="text-sm capitalize text-slate-700">
                {l.leaveType} leave{" "}
                <span className="text-slate-400">
                  ({new Date(l.startDate).toLocaleDateString()} –{" "}
                  {new Date(l.endDate).toLocaleDateString()})
                </span>
              </span>
              <span
                className={`flex-shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${BADGE_CLASSES[l.status]}`}
              >
                {l.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default EmployeeLeaveWidget;