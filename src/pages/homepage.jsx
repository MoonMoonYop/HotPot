import { useEffect, useState } from "react";
import { ICON, IMG } from "../data/staticdata";
import { todayS } from "../utils/format";
import ReviewCard from "../components/reviewcard";
import RoomCard from "../components/roomcard";
import { fetchRoomTypes } from "../services/api";

export default function HomePage({
  db,
  onNavigate,
  onQuickCheck,
  onDetailRoom,
  onPickRoom,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [qin, setQin] = useState("");
  const [qout, setQout] = useState("");
  const [qg, setQg] = useState(2);
  const [apiRoomTypes, setApiRoomTypes] = useState([]);

useEffect(() => {
  let active = true;
  fetchRoomTypes()
    .then((res) => {
      if (active && Array.isArray(res.data) && res.data.length > 0) {
        setApiRoomTypes(res.data);
      }
    })
    .catch(() => {
      // Tetap gunakan db.tipe_kamar lokal jika API belum siap/kosong
    });

  return () => {
    active = false;
  };
}, []);

const roomTypes = apiRoomTypes.length > 0 ? apiRoomTypes : db.tipe_kamar;

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % IMG.hero.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const visibleReviews = db.ulasan
    .filter((u) => u.tampil)
    .slice(-3)
    .reverse();

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    onQuickCheck({ ci: qin, co: qout, jumlah: Number(qg) || 2 });
  };

  return (
    <section className="view on" id="v-home">
      <div className="relative min-h-screen flex items-end text-white overflow-hidden bg-[#2b2418]">
        <div id="slides" className="absolute inset-0">
          {IMG.hero.map((src, i) => (
            <div
              key={src}
              className={`slide absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
                i === slideIndex ? "opacity-100" : "opacity-0"
              }`}
              style={{ backgroundImage: `url('${src}')` }}
            />
          ))}
        </div>

        <div className="max-w-[1160px] mx-auto px-5 w-full relative z-10 pb-28 pt-32">
          <p className="mb-4 tracking-wide text-[#d6b36a] font-medium">
            Bintang lima di jantung kota
          </p>
          <h1 className="font-serif text-4xl md:text-7xl font-bold max-w-4xl leading-tight">
            Hotel on Spot – Pengalaman Menginap Tak Terlupakan di Pusat Kota
          </h1>
          <p className="mt-6 max-w-xl text-lg text-stone-200">
            Penawaran eksklusif dan kenyamanan kelas dunia, untuk liburan maupun
            perjalanan bisnis.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a
              className="inline-block bg-[#b08a3e] text-[#1b1a17] px-7 py-3.5 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a] hover:-translate-y-0.5 shadow-md"
              href="#booking"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("booking");
              }}
            >
              Pesan kamar
            </a>
            <a
              className="inline-block bg-transparent text-white border border-white px-7 py-3.5 font-medium cursor-pointer transition hover:bg-white hover:text-[#1b1a17]"
              href="#fasilitas"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("fasilitas");
              }}
            >
              Lihat fasilitas
            </a>
          </div>
        </div>

        <div
          id="dots"
          className="absolute z-20 right-6 bottom-28 flex gap-2"
        >
          {IMG.hero.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSlideIndex(i)}
              className={`w-7 h-0.5 border-0 cursor-pointer ${
                i === slideIndex ? "bg-[#d6b36a]" : "bg-white/40"
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="max-w-[1160px] mx-auto px-5 relative z-25 -mt-12">
        <form
          id="quick"
          onSubmit={handleQuickSubmit}
          className="bg-[#fffdf9] border border-[#e3d9c6] p-6 grid gap-4 md:grid-cols-4 items-end shadow-2xl"
        >
          <div>
            <label
              htmlFor="qin"
              className="text-sm font-normal block mb-1 text-[#2b2a28]"
            >
              Check-in
            </label>
            <input
              type="date"
              id="qin"
              min={todayS()}
              value={qin}
              onChange={(e) => setQin(e.target.value)}
              className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 text-[#2b2a28] focus:outline-none focus:border-[#b08a3e] focus:ring-2 focus:ring-[#b08a3e]/20"
            />
          </div>
          <div>
            <label
              htmlFor="qout"
              className="text-sm font-normal block mb-1 text-[#2b2a28]"
            >
              Check-out
            </label>
            <input
              type="date"
              id="qout"
              min={todayS()}
              value={qout}
              onChange={(e) => setQout(e.target.value)}
              className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 text-[#2b2a28] focus:outline-none focus:border-[#b08a3e] focus:ring-2 focus:ring-[#b08a3e]/20"
            />
          </div>
          <div>
            <label
              htmlFor="qg"
              className="text-sm font-normal block mb-1 text-[#2b2a28]"
            >
              Jumlah tamu
            </label>
            <input
              type="number"
              id="qg"
              min="1"
              max="6"
              value={qg}
              onChange={(e) => setQg(e.target.value)}
              className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 text-[#2b2a28] focus:outline-none focus:border-[#b08a3e] focus:ring-2 focus:ring-[#b08a3e]/20"
            />
          </div>
          <button
            className="bg-[#b08a3e] text-[#1b1a17] p-3 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a] h-[50px] shadow-sm"
            type="submit"
          >
            Cek ketersediaan
          </button>
        </form>
      </div>

      <div className="py-20 max-w-[1160px] mx-auto px-5">
        <h2 className="font-serif text-3xl md:text-5xl font-semibold">
          Pilihan kamar
        </h2>
        <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
        <div className="grid gap-7 md:grid-cols-3" id="room-prev">
          {roomTypes.map((t) => (
            <RoomCard
              key={t.id_tipe}
              roomType={t}
              full={false}
              onDetail={onDetailRoom}
              onPick={onPickRoom}
            />
          ))}
        </div>
      </div>

      <div className="py-20 bg-[#fffdf9] border-y border-[#e3d9c6]">
        <div className="max-w-[1160px] mx-auto px-5">
          <h2 className="font-serif text-3xl md:text-5xl font-semibold">
            Fasilitas unggulan
          </h2>
          <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="fac-prev">
            {db.fasilitas.slice(0, 8).map((f) => (
              <a
                key={f.id_fasilitas}
                href="#fasilitas"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("fasilitas");
                }}
                className="bg-[#fffdf9] border border-[#e3d9c6] p-7 text-center cursor-pointer transition duration-300 hover:bg-[#23211e] hover:text-white hover:-translate-y-1 group rv"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-10 h-10 mx-auto mb-3 stroke-[#b08a3e] fill-none stroke-[1.3]"
                >
                  <path d={ICON[f.kunci] || ICON.meeting} />
                </svg>
                <p className="font-serif text-2xl font-semibold">{f.nama}</p>
                <p className="text-xs text-[#6d675d] group-hover:text-stone-300 mt-1">
                  {f.jam_operasional}
                </p>
              </a>
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-[#6d675d]">
            Tamu dilayani dengan ramah dan aman. Security siap membantu dan
            menjaga keamanan selama menginap, sementara resepsionis siap membantu
            bila ada kendala di kamar maupun di area hotel.
          </p>
        </div>
      </div>

      <div className="py-20 max-w-[1160px] mx-auto px-5">
        <h2 className="font-serif text-3xl md:text-5xl font-semibold">
          Ulasan terbaru
        </h2>
        <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
        <div className="grid gap-6 md:grid-cols-3" id="reviews">
          {visibleReviews.length ? (
            visibleReviews.map((u) => (
              <ReviewCard key={u.id_ulasan} review={u} db={db} />
            ))
          ) : (
            <p className="text-[#6d675d]">Belum ada ulasan.</p>
          )}
        </div>
        <a
          className="inline-block bg-transparent text-[#b08a3e] border border-[#b08a3e] px-7 py-3 font-medium cursor-pointer transition hover:bg-[#b08a3e] hover:text-[#1b1a17] mt-8"
          href="#ulasan"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("ulasan");
          }}
        >
          Tulis ulasan
        </a>
      </div>

      <div className="pb-20 max-w-[1160px] mx-auto px-5 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl md:text-5xl font-semibold">
            Lokasi
          </h2>
          <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
          <p className="text-stone-700">Jl. MH Thamrin No. 1, Jakarta Pusat</p>
          <div className="bg-[#fffdf9] border border-[#e3d9c6] p-6 mt-5 space-y-3 shadow-sm">
            <p className="font-serif text-2xl font-semibold">Petunjuk arah</p>
            <p className="text-stone-700">
              <b className="font-medium">Dari Bandara Soekarno-Hatta:</b> Kereta
              Bandara ke Stasiun BNI City (±55 menit), lanjut taksi atau jalan
              kaki sekitar 10 menit. Dengan mobil via tol dalam kota sekitar
              45–60 menit.
            </p>
            <p className="text-stone-700">
              <b className="font-medium">Dari Stasiun Gambir:</b> sekitar 15
              menit dengan taksi online.
            </p>
            <p className="text-stone-700">
              <b className="font-medium">Dari MRT:</b> turun di Stasiun
              Bundaran HI, lalu berjalan kaki beberapa menit.
            </p>
          </div>
        </div>
        <div>
          <div className="relative overflow-hidden bg-stone-900 h-[440px] border border-[#e3d9c6]">
            <iframe
              title="Peta Hotel on Spot"
              className="w-full h-full border-0 filter grayscale contrast-125 opacity-90"
              loading="lazy"
              src="https://www.google.com/maps?q=Jl.+MH+Thamrin+No.+1,+Jakarta+Pusat&output=embed"
            />
          </div>
          <a
            className="inline-block bg-transparent text-[#b08a3e] border border-[#b08a3e] px-6 py-3 font-medium cursor-pointer transition hover:bg-[#b08a3e] hover:text-[#1b1a17] mt-4"
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.google.com/maps/search/?api=1&query=Jl.+MH+Thamrin+No.+1+Jakarta+Pusat"
          >
            Buka di Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}