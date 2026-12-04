import { ENV } from "../config/env";
import { SOC } from "../data/staticdata";

export default function Footer() {
  return (
    <footer className="bg-[#23211e] text-[#e8e1d3]">
      <div className="max-w-[1160px] mx-auto px-5 py-16 grid gap-10 md:grid-cols-3">
        <div>
          <p className="font-serif text-3xl text-[#d6b36a] font-semibold">
            {ENV.hotelName}
          </p>
          <p className="mt-3 text-sm text-stone-400">
            Menginap nyaman di jantung kota, dengan lounge, bar, kolam renang,
            dan pelayanan ramah setiap saat.
          </p>
        </div>

        <div className="text-sm space-y-2">
          <p className="font-serif text-2xl mb-2 text-white font-semibold">
            Kontak &amp; jam
          </p>
          <p className="text-stone-300">Jl. MH Thamrin No. 1, Jakarta Pusat</p>
          <p className="text-stone-300">Telepon: (021) 123-4567</p>
          <p className="text-stone-300">Email: reservasi@hotelonspot.id</p>
          <p className="text-stone-300">
            Check-in mulai{" "}
            <span className="ci-t font-semibold">{ENV.jamCheckin}</span> ·
            Check-out paling lambat{" "}
            <span className="co-t font-semibold">{ENV.jamCheckout}</span>
          </p>
          <p className="pt-2">
            <a
              href="#admin"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = "admin";
              }}
              className="text-[#d6b36a] hover:underline font-medium"
            >
              Login Admin
            </a>
          </p>
        </div>

        <div>
          <p className="font-serif text-2xl mb-3 text-white font-semibold">
            Ikuti kami
          </p>
          <div className="flex gap-3" id="soc">
            {SOC.map(([label, href, d]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-11 h-11 rounded-full flex items-center justify-center transition hover:bg-[#d6b36a] hover:text-black border border-[#d6b36a] text-[#d6b36a]"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                >
                  <path d={d} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
      <p className="text-center text-xs pb-6 text-stone-500">
        © 2026 {ENV.hotelName}. Semua hak dilindungi.
      </p>
    </footer>
  );
}