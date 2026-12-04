import { useEffect, useState } from "react";
import { getBadgeStyle, LBL } from "../utils/format";
import { ReservationDetailCard } from "./bayarpage";

export default function PesananPage({
  db,
  kode,
  onNavigate,
  onCancelBooking,
  onOpenWa,
}) {
  const [query, setQuery] = useState(kode || "");

  useEffect(() => {
    setQuery(kode || "");
  }, [kode]);

  const normalizedKode = (kode || "").trim().toUpperCase();
  const r = normalizedKode
    ? db.reservasi.find((x) => x.kode_booking === normalizedKode)
    : null;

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
                    Belum ada pembayaran
                  </span>
                )}
              </div>

              <div className="mt-5 flex gap-2 flex-wrap">
                {!pay && r.status === "menunggu_pembayaran" && (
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