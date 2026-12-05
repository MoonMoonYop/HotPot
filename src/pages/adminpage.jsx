import { useCallback, useEffect, useState } from "react";
import { ENV } from "../config/env";
import { loadHotelDB, saveHotelDB } from "../data/hoteldata";
import { fetchBookings, updateBookingStatus } from "../services/api";
import { getBadgeStyle, LBL, nights, rp, todayS } from "../utils/format";

const TABS = [
  ["dashboard", "Dashboard"],
  ["reservasi", "Kelola Reservasi"],
  ["kamar", "Kelola Kamar"],
  ["tipe", "Kelola Tipe Kamar", true],
  ["tamu", "Data Tamu"],
  ["bayar", "Pembayaran"],
  ["ulasan", "Ulasan"],
];

function hashPw(s) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

function mapApiBookingStatus(apiStatus) {
  const s = String(apiStatus || "").toLowerCase();
  if (s === "confirmed") return "dikonfirmasi";
  if (s === "checked_in" || s === "check-in") return "check-in";
  if (s === "checked_out" || s === "check-out") return "check-out";
  if (s === "cancelled" || s === "canceled") return "dibatalkan";
  return "menunggu_pembayaran";
}

function getTipeKamar(db, r) {
  if (r?._apiRoomTypeName) {
    return { nama_tipe: r._apiRoomTypeName };
  }
  const kamar = db.kamar.find((k) => k.id_kamar === r.id_kamar);
  if (!kamar) return null;
  return db.tipe_kamar.find((t) => t.id_tipe === kamar.id_tipe) || null;
}

function hitungTotal(db, r) {
  const t = getTipeKamar(db, r);
  const p = db.promo.find((x) => x.id_promo === r.id_promo);
  const hargaKamar = t && t.harga_per_malam
    ? t.harga_per_malam * nights(r.tgl_checkin, r.tgl_checkout)
    : 0;
  const pot = p ? Math.round((hargaKamar * p.potongan) / 100) : 0;
  const lay = db.pemakaian_layanan
    .filter((x) => x.id_reservasi === r.id_reservasi)
    .reduce((s, x) => s + x.subtotal, 0);
  return hargaKamar - pot + lay;
}

export default function AdminPage({ onNavigate, showToast, onDbChange }) {
  const [db, setDb] = useState(() => loadHotelDB());
  const [adminId, setAdminId] = useState(() =>
    sessionStorage.getItem("hos_admin")
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [mobileSideOpen, setMobileSideOpen] = useState(false);
  const [modalService, setModalService] = useState(null);
  const [apiBookings, setApiBookings] = useState([]);

  useEffect(() => {
    setDb(loadHotelDB());
  }, [adminId]);

  const syncBookingsFromApi = useCallback(async () => {
    try {
      const res = await fetchBookings();
      const list = Array.isArray(res?.data) ? res.data : [];
      setApiBookings(list);
    } catch {
      // Tetap gunakan data lokal jika API belum aktif atau gagal dihubungi
    }
  }, []);

  useEffect(() => {
    if (adminId) {
      syncBookingsFromApi();
    }
  }, [adminId, tab, syncBookingsFromApi]);

  const me = db.admin.find((x) => x.id_admin === Number(adminId));

  const updateDBAndState = (updater) => {
    const nextDb = structuredClone(db);
    updater(nextDb);
    saveHotelDB(nextDb);
    setDb(nextDb);
    onDbChange?.(nextDb);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const currentDb = loadHotelDB();
    setDb(currentDb);
    const found = currentDb.admin.find(
      (x) =>
        x.username === username.trim() && x.password === hashPw(password)
    );
    if (!found) {
      setLoginErr("Username atau password salah.");
      return;
    }
    setLoginErr("");
    sessionStorage.setItem("hos_admin", String(found.id_admin));
    setAdminId(String(found.id_admin));
    showToast?.(`Berhasil masuk sebagai ${found.nama}`);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("hos_admin");
    setAdminId(null);
    showToast?.("Berhasil keluar.");
  };

  const tm = (id) => db.tamu.find((x) => x.id_tamu === id) || {};
  const km = (id) => db.kamar.find((x) => x.id_kamar === id) || {};
  const dibayar = (r) =>
    db.pembayaran
      .filter((p) => p.id_reservasi === r.id_reservasi && p.status === "lunas")
      .reduce((s, p) => s + p.jumlah, 0);

  const combinedReservations = (() => {
    const localMap = new Map(
      db.reservasi.map((r) => [String(r.kode_booking || "").toUpperCase(), r])
    );

    const apiNormalized = apiBookings.map((item, idx) => {
      const code = String(item.kode_booking || "").toUpperCase();
      const existingLocal = localMap.get(code);
      const firstRoom = Array.isArray(item.kamar_dipesan)
        ? item.kamar_dipesan[0]
        : null;

      return {
        id_reservasi:
          item.id_reservasi ?? existingLocal?.id_reservasi ?? `api-${idx + 1}`,
        _apiId: item.id_reservasi ?? null,
        kode_booking: item.kode_booking,
        id_tamu: existingLocal?.id_tamu ?? null,
        id_kamar: firstRoom?.id_kamar ?? existingLocal?.id_kamar ?? null,
        id_promo: existingLocal?.id_promo ?? null,
        tgl_checkin: item.tanggal_checkin || existingLocal?.tgl_checkin || "",
        tgl_checkout:
          item.tanggal_checkout || existingLocal?.tgl_checkout || "",
        jumlah_tamu:
          existingLocal?.jumlah_tamu ??
          ((Number(item.jumlah_dewasa) || 0) +
            (Number(item.jumlah_anak) || 0) ||
            1),
        total_harga:
          Number(item.total_bayar) || existingLocal?.total_harga || 0,
        status: existingLocal?.status || mapApiBookingStatus(item.status_reservasi),
        permintaan_khusus:
          item.catatan_khusus ?? existingLocal?.permintaan_khusus ?? "",
        _apiGuestName: item.nama_tamu || "",
        _apiGuestPhone: item.no_hp_tamu || "",
        _apiRoomNo: firstRoom?.no_kamar || "",
        _apiRoomTypeName: firstRoom?.nama_tipe || "",
      };
    });

    const apiCodes = new Set(
      apiNormalized.map((r) => String(r.kode_booking || "").toUpperCase())
    );
    const localOnly = db.reservasi.filter(
      (r) => !apiCodes.has(String(r.kode_booking || "").toUpperCase())
    );

    return [...localOnly, ...apiNormalized];
  })();

  const handleAdminReservationStatus = async (r, nextLocalStatus, backendStatus, toastText) => {
    const matchedApi = apiBookings.find(
      (item) =>
        String(item.kode_booking || "").toUpperCase() ===
        String(r.kode_booking || "").toUpperCase()
    );
    const apiTargetId = r._apiId ?? matchedApi?.id_reservasi ?? null;

    if (apiTargetId) {
      try {
        await updateBookingStatus(apiTargetId, backendStatus);
      } catch {
        // Tetap lanjutkan pembaruan lokal jika API tidak dapat dihubungi
      }
    }

    updateDBAndState((d) => {
      const idx = d.reservasi.findIndex(
        (x) =>
          String(x.kode_booking || "").toUpperCase() ===
          String(r.kode_booking || "").toUpperCase()
      );

      let targetRev;
      if (idx !== -1) {
        targetRev = d.reservasi[idx];
      } else {
        const newLocalId =
          d.reservasi.reduce((m, x) => Math.max(m, Number(x.id_reservasi) || 0), 0) +
          1;
        targetRev = {
          id_reservasi: newLocalId,
          kode_booking: r.kode_booking,
          id_tamu: r.id_tamu ?? null,
          id_kamar: r.id_kamar ?? null,
          id_promo: r.id_promo ?? null,
          tgl_checkin: r.tgl_checkin,
          tgl_checkout: r.tgl_checkout,
          jumlah_tamu: r.jumlah_tamu || 1,
          total_harga: r.total_harga || 0,
          status: nextLocalStatus,
          permintaan_khusus: r.permintaan_khusus || "",
        };
        d.reservasi.push(targetRev);
      }

      targetRev.status = nextLocalStatus;

      if (nextLocalStatus === "check-in" && targetRev.id_kamar) {
        const room = d.kamar.find((k) => k.id_kamar === targetRev.id_kamar);
        if (room) room.status = "terisi";
      }

      if (nextLocalStatus === "check-out" && targetRev.id_kamar) {
        const room = d.kamar.find((k) => k.id_kamar === targetRev.id_kamar);
        if (room) room.status = "dibersihkan";
      }

      if (nextLocalStatus === "dibatalkan") {
        d.pembayaran
          .filter(
            (p) =>
              p.id_reservasi === targetRev.id_reservasi &&
              p.status === "menunggu_verifikasi"
          )
          .forEach((p) => {
            p.status = "dibatalkan";
          });
      }
    });

    if (apiTargetId) {
      await syncBookingsFromApi();
    }

    if (toastText) {
      showToast?.(toastText);
    }
  };

  if (!me) {
    return (
      <div className="min-h-screen flex items-center justify-center p-5 bg-[#f5efe4]">
        <form
          onSubmit={handleLogin}
          className="bg-[#fffdf9] border border-[#e3d9c6] p-8 w-full max-w-sm grid gap-4 shadow-xl"
        >
          <p className="font-serif text-4xl text-center font-semibold">
            Hotel <span className="text-[#b08a3e]">on</span> Spot
          </p>
          <p className="text-center text-[#6d675d] -mt-2 text-sm">
            Login pengelola
          </p>
          <div>
            <label htmlFor="adm-u" className="text-sm block mb-1">
              Username
            </label>
            <input
              id="adm-u"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
            />
          </div>
          <div>
            <label htmlFor="adm-p" className="text-sm block mb-1">
              Password
            </label>
            <input
              id="adm-p"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
            />
          </div>
          {loginErr && (
            <p className="text-sm text-red-600 font-medium">{loginErr}</p>
          )}
          <button
            className="bg-[#b08a3e] text-[#1b1a17] py-3 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a]"
            type="submit"
          >
            Masuk
          </button>
          <p className="text-xs text-[#6d675d]">
            Demo: <b>admin</b> / admin123 (akses penuh) · <b>resepsionis</b> /
            resep123
          </p>
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("home");
            }}
            className="text-sm text-[#b08a3e] text-center hover:underline"
          >
            ← Kembali ke website
          </a>
        </form>
      </div>
    );
  }

  const activeTab = tab === "tipe" && me.role !== "admin" ? "dashboard" : tab;

  return (
    <div className="min-h-screen flex flex-col bg-[#f5efe4]">
      <header className="sticky top-0 z-60 flex items-center justify-between gap-4 py-4 px-5 bg-[#23211e] text-white shadow-md">
        <button
          type="button"
          onClick={() => setMobileSideOpen(!mobileSideOpen)}
          className="lg:hidden bg-transparent border-0 text-white text-2xl cursor-pointer"
          aria-label="Menu"
        >
          ☰
        </button>
        <p className="font-serif text-2xl font-semibold">
          Hotel <span className="text-[#b08a3e]">on</span> Spot{" "}
          <span className="text-sm font-sans font-normal text-stone-400">
            Admin
          </span>
        </p>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-stone-300 hidden sm:inline">
            {me.nama} ({me.role})
          </span>
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="text-stone-300 hover:text-white underline text-xs cursor-pointer"
          >
            Website
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="bg-transparent text-[#b08a3e] border border-[#b08a3e] px-4 py-1.5 font-medium cursor-pointer transition hover:bg-[#b08a3e] hover:text-[#1b1a17]"
          >
            Keluar
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-[calc(100vh-64px)] relative">
        <aside
          className={`w-[230px] shrink-0 bg-[#fffdf9] border-r border-[#e3d9c6] py-4 fixed lg:static top-[64px] bottom-0 left-0 z-50 transform ${
            mobileSideOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          } transition-transform duration-300`}
        >
          {TABS.filter((t) => !t[2] || me.role === "admin").map((t) => {
            const isActive = activeTab === t[0];
            return (
              <a
                key={t[0]}
                onClick={() => {
                  setTab(t[0]);
                  setMobileSideOpen(false);
                }}
                className={`block px-6 py-3 cursor-pointer border-l-4 transition ${
                  isActive
                    ? "border-[#b08a3e] bg-[#f5efe4] font-medium"
                    : "border-transparent hover:bg-[#f5efe4] hover:border-[#b08a3e]"
                }`}
              >
                {t[1]}
              </a>
            );
          })}
          <a
            onClick={() => {
              if (
                window.confirm("Kembalikan semua data ke data demo awal?")
              ) {
                localStorage.removeItem(ENV.storageKey);
                const fresh = loadHotelDB();
                setDb(fresh);
                onDbChange?.(fresh);
                showToast?.("Data direset.");
              }
            }}
            className="block px-6 py-3 cursor-pointer border-l-4 border-transparent hover:bg-[#f5efe4] hover:border-red-500 text-red-600 font-medium"
          >
            Reset data demo
          </a>
        </aside>

        <main className="flex-1 min-w-0 p-6 md:p-8">
          {activeTab === "dashboard" &&
            (() => {
              const t = todayS();
              const masuk = db.reservasi.filter(
                (r) =>
                  r.tgl_checkin === t &&
                  ["dikonfirmasi", "check-in"].includes(r.status)
              );
              const keluar = db.reservasi.filter(
                (r) => r.tgl_checkout === t && r.status === "check-in"
              );
              const terisi = db.kamar.filter(
                (k) => k.status === "terisi"
              ).length;
              const bersih = db.kamar.filter(
                (k) => k.status === "dibersihkan"
              ).length;
              const ready = db.kamar.filter(
                (k) => k.status === "tersedia"
              ).length;
              const omzet = db.pembayaran
                .filter((p) => p.status === "lunas")
                .reduce((s, p) => s + p.jumlah, 0);
              const bulan = db.pembayaran
                .filter(
                  (p) =>
                    p.status === "lunas" &&
                    p.tgl_bayar.slice(0, 7) === t.slice(0, 7)
                )
                .reduce((s, p) => s + p.jumlah, 0);

              const renderList = (arr) =>
                arr.length ? (
                  arr.map((r) => (
                    <li key={r.id_reservasi}>
                      {r.kode_booking} · {tm(r.id_tamu).nama} · kamar{" "}
                      {km(r.id_kamar).no_kamar}
                    </li>
                  ))
                ) : (
                  <li className="text-[#6d675d]">Tidak ada.</li>
                );

              return (
                <div>
                  <h1 className="font-serif text-4xl font-semibold mb-6">
                    Dashboard
                  </h1>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm">
                      <p className="text-[#6d675d] text-sm">
                        Check-in hari ini
                      </p>
                      <p className="font-serif text-4xl text-[#b08a3e] font-semibold">
                        {masuk.length}
                      </p>
                    </div>
                    <div className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm">
                      <p className="text-[#6d675d] text-sm">
                        Check-out hari ini
                      </p>
                      <p className="font-serif text-4xl text-[#b08a3e] font-semibold">
                        {keluar.length}
                      </p>
                    </div>
                    <div className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm">
                      <p className="text-[#6d675d] text-sm">
                        Kamar terisi vs tersedia
                      </p>
                      <p className="font-serif text-4xl text-[#b08a3e] font-semibold">
                        {terisi} / {ready}
                      </p>
                      <p className="text-xs text-[#6d675d] mt-1">
                        {bersih} sedang dibersihkan · total {db.kamar.length}
                      </p>
                    </div>
                    <div className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm">
                      <p className="text-[#6d675d] text-sm">
                        Pendapatan (lunas)
                      </p>
                      <p className="font-serif text-3xl text-[#b08a3e] font-semibold">
                        {rp(omzet)}
                      </p>
                      <p className="text-xs text-[#6d675d] mt-1">
                        Bulan ini {rp(bulan)}
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 mt-6">
                    <div className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm">
                      <p className="font-serif text-2xl font-semibold mb-3">
                        Check-in hari ini
                      </p>
                      <ul className="list-disc pl-5 space-y-1">
                        {renderList(masuk)}
                      </ul>
                    </div>
                    <div className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm">
                      <p className="font-serif text-2xl font-semibold mb-3">
                        Check-out hari ini
                      </p>
                      <ul className="list-disc pl-5 space-y-1">
                        {renderList(keluar)}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })()}

          {activeTab === "reservasi" && (
            <div>
              <h1 className="font-serif text-4xl font-semibold mb-6">
                Kelola Reservasi
              </h1>
              <div className="overflow-x-auto border border-[#e3d9c6] bg-[#fffdf9] shadow-sm">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#f5efe4]">
                      {[
                        "Kode",
                        "Tamu",
                        "Kamar",
                        "Tanggal",
                        "Total",
                        "Dibayar",
                        "Status",
                        "Aksi",
                      ].map((h) => (
                        <th
                          key={h}
                          className="text-left p-3 font-medium whitespace-nowrap border-b border-[#e3d9c6]"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {combinedReservations
                      .slice()
                      .reverse()
                      .map((r) => {
                        const tObj = tm(r.id_tamu);
                        const kObj = km(r.id_kamar);
                        const tp = getTipeKamar(db, r);
                        const paid = dibayar(r);
                        const guestName = tObj.nama || r._apiGuestName || "-";
                        const guestPhone = tObj.no_hp || r._apiGuestPhone || "";
                        const roomNo = kObj.no_kamar || r._apiRoomNo || "-";

                        return (
                          <tr
                            key={`${r.id_reservasi}-${r.kode_booking}`}
                            className="border-b border-[#e3d9c6]"
                          >
                            <td className="p-3">{r.kode_booking}</td>
                            <td className="p-3">
                              {guestName}
                              {guestPhone && (
                                <>
                                  <br />
                                  <span className="text-[#6d675d] text-xs">
                                    {guestPhone}
                                  </span>
                                </>
                              )}
                            </td>
                            <td className="p-3">
                              {roomNo} · {tp?.nama_tipe || "-"}
                            </td>
                            <td className="p-3">
                              {r.tgl_checkin} → {r.tgl_checkout}
                            </td>
                            <td className="p-3">{rp(r.total_harga)}</td>
                            <td className="p-3">{rp(paid)}</td>
                            <td className="p-3">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${getBadgeStyle(
                                  r.status
                                )}`}
                              >
                                {LBL[r.status] || r.status}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="flex gap-1.5 flex-wrap">
                                {r.status === "menunggu_pembayaran" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleAdminReservationStatus(
                                        r,
                                        "dikonfirmasi",
                                        "confirmed",
                                        "Reservasi dikonfirmasi."
                                      )
                                    }
                                    className="border border-[#b08a3e] px-2 py-1 text-xs bg-transparent hover:bg-[#b08a3e] hover:text-white cursor-pointer"
                                  >
                                    Konfirmasi
                                  </button>
                                )}
                                {r.status === "dikonfirmasi" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleAdminReservationStatus(
                                        r,
                                        "check-in",
                                        "checked_in",
                                        "Tamu check-in."
                                      )
                                    }
                                    className="border border-[#b08a3e] px-2 py-1 text-xs bg-transparent hover:bg-[#b08a3e] hover:text-white cursor-pointer"
                                  >
                                    Check-in
                                  </button>
                                )}
                                {r.status === "check-in" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdminReservationStatus(
                                          r,
                                          "check-out",
                                          "checked_out",
                                          "Check-out selesai."
                                        )
                                      }
                                      className="border border-[#b08a3e] px-2 py-1 text-xs bg-transparent hover:bg-[#b08a3e] hover:text-white cursor-pointer"
                                    >
                                      Check-out
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setModalService({
                                          reservasiId: r.id_reservasi,
                                          layananId:
                                            db.layanan_tambahan[0]
                                              ?.id_layanan || 1,
                                          jumlah: 1,
                                        })
                                      }
                                      className="border border-[#b08a3e] px-2 py-1 text-xs bg-transparent hover:bg-[#b08a3e] hover:text-white cursor-pointer"
                                    >
                                      + Layanan
                                    </button>
                                  </>
                                )}
                                {[
                                  "menunggu_pembayaran",
                                  "dikonfirmasi",
                                  "check-in",
                                ].includes(r.status) &&
                                  paid < r.total_harga && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateDBAndState((d) => {
                                          const sisa = r.total_harga - paid;
                                          d.pembayaran.push({
                                            id_pembayaran:
                                              d.pembayaran.reduce(
                                                (m, x) =>
                                                  Math.max(m, x.id_pembayaran),
                                                0
                                              ) + 1,
                                            id_reservasi: r.id_reservasi,
                                            metode: "Tunai (di hotel)",
                                            jumlah: sisa,
                                            tgl_bayar: todayS(),
                                            status: "lunas",
                                          });
                                          const rev = d.reservasi.find(
                                            (x) =>
                                              x.id_reservasi === r.id_reservasi
                                          );
                                          if (
                                            rev &&
                                            rev.status ===
                                              "menunggu_pembayaran"
                                          ) {
                                            rev.status = "dikonfirmasi";
                                          }
                                        });
                                        showToast?.("Pembayaran dicatat.");
                                      }}
                                      className="border border-[#b08a3e] px-2 py-1 text-xs bg-transparent hover:bg-[#b08a3e] hover:text-white cursor-pointer"
                                    >
                                      Catat bayar
                                    </button>
                                  )}
                                {[
                                  "menunggu_pembayaran",
                                  "dikonfirmasi",
                                ].includes(r.status) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (
                                        window.confirm(
                                          "Batalkan reservasi ini?"
                                        )
                                      ) {
                                        handleAdminReservationStatus(
                                          r,
                                          "dibatalkan",
                                          "cancelled",
                                          "Reservasi dibatalkan."
                                        );
                                      }
                                    }}
                                    className="border border-red-600 text-red-600 px-2 py-1 text-xs bg-transparent hover:bg-red-600 hover:text-white cursor-pointer"
                                  >
                                    Batalkan
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "kamar" && (
            <div>
              <h1 className="font-serif text-4xl font-semibold mb-6">
                Kelola Kamar
              </h1>
              <div className="overflow-x-auto border border-[#e3d9c6] bg-[#fffdf9] shadow-sm">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#f5efe4]">
                      <th className="p-3 text-left border-b border-[#e3d9c6]">
                        No. kamar
                      </th>
                      <th className="p-3 text-left border-b border-[#e3d9c6]">
                        Tipe
                      </th>
                      <th className="p-3 text-left border-b border-[#e3d9c6]">
                        Status
                      </th>
                      <th className="p-3 text-left border-b border-[#e3d9c6]">
                        Ubah status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {db.kamar.map((k) => {
                      const tp = db.tipe_kamar.find(
                        (t) => t.id_tipe === k.id_tipe
                      );
                      return (
                        <tr
                          key={k.id_kamar}
                          className="border-b border-[#e3d9c6]"
                        >
                          <td className="p-3">{k.no_kamar}</td>
                          <td className="p-3">{tp?.nama_tipe}</td>
                          <td className="p-3">{k.status}</td>
                          <td className="p-3">
                            <select
                              value={k.status}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateDBAndState((d) => {
                                  d.kamar.find(
                                    (x) => x.id_kamar === k.id_kamar
                                  ).status = val;
                                });
                                showToast?.("Status kamar diubah.");
                              }}
                              className="bg-[#f5efe4] border border-[#e3d9c6] p-1.5 text-xs"
                            >
                              {["tersedia", "terisi", "dibersihkan"].map(
                                (s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                )
                              )}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "tipe" && me.role === "admin" && (
            <div>
              <h1 className="font-serif text-4xl font-semibold mb-2">
                Kelola Tipe Kamar
              </h1>
              <p className="text-[#6d675d] mb-6 text-sm">
                Perubahan harga, foto, dan fasilitas langsung tampil di website
                tamu.
              </p>
              <div className="grid gap-5 lg:grid-cols-2">
                {db.tipe_kamar.map((t) => (
                  <form
                    key={t.id_tipe}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const harga = Number(form.harga.value);
                      const kap = Number(form.kap.value);
                      const bed = Number(form.bed.value);
                      const foto = form.foto.value.trim();
                      const desk = form.desk.value.trim();
                      const fas = form.fas.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean);

                      if (harga <= 0 || kap < 1) {
                        showToast?.("Harga dan kapasitas harus valid.");
                        return;
                      }

                      updateDBAndState((d) => {
                        const target = d.tipe_kamar.find(
                          (x) => x.id_tipe === t.id_tipe
                        );
                        target.harga_per_malam = harga;
                        target.kapasitas = kap;
                        target.jumlah_tempat_tidur = bed;
                        target.foto = foto;
                        target.deskripsi = desk;
                        target.fasilitas = fas;
                      });
                      showToast?.("Tipe kamar disimpan.");
                    }}
                    className="bg-[#fffdf9] border border-[#e3d9c6] p-5 grid gap-3 shadow-sm"
                  >
                    <p className="font-serif text-3xl font-semibold">
                      {t.nama_tipe}
                    </p>
                    <div>
                      <label className="text-xs block mb-1">
                        Harga per malam (Rp)
                      </label>
                      <input
                        name="harga"
                        type="number"
                        defaultValue={t.harga_per_malam}
                        className="bg-[#f5efe4] border border-[#e3d9c6] p-2 w-full text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs block mb-1">Kapasitas</label>
                        <input
                          name="kap"
                          type="number"
                          defaultValue={t.kapasitas}
                          className="bg-[#f5efe4] border border-[#e3d9c6] p-2 w-full text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs block mb-1">
                          Tempat tidur
                        </label>
                        <input
                          name="bed"
                          type="number"
                          defaultValue={t.jumlah_tempat_tidur}
                          className="bg-[#f5efe4] border border-[#e3d9c6] p-2 w-full text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs block mb-1">URL foto</label>
                      <input
                        name="foto"
                        defaultValue={t.foto}
                        className="bg-[#f5efe4] border border-[#e3d9c6] p-2 w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs block mb-1">Deskripsi</label>
                      <textarea
                        name="desk"
                        rows="2"
                        defaultValue={t.deskripsi}
                        className="bg-[#f5efe4] border border-[#e3d9c6] p-2 w-full text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs block mb-1">
                        Fasilitas (satu per baris)
                      </label>
                      <textarea
                        name="fas"
                        rows="4"
                        defaultValue={t.fasilitas.join("\n")}
                        className="bg-[#f5efe4] border border-[#e3d9c6] p-2 w-full text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-[#b08a3e] text-[#1b1a17] p-2 font-medium text-sm transition hover:bg-[#d6b36a] cursor-pointer"
                    >
                      Simpan perubahan
                    </button>
                  </form>
                ))}
              </div>
            </div>
          )}

          {activeTab === "tamu" && (
            <div>
              <h1 className="font-serif text-4xl font-semibold mb-6">
                Data Tamu
              </h1>
              <div className="overflow-x-auto border border-[#e3d9c6] bg-[#fffdf9] shadow-sm">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#f5efe4]">
                      {[
                        "Nama",
                        "Kontak",
                        "Alamat",
                        "No. identitas",
                        "Riwayat reservasi",
                      ].map((h) => (
                        <th
                          key={h}
                          className="p-3 text-left border-b border-[#e3d9c6]"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {db.tamu.map((t) => {
                      const rs = db.reservasi.filter(
                        (r) => r.id_tamu === t.id_tamu
                      );
                      return (
                        <tr
                          key={t.id_tamu}
                          className="border-b border-[#e3d9c6]"
                        >
                          <td className="p-3">{t.nama}</td>
                          <td className="p-3">
                            {t.no_hp}
                            <br />
                            <span className="text-[#6d675d] text-xs">
                              {t.email}
                            </span>
                          </td>
                          <td className="p-3">{t.alamat || "–"}</td>
                          <td className="p-3">{t.no_identitas || "–"}</td>
                          <td className="p-3">
                            {rs.length
                              ? rs
                                  .map(
                                    (r) =>
                                      `${r.kode_booking} (${r.tgl_checkin})`
                                  )
                                  .join(", ")
                              : "–"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "bayar" && (
            <div>
              <h1 className="font-serif text-4xl font-semibold mb-6">
                Pembayaran
              </h1>
              <div className="overflow-x-auto border border-[#e3d9c6] bg-[#fffdf9] shadow-sm">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#f5efe4]">
                      {[
                        "Reservasi",
                        "Tamu",
                        "Metode",
                        "Jumlah",
                        "Tanggal",
                        "Status",
                        "Aksi",
                      ].map((h) => (
                        <th
                          key={h}
                          className="p-3 text-left border-b border-[#e3d9c6]"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {db.pembayaran
                      .slice()
                      .reverse()
                      .map((p) => {
                        const r =
                          db.reservasi.find(
                            (x) => x.id_reservasi === p.id_reservasi
                          ) || {};
                        const tObj = tm(r.id_tamu);
                        return (
                          <tr
                            key={p.id_pembayaran}
                            className="border-b border-[#e3d9c6]"
                          >
                            <td className="p-3">{r.kode_booking || "-"}</td>
                            <td className="p-3">{tObj.nama || "-"}</td>
                            <td className="p-3">{p.metode}</td>
                            <td className="p-3">{rp(p.jumlah)}</td>
                            <td className="p-3">{p.tgl_bayar}</td>
                            <td className="p-3">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getBadgeStyle(
                                  p.status
                                )}`}
                              >
                                {LBL[p.status] || p.status}
                              </span>
                            </td>
                            <td className="p-3">
                              {p.status === "menunggu_verifikasi" && (
                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDBAndState((d) => {
                                        const pay = d.pembayaran.find(
                                          (x) =>
                                            x.id_pembayaran === p.id_pembayaran
                                        );
                                        pay.status = "lunas";
                                        const rev = d.reservasi.find(
                                          (x) =>
                                            x.id_reservasi === p.id_reservasi
                                        );
                                        if (
                                          rev &&
                                          rev.status === "menunggu_pembayaran"
                                        ) {
                                          rev.status = "dikonfirmasi";
                                        }
                                      })
                                    }
                                    className="border border-[#b08a3e] px-2 py-1 text-xs bg-transparent hover:bg-[#b08a3e] hover:text-white cursor-pointer"
                                  >
                                    Verifikasi
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDBAndState((d) => {
                                        d.pembayaran.find(
                                          (x) =>
                                            x.id_pembayaran === p.id_pembayaran
                                        ).status = "ditolak";
                                      })
                                    }
                                    className="border border-red-600 text-red-600 px-2 py-1 text-xs bg-transparent hover:bg-red-600 hover:text-white cursor-pointer"
                                  >
                                    Tolak
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "ulasan" && (
            <div>
              <h1 className="font-serif text-4xl font-semibold mb-6">
                Ulasan
              </h1>
              <div className="overflow-x-auto border border-[#e3d9c6] bg-[#fffdf9] shadow-sm">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#f5efe4]">
                      {[
                        "Tamu",
                        "Rating",
                        "Komentar",
                        "Tanggal",
                        "Tampil",
                        "Aksi",
                      ].map((h) => (
                        <th
                          key={h}
                          className="p-3 text-left border-b border-[#e3d9c6]"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {db.ulasan
                      .slice()
                      .reverse()
                      .map((u) => (
                        <tr
                          key={u.id_ulasan}
                          className="border-b border-[#e3d9c6]"
                        >
                          <td className="p-3">{tm(u.id_tamu).nama}</td>
                          <td className="p-3 text-[#b08a3e]">
                            {"★".repeat(u.rating)}
                          </td>
                          <td className="p-3">{u.komentar}</td>
                          <td className="p-3">{u.tgl_ulasan}</td>
                          <td className="p-3">
                            {u.tampil ? "Ya" : "Disembunyikan"}
                          </td>
                          <td className="p-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateDBAndState((d) => {
                                  const target = d.ulasan.find(
                                    (x) => x.id_ulasan === u.id_ulasan
                                  );
                                  target.tampil = !target.tampil;
                                })
                              }
                              className="border border-[#b08a3e] px-2 py-1 text-xs bg-transparent hover:bg-[#b08a3e] hover:text-white cursor-pointer"
                            >
                              {u.tampil ? "Sembunyikan" : "Tampilkan"}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {modalService && (
        <div className="fixed inset-0 z-80 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#fffdf9] border border-[#e3d9c6] p-6 w-full max-w-[460px] relative shadow-2xl">
            <p className="font-serif text-2xl font-semibold mb-3">
              Tambah Layanan Tambahan
            </p>
            <div className="grid gap-3">
              <div>
                <label className="text-xs block mb-1">Layanan</label>
                <select
                  value={modalService.layananId}
                  onChange={(e) =>
                    setModalService({
                      ...modalService,
                      layananId: Number(e.target.value),
                    })
                  }
                  className="bg-[#f5efe4] border border-[#e3d9c6] p-2.5 w-full text-sm"
                >
                  {db.layanan_tambahan.map((l) => (
                    <option key={l.id_layanan} value={l.id_layanan}>
                      {l.nama} – {rp(l.harga)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs block mb-1">Jumlah</label>
                <input
                  type="number"
                  min="1"
                  value={modalService.jumlah}
                  onChange={(e) =>
                    setModalService({
                      ...modalService,
                      jumlah: Math.max(1, Number(e.target.value)),
                    })
                  }
                  className="bg-[#f5efe4] border border-[#e3d9c6] p-2.5 w-full text-sm"
                />
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    updateDBAndState((d) => {
                      const r = d.reservasi.find(
                        (x) => x.id_reservasi === modalService.reservasiId
                      );
                      const l = d.layanan_tambahan.find(
                        (x) => x.id_layanan === modalService.layananId
                      );
                      const qty = modalService.jumlah;
                      d.pemakaian_layanan.push({
                        id_pemakaian:
                          d.pemakaian_layanan.reduce(
                            (m, x) => Math.max(m, x.id_pemakaian),
                            0
                          ) + 1,
                        id_reservasi: r.id_reservasi,
                        id_layanan: l.id_layanan,
                        jumlah: qty,
                        subtotal: l.harga * qty,
                      });
                      r.total_harga = hitungTotal(d, r);
                    });
                    setModalService(null);
                    showToast?.("Layanan ditambahkan.");
                  }}
                  className="bg-[#b08a3e] text-[#1b1a17] py-2.5 px-4 font-medium border border-[#b08a3e] cursor-pointer"
                >
                  Tambahkan
                </button>
                <button
                  type="button"
                  onClick={() => setModalService(null)}
                  className="border border-[#e3d9c6] py-2.5 px-4 bg-transparent cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}