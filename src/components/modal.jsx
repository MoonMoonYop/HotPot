import { useEffect, useState } from "react";
import { rp, todayS } from "../utils/format";

export default function Modal({
  modalState,
  db,
  freeRooms,
  bookingDates,
  onClose,
  onPickRoom,
}) {
  const [dci, setDci] = useState(bookingDates.ci || "");
  const [dco, setDco] = useState(bookingDates.co || "");

  useEffect(() => {
    setDci(bookingDates.ci || "");
    setDco(bookingDates.co || "");
  }, [bookingDates.ci, bookingDates.co, modalState]);

  useEffect(() => {
    if (!modalState) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [modalState, onClose]);

  if (!modalState) return null;

  const roomType =
    modalState.type === "room"
      ? db.tipe_kamar.find((x) => x.id_tipe === modalState.idTipe)
      : null;

  const hasValidDates = dci && dco && dco > dci;
  const availableCount =
    roomType && hasValidDates
      ? freeRooms(db, roomType.id_tipe, dci, dco).length
      : null;

  return (
    <div
      id="ov"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-80 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-6 text-3xl text-white cursor-pointer z-50 hover:text-[#d6b36a]"
        aria-label="Tutup"
      >
        ×
      </button>

      <div id="ovc" className="relative max-w-full w-full flex justify-center">
        {modalState.type === "image" && (
          <img
            src={modalState.src}
            alt={modalState.alt || ""}
            className="max-h-[88vh] max-w-full object-contain"
          />
        )}

        {modalState.type === "room" && roomType && (
          <div className="bg-[#fffdf9] border border-[#e3d9c6] max-w-[880px] w-full max-h-[92vh] overflow-auto shadow-2xl relative">
            <div className="relative overflow-hidden bg-gradient-to-br from-stone-700 to-stone-900 text-white h-[280px]">
              <img
                src={roomType.foto}
                alt={roomType.nama_tipe}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => e.currentTarget.remove()}
              />
            </div>

            <div className="p-7">
              <h2 className="font-serif text-4xl font-semibold">
                Kamar {roomType.nama_tipe}
              </h2>
              <p className="text-stone-500 mt-1">
                {roomType.kapasitas} tamu · {roomType.jumlah_tempat_tidur}{" "}
                tempat tidur
              </p>
              <p className="mt-3 text-stone-700">{roomType.deskripsi}</p>
              <ul className="mt-3 space-y-1.5 list-disc pl-5 text-[#6d675d]">
                {roomType.fasilitas.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <p className="text-[#b08a3e] font-serif text-3xl font-semibold mt-4">
                {rp(roomType.harga_per_malam)} / malam
              </p>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div>
                  <label htmlFor="dci" className="text-sm block mb-1">
                    Check-in
                  </label>
                  <input
                    type="date"
                    id="dci"
                    min={todayS()}
                    value={dci}
                    onChange={(e) => setDci(e.target.value)}
                    className="bg-[#f5efe4] border border-[#e3d9c6] p-2.5 w-full"
                  />
                </div>
                <div>
                  <label htmlFor="dco" className="text-sm block mb-1">
                    Check-out
                  </label>
                  <input
                    type="date"
                    id="dco"
                    min={todayS()}
                    value={dco}
                    onChange={(e) => setDco(e.target.value)}
                    className="bg-[#f5efe4] border border-[#e3d9c6] p-2.5 w-full"
                  />
                </div>
              </div>

              <p id="dav" className="mt-2 text-sm text-[#6d675d]">
                {!hasValidDates
                  ? "Pilih tanggal check-in dan check-out untuk melihat ketersediaan."
                  : availableCount > 0
                    ? `Tersedia ${availableCount} kamar pada tanggal tersebut.`
                    : "Maaf, kamar penuh pada tanggal tersebut."}
              </p>

              <button
                type="button"
                onClick={() => onPickRoom(roomType.id_tipe, dci, dco)}
                className="bg-[#b08a3e] text-[#1b1a17] px-6 py-3 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a] mt-4"
              >
                Pesan kamar ini
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}