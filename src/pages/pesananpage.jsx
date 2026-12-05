import { useEffect, useState } from "react";
import { fetchBookings } from "../services/api";
import { getBadgeStyle, LBL, nights, rp } from "../utils/format";
import { ReservationDetailCard } from "./bayarpage";

function normalizeApiBooking(item, db) {
  if (!item) return null;

  const firstRoom = Array.isArray(item.kamar_dipesan)
    ? item.kamar_dipesan[0]
    : null;
  const matchedType = firstRoom?.nama_tipe
    ? db.tipe_kamar.find(
        (t) =>
          String(t.nama_tipe).toLowerCase() ===
          String(firstRoom.nama_tipe).toLowerCase()
      )
    : null;

  const nightsCount = Math.max(
    1,
    nights(item.tanggal_checkin, item.tanggal_checkout)
  );

  const mappedStatus =
    item.status_reservasi === "cancelled"
      ? "dibatalkan"
      : item.status_reservasi === "confirmed"
        ? "dikonfirmasi"
        : item.status_reservasi === "checked_out"
          ? "check-out"
          : item.status_reservasi || "menunggu_pembayaran";

  return {
    id_reservasi: item.id_reservasi,
    kode_booking: item.kode_booking,
    id_tamu: null,
    _apiTamu: {
      nama: item.nama_tamu || "-",
      no_hp: item.no_hp_tamu || "-",
      email: item.email_tamu || "-",
    },
    _apiTipeNama: firstRoom?.nama_tipe || matchedType?.nama_tipe || "-",
    id_kamar: firstRoom?.id_kamar || null,
    id_promo: null,
    tgl_checkin: item.tanggal_checkin,
    tgl_checkout: item.tanggal_checkout,
    jumlah_tamu:
      (Number(item.jumlah_dewasa) || 0) + (Number(item.jumlah_anak) || 0) || 1,
    total_harga:
      Number(item.total_bayar) ||
      (matchedType ? Number(matchedType.harga_per_malam) * nightsCount : 0),
    status: mappedStatus,
    permintaan_khusus: item.catatan_khusus || "",
  };
}

export default function PesananPage({
  db,
  kode,
  onNavigate,
  onCancelBooking,
  onOpenWa,
}) {
  const [query, setQuery] = useState(kode || "");
  const [apiBooking, setApiBooking] = useState(null);
  const [loadingBooking, setLoadingBooking] = useState(false);

  useEffect(() => {
    setQuery(kode || "");
  }, [kode]);

  const normalizedKode = (kode || "").trim().toUpperCase();
  const localBooking = normalizedKode
    ? db.reservasi.find(
        (x) => String(x.kode_booking || "").toUpperCase() === normalizedKode
      )
    : null;

  useEffect(() => {
    if (!normalizedKode || localBooking) {
      setApiBooking(null);
      setLoadingBooking(false);
      return;
    }

    let active = true;
    setLoadingBooking(true);

    fetchBookings()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        const found = list.find(
          (item) =>
            String(item.kode_booking || "").toUpperCase() === normalizedKode
        );
        setApiBooking(found ? normalizeApiBooking(found, db) : null);
      })
      .catch(() => {
        if (active) setApiBooking(null);
      })
      .finally(() => {
        if (active) setLoadingBooking(false);
      });

    return () => {
      active = false;
    };
  }, [normalizedKode, localBooking, db]);

  const r = localBooking || apiBooking;

  const pay = r
    ? db.pembayaran
        .filter(
          (p) =>
            p.id_reservasi === r.id_reservasi &&
            p.status !== "ditolak" &&
            p.status !== "dibatalkan"
        )
        .pop()
    : null;

  const sudahUlas = r
    ? db.ulasan.some((u) => u.id_reservasi === r.id_reservasi)
    : false;

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (cleaned) {
      onNavigate("pesanan", cleaned);
    }
  };

  return (
    <section className="view on" id="v-pesanan">
      <div className="py-20 max-w-[880px] mx-auto px-5 pt-32">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold">
          Cek Pesanan
        </h1>
        <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />

        <form id="cf" onSubmit={handleSearch} className="flex gap-3 flex-wrap">
          <input
            id="ck"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kode booking, contoh: HOS-D3M004"
            className="bg-[#fffdf9] border border-[#e3d9c6] p-3 flex-1 min-w-[220px] focus:outline-none focus:border-[#b08a3e]"
          />
          <button
            className="bg-[#b08a3e] text-[#1b1a17] px-6 py-3 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a]"
            type="submit"
          >
            Cari
          </button>
        </form>

        <div id="pesanan-box" className="mt-8">
          {!normalizedKode ? (
            <p className="text-[#6d675d]">
              Masukkan kode booking yang Anda terima setelah membuat reservasi.
            </p>
          ) : loadingBooking ? (
            <p className="text-[#6d675d]">Mencari data reservasi...</p>
          ) : !r ? (
            <p className="text-red-600 font-medium">
              Kode booking tidak ditemukan.
            </p>
          ) : (
            <>
              <ReservationDetailCard r={r} db={db} />

              <div className="bg-[#fffdf9] border border-[#e3d9c6] p-5 mt-4 shadow-sm text-sm">
                Pembayaran:{" "}
                {pay ? (
                  <>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getBadgeStyle(
                        pay.status
                      )}`}
                    >
                      {LBL[pay.status] || pay.status}
                    </span>{" "}
                    <span className="text-[#6d675d]">{pay.metode}</span>
                  </>
                ) : (
                  <span className="text-[#6d675d]">
                    {r.status === "dikonfirmasi"
                      ? `Menunggu pembayaran (${rp(r.total_harga)})`
                      : "Belum ada pembayaran"}
                  </span>
                )}
              </div>

              <div className="mt-5 flex gap-2 flex-wrap">
                {!pay &&
                  (r.status === "menunggu_pembayaran" ||
                    r.status === "dikonfirmasi") && (
                    <a
                      className="inline-block bg-[#b08a3e] text-[#1b1a17] px-6 py-3 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a]"
                      href={`#bayar/${r.kode_booking}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate("bayar", r.kode_booking);
                      }}
                    >
                      Bayar sekarang
                    </a>
                  )}

                {(r.status === "menunggu_pembayaran" ||
                  r.status === "dikonfirmasi") && (
                  <button
                    type="button"
                    onClick={() => onCancelBooking(r.kode_booking)}
                    className="bg-transparent text-[#b08a3e] border border-[#b08a3e] px-6 py-3 font-medium cursor-pointer transition hover:bg-[#b08a3e] hover:text-[#1b1a17]"
                  >
                    Batalkan pesanan
                  </button>
                )}

                {r.status === "check-out" && !sudahUlas && (
                  <a
                    className="inline-block bg-[#b08a3e] text-[#1b1a17] px-6 py-3 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a]"
                    href={`#ulasan/${r.kode_booking}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("ulasan", r.kode_booking);
                    }}
                  >
                    Tulis ulasan
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onOpenWa(r.kode_booking)}
                  className="bg-transparent text-[#b08a3e] border border-[#b08a3e] px-6 py-3 font-medium cursor-pointer transition hover:bg-[#b08a3e] hover:text-[#1b1a17]"
                >
                  Hubungi via WhatsApp
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}