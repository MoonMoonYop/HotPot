import { useCallback, useEffect, useRef, useState } from "react";
import { ENV } from "./config/env";
import {
  buatReservasiBaru,
  freeRooms,
  getTipeKamarByReservasi,
  loadHotelDB,
  saveHotelDB,
} from "./data/hoteldata";
import { PAGES } from "./data/staticdata";
import {
  createBooking,
  fetchBookings,
  updateBookingStatus,
} from "./services/api";
import Footer from "./components/footer";
import Modal from "./components/modal";
import Navbar from "./components/navbar";
import Toast from "./components/toast";
import AdminPage from "./pages/adminpage";
import BayarPage from "./pages/bayarpage";
import BookingPage from "./pages/bookingpage";
import FasilitasPage from "./pages/fasilitaspage";
import FAQPage from "./pages/faqpage";
import HomePage from "./pages/homepage";
import LokasiPage from "./pages/lokasipage"; // <-- BARU
import PesananPage from "./pages/pesananpage";
import RestoPage from "./pages/restopage";
import UlasanPage from "./pages/ulasanpage";
import { nid, rp, todayS } from "./utils/format";

const VALID_PAGES = [...PAGES.map((x) => x[0]), "bayar", "admin"];

function parseHash() {
  const [rawPage, arg] = (window.location.hash || "#home").slice(1).split("/");
  const page = VALID_PAGES.includes(rawPage) ? rawPage : "home";
  return { page, arg: arg || "" };
}

export default function App() {
  const [db, setDb] = useState(() => loadHotelDB());
  const [{ page, arg }, setRoute] = useState(() => parseHash());
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSolidHeader, setIsSolidHeader] = useState(
    () => window.scrollY > 40 || parseHash().page !== "home"
  );
  const [showTop, setShowTop] = useState(() => window.scrollY > 500);
  const [toastMsg, setToastMsg] = useState("");
  const [modalState, setModalState] = useState(null);
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState(null);
  const [bookingDates, setBookingDates] = useState({
    ci: "",
    co: "",
    jumlah: 2,
  });

  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg("");
    }, 3200);
  }, []);

  const navigate = useCallback((nextPage, nextArg = "") => {
    const hashTarget = nextArg ? `#${nextPage}/${nextArg}` : `#${nextPage}`;
    if (window.location.hash !== hashTarget) {
      window.location.hash = hashTarget;
    } else {
      setRoute({ page: nextPage, arg: nextArg });
      window.scrollTo(0, 0);
    }
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setDb(loadHotelDB());
      setRoute(parseHash());
      setMobileOpen(false);
      window.scrollTo(0, 0);
    };

    const handleScroll = () => {
      const currentRoute = parseHash();
      setIsSolidHeader(window.scrollY > 40 || currentRoute.page !== "home");
      setShowTop(window.scrollY > 500);
    };

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    setIsSolidHeader(window.scrollY > 40 || page !== "home");
  }, [page]);

  const handleQuickCheck = ({ ci, co, jumlah }) => {
    setBookingDates({ ci, co, jumlah });
    navigate("booking");
  };

  const handleOpenRoomDetail = (idTipe) => {
    setModalState({ type: "room", idTipe });
  };

  const handleOpenGallery = (src, alt) => {
    setModalState({ type: "image", src, alt });
  };

  const handlePickRoom = (idTipe, ci, co) => {
    if (ci || co) {
      setBookingDates((prev) => ({
        ...prev,
        ci: ci ?? prev.ci,
        co: co ?? prev.co,
      }));
    }
    setSelectedRoomTypeId(Number(idTipe));
    setModalState(null);
    navigate("booking");
  };

  const handleCreateBooking = async (formData) => {
    try {
      const idKamarList =
        Array.isArray(formData.id_kamar_list) && formData.id_kamar_list.length > 0
          ? formData.id_kamar_list
          : [];

      if (idKamarList.length > 0) {
        const apiRes = await createBooking({
          nama_tamu: formData.nama,
          email_tamu: formData.email || null,
          no_hp_tamu: formData.hp,
          tanggal_checkin: formData.ci,
          tanggal_checkout: formData.co,
          jumlah_dewasa: Number(formData.jumlah) || 1,
          jumlah_anak: 0,
          id_kamar_list: idKamarList,
          kode_promo: formData.promo || null,
          catatan_khusus: formData.req || null,
        });

        const createdReservasi =
          apiRes?.data?.reservasi || apiRes?.data || apiRes?.booking || apiRes;
        const kodeBooking = createdReservasi?.kode_booking;

        const localRes = buatReservasiBaru(db, formData);
        if (!localRes.err) {
          const mergedBooking = {
            ...localRes.r,
            ...(createdReservasi || {}),
            kode_booking: kodeBooking || localRes.r.kode_booking,
            total_harga:
              createdReservasi?.total_bayar ?? localRes.r.total_harga,
          };
          const nextDb = structuredClone(localRes.db);
          nextDb.reservasi[nextDb.reservasi.length - 1] = mergedBooking;
          saveHotelDB(nextDb);
          setDb(nextDb);
          showToast("Reservasi dibuat. Silakan lanjut ke pembayaran.");
          navigate("bayar", mergedBooking.kode_booking);
          return { r: mergedBooking };
        }

        if (kodeBooking) {
          showToast("Reservasi dibuat. Silakan lanjut ke pembayaran.");
          navigate("bayar", kodeBooking);
          return { r: createdReservasi };
        }
      }
    } catch {
      // Fallback ke penyimpanan lokal jika API mengembalikan error atau belum tersedia
    }

    const res = buatReservasiBaru(db, formData);
    if (res.err) return { err: res.err };
    setDb(res.db);
    showToast("Reservasi dibuat. Silakan lanjut ke pembayaran.");
    navigate("bayar", res.r.kode_booking);
    return { r: res.r };
  };

  const handleSubmitPayment = (kodeBooking, metode) => {
    const nextDb = structuredClone(db);
    const r = nextDb.reservasi.find((x) => x.kode_booking === kodeBooking);
    if (!r) return;

    nextDb.pembayaran.push({
      id_pembayaran: nid(nextDb.pembayaran, "id_pembayaran"),
      id_reservasi: r.id_reservasi,
      metode,
      jumlah: r.total_harga,
      tgl_bayar: todayS(),
      status: "menunggu_verifikasi",
    });
    saveHotelDB(nextDb);
    setDb(nextDb);
    showToast("Pembayaran dicatat, menunggu verifikasi staf.");
  };

  const handleCancelBooking = async (kodeBooking) => {
    if (!window.confirm("Yakin ingin membatalkan pesanan ini?")) return;

    const cleanKode = String(kodeBooking || "").trim().toUpperCase();
    if (!cleanKode) return;

    const nextDb = structuredClone(db);
    const localIdx = nextDb.reservasi.findIndex(
      (x) => String(x.kode_booking || "").toUpperCase() === cleanKode
    );

    let targetIdReservasi =
      localIdx !== -1 ? nextDb.reservasi[localIdx].id_reservasi : null;
    let apiBookingItem = null;

    if (!targetIdReservasi) {
      try {
        const res = await fetchBookings();
        const list = Array.isArray(res?.data) ? res.data : [];
        apiBookingItem = list.find(
          (item) =>
            String(item.kode_booking || "").toUpperCase() === cleanKode
        );
        if (apiBookingItem?.id_reservasi) {
          targetIdReservasi = apiBookingItem.id_reservasi;
        }
      } catch {
        // Fallback ke data lokal jika fetchBookings gagal
      }
    }

    let apiUpdated = false;
    if (targetIdReservasi) {
      try {
        await updateBookingStatus(targetIdReservasi, "cancelled");
        apiUpdated = true;
      } catch {
        // Fallback ke update lokal jika PATCH gagal
      }
    }

    if (localIdx !== -1) {
      const r = nextDb.reservasi[localIdx];
      r.status = "dibatalkan";
      nextDb.pembayaran
        .filter(
          (p) =>
            p.id_reservasi === r.id_reservasi &&
            p.status === "menunggu_verifikasi"
        )
        .forEach((p) => {
          p.status = "dibatalkan";
        });
    } else if (apiBookingItem) {
      const firstRoom = Array.isArray(apiBookingItem.kamar_dipesan)
        ? apiBookingItem.kamar_dipesan[0]
        : null;
      nextDb.reservasi.push({
        id_reservasi: apiBookingItem.id_reservasi,
        kode_booking: apiBookingItem.kode_booking,
        id_tamu: null,
        id_kamar: firstRoom?.id_kamar || null,
        id_promo: null,
        tgl_checkin: apiBookingItem.tanggal_checkin,
        tgl_checkout: apiBookingItem.tanggal_checkout,
        jumlah_tamu:
          (Number(apiBookingItem.jumlah_dewasa) || 0) +
            (Number(apiBookingItem.jumlah_anak) || 0) || 1,
        total_harga: Number(apiBookingItem.total_bayar) || 0,
        status: "dibatalkan",
        permintaan_khusus: apiBookingItem.catatan_khusus || "",
      });
    }

    if (localIdx !== -1 || apiBookingItem) {
      saveHotelDB(nextDb);
      setDb(nextDb);
    }

    showToast(
      apiUpdated
        ? "Pesanan dibatalkan di sistem."
        : "Pesanan dibatalkan (tersimpan lokal)."
    );
  };

  const handleCreateReview = ({ id_tamu, id_reservasi, rating, komentar }) => {
    const nextDb = structuredClone(db);
    nextDb.ulasan.push({
      id_ulasan: nid(nextDb.ulasan, "id_ulasan"),
      id_tamu,
      id_reservasi,
      rating,
      komentar,
      tgl_ulasan: todayS(),
      tampil: true,
    });
    saveHotelDB(nextDb);
    setDb(nextDb);
    showToast("Terima kasih atas ulasan Anda!");
  };

  const handleOpenWa = (kodeBooking) => {
    const r = db.reservasi.find((x) => x.kode_booking === kodeBooking);
    if (!r) return;
    const tamu = db.tamu.find((x) => x.id_tamu === r.id_tamu);
    const tipe = getTipeKamarByReservasi(db, r);
    const msg = `Halo ${ENV.hotelName}, saya ingin konfirmasi pesanan dengan kode booking ${r.kode_booking}.\nNama: ${tamu?.nama || ""}\nKamar: ${tipe?.nama_tipe || ""}\nCheck-in: ${r.tgl_checkin}\nCheck-out: ${r.tgl_checkout}\nTotal: ${rp(r.total_harga)}\nTerima kasih.`;
    window.open(
      "https://wa.me/" + ENV.waNumber + "?text=" + encodeURIComponent(msg),
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (page === "admin") {
    return (
      <>
        <AdminPage
          onNavigate={(p) => navigate(p)}
          showToast={showToast}
          onDbChange={(nextDb) => setDb(nextDb)}
        />
        <Toast message={toastMsg} />
      </>
    );
  }

  return (
    <>
      <Navbar
        page={page}
        isSolid={isSolidHeader}
        mobileOpen={mobileOpen}
        onToggleMobile={() => setMobileOpen((prev) => !prev)}
        onNavigate={(p) => navigate(p)}
      />

      <main>
        {page === "home" && (
          <HomePage
            db={db}
            onNavigate={(p) => navigate(p)}
            onQuickCheck={handleQuickCheck}
            onDetailRoom={handleOpenRoomDetail}
            onPickRoom={(id) => handlePickRoom(id)}
          />
        )}

        {page === "fasilitas" && <FasilitasPage db={db} />}

        {page === "resto" && <RestoPage onOpenGallery={handleOpenGallery} />}

        {page === "booking" && (
          <BookingPage
            db={db}
            selectedRoomTypeId={selectedRoomTypeId}
            initialDates={bookingDates}
            onDetailRoom={handleOpenRoomDetail}
            onSelectRoomType={(id) => setSelectedRoomTypeId(id)}
            onCreateBooking={handleCreateBooking}
          />
        )}

        {page === "bayar" && (
          <BayarPage
            db={db}
            kode={arg}
            onNavigate={navigate}
            onSubmitPayment={handleSubmitPayment}
            onOpenWa={handleOpenWa}
          />
        )}

        {page === "pesanan" && (
          <PesananPage
            db={db}
            kode={arg}
            onNavigate={navigate}
            onCancelBooking={handleCancelBooking}
            onOpenWa={handleOpenWa}
          />
        )}

        {page === "ulasan" && (
          <UlasanPage
            db={db}
            kode={arg}
            onCreateReview={handleCreateReview}
          />
        )}
        {page === "lokasi" && <LokasiPage />} {/* <-- BARU */}
        {page === "faq" && <FAQPage />}
      </main>

      <Footer />

      {showTop && (
        <button
          id="top"
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Kembali ke atas"
          className="fixed right-5 bottom-5 z-45 w-12 h-12 rounded-full bg-[#b08a3e] text-[#1b1a17] cursor-pointer flex items-center justify-center font-bold text-lg shadow-xl transition hover:bg-[#d6b36a]"
        >
          ↑
        </button>
      )}

      <Toast message={toastMsg} />

      <Modal
        modalState={modalState}
        db={db}
        freeRooms={freeRooms}
        bookingDates={bookingDates}
        onClose={() => setModalState(null)}
        onPickRoom={handlePickRoom}
      />
    </>
  );
}
