import { LogOut, Menu } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { disconnectSocket } from "../../services/socket";

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    disconnectSocket();
    logout();
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-base font-semibold text-slate-700">Admin Panel</h1>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-600 hidden sm:block truncate max-w-[180px]">
          {user?.name || user?.email}
        </span>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Chiqish</span>
        </button>
      </div>
    </header>
  );
}
