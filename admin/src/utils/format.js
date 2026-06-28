export function fmtMoney(amount) {
  if (amount == null) return "—";
  return new Intl.NumberFormat("uz-UZ").format(amount) + " so'm";
}

export function fmtDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
