const STYLES = {
  // OrderStatus
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  ONGOING: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  // MasterStatus
  VERIFIED: "bg-green-100 text-green-700",
  BLOCKED: "bg-red-100 text-red-700",
};

const LABELS = {
  PENDING: "Kutilmoqda",
  ACCEPTED: "Qabul qilindi",
  ONGOING: "Jarayonda",
  COMPLETED: "Yakunlandi",
  CANCELLED: "Bekor qilindi",
  VERIFIED: "Tasdiqlangan",
  BLOCKED: "Bloklangan",
};

export default function Badge({ status }) {
  const style = STYLES[status] || "bg-slate-100 text-slate-600";
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${style}`}>
      {LABELS[status] || status}
    </span>
  );
}
