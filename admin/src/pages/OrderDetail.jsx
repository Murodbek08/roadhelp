import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import api from "../services/api";
import Badge from "../components/Badge";
import { fmtMoney, fmtDate } from "../utils/format";

function StarRow({ count }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={13}
          className={i < count ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}
        />
      ))}
    </span>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.data));
  }, [id]);

  if (!order) return <div className="text-slate-400 p-4">Yuklanmoqda...</div>;

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 mb-5 text-sm"
      >
        <ArrowLeft size={16} /> Orqaga
      </button>

      <div className="bg-white rounded-xl border border-slate-200 p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">
            {order.service?.nameUz || "—"}
          </h2>
          <Badge status={order.status} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <Info
            label="Mijoz"
            value={order.user?.name ? `${order.user.name} (${order.user.email || ""})` : order.user?.email}
          />
          <Info label="Usta" value={order.master?.user?.name || "Tayinlanmagan"} />
          <Info label="Manzil" value={order.address} />
          <Info label="Tavsif" value={order.description} />
          <Info label="Narx" value={fmtMoney(order.price)} />
          <Info label="Komissiya (15%)" value={fmtMoney(order.commission)} />
          <Info label="Koordinata" value={`${order.lat}, ${order.lng}`} />
          <Info label="To'lov" value={order.payment?.status || "—"} />
        </div>

        <div className="border-t border-slate-100 pt-4 text-sm text-slate-500 space-y-1">
          <div>Yaratildi: {fmtDate(order.createdAt)}</div>
          {order.acceptedAt && <div>Qabul qilindi: {fmtDate(order.acceptedAt)}</div>}
          {order.completedAt && <div>Yakunlandi: {fmtDate(order.completedAt)}</div>}
        </div>

        {order.review && (
          <div className="border-t border-slate-100 pt-4">
            <div className="text-sm font-medium text-slate-700 mb-1.5">Mijoz bahosi</div>
            <div className="flex items-center gap-2">
              <StarRow count={order.review.rating} />
              {order.review.comment && (
                <span className="text-sm text-slate-600">{order.review.comment}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <div className="text-xs text-slate-400 mb-0.5">{label}</div>
      <div className="text-slate-700">{value || "—"}</div>
    </div>
  );
}
