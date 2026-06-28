import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, CheckCircle, Ban, Star, Wifi, WifiOff, Mail } from "lucide-react";
import api from "../services/api";
import Badge from "../components/Badge";
import { fmtMoney } from "../utils/format";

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

export default function MasterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [master, setMaster] = useState(null);

  const load = async () => {
    const { data } = await api.get(`/admin/masters/${id}`);
    setMaster(data.data);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const verify = async () => {
    await api.put(`/admin/masters/${id}/verify`);
    toast.success("Usta tasdiqlandi");
    load();
  };
  const block = async () => {
    await api.put(`/admin/masters/${id}/block`);
    toast.success("Usta bloklandi");
    load();
  };

  if (!master) return <div className="text-slate-400 p-4">Yuklanmoqda...</div>;

  return (
    <div className="max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 mb-5 text-sm"
      >
        <ArrowLeft size={16} /> Orqaga
      </button>

      {/* Asosiy ma'lumot */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 md:p-6 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {master.user?.name || "Nomsiz"}
            </h2>
            <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-1">
              <Mail size={14} />
              {master.user?.email || "—"}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Badge status={master.status} />
              <span className="flex items-center gap-1 text-sm text-slate-600">
                <Star size={14} className="text-amber-400 fill-amber-400" />
                {master.rating} · {master.totalOrders} buyurtma
              </span>
              {master.isOnline ? (
                <span className="flex items-center gap-1 text-sm text-green-600">
                  <Wifi size={14} /> Online
                </span>
              ) : (
                <span className="flex items-center gap-1 text-sm text-slate-400">
                  <WifiOff size={14} /> Offline
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            {master.status !== "VERIFIED" && (
              <button
                onClick={verify}
                className="flex items-center gap-1.5 bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700"
              >
                <CheckCircle size={15} /> Tasdiqlash
              </button>
            )}
            {master.status !== "BLOCKED" && (
              <button
                onClick={block}
                className="flex items-center gap-1.5 bg-red-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-700"
              >
                <Ban size={15} /> Bloklash
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 text-sm">
          <Info label="Transport" value={master.vehicleInfo} />
          <Info label="Bio" value={master.bio} />
          <Info
            label="Passport"
            value={
              master.passportUrl ? (
                <a className="text-primary hover:underline" href={fileUrl(master.passportUrl)} target="_blank" rel="noreferrer">
                  Ko'rish
                </a>
              ) : null
            }
          />
          <Info
            label="Guvohnoma"
            value={
              master.licenseUrl ? (
                <a className="text-primary hover:underline" href={fileUrl(master.licenseUrl)} target="_blank" rel="noreferrer">
                  Ko'rish
                </a>
              ) : null
            }
          />
        </div>
      </div>

      {/* Xizmatlar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 md:p-6 mb-4">
        <h3 className="font-semibold text-slate-700 mb-3">Xizmatlar</h3>
        <div className="flex flex-wrap gap-2">
          {master.masterServices?.length ? (
            master.masterServices.map((ms) => (
              <span key={ms.id} className="bg-slate-100 px-3 py-1.5 rounded-lg text-sm text-slate-700">
                {ms.service?.nameUz} — {fmtMoney(ms.price)}
              </span>
            ))
          ) : (
            <span className="text-slate-400 text-sm">Xizmat tanlanmagan</span>
          )}
        </div>
      </div>

      {/* Sharhlar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 md:p-6">
        <h3 className="font-semibold text-slate-700 mb-3">So'nggi sharhlar</h3>
        {master.reviews?.length ? (
          <div className="space-y-3">
            {master.reviews.map((r) => (
              <div key={r.id} className="border-b border-slate-100 pb-3 last:border-0">
                <div className="flex items-center gap-2 mb-1">
                  <StarRow count={r.rating} />
                  <span className="text-xs text-slate-400">{r.user?.name || "Anonim"}</span>
                </div>
                {r.comment && (
                  <p className="text-sm text-slate-600">{r.comment}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <span className="text-slate-400 text-sm">Sharhlar yo'q</span>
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

function fileUrl(p) {
  const base = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/api$/, "");
  return base + p;
}
