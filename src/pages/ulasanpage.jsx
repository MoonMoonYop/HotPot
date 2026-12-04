import { useEffect, useState } from "react";
import ReviewCard from "../components/reviewcard";

export default function UlasanPage({ db, kode, onCreateReview }) {
  const [bookingCode, setBookingCode] = useState(kode || "");
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (kode) setBookingCode(kode);
  }, [kode]);

  const visibleReviews = db.ulasan
    .filter((u) => u.tampil)
    .slice()
    .reverse();

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanCode = bookingCode.trim().toUpperCase();
    const cleanComment = komentar.trim();
    const r = db.reservasi.find((x) => x.kode_booking === cleanCode);

    if (!r) {
      return setErr("Kode booking tidak ditemukan.");
    }
    if (r.status !== "check-out") {
      return setErr("Ulasan hanya dapat ditulis setelah Anda check-out.");
    }
    if (db.ulasan.some((u) => u.id_reservasi === r.id_reservasi)) {
      return setErr("Anda sudah menulis ulasan untuk pesanan ini.");
    }
    if (cleanComment.length < 5) {
      return setErr("Tulis komentar minimal beberapa kata.");
    }

    setErr("");
    onCreateReview({
      id_tamu: r.id_tamu,
      id_reservasi: r.id_reservasi,
      rating: Number(rating),
      komentar: cleanComment,
    });
    setBookingCode("");
    setKomentar("");
    setRating(5);
  };

  return (
    <section className="view on" id="v-ulasan">
      <div className="py-20 max-w-[1160px] mx-auto px-5 pt-32">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold">
          Ulasan
        </h1>
        <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />

        <div className="grid gap-10 lg:grid-cols-5">
          <form
            id="uf"
            onSubmit={handleSubmit}
            className="bg-[#fffdf9] border border-[#e3d9c6] p-7 lg:col-span-2 grid gap-4 shadow-sm"
            noValidate
          >
            <h2 className="font-serif text-3xl font-semibold">Tulis ulasan</h2>
            <p className="text-sm text-[#6d675d]">
              Ulasan dapat ditulis setelah check-out, memakai kode booking Anda.
            </p>

            <div>
              <label htmlFor="uk" className="text-sm font-normal block mb-1">
                Kode booking
              </label>
              <input
                id="uk"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value)}
                placeholder="HOS-XXXXXX"
                className="bg-[#f5efe4] border border-[#e3d9c6] p-3 w-full focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="ur" className="text-sm font-normal block mb-1">
                Rating
              </label>
              <select
                id="ur"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="bg-[#f5efe4] border border-[#e3d9c6] p-3 w-full focus:outline-none focus:border-[#b08a3e]"
              >
                <option value="5">★★★★★ – Sangat baik</option>
                <option value="4">★★★★ – Baik</option>
                <option value="3">★★★ – Cukup</option>
                <option value="2">★★ – Kurang</option>
                <option value="1">★ – Buruk</option>
              </select>
            </div>

            <div>
              <label htmlFor="ukm" className="text-sm font-normal block mb-1">
                Komentar
              </label>
              <textarea
                id="ukm"
                rows="4"
                value={komentar}
                onChange={(e) => setKomentar(e.target.value)}
                className="bg-[#f5efe4] border border-[#e3d9c6] p-3 w-full focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            {err && (
              <p
                id="uerr"
                className="text-sm text-red-600 font-medium"
                role="alert"
              >
                {err}
              </p>
            )}

            <button
              className="bg-[#b08a3e] text-[#1b1a17] py-3.5 px-6 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a]"
              type="submit"
            >
              Kirim ulasan
            </button>
          </form>

          <div className="lg:col-span-3 space-y-4" id="ulasan-list">
            {visibleReviews.length ? (
              visibleReviews.map((u) => (
                <ReviewCard key={u.id_ulasan} review={u} db={db} />
              ))
            ) : (
              <p className="text-[#6d675d]">Belum ada ulasan.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}