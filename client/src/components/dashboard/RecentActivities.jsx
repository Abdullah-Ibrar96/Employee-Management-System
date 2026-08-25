import { Activity } from "lucide-react";

const timeAgo = (dateString) => {
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
  const intervals = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [label, secs] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? "s" : ""} ago`;
  }
  return "just now";
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const RecentActivities = ({ activities }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    {/* Header */}
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Activity className="h-5 w-5" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-800">Recent Activities</h3>
        <p className="text-xs text-slate-400">Latest updates across the system</p>
      </div>
    </div>

    {/* Body */}
    {activities.length === 0 ? (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-8 text-center">
        <p className="text-sm text-slate-400">No recent activity.</p>
      </div>
    ) : (
      <ul className="divide-y divide-slate-100">
        {activities.map((a) => (
          <li key={a._id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
              {getInitials(a.user?.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-slate-700">
                <span className="font-semibold text-slate-800">
                  {a.user?.name || "Someone"}
                </span>{" "}
                <span className="text-slate-500">— {a.description}</span>
              </p>
            </div>
            <span className="flex-shrink-0 whitespace-nowrap text-xs text-slate-400">
              {timeAgo(a.createdAt)}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default RecentActivities;