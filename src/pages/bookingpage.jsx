import { useEffect, useRef, useState } from "react";
import { ENV } from "../config/env";
import { freeRooms, promoValid } from "../data/hoteldata";
import { nights, rp, todayS } from "../utils/format";
import RoomCard from "../components/roomcard";
import { fetchAvailableRooms, fetchRoomTypes } from "../services/api";

export default function BookingPage({
  db,
  selectedRoomTypeId,
  initialDates,
  onDetailRoom,
  onSelectRoomType,
  onCreateBooking,
}) {
  const formRef = useRef(null);

  const [ci, setCi] = useState(initialDates.ci || "");
  const [co, setCo] = useState(initialDates.co || "");
  const [idTipe, setIdTipe] = useState(
    selectedRoomTypeId || db.tipe_kamar[0]?.id_tipe || 1
  );
  const [jumlah, setJumlah] = useState(initialDates.jumlah || 2);
  const [nama, setNama] = useState("");
  const [hp, setHp] = useState("");
  const [email, setEmail] = useState("");
  const [ident, setIdent] = useState("");
  const [alamat, setAlamat] = useState("");
  const [promo, setPromo] = useState("");
  const [req, setReq] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [apiRoomTypes, setApiRoomTypes] = useState([]);
  const [apiAvailableRooms, setApiAvailableRooms] = useState(null);
  const [checkingRooms, setCheckingRooms] = useState(false);

  useEffect(() => {
    if (initialDates.ci) setCi(initialDates.ci);
    if (initialDates.co) setCo(initialDates.co);
    if (initialDates.jumlah) setJumlah(initialDates.jumlah);
  }, [initialDates]);

  useEffect(() => {
    if (selectedRoomTypeId) {
      setIdTipe(Number(selectedRoomTypeId));
    }
  }, [selectedRoomTypeId]);

  useEffect(() => {
    let active = true;
    fetchRoomTypes()
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setApiRoomTypes(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ci || !co || co <= ci) {
      setApiAvailableRooms(null);
      return;
    }

    let active = true;
    setCheckingRooms(true);

    fetchAvailableRooms(ci, co)
      .then((res) => {
        if (!active) return;
        setApiAvailableRooms(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setApiAvailableRooms(null);
      })
      .finally(() => {
        if (active) setCheckingRooms(false);
      });

    return () => {
      active = false;
    };
  }, [ci, co]);

  const roomTypes = apiRoomTypes.length > 0 ? apiRoomTypes : db.tipe_kamar;
  const activeRoomType = roomTypes.find(
    (x) => x.id_tipe === Number(idTipe)
  );
  const hasValidDates = Boolean(ci && co && co > ci);
  const nightCount = hasValidDates ? nights(ci, co) : 0;

  const freeCount =
    activeRoomType && hasValidDates
      ? apiAvailableRooms && apiAvailableRooms.length > 0
        ? apiAvailableRooms.filter(
            (r) => Number(r.id_tipe) === Number(activeRoomType.id_tipe)
          ).length
        : freeRooms(db, activeRoomType.id_tipe, ci, co).length
      : 0;

  const cleanPromo = promo.trim();
  const validPromo = cleanPromo ? promoValid(db, cleanPromo) : null;
  const subtotal = activeRoomType
    ? activeRoomType.harga_per_malam * nightCount
    : 0;
  const totalEstimasi = Math.round(
    (subtotal * (100 - (validPromo ? validPromo.potongan : 0))) / 100
  );

  const handlePickFromCard = (roomId) => {
    setIdTipe(Number(roomId));
    onSelectRoomType(Number(roomId));
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanHp = hp.replace(/[\s-]/g, "");

    if (!hasValidDates) {
      return setErr(
        "Isi tanggal check-in dan check-out (check-out harus setelah check-in)."
      );
    }
    if (ci < todayS()) {
      return setErr("Tanggal check-in tidak boleh sebelum hari ini.");
    }
    if (nama.trim().length < 3) {
      return setErr("Isi nama lengkap tamu.");
    }
    if (!/^(\+62|62|0)8\d{7,12}$/.test(cleanHp)) {
      return setErr("Nomor telepon tidak valid. Contoh: 081234567890.");
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return setErr("Isi email yang valid.");
    }
    if (
      activeRoomType &&
      (Number(jumlah) < 1 || Number(jumlah) > activeRoomType.kapasitas)
    ) {
      return setErr(
        `Kapasitas kamar ${activeRoomType.nama_tipe} maksimal ${activeRoomType.kapasitas} tamu.`
      );
    }
    if (cleanPromo && !validPromo) {
      return setErr("Kode promo tidak berlaku.");
    }

    setErr("");
    setSubmitting(true);
    try {
      const result = await onCreateBooking({
        nama: nama.trim(),
        hp: cleanHp,
        email: email.trim(),
        alamat: alamat.trim(),
        ident: ident.trim(),
        id_tipe: Number(idTipe),
        ci,
        co,
        jumlah: Number(jumlah),
        req: req.trim(),
        promo: cleanPromo,
      });

      if (result?.err) {
        return setErr(result.err);
      }

      setNama("");
      setHp("");
      setEmail("");
      setIdent("");
      setAlamat("");
      setPromo("");
      setReq("");
      setJumlah(2);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="view on" id="v-booking">
      <div className="py-20 max-w-[1160px] mx-auto px-5 pt-32">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold">
          Booking / Kamar
        </h1>
        <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
        <p className="mb-10 max-w-2xl text-[#6d675d]">
          Check-in mulai pukul{" "}
          <span className="ci-t font-semibold">{ENV.jamCheckin}</span>,
          check-out paling lambat pukul{" "}
          <span className="co-t font-semibold">{ENV.jamCheckout}</span>.
        </p>

        <div className="grid gap-7 lg:grid-cols-3" id="rooms">
          {roomTypes.map((t) => (
            <RoomCard
              key={t.id_tipe}
              roomType={t}
              full={true}
              onDetail={onDetailRoom}
              onPick={handlePickFromCard}
            />
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-5 mt-20" id="form-area">
          <form
            id="bf"
            ref={formRef}
            onSubmit={handleSubmit}
            className="bg-[#fffdf9] border border-[#e3d9c6] p-7 lg:col-span-3 grid gap-4 md:grid-cols-2 shadow-sm"
            noValidate
          >
            <h2 className="font-serif text-3xl font-semibold md:col-span-2">
              Form reservasi
            </h2>

            <div>
              <label htmlFor="ci" className="text-sm font-normal block mb-1">
                Tanggal check-in
              </label>
              <input
                type="date"
                id="ci"
                min={todayS()}
                value={ci}
                onChange={(e) => setCi(e.target.value)}
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="co" className="text-sm font-normal block mb-1">
                Tanggal check-out
              </label>
              <input
                type="date"
                id="co"
                min={todayS()}
                value={co}
                onChange={(e) => setCo(e.target.value)}
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="rt" className="text-sm font-normal block mb-1">
                Tipe kamar
              </label>
              <select
                id="rt"
                value={idTipe}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIdTipe(val);
                  onSelectRoomType(val);
                }}
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              >
                {roomTypes.map((t) => (
                  <option key={t.id_tipe} value={t.id_tipe}>
                    {t.nama_tipe} – {rp(t.harga_per_malam)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gs" className="text-sm font-normal block mb-1">
                Jumlah tamu
              </label>
              <input
                type="number"
                id="gs"
                min="1"
                max="6"
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="nm" className="text-sm font-normal block mb-1">
                Nama lengkap tamu
              </label>
              <input
                id="nm"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                autoComplete="name"
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="hp" className="text-sm font-normal block mb-1">
                No. telepon / WhatsApp
              </label>
              <input
                id="hp"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={hp}
                onChange={(e) => setHp(e.target.value)}
                autoComplete="tel"
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="em" className="text-sm font-normal block mb-1">
                Email
              </label>
              <input
                id="em"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="idn" className="text-sm font-normal block mb-1">
                No. identitas KTP/paspor (opsional)
              </label>
              <input
                id="idn"
                inputMode="numeric"
                value={ident}
                onChange={(e) => setIdent(e.target.value)}
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="al" className="text-sm font-normal block mb-1">
                Alamat (opsional)
              </label>
              <input
                id="al"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                autoComplete="street-address"
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="pr" className="text-sm font-normal block mb-1">
                Kode promo (opsional)
              </label>
              <input
                id="pr"
                placeholder="SPOT10 / LIBURAN15"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            <div>
              <label htmlFor="rq" className="text-sm font-normal block mb-1">
                Permintaan khusus (opsional)
              </label>
              <input
                id="rq"
                value={req}
                onChange={(e) => setReq(e.target.value)}
                className="w-full bg-[#f5efe4] border border-[#e3d9c6] p-3 focus:outline-none focus:border-[#b08a3e]"
              />
            </div>

            {err && (
              <p
                id="err"
                className="md:col-span-2 text-sm text-red-600 font-medium"
                role="alert"
              >
                {err}
              </p>
            )}

            <button
              disabled={submitting}
              className="bg-[#b08a3e] text-[#1b1a17] py-3.5 px-6 font-medium border border-[#b08a3e] cursor-pointer transition hover:bg-[#d6b36a] md:col-span-2 shadow-sm disabled:opacity-60"
              type="submit"
            >
              {submitting
                ? "Memproses reservasi..."
                : "Buat reservasi & lanjut ke pembayaran"}
            </button>
          </form>

          <aside className="lg:col-span-2 space-y-5">
            <div className="bg-[#fffdf9] border border-[#e3d9c6] p-6 shadow-sm">
              <p className="font-serif text-2xl font-semibold mb-2">
                Ringkasan
              </p>
              <div id="sum" className="text-[#6d675d]">
                {!activeRoomType || !hasValidDates ? (
                  "Pilih tanggal dan tipe kamar untuk melihat ketersediaan dan estimasi biaya."
                ) : (
                  <>
                    <p>
                      {activeRoomType.nama_tipe} × {nightCount} malam
                    </p>
                    <p>Subtotal: {rp(subtotal)}</p>
                    {validPromo ? (
                      <p className="text-[#b08a3e] font-medium">
                        Promo {validPromo.kode}: −{validPromo.potongan}%
                      </p>
                    ) : (
                      cleanPromo && (
                        <p className="text-red-600">
                          Kode promo tidak berlaku.
                        </p>
                      )
                    )}
                    <p className="font-serif text-3xl font-semibold mt-2 text-[#2b2a28]">
                      {rp(totalEstimasi)}
                    </p>
                    <p
                      className="mt-2 text-sm font-medium"
                      style={{
                        color: checkingRooms
                          ? "#6d675d"
                          : freeCount
                            ? "#15803d"
                            : "#dc2626",
                      }}
                    >
                      {checkingRooms
                        ? "Mengecek ketersediaan kamar..."
                        : freeCount
                          ? `Tersedia ${freeCount} kamar`
                          : "Kamar penuh pada tanggal ini"}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="bg-[#fffdf9] border border-[#e3d9c6] p-6 shadow-sm">
              <p className="font-serif text-2xl font-semibold mb-2">
                Kebijakan pembatalan
              </p>
              <p className="text-[#6d675d]">
                Pembatalan gratis hingga 48 jam sebelum check-in; setelahnya
                dikenakan biaya satu malam. Dana yang sudah dibayarkan
                dikembalikan melalui metode pembayaran semula dalam 3–7 hari
                kerja.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}