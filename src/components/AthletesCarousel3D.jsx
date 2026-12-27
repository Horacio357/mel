import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  X,
  MapPin,
  Calendar,
  Award,
  ShieldAlert,
  MoveHorizontal,
} from 'lucide-react';
import { ATHLETES_DATA } from '../data/siteData';
import AnimatedSectionTitle from './AnimatedSectionTitle';

export default function AthletesCarousel3D({ reducedMotion }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const startX = useRef(null);
  const startY = useRef(null);
  const deltaX = useRef(0);
  const gestureLock = useRef(null); // 'x' | 'y' | null
  const resumeTimer = useRef(null);

  const total = ATHLETES_DATA.length;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);

  useEffect(() => {
    if (reducedMotion || !autoRotate || isPaused || isDraggingUI || selectedAthlete) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4200);
    return () => clearInterval(id);
  }, [autoRotate, isPaused, isDraggingUI, reducedMotion, selectedAthlete, total]);

  const pauseBrieflyAfterTouch = () => {
    setIsPaused(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      setIsPaused(false);
    }, 3500);
  };

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  const beginDrag = (clientX, clientY) => {
    startX.current = clientX;
    startY.current = clientY;
    deltaX.current = 0;
    gestureLock.current = null;
    setIsDraggingUI(true);
    setIsPaused(true);
    clearTimeout(resumeTimer.current);
  };

  const moveDrag = (clientX, clientY, preventDefaultFn) => {
    if (startX.current === null || startY.current === null) return;
    const dx = clientX - startX.current;
    const dy = clientY - startY.current;

    if (!gestureLock.current && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      gestureLock.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (gestureLock.current === 'y') return;
    if (gestureLock.current === 'x' && preventDefaultFn) {
      preventDefaultFn();
    }

    deltaX.current = dx;
    const maxSwipe = isMobile ? 165 : 240;
    const clamped = Math.max(-maxSwipe, Math.min(maxSwipe, dx));
    setDragOffsetPx(clamped);
  };

  const endDrag = () => {
    if (startX.current === null) return;
    const threshold = isMobile ? 30 : 45;
    if (gestureLock.current !== 'y') {
      if (deltaX.current > threshold) {
        goPrev();
      } else if (deltaX.current < -threshold) {
        goNext();
      }
    }
    startX.current = null;
    startY.current = null;
    gestureLock.current = null;
    setDragOffsetPx(0);
    setIsDraggingUI(false);
    pauseBrieflyAfterTouch();
  };

  const getSignedOffset = (index) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const spacingX = isMobile ? 146 : 235;
  const depthStepZ = isMobile ? 170 : 135;
  const rotateStepY = isMobile ? 25 : 18;
  const dragShift = dragOffsetPx / spacingX;

  return (
    <section
      id="atletas"
      className="relative z-10 py-24 sm:py-28 px-4 sm:px-8 lg:px-16 bg-gradient-to-b from-[#12151C]/88 via-[#151822]/88 to-[#12151C]/88 border-t border-white/5 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Heading + Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono-num text-xs uppercase tracking-[0.22em] text-[#C9B6E4]">
              03 · Equipo & Resultados 3D
            </span>
            <AnimatedSectionTitle
              as="h2"
              text="Atletas & procesos reales en perspectiva."
              className="font-display text-[clamp(1.65rem,6vw,3rem)] leading-[1.1] font-bold text-[#F4F2F8]"
            />
            <p className="text-sm text-[#A7ADBE]">
              Deslizá con el dedo o usá las flechas para rotar el arco 3D. Tocá la tarjeta frontal para ver el
              desglose completo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                autoRotate && !reducedMotion
                  ? 'bg-[#8EE3DF]/15 border-[#8EE3DF]/40 text-[#8EE3DF]'
                  : 'bg-white/5 border-white/10 text-[#A7ADBE]'
              }`}
            >
              {autoRotate && !reducedMotion ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>Auto-rotación {autoRotate && !reducedMotion ? 'ON' : 'OFF'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Atleta anterior"
                className="w-10 h-10 rounded-xl glass-panel flex items-center justify-center text-[#F4F2F8] hover:border-[#C9B6E4]/50 transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Siguiente atleta"
                className="w-10 h-10 rounded-xl glass-panel flex items-center justify-center text-[#F4F2F8] hover:border-[#8EE3DF]/50 transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Consent Notice + Mobile Swipe Cue */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C9B6E4]/10 border border-[#C9B6E4]/25 text-xs text-[#C9B6E4]">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Datos/fotos de muestra sujetos a consentimiento</span>
          </div>
          <div className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-[#8EE3DF]">
            <MoveHorizontal className="w-3.5 h-3.5" />
            <span>Deslizá lateralmente para girar</span>
          </div>
        </div>

        {/* 3D Perspective Arc Stage (optimized for touch & desktop) */}
        <div
          className="perspective-stage relative h-[435px] sm:h-[510px] select-none touch-pan-y"
          style={{ perspective: isMobile ? '960px' : '1400px' }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            endDrag();
          }}
          onPointerDown={(e) => {
            if (e.pointerType === 'touch') return; // Handled via native touch events for better mobile scroll discrimination
            beginDrag(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === 'touch') return;
            moveDrag(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (e.pointerType === 'touch') return;
            endDrag();
          }}
          onTouchStart={(e) => {
            const t = e.touches[0];
            if (t) beginDrag(t.clientX, t.clientY);
          }}
          onTouchMove={(e) => {
            const t = e.touches[0];
            if (t) moveDrag(t.clientX, t.clientY, () => e.preventDefault());
          }}
          onTouchEnd={endDrag}
          onTouchCancel={endDrag}
        >
          <div className="preserve-3d relative w-full h-full flex items-center justify-center">
            {ATHLETES_DATA.map((athlete, idx) => {
              const baseOffset = getSignedOffset(idx);
              const offset = baseOffset + dragShift;
              const absOffset = Math.abs(offset);
              const isCenter = baseOffset === 0;

              const translateX = offset * spacingX;
              const translateZ = -absOffset * depthStepZ;
              const rotateY = offset * -rotateStepY;
              const scale = Math.max(isMobile ? 0.68 : 0.72, 1 - absOffset * (isMobile ? 0.16 : 0.13));
              const opacity = absOffset > 2.15 ? 0 : Math.max(0.32, 1 - absOffset * 0.28);

              return (
                <article
                  key={athlete.id}
                  data-no-btn-pop="true"
                  onClick={() => {
                    if (Math.abs(deltaX.current) > 12) return;
                    if (isCenter) {
                      setSelectedAthlete(athlete);
                    } else {
                      setActiveIndex(idx);
                    }
                  }}
                  style={{
                    transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: Math.round(30 - absOffset * 8),
                    pointerEvents: absOffset > 2.15 ? 'none' : 'auto',
                    transition: isDraggingUI
                      ? 'none'
                      : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
                  }}
                  className={`absolute w-[252px] sm:w-[325px] rounded-[1.6rem] sm:rounded-[1.75rem] glass-panel p-3 sm:p-3.5 cursor-pointer will-change-transform ${
                    isCenter
                      ? 'border-[#8EE3DF]/50 shadow-[0_28px_70px_rgba(142,227,223,0.18)]'
                      : 'hover:border-[#C9B6E4]/35'
                  }`}
                >
                  <div className="relative aspect-[4/4.2] rounded-2xl overflow-hidden bg-[#161616]">
                    <img
                      src={athlete.image}
                      alt={`${athlete.name} — ${athlete.program}`}
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12151C] via-[#12151C]/20 to-transparent" />

                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                      <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] font-mono-num uppercase tracking-wider bg-[#12151C]/80 border border-white/10 text-[#C9B6E4]">
                        {athlete.duration}
                      </span>
                      <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] font-semibold bg-[#8EE3DF]/20 border border-[#8EE3DF]/35 text-[#8EE3DF] truncate">
                        {athlete.highlightMetric}
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-[#A7ADBE]">
                        Datos/fotos de muestra sujetos a consentimiento
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 px-1 pb-1 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#F4F2F8]">{athlete.name}</h3>
                      <span className="text-[11px] sm:text-xs text-[#8EE3DF] font-medium truncate">
                        {athlete.program}
                      </span>
                    </div>
                    <p className="text-xs text-[#A7ADBE] line-clamp-2">“{athlete.quote}”</p>
                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <span className="text-[#A7ADBE] flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-[#C9B6E4] shrink-0" />
                        <span className="truncate">{athlete.city}</span>
                      </span>
                      <span className="text-[#C9B6E4] font-semibold shrink-0 ml-2">
                        {isCenter ? 'Ver detalle →' : 'Enfocar'}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Dot Navigation */}
        <div className="flex items-center justify-center gap-2">
          {ATHLETES_DATA.map((a, idx) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Ver ${a.name}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? 'w-8 bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF]'
                  : 'w-2.5 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Athlete Detail Modal */}
      {selectedAthlete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle de ${selectedAthlete.name}`}
          className="fixed inset-0 z-50 bg-[#0B0D12]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedAthlete(null)}
        >
          <div
            className="glass-panel rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto thin-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedAthlete(null)}
              aria-label="Cerrar modal"
              className="absolute top-5 right-5 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#F4F2F8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-5">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#161616] border border-white/10">
                  <img
                    src={selectedAthlete.image}
                    alt={selectedAthlete.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <p className="text-[11px] text-[#A7ADBE] mt-2 text-center">
                  Datos/fotos de muestra sujetos a consentimiento
                </p>
              </div>

              <div className="sm:col-span-7 space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono-num text-[#8EE3DF]">
                    <Sparkles className="w-3.5 h-3.5" />
                    {selectedAthlete.program}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F2F8] mt-1">
                    {selectedAthlete.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#A7ADBE] mt-1.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C9B6E4]" />
                      {selectedAthlete.city}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#8EE3DF]" />
                      {selectedAthlete.duration}
                    </span>
                  </div>
                </div>

                <blockquote className="rounded-2xl bg-[#161616]/85 border border-white/8 p-4 text-sm text-[#F4F2F8] italic">
                  “{selectedAthlete.quote}”
                </blockquote>

                <div className="space-y-2.5">
                  <span className="text-xs font-mono-num uppercase tracking-wider text-[#C9B6E4] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5" />
                    Evolución registrada (muestra)
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {selectedAthlete.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/8 px-3.5 py-2.5 text-xs"
                      >
                        <span className="text-[#A7ADBE] font-medium">{m.label}</span>
                        <div className="font-mono-num flex items-center gap-2">
                          <span className="text-[#A7ADBE]">{m.before}</span>
                          <span className="text-[#8EE3DF]">→</span>
                          <span className="text-[#F4F2F8] font-semibold">{m.after}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedAthlete.focusTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-[11px] bg-[#C9B6E4]/14 border border-[#C9B6E4]/25 text-[#C9B6E4]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
