import { useEffect, useState } from "react";
import { fetchRoomTypes, fetchAvailableRooms } from "../services/api";

export default function RoomAvailability({ onSelectRoom }) {
  const [roomTypes, setRoomTypes] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRoomTypes()
      .then((res) => setRoomTypes(res.data || []))
      .catch((err) => setError(err.message));
  }, []);

  async function handleCekKetersediaan(e) {
    e.preventDefault();
    if (!checkin || !checkout) return;

    setLoading(true);
    setError("");
    try {
      const res = await fetchAvailableRooms(checkin, checkout);
      setAvailableRooms(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-6">
      <form onSubmit={handleCekKetersediaan} className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-sm font-medium mb-1">Check-in</label>
          <input
            type="date"
            value={checkin}
            onChange={(e) => setCheckin(e.target.value)}
            required
            className="border rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Check-out</label>
          <input
            type="date"
            value={checkout}
            onChange={(e) => setCheckout(e.target.value)}
            required
            className="border rounded px-3 py-2"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
        >
          {loading ? "Mengecek..." : "Cek Kamar Tersedia"}
        </button>
      </form>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div>
        <h3 className="font-semibold mb-2">Tipe Kamar ({roomTypes.length})</h3>
        {roomTypes.length === 0 ? (
          <p className="text-sm text-gray-500">Belum ada data tipe kamar di database.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {roomTypes.map((tipe) => (
              <div key={tipe.id_tipe} className="border rounded p-4">
                <h4 className="font-bold">{tipe.nama_tipe}</h4>
                <p className="text-sm text-gray-600">
                  Rp{Number(tipe.harga_per_malam).toLocaleString("id-ID")} / malam
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {availableRooms.length > 0 && (
        <div>
          <h3 className="font-semibold mb-2">Unit Kamar Tersedia ({availableRooms.length})</h3>
          <div className="grid gap-3 md:grid-cols-3">
            {availableRooms.map((kamar) => (
              <div key={kamar.id_kamar} className="border rounded p-3 flex justify-between items-center">
                <div>
                  <p className="font-medium">Kamar {kamar.nomor_kamar}</p>
                  <p className="text-xs text-gray-500">{kamar.nama_tipe}</p>
                </div>
                {onSelectRoom && (
                  <button
                    type="button"
                    onClick={() => onSelectRoom(kamar, { checkin, checkout })}
                    className="text-sm px-3 py-1 bg-emerald-600 text-white rounded"
                  >
                    Pilih
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}