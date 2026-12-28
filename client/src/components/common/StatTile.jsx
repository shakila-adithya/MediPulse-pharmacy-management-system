import { Link } from "react-router-dom";

export default function StatTile({ icon: Icon, label, value, to, tone = "bg-primary-50 text-primary-600" }) {
  const Component = to ? Link : "div";
  return (
    <Component {...(to ? { to } : {})} className={`flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card ${to ? "transition-colors hover:border-primary-300" : ""}`}>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
      <span className="min-w-0">
        <span className="block text-xl font-bold text-slate-900">{value}</span>
        <span className="block text-sm text-slate-500">{label}</span>
      </span>
    </Component>
  );
}
