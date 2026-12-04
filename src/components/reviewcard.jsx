import { getTipeKamarByReservasi } from "../data/hoteldata";
import { stars } from "../utils/format";

export default function ReviewCard({ review, db }) {
  const tamu = db.tamu.find((x) => x.id_tamu === review.id_tamu);
  const reservasi = db.reservasi.find(
    (x) => x.id_reservasi === review.id_reservasi
  );
  const tipe = reservasi ? getTipeKamarByReservasi(db, reservasi) : null;

  return (
    <blockquote className="bg-[#fffdf9] border border-[#e3d9c6] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg rv">
      <p
        className="text-[#b08a3e] tracking-widest text-lg"
        aria-label={`${review.rating} dari 5 bintang`}
      >
        {stars(review.rating)}
      </p>
      <p className="mt-3 text-stone-700">{review.komentar}</p>
      <p className="mt-4 text-xs text-[#6d675d]">
        {tamu ? tamu.nama : "Tamu"}
        {tipe ? `, Kamar ${tipe.nama_tipe}` : ""} · {review.tgl_ulasan}
      </p>
    </blockquote>
  );
}