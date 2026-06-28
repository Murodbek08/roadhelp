import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Table from "../components/Table";
import Badge from "../components/Badge";
import { useOrders } from "../hooks/useOrders";
import { fmtMoney, fmtDate } from "../utils/format";

const STATUS_FILTERS = ["", "PENDING", "ACCEPTED", "ONGOING", "COMPLETED", "CANCELLED"];
const LABELS = {
  "": "Hammasi",
  PENDING: "Kutilmoqda",
  ACCEPTED: "Qabul qilindi",
  ONGOING: "Jarayonda",
  COMPLETED: "Yakunlandi",
  CANCELLED: "Bekor",
};

export default function Orders() {
  const [status, setStatus] = useState("");
  const { orders } = useOrders(status ? { status } : {});
  const navigate = useNavigate();

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-6">Buyurtmalar</h2>

      <div className="flex gap-2 mb-4 flex-wrap">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              status === s ? "bg-primary text-white" : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {LABELS[s]}
          </button>
        ))}
      </div>

      <Table
        columns={[
          { key: "service", label: "Xizmat", render: (r) => r.service?.nameUz || "—" },
          { key: "user", label: "Mijoz", render: (r) => r.user?.name || r.user?.email || "—" },
          { key: "master", label: "Usta", render: (r) => r.master?.user?.name || "—" },
          { key: "price", label: "Narx", render: (r) => fmtMoney(r.price) },
          { key: "status", label: "Holat", render: (r) => <Badge status={r.status} /> },
          { key: "createdAt", label: "Vaqt", render: (r) => fmtDate(r.createdAt) },
        ]}
        data={orders}
        onRowClick={(r) => navigate(`/orders/${r.id}`)}
      />
    </div>
  );
}
