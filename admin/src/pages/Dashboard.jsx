import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Users, Wallet, Star } from "lucide-react";
import api from "../services/api";
import StatsCard from "../components/StatsCard";
import Table from "../components/Table";
import Badge from "../components/Badge";
import { useOrders } from "../hooks/useOrders";
import { fmtMoney, fmtDate } from "../utils/format";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const { orders } = useOrders();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/admin/stats").then(({ data }) => setStats(data.data));
  }, []);

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-6">Boshqaruv paneli</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
        <StatsCard icon={ClipboardList} label="Jami buyurtmalar" value={stats?.totalOrders ?? "—"} />
        <StatsCard icon={Users} label="Ustalar" value={stats?.totalMasters ?? "—"} color="text-blue-500" />
        <StatsCard
          icon={Wallet}
          label="Komissiya daromadi"
          value={stats ? fmtMoney(stats.totalRevenue) : "—"}
          color="text-green-500"
        />
        <StatsCard
          icon={Star}
          label="O'rtacha reyting"
          value={stats?.avgRating ?? "—"}
          color="text-amber-500"
        />
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base md:text-lg font-semibold text-slate-700">So'nggi buyurtmalar</h3>
        <span className="text-xs text-green-600 flex items-center gap-1">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> real-time
        </span>
      </div>

      <Table
        columns={[
          { key: "service", label: "Xizmat", render: (r) => r.service?.nameUz || "—" },
          { key: "user", label: "Mijoz", render: (r) => r.user?.name || r.user?.email || "—" },
          { key: "address", label: "Manzil", render: (r) => r.address || "—" },
          { key: "status", label: "Holat", render: (r) => <Badge status={r.status} /> },
          { key: "createdAt", label: "Vaqt", render: (r) => fmtDate(r.createdAt) },
        ]}
        data={orders.slice(0, 10)}
        onRowClick={(r) => navigate(`/orders/${r.id}`)}
      />
    </div>
  );
}
