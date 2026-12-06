import { useMemo, useState } from "react";
import { ENV } from "../config/env";

const FAQS = [
  { category: "Reservasi", question: "Bagaimana cara memesan kamar di Hotel on Spot?", answer: "Buka halaman Booking, pilih tanggal check-in dan check-out, tentukan jumlah tamu, lalu pilih kamar yang tersedia. Lengkapi data pemesan dan ikuti instruksi sampai reservasi berhasil dibuat." },
  { category: "Reservasi", question: "Bagaimana cara mengetahui status pesanan saya?", answer: "Buka menu Cek Pesanan dan masukkan kode booking yang kamu terima setelah melakukan reservasi. Simpan kode booking tersebut agar mudah digunakan kembali." },
  { category: "Reservasi", question: "Saya tidak menemukan kode booking. Apa yang harus dilakukan?", answer: "Periksa kembali halaman konfirmasi reservasi atau informasi yang muncul setelah pemesanan. Jika kode booking tetap tidak ditemukan, hubungi tim hotel melalui kontak bantuan di halaman ini." },
  { category: "Pembayaran", question: "Bagaimana cara melanjutkan pembayaran?", answer: "Setelah reservasi berhasil dibuat, lanjutkan ke halaman pembayaran dan ikuti petunjuk metode pembayaran yang tersedia. Pastikan informasi pesanan sudah sesuai sebelum menyelesaikan pembayaran." },
  { category: "Pembayaran", question: "Mengapa status pembayaran masih menunggu verifikasi?", answer: "Pembayaran yang sudah dicatat dapat memiliki status menunggu verifikasi staf. Silakan tunggu proses pemeriksaan. Jika status belum berubah, hubungi tim hotel dengan menyertakan kode booking." },
  { category: "Check-in", question: "Jam berapa saya bisa check-in dan check-out?", answer: `Check-in dimulai pukul ${ENV.jamCheckin} dan check-out paling lambat pukul ${ENV.jamCheckout}.` },
  { category: "Check-in", question: "Apa yang perlu disiapkan saat check-in?", answer: "Siapkan kode booking dan identitas pemesan untuk membantu staf memeriksa reservasi. Untuk persyaratan identitas lebih lanjut, silakan konfirmasi kepada pihak hotel." },
  { category: "Lainnya", question: "Bagaimana jika saya ingin mengubah atau membatalkan pesanan?", answer: "Untuk permintaan perubahan atau pembatalan, hubungi tim hotel terlebih dahulu dengan menyertakan kode booking. Ketentuan dan ketersediaan perubahan akan dikonfirmasi oleh staf." },
];
const CATEGORIES = ["Semua", "Reservasi", "Pembayaran", "Check-in", "Lainnya"];

export default function FAQPage() {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState(0);
  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return FAQS.filter((item) =>
      (category === "Semua" || item.category === category) &&
      (!keyword || item.question.toLowerCase().includes(keyword) || item.answer.toLowerCase().includes(keyword))
    );
  }, [category, search]);
  const waText = "Halo Hotel on Spot, saya ingin bertanya mengenai layanan hotel.";
  const waUrl = `https://wa.me/${ENV.waNumber}?text=${encodeURIComponent(waText)}`;

  return (
    <section className="min-h-screen bg-[#f5efe4] pt-28 pb-20">
      <div className="max-w-[1000px] mx-auto px-5">
        <header className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm uppercase tracking-[0.25em] text-[#a17b35] font-semibold">Pusat Bantuan</p>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#2b2a28] mt-3">FAQ &amp; Bantuan Pelanggan</h1>
          <p className="text-[#777064] mt-4 leading-relaxed">Temukan jawaban seputar reservasi, pembayaran, dan pengalaman menginap di Hotel on Spot.</p>
        </header>

        <div className="max-w-2xl mx-auto mb-8">
          <label htmlFor="faq-search" className="sr-only">Cari pertanyaan</label>
          <input id="faq-search" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setOpenIndex(0); }} placeholder="Cari pertanyaan, misalnya kode booking..." className="w-full bg-white border border-[#e5dccb] rounded-xl px-5 py-4 shadow-sm outline-none focus:ring-2 focus:ring-[#b08a3e]" />
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {CATEGORIES.map((item) => <button key={item} type="button" onClick={() => { setCategory(item); setOpenIndex(0); }} className={`rounded-full px-5 py-2 text-sm transition border ${category === item ? "bg-[#2b2a28] text-white border-[#2b2a28]" : "bg-white text-[#655d50] border-[#e5dccb] hover:border-[#b08a3e]"}`}>{item}</button>)}
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {filtered.length ? filtered.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-answer-${index}`;
            return <article key={item.question} className="bg-white border border-[#e8dfd0] rounded-xl overflow-hidden shadow-sm">
              <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpenIndex(isOpen ? -1 : index)} className="w-full flex items-center justify-between gap-4 text-left px-5 py-5 md:px-6 hover:bg-[#fcfaf6] transition">
                <span><span className="block text-[11px] uppercase tracking-wider text-[#a17b35] font-semibold mb-1">{item.category}</span><span className="font-medium text-[#302d28]">{item.question}</span></span>
                <span aria-hidden="true" className={`text-2xl leading-none text-[#a17b35] transition-transform ${isOpen ? "rotate-45" : ""}`}>+</span>
              </button>
              {isOpen && <div id={panelId} className="px-5 md:px-6 pb-5 text-sm leading-7 text-[#71695d]">{item.answer}</div>}
            </article>;
          }) : <div className="bg-white border border-[#e8dfd0] rounded-xl p-8 text-center"><p className="font-medium text-[#302d28]">Pertanyaan tidak ditemukan</p><p className="text-sm text-[#81796d] mt-2">Coba kata kunci lain atau pilih kategori Semua.</p><button type="button" onClick={() => { setSearch(""); setCategory("Semua"); setOpenIndex(0); }} className="mt-4 text-sm font-semibold text-[#9a742f] hover:underline">Reset pencarian</button></div>}
        </div>

        <div className="max-w-3xl mx-auto mt-12 rounded-2xl bg-[#2b2925] text-white p-7 md:p-9 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div><p className="font-serif text-2xl font-semibold">Masih butuh bantuan?</p><p className="text-sm text-stone-300 mt-2 leading-relaxed">Tim Hotel on Spot siap membantu pertanyaan lebih lanjut. Sertakan kode booking jika pertanyaan berkaitan dengan reservasi.</p></div>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#d6b36a] text-[#27231c] px-5 py-3 text-sm font-semibold hover:bg-[#e4c783] transition">Hubungi via WhatsApp</a>
        </div>
      </div>
    </section>
  );
}