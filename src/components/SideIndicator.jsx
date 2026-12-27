import React from 'react';
import { SECTION_LINKS } from '../data/siteData';

const INDICATOR_ITEMS = SECTION_LINKS.filter((s) => s.indicatorCode !== null);

export default function SideIndicator({ activeSection, onNavigate }) {
  // Map 'metodo' under '01. Hero' visually while user is in the ScrollWorld top block
  const normalizedActive = activeSection === 'metodo' ? 'hero' : activeSection;

  return (
    <aside
      aria-label="Indicador de secciones"
      className="hidden xl:flex fixed left-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-3"
    >
      <div className="glass-panel-soft rounded-2xl px-3 py-3.5 flex flex-col gap-2.5">
        {INDICATOR_ITEMS.map((item) => {
          const isActive = normalizedActive === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="group flex items-center gap-2.5 text-left cursor-pointer focus:outline-none"
            >
              <span
                className={`h-2 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-6 bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] shadow-[0_0_12px_rgba(142,227,223,0.6)]'
                    : 'w-2 bg-white/25 group-hover:bg-[#C9B6E4]/70'
                }`}
              />
              <span
                className={`font-mono-num text-[11px] tracking-wider transition-colors ${
                  isActive
                    ? 'text-[#F4F2F8] font-semibold'
                    : 'text-[#A7ADBE]/65 group-hover:text-[#F4F2F8]'
                }`}
              >
                {item.indicatorCode}. {item.indicatorLabel}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
