import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Star, Wifi, WifiOff } from "lucide-react";
import api from "../services/api";
import Table from "../components/Table";
import Badge from "../components/Badge";

const STATUS_FILTERS = ["", "PENDING", "VERIFIED", "BLOCKED"];
const STATUS_LABELS = { "": "Hammasi", PENDING: "Kutilmoqda", VERIFIED: "Tasdiqlangan", BLOCKED: "Bloklangan" };

function OnlineStatus({ online }) {
  return online ? (
    <span className="flex items-center gap-1 text-green-600 text-xs font-medium">
      <Wifi size={13} /> Online
    </span>
  ) : (
    <span className="flex items-center gap-1 text-slate-400 text-xs">
      <WifiOff size={13} /> Offline
    </span>
  );
}

function StarRating({ value }) {
  return (
    <span className="flex items-center gap-1">
      <Star size={13} className="text-amber-400 fill-amber-400" />
      <span className="text-sm">{value}</span>
    </span>
  );
}

export default function Masters() {
  const [masters, setMasters] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    const { data } = await api.get("/admin/masters", { params: { status, search } });
    setMasters(data.data);
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search]);

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-6">Ustalar</h2>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-sm ${
                status === s ? "bg-primary text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto">
          <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ism yoki email..."
            className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-56"
          />
        </div>
      </div>

      <Table
        columns={[
          { key: "name", label: "Usta", render: (r) => r.user?.name || "—" },
          { key: "email", label: "Email", render: (r) => r.user?.email || "—" },
          { key: "vehicleInfo", label: "Transport", render: (r) => r.vehicleInfo || "—" },
          { key: "rating", label: "Reyting", render: (r) => <StarRating value={r.rating} /> },
          { key: "totalOrders", label: "Buyurtmalar", render: (r) => r.totalOrders },
          { key: "online", label: "Holat", render: (r) => <OnlineStatus online={r.isOnline} /> },
          { key: "status", label: "Status", render: (r) => <Badge status={r.status} /> },
        ]}
        data={masters}
        onRowClick={(r) => navigate(`/masters/${r.id}`)}
      />
    </div>
  );
}
