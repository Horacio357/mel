import React, { useState } from 'react';
import { Menu, X, MessageCircle } from 'lucide-react';
import MelIsotipo from './MelIsotipo';
import { BRAND_CONFIG, SECTION_LINKS } from '../data/siteData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Navbar({ activeSection, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 pointer-events-none">
      <nav
        aria-label="Navegación principal"
        className="pointer-events-auto max-w-7xl mx-auto glass-panel rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4"
      >
        <button
          type="button"
          onClick={() => handleNav('hero')}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <MelIsotipo className="w-9 h-9 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#F4F2F8] block">
              {BRAND_CONFIG.name}
            </span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#8EE3DF]/85 block">
              Tucumán · Coaching
            </span>
          </div>
        </button>

        {/* Desktop Links */}
        <ul className="hidden lg:flex items-center gap-1">
          {SECTION_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wide transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#C9B6E4]/16 text-[#F4F2F8] border border-[#C9B6E4]/35 shadow-[0_0_20px_rgba(201,182,228,0.12)]'
                      : 'text-[#A7ADBE] hover:text-[#F4F2F8] hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {item.navLabel}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <a
            href={buildWhatsAppUrl('Hola Mel! Vi tu web y quiero consultar por un plan de entrenamiento.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-[#8EE3DF] to-[#C9B6E4] text-[#12151C] shadow-[0_8px_24px_rgba(142,227,223,0.28)] hover:brightness-105 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-[#F4F2F8] hover:bg-white/10 transition"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden max-w-7xl mx-auto mt-2 glass-panel rounded-2xl p-3 animate-fadeIn">
          <ul className="grid grid-cols-2 gap-1.5">
            {SECTION_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#C9B6E4]/20 text-[#F4F2F8] border border-[#C9B6E4]/35'
                        : 'text-[#A7ADBE] hover:text-[#F4F2F8] hover:bg-white/5'
                    }`}
                  >
                    {item.navLabel}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
