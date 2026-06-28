import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import api from "../services/api";

const STATUS_LABELS = {
  PENDING: "Kutilmoqda",
  ACCEPTED: "Qabul",
  ONGOING: "Jarayonda",
  COMPLETED: "Yakunlandi",
  CANCELLED: "Bekor",
};
const STATUS_COLORS = {
  PENDING: "#F59E0B",
  ACCEPTED: "#3B82F6",
  ONGOING: "#6366F1",
  COMPLETED: "#22C55E",
  CANCELLED: "#EF4444",
};

export default function Stats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then(({ data }) => setStats(data.data));
  }, []);

  const chartData = stats
    ? Object.entries(stats.byStatus || {}).map(([status, count]) => ({
        status,
        label: STATUS_LABELS[status] || status,
        count,
      }))
    : [];

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Statistika</h2>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-700 mb-4">Buyurtmalar holati bo'yicha</h3>
        {chartData.length ? (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData}>
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {chartData.map((d) => (
                  <Cell key={d.status} fill={STATUS_COLORS[d.status] || "#94A3B8"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-slate-400 py-12 text-center">Ma'lumot yo'q</div>
        )}
      </div>
    </div>
  );
}
