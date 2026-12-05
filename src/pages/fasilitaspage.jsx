import { FASILITAS, IMG } from "../data/staticdata";
import { rp } from "../utils/format";

const LAYANAN_DEFAULT = [
  { id_layanan: 1, nama_layanan: "Antar-Jemput Bandara", harga: 150000 },
  { id_layanan: 2, nama_layanan: "Laundry & Setrika", harga: 50000 },
  { id_layanan: 3, nama_layanan: "Extra Bed", harga: 175000 },
];

export default function FasilitasPage({ db }) {
  const fasilitasList =
    Array.isArray(db?.fasilitas) && db.fasilitas.length > 0
      ? db.fasilitas
      : FASILITAS;

  const layananList =
    Array.isArray(db?.layanan_tambahan) && db.layanan_tambahan.length > 0
      ? db.layanan_tambahan
      : LAYANAN_DEFAULT;

  return (
    <section className="view on" id="v-fasilitas">
      <div className="relative overflow-hidden bg-stone-900 h-[340px] flex items-center justify-center text-white">
        <img
          id="fh"
          src={IMG.pool}
          alt="Fasilitas Hotel on Spot"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="max-w-[1160px] mx-auto px-5 absolute z-20 bottom-10 left-0 right-0 w-full">
          <h1 className="font-serif text-4xl md:text-5xl font-bold">
            Fasilitas
          </h1>
          <p className="mt-2 text-stone-200">
            Lounge, bar, kolam renang, dan lainnya, lengkap dengan jam
            operasional.
          </p>
        </div>
      </div>

      <div className="py-20 max-w-[1160px] mx-auto px-5 space-y-20" id="fac-list">
        {fasilitasList.map((f, i) => (
          <article
            key={f.id_fasilitas ?? i}
            className="grid gap-8 md:grid-cols-2 items-center"
          >
            <div className={i % 2 ? "md:order-2" : ""}>
              <div
                className="relative overflow-hidden bg-gradient-to-br from-stone-700 to-stone-900 text-white"
                style={{ height: 340 }}
              >
                <img
                  src={IMG[f.kunci] || IMG.pool}
                  alt={f.nama || "Fasilitas"}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition duration-700 hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = IMG.pool;
                  }}
                />
                <span className="absolute z-20 left-4 bottom-3 text-xs tracking-wider bg-black/40 px-2 py-1 backdrop-blur-sm">
                  {f.nama}
                </span>
              </div>
            </div>
            <div>
              <h2 className="font-serif text-4xl font-semibold">{f.nama}</h2>
              <div className="w-14 h-0.5 bg-[#b08a3e] my-4" />
              <p className="text-stone-700">{f.deskripsi}</p>
              <p className="text-[#b08a3e] font-medium mt-3">
                Jam operasional: {f.jam_operasional}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="max-w-[1160px] mx-auto px-5 pb-20">
        <h2 className="font-serif text-3xl font-semibold">
          Layanan tambahan
        </h2>
        <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
        <div className="grid gap-4 md:grid-cols-3" id="lay-list">
          {layananList.map((l, idx) => (
            <div
              key={l.id_layanan ?? idx}
              className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm"
            >
              <p className="font-serif text-2xl font-semibold">
                {l.nama_layanan || l.nama}
              </p>
              <p className="text-[#b08a3e] font-medium mt-1">{rp(l.harga)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}