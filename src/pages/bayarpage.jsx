import { useEffect, useState } from "react";
import { ENV } from "../config/env";
import { getTipeKamarByReservasi } from "../data/hoteldata";
import { fetchBookings } from "../services/api";
import { getBadgeStyle, LBL, nights, rp } from "../utils/format";

const METHODS = [
  "Transfer Bank (BCA 123 456 7890 a.n. Hotel on Spot)",
  "QRIS",
  "Kartu Kredit/Debit",
  "Bayar di Hotel (saat check-in)",
];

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
    status:
      item.status_reservasi === "cancelled"
        ? "dibatalkan"
        : item.status_reservasi || "menunggu_pembayaran",
    permintaan_khusus: item.catatan_khusus || "",
  };
}

function ReservationDetailCard({ r, db }) {
  const tamu =
    r._apiTamu || db.tamu.find((x) => x.id_tamu === r.id_tamu) || null;
  const tipe =
    getTipeKamarByReservasi(db, r) ||
    (r._apiTipeNama ? { nama_tipe: r._apiTipeNama } : null);
  const promo = db.promo.find((x) => x.id_promo === r.id_promo);
  const lay = db.pemakaian_layanan.filter(
    (x) => x.id_reservasi === r.id_reservasi
  );

  return (
    <div className="bg-[#fffdf9] border border-[#e3d9c6] p-6 shadow-sm">
      <div className="flex justify-between flex-wrap gap-2 items-center">
        <p className="font-serif text-3xl font-semibold">{r.kode_booking}</p>
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getBadgeStyle(
            r.status
          )}`}
        >
          {LBL[r.status] || r.status}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 mt-4 text-[0.95rem]">
        <p>
          <span className="text-[#6d675d]">Tamu:</span>{" "}
          <strong className="font-medium">{tamu?.nama || "-"}</strong>
        </p>
        <p>
          <span className="text-[#6d675d]">Telepon:</span> {tamu?.no_hp || "-"}
        </p>
        <p>
          <span className="text-[#6d675d]">Kamar:</span>{" "}
          {tipe?.nama_tipe || "-"}
        </p>
        <p>
          <span className="text-[#6d675d]">Jumlah tamu:</span> {r.jumlah_tamu}
        </p>
        <p>
          <span className="text-[#6d675d]">Check-in:</span> {r.tgl_checkin}{" "}
          (mulai {ENV.jamCheckin})
        </p>
        <p>
          <span className="text-[#6d675d]">Check-out:</span> {r.tgl_checkout}{" "}
          (maks. {ENV.jamCheckout})
        </p>
        <p>
          <span className="text-[#6d675d]">Lama menginap:</span>{" "}
          {nights(r.tgl_checkin, r.tgl_checkout)} malam
        </p>
        {promo && (
          <p>
            <span className="text-[#6d675d]">Promo:</span> {promo.kode} (−
            {promo.potongan}%)
          </p>
        )}
        {r.permintaan_khusus && (
          <p className="sm:col-span-2">
            <span className="text-[#6d675d]">Permintaan khusus:</span>{" "}
            {r.permintaan_khusus}
          </p>
        )}
      </div>

      {lay.length > 0 && (
        <div className="mt-4 text-sm text-[#6d675d] border-t border-[#e3d9c6] pt-3">
          Layanan tambahan:{" "}
          {lay
            .map((item) => {
              const found = db.layanan_tambahan.find(
                (x) => x.id_layanan === item.id_layanan
              );
              return `${found?.nama || "Layanan"} ×${item.jumlah}`;
            })
            .join(", ")}
        </div>
      )}

      <p className="text-[#b08a3e] font-serif text-3xl font-semibold mt-5 pt-3 border-t border-[#e3d9c6]">
        Total {rp(r.total_harga)}
      </p>
    </div>
  );
}

export { ReservationDetailCard };

export default function BayarPage({
  db,
  kode,
  onNavigate,
  onSubmitPayment,
  onOpenWa,
}) {
  const [metode, setMetode] = useState(METHODS[0]);
  const [apiBooking, setApiBooking] = useState(null);
  const [loadingBooking, setLoadingBooking] = useState(false);

  const cleanKode = (kode || "").trim().toUpperCase();
  const localBooking = db.reservasi.find(
    (x) => String(x.kode_booking || "").toUpperCase() === cleanKode
  );

  useEffect(() => {
    if (!cleanKode || localBooking) {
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
            String(item.kode_booking || "").toUpperCase() === cleanKode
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
  }, [cleanKode, localBooking, db]);

  const r = localBooking || apiBooking;

  if (!r) {
    return (
      <section className="view on" id="v-bayar">
        <div className="py-20 max-w-[880px] mx-auto px-5 pt-32">
          <h1 className="font-serif text-4xl md:text-5xl font-semibold">
            Pembayaran
          </h1>
          <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
          <div id="bayar-box">
            {loadingBooking ? (
              <p className="text-[#6d675d]">Memuat data reservasi...</p>
            ) : (
              <p className="text-[#6d675d]">
                Reservasi tidak ditemukan.{" "}
                <a
                  className="text-[#b08a3e] font-medium hover:underline"
                  href="#pesanan"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("pesanan");
                  }}
                >
                  Cek pesanan
                </a>{" "}
                dengan kode booking Anda.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  const pay = db.pembayaran
    .filter(
      (p) =>
        p.id_reservasi === r.id_reservasi &&
        p.status !== "ditolak" &&
        p.status !== "dibatalkan"
    )
    .pop();

  return (
    <section className="view on" id="v-bayar">
      <div className="py-20 max-w-[880px] mx-auto px-5 pt-32">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold">
          Pembayaran
        </h1>
        <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />

        <div id="bayar-box">
          <ReservationDetailCard r={r} db={db} />

          <div className="mt-6">
            {r.status === "dibatalkan" ? (
              <p className="text-[#6d675d]">
                Reservasi ini sudah dibatalkan.
              </p>
            ) : pay ? (
              <div className="bg-[#fffdf9] border border-[#e3d9c6] p-6 shadow-sm">
                <p>
                  Status pembayaran:{" "}
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getBadgeStyle(
                      pay.status
                    )}`}
                  >
                    {LBL[pay.status] || pay.status}
                  </span>
                </p>
                <p className="text-[#6d675d] mt-2 text-sm">
                  Metode: {pay.metode} · {rp(pay.jumlah)}.
                  {pay.status === "menunggu_verifikasi"
                    ? " Staf hotel akan memverifikasi pembayaran Anda."
                    : ""}
                </p>
                <div className="mt-4 flex gap-2 flex-wrap">
                  <a
                    className="inline-block bg-[#b08a3e] text-[#1b1a17] px-6 py-3 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a]"
                    href={`#pesanan/${r.kode_booking}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("pesanan", r.kode_booking);
                    }}
                  >
                    Lihat konfirmasi
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenWa(r.kode_booking)}
                    className="bg-transparent text-[#b08a3e] border border-[#b08a3e] px-6 py-3 font-medium cursor-pointer transition hover:bg-[#b08a3e] hover:text-[#1b1a17]"
                  >
                    Konfirmasi via WhatsApp
                  </button>
                </div>
              </div>
            ) : (
              <form
                id="pf"
                onSubmit={(e) => {
                  e.preventDefault();
                  onSubmitPayment(r.kode_booking, metode);
                }}
                className="bg-[#fffdf9] border border-[#e3d9c6] p-6 grid gap-4 shadow-sm"
              >
                <p className="font-serif text-2xl font-semibold">
                  Pilih metode pembayaran
                </p>
                {METHODS.map((m) => (
                  <label
                    key={m}
                    className="flex gap-3 items-center bg-[#f5efe4] border border-[#e3d9c6] p-3 cursor-pointer hover:border-[#b08a3e] transition"
                  >
                    <input
                      type="radio"
                      name="mt"
                      value={m}
                      checked={metode === m}
                      onChange={(e) => setMetode(e.target.value)}
                      className="w-auto"
                    />
                    {m}
                  </label>
                ))}
                <button
                  className="bg-[#b08a3e] text-[#1b1a17] px-6 py-3.5 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a]"
                  type="submit"
                >
                  Konfirmasi pembayaran {rp(r.total_harga)}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}