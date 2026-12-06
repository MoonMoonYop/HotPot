import { useState } from "react";
import { ENV } from "../config/env";

const ALAMAT = "Jl. MH Thamrin No. 1, Jakarta Pusat";
const TELEPON = "(021) 123-4567";
const EMAIL = "reservasi@hotelonspot.id";

const mapQuery = encodeURIComponent(`${ENV.hotelName}, ${ALAMAT}`);
const MAP_EMBED_URL = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
const MAP_OPEN_URL = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
const MAP_DIRECTION_URL = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

export default function LokasiPage() {
  const [copied, setCopied] = useState(false);

  const waText = `Halo ${ENV.hotelName}, saya ingin bertanya mengenai lokasi dan akses menuju hotel.`;
  const waUrl = `https://wa.me/${ENV.waNumber}?text=${encodeURIComponent(waText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ALAMAT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard bisa diblokir browser; abaikan saja, alamat tetap terlihat di layar
    }
  };

  const infoItems = [
    { label: "Alamat", value: ALAMAT },
    { label: "Telepon", value: TELEPON, href: `tel:${TELEPON.replace(/[^\d+]/g, "")}` },
    { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
    {
      label: "Jam check-in / check-out",
      value: `Check-in mulai ${ENV.jamCheckin} · Check-out paling lambat ${ENV.jamCheckout}`,
    },
  ];

  return (
    <section className="min-h-screen bg-[#f5efe4] pt-28 pb-20">
      <div className="max-w-[1160px] mx-auto px-5">
        <header className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm uppercase tracking-[0.25em] text-[#a17b35] font-semibold">
            Temukan Kami
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#2b2a28] mt-3">
            Lokasi &amp; Kontak
          </h1>
          <p className="text-[#777064] mt-4 leading-relaxed">
            Berada di jantung kota, {ENV.hotelName} mudah dijangkau. Lihat peta,
            cari rute, atau hubungi kami langsung.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-5 items-start">
          <div className="lg:col-span-3 bg-white border border-[#e8dfd0] shadow-sm overflow-hidden">
            <iframe
              title={`Peta lokasi ${ENV.hotelName}`}
              src={MAP_EMBED_URL}
              className="w-full h-[360px] md:h-[460px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="lg:col-span-2 space-y-5">
            <div className="bg-[#fffdf9] border border-[#e3d9c6] p-6 shadow-sm space-y-5">
              {infoItems.map((item) => (
                <div key={item.label}>
                  <p className="text-[11px] uppercase tracking-wider text-[#a17b35] font-semibold">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-[#302d28] hover:text-[#b08a3e] transition"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-[#302d28]">{item.value}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={MAP_DIRECTION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 bg-[#2b2a28] text-white text-sm font-medium hover:bg-[#b08a3e] hover:text-[#1b1a17] transition"
              >
                Petunjuk arah
              </a>
              <a
                href={MAP_OPEN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 border border-[#2b2a28] text-[#2b2a28] text-sm font-medium hover:border-[#b08a3e] hover:text-[#b08a3e] transition"
              >
                Buka di Google Maps
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="px-5 py-3 border border-[#e3d9c6] bg-white text-[#2b2a28] text-sm font-medium hover:border-[#b08a3e] transition cursor-pointer"
              >
                {copied ? "Alamat disalin ✓" : "Salin alamat"}
              </button>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center px-5 py-3 bg-[#b08a3e] text-[#1b1a17] font-medium hover:bg-[#d6b36a] transition"
            >
              Tanya lokasi via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}