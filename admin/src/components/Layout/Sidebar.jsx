import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users, ClipboardList,
  Wrench, BarChart3, Car, X,
} from "lucide-react";

const links = [
  { to: "/", label: "Boshqaruv paneli", icon: LayoutDashboard, end: true },
  { to: "/masters", label: "Ustalar", icon: Users },
  { to: "/orders", label: "Buyurtmalar", icon: ClipboardList },
  { to: "/services", label: "Xizmatlar", icon: Wrench },
  { to: "/stats", label: "Statistika", icon: BarChart3 },
];

export default function Sidebar({ open, onClose }) {
  return (
    <aside
      className={`
        fixed top-0 left-0 z-30 h-screen w-64
        bg-sidebar text-slate-200 flex flex-col
        transition-transform duration-200 ease-in-out
        ${open ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0
      `}
    >
      {/* Logo */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-slate-700 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Car size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold text-white">RoadHelp</span>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden text-slate-400 hover:text-white p-1 rounded"
        >
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-slate-300 hover:bg-sidebarHover hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 text-xs text-slate-500 border-t border-slate-700 flex-shrink-0">
        v1.0.0 — MVP
      </div>
    </aside>
  );
}
