import React from 'react';
import { MapPin, Instagram, MessageCircle } from 'lucide-react';
import MelIsotipo from './MelIsotipo';
import { BRAND_CONFIG } from '../data/siteData';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Footer() {
  return (
    <footer className="relative z-10 bg-[#12151C]/95 border-t border-white/8 py-12 px-4 sm:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex items-center gap-3.5">
          <MelIsotipo className="w-10 h-10" />
          <div>
            <p className="font-display text-base font-bold text-[#F4F2F8]">{BRAND_CONFIG.name}</p>
            <p className="text-xs text-[#A7ADBE] flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#8EE3DF]" />
              <span>{BRAND_CONFIG.location} · Coaching Online & Presencial</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`https://instagram.com/${BRAND_CONFIG.instagramHandle.replace('@', '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F4F2F8] hover:border-[#C9B6E4]/40 transition"
          >
            <Instagram className="w-4 h-4 text-[#C9B6E4]" />
            <span>{BRAND_CONFIG.instagramHandle}</span>
          </a>

          <a
            href={buildWhatsAppUrl('Hola Mel! Quiero empezar mi asesoramiento.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#8EE3DF]/15 border border-[#8EE3DF]/35 text-xs font-semibold text-[#8EE3DF] hover:bg-[#8EE3DF]/25 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp directo</span>
          </a>
        </div>

        <div className="text-xs text-[#A7ADBE] md:text-right">
          <p>
            Desarrollado por <span className="text-[#C9B6E4] font-semibold">{BRAND_CONFIG.studio}</span>
          </p>
          <p className="text-[11px] text-[#A7ADBE]/70 mt-0.5">
            © {new Date().getFullYear()} {BRAND_CONFIG.name}. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
