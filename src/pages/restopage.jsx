import { useState } from "react";
import { GALLERY, IMG, MENUS } from "../data/staticdata";
import { rp } from "../utils/format";

export default function RestoPage({ onOpenGallery }) {
  const [filter, setFilter] = useState("all");

  const menuSections = Array.isArray(MENUS) ? MENUS : [];
  const galleryItems = Array.isArray(GALLERY) ? GALLERY : [];

  const filteredMenus =
    filter === "all"
      ? menuSections
      : menuSections.filter((section) => section?.g === filter);

  return (
    <section className="view on" id="v-resto">
      <div className="relative overflow-hidden bg-stone-900 h-[340px] flex items-center justify-center text-white">
        <img
          src={IMG.resto}
          alt="Restaurant & Lounge Hotel on Spot"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="max-w-[1160px] mx-auto px-5 absolute z-20 bottom-10 left-0 right-0 w-full">
          <h1 className="font-serif text-4xl md:text-5xl font-bold">
            Restaurant &amp; Bar/Lounge
          </h1>
          <p className="mt-2 text-stone-200">
            Hidangan nusantara dan internasional, kopi artisan, serta koktail
            pilihan.
          </p>
        </div>
      </div>

      <div className="py-16 max-w-[1160px] mx-auto px-5">
        <div className="flex flex-wrap gap-3 mb-10">
          {[
            ["all", "Semua Menu"],
            ["resto", "Restaurant"],
            ["bar", "Bar & Lounge"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-4 py-2 text-sm font-medium border transition cursor-pointer ${
                filter === key
                  ? "bg-[#b08a3e] text-[#1b1a17] border-[#b08a3e]"
                  : "bg-[#fffdf9] text-stone-700 border-[#e3d9c6] hover:border-[#b08a3e]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-12" id="menu-list">
          {filteredMenus.map((section, sIdx) => {
            const items = Array.isArray(section?.i) ? section.i : [];
            return (
              <div key={section?.t ?? sIdx}>
                <h2 className="font-serif text-3xl font-semibold">
                  {section?.t || "Menu"}
                </h2>
                <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-6" />
                <div className="grid gap-4 md:grid-cols-2">
                  {items.map((item, iIdx) => {
                    const [nama, deskripsi, harga] = Array.isArray(item)
                      ? item
                      : [item?.nama, item?.deskripsi, item?.harga];
                    return (
                      <div
                        key={nama ?? iIdx}
                        className="bg-[#fffdf9] border border-[#e3d9c6] p-5 shadow-sm flex items-start justify-between gap-4"
                      >
                        <div>
                          <p className="font-serif text-xl font-semibold">
                            {nama}
                          </p>
                          <p className="text-sm text-stone-600 mt-1">
                            {deskripsi}
                          </p>
                        </div>
                        <span className="text-[#b08a3e] font-semibold whitespace-nowrap">
                          {rp(harga)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-20">
          <h2 className="font-serif text-3xl font-semibold">Galeri</h2>
          <div className="w-14 h-0.5 bg-[#b08a3e] my-4 mb-8" />
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4" id="gal-list">
            {galleryItems.map((g, gIdx) => (
              <button
                key={g?.label ?? gIdx}
                type="button"
                onClick={() => onOpenGallery?.(g?.src, g?.label)}
                className="group relative overflow-hidden bg-stone-900 h-56 text-left cursor-pointer"
              >
                <img
                  src={g?.src || IMG.lounge}
                  alt={g?.label || "Galeri"}
                  loading="lazy"
                  className="w-full h-full object-cover transition duration-700 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = IMG.lounge;
                  }}
                />
                <span className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-xs tracking-wider px-3 py-2">
                  {g?.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}