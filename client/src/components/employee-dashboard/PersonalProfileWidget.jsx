import { UserCircle2, Mail, Briefcase, Building2, IdCard, UserCog, CalendarDays } from "lucide-react";

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const FIELD_CONFIG = [
  { key: "email", label: "Email", icon: Mail },
  { key: "role", label: "Role", icon: UserCog },
  { key: "department", label: "Department", icon: Building2 },
  { key: "designation", label: "Designation", icon: IdCard },
  { key: "manager", label: "Manager", icon: Briefcase },
];

const PersonalProfileWidget = ({ data }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    {/* Header */}
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <UserCircle2 className="h-5 w-5" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-800">Personal Profile</h3>
        <p className="text-xs text-slate-400">Your details</p>
      </div>
    </div>

    {/* Identity block */}
    <div className="mb-4 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
        {getInitials(data.name)}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-800">
          {data.name || "—"}
        </p>
        <p className="truncate text-xs text-slate-400">{data.designation || "—"}</p>
      </div>
    </div>

    {/* Detail rows */}
    <ul className="divide-y divide-slate-100">
      {FIELD_CONFIG.map(({ key, label, icon: Icon }) => (
        <li key={key} className="flex items-center justify-between py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Icon className="h-3.5 w-3.5" />
            {label}
          </div>
          <span className="text-sm font-medium text-slate-700">
            {data[key] || "—"}
          </span>
        </li>
      ))}
      <li className="flex items-center justify-between py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <CalendarDays className="h-3.5 w-3.5" />
          Joined
        </div>
        <span className="text-sm font-medium text-slate-700">
          {data.joiningDate ? new Date(data.joiningDate).toLocaleDateString() : "N/A"}
        </span>
      </li>
    </ul>
  </div>
);

export default PersonalProfileWidget;