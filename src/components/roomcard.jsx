import { rp } from "../utils/format";

export default function RoomCard({ roomType, full, onDetail, onPick }) {
  const caption = `${roomType.kapasitas_dewasa || roomType.kapasitas || 2} tamu`;

  // Pengaman agar tidak crash jika fasilitas bukan string / bernilai null
  let fasilitasArray = [];
  if (Array.isArray(roomType.fasilitas)) {
    fasilitasArray = roomType.fasilitas;
  } else if (typeof roomType.fasilitas === "string") {
    fasilitasArray = roomType.fasilitas.split(",");
  }

  return (
    <article className="bg-[#fffdf9] border border-[#e3d9c6] flex flex-col transition duration-300 hover:-translate-y-1.5 hover:shadow-xl rv">
      <div
        className="relative overflow-hidden bg-gradient-to-br from-stone-700 to-stone-900 text-white"
        style={{ height: full ? 230 : 220 }}
      >
        <img
          src={roomType.foto_url || roomType.foto}
          alt={caption}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition duration-700 hover:scale-105"
          onError={(e) => e.currentTarget.remove()}
        />
        <span className="absolute z-20 left-4 bottom-3 text-xs tracking-wider bg-black/40 px-2 py-1 backdrop-blur-sm">
          {caption}
        </span>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-serif text-3xl font-semibold">
          Kamar {roomType.nama_tipe}
        </h3>

        {full ? (
          <ul className="mt-3 space-y-1.5 list-disc pl-5 flex-1 text-[#6d675d]">
            {fasilitasArray.map((item, index) => (
              <li key={index}>{typeof item === 'string' ? item.trim() : item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-[#6d675d] mt-2 text-sm flex-1">
            {roomType.deskripsi}
          </p>
        )}

        <p className="text-[#b08a3e] font-serif text-3xl font-semibold mt-4">
          {rp(roomType.harga_per_malam)}{" "}
          <span className="text-sm font-normal text-stone-500 font-sans">
            / malam
          </span>
        </p>

        <div className="mt-4 flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onDetail(roomType.id_tipe)}
            className="bg-transparent text-[#b08a3e] border border-[#b08a3e] px-5 py-2.5 font-medium cursor-pointer transition hover:bg-[#b08a3e] hover:text-[#1b1a17] text-sm"
          >
            Detail
          </button>
          <button
            type="button"
            onClick={() => onPick(roomType.id_tipe)}
            className="bg-[#b08a3e] text-[#1b1a17] px-5 py-2.5 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a] text-sm"
          >
            Pesan
          </button>
        </div>
      </div>
    </article>
  );
}