export const LBL = {
  menunggu_pembayaran: "Menunggu pembayaran",
  dikonfirmasi: "Dikonfirmasi",
  "check-in": "Check-in",
  "check-out": "Selesai (check-out)",
  dibatalkan: "Dibatalkan",
  lunas: "Lunas",
  menunggu_verifikasi: "Menunggu verifikasi",
  ditolak: "Ditolak",
};

export const rp = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export const iso = (d) => d.toISOString().slice(0, 10);

export const todayS = () => iso(new Date());

export const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const nights = (a, b) =>
  Math.max(0, Math.round((new Date(b) - new Date(a)) / 864e5));

export const nid = (arr, k) =>
  arr.reduce((m, x) => Math.max(m, Number(x[k]) || 0), 0) + 1;

export const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);

export const getBadgeStyle = (s) => {
  if (["lunas", "dikonfirmasi", "check-out"].includes(s)) {
    return "bg-emerald-100 text-emerald-800";
  }
  if (["menunggu_pembayaran", "menunggu_verifikasi"].includes(s)) {
    return "bg-amber-100 text-amber-800";
  }
  if (s === "check-in") {
    return "bg-sky-100 text-sky-800";
  }
  if (["dibatalkan", "ditolak"].includes(s)) {
    return "bg-rose-100 text-rose-800";
  }
  return "bg-stone-200 text-stone-800";
};