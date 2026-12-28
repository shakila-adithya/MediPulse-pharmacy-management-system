import { NavLink, Outlet } from "react-router-dom";
import { Boxes, Building2, CalendarCheck, History, LayoutDashboard, Pill, Store, Users } from "lucide-react";

const MENUS = {
  pharmacy: [
    { to: "/pharmacy", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/pharmacy/inventory", label: "Inventory", icon: Boxes },
    { to: "/pharmacy/reservations", label: "Reservations", icon: CalendarCheck },
    { to: "/pharmacy/details", label: "Pharmacy Details", icon: Store },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/pharmacies", label: "Pharmacies", icon: Building2 },
    { to: "/admin/medicines", label: "Medicines", icon: Pill },
    { to: "/admin/activity", label: "Activity", icon: History },
  ],
};

export default function DashboardLayout({ area }) {
  return (
    <div className="container-page grid gap-6 py-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto lg:sticky lg:top-24 lg:flex-col lg:self-start">
        {MENUS[area].map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold ${isActive ? "bg-primary-600 text-white" : "text-slate-600 hover:bg-slate-200/60"}`}>
            <Icon className="h-4 w-4" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="min-w-0"><Outlet /></div>
    </div>
  );
}
