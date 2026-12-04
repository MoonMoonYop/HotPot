import { ENV } from "../config/env";
import { PAGES } from "../data/staticdata";

export default function Navbar({
  page,
  isSolid,
  mobileOpen,
  onToggleMobile,
  onNavigate,
}) {
  const navClass = isSolid
    ? "fixed top-0 left-0 right-0 z-50 text-[#2b2a28] bg-[#fffdf9]/90 backdrop-blur-md shadow-sm transition-all duration-300 border-b border-[#e3d9c6]"
    : "fixed top-0 left-0 right-0 z-50 text-white transition-all duration-300";

  return (
    <header id="hdr" className={navClass}>
      <div className="max-w-[1160px] mx-auto px-5 flex items-center justify-between h-[72px]">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("home");
          }}
          className="font-serif text-3xl font-semibold tracking-wide"
        >
          Hotel <span className="text-[#b08a3e]">on</span> Spot
        </a>

        <nav className="hidden lg:flex gap-7 items-center text-[0.95rem]" id="nav">
          {PAGES.map(([key, label]) => {
            const active = page === key;
            return (
              <a
                key={key}
                href={`#${key}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(key);
                }}
                className={`relative py-1 cursor-pointer text-[0.95rem] hover:text-[#b08a3e] transition ${
                  active ? "text-[#b08a3e] font-medium" : ""
                }`}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <button
          id="burger"
          type="button"
          onClick={onToggleMobile}
          className="lg:hidden p-2 cursor-pointer"
          aria-label="Buka menu"
          aria-expanded={mobileOpen}
          title={ENV.hotelName}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mnav"
          className="lg:hidden flex flex-col gap-4 px-6 py-5 bg-[#fffdf9] text-[#2b2a28] border-b border-[#e3d9c6] shadow-lg"
        >
          {PAGES.map(([key, label]) => {
            const active = page === key;
            return (
              <a
                key={key}
                href={`#${key}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(key);
                }}
                className={`py-1 cursor-pointer hover:text-[#b08a3e] transition ${
                  active ? "text-[#b08a3e] font-medium" : ""
                }`}
              >
                {label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}