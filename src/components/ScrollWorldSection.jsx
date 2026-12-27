import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Calculator, Play, Sparkles, MapPin, ShieldCheck, Activity } from 'lucide-react';
import { SCROLL_STAGES } from '../data/siteData';
import AnimatedSectionTitle from './AnimatedSectionTitle';

gsap.registerPlugin(ScrollTrigger);

const METHOD_PILLARS = [
  {
    code: '01',
    title: 'Sobrecarga Medible',
    desc: 'Cada bloque define progresiones por carga, repeticiones y RIR para que nunca entrenes a ciegas.',
    accent: 'text-[#8EE3DF]',
  },
  {
    code: '02',
    title: 'Biomecánica Real',
    desc: 'Ajustamos palancas, rangos y selección de ejercicios según tu estructura, sin rutinas copiadas.',
    accent: 'text-[#C9B6E4]',
  },
  {
    code: '03',
    title: 'Nutrición Flexible',
    desc: 'Estrategias calóricas sostenibles en Tucumán o donde estés, compatibles con tu ritmo de estudio o trabajo.',
    accent: 'text-[#8EE3DF]',
  },
];

export default function ScrollWorldSection({ onNavigate, reducedMotion }) {
  const containerRef = useRef(null);
  const layerRefs = useRef([]);
  const foregroundRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);
          const idx = p < 0.36 ? 0 : p < 0.72 ? 1 : 2;
          setActiveStage(idx);

          layerRefs.current.forEach((el, i) => {
            if (!el) return;
            const depthOffset = (p - 0.5) * (i === 0 ? -42 : i === 1 ? -70 : -95);
            gsap.set(el, { y: depthOffset });
          });

          if (foregroundRef.current) {
            gsap.set(foregroundRef.current, { y: p * -18 });
          }
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const currentStage = SCROLL_STAGES[activeStage] || SCROLL_STAGES[0];

  return (
    <div ref={containerRef} className="relative">
      {/* ScrollWorld Fixed/Sticky Depth Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {SCROLL_STAGES.map((stage, idx) => {
          const isVisible = activeStage === idx;
          return (
            <div
              key={stage.id}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              className={`absolute inset-[-8%] transition-opacity duration-700 ease-out ${
                isVisible ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {stage.videoSrc ? (
                <video
                  src={stage.videoSrc}
                  poster={stage.poster}
                  autoPlay={!reducedMotion}
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover scale-105"
                />
              ) : (
                <img
                  src={stage.poster}
                  alt={stage.title}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  className="w-full h-full object-cover object-top scale-105 opacity-75"
                />
              )}
            </div>
          );
        })}

        {/* Floating pastel depth orbs */}
        <div
          className="absolute -top-24 right-[10%] w-[260px] sm:w-[420px] h-[260px] sm:h-[420px] rounded-full blur-[72px] sm:blur-[120px] opacity-25 transition-colors duration-700"
          style={{
            background:
              currentStage.accent === 'lilac'
                ? 'radial-gradient(circle, #C9B6E4 0%, transparent 70%)'
                : 'radial-gradient(circle, #8EE3DF 0%, transparent 70%)',
            transform: reducedMotion ? undefined : `translate3d(0, ${scrollProgress * 60}px, 0)`,
          }}
        />
        <div
          className="absolute bottom-[-10%] left-[8%] w-[240px] sm:w-[380px] h-[240px] sm:h-[380px] rounded-full blur-[80px] sm:blur-[130px] opacity-20"
          style={{
            background: 'radial-gradient(circle, #8EE3DF 0%, transparent 72%)',
          }}
        />

        {/* Editorial Vignette & Readability Scrim */}
        <div className="absolute inset-0 vignette-overlay" />
        <div className="absolute inset-0 bg-[#12151C]/58 editorial-grain" />
      </div>

      {/* SECTION 01: HERO (125vh ScrollWorld stage on desktop, svh-tuned on mobile) */}
      <section
        id="hero"
        className="relative z-10 min-h-[100svh] sm:min-h-[125vh] flex items-center pt-24 sm:pt-28 pb-16 sm:pb-20 px-4 sm:px-8 lg:px-16"
      >
        <div
          ref={foregroundRef}
          className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
        >
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-panel-soft text-xs text-[#C9B6E4]">
              <MapPin className="w-3.5 h-3.5 text-[#8EE3DF]" />
              <span>San Miguel de Tucumán · Online Global</span>
              <span className="text-white/25">|</span>
              <span className="text-[#8EE3DF] font-medium">Atleta & Personal Trainer</span>
            </div>

            <AnimatedSectionTitle
              as="h1"
              segments={[
                { text: 'Fuerza real, ', accent: false },
                { text: 'método claro', accent: true },
                { text: ' y estética atlética.', accent: false },
              ]}
              className="font-display text-[clamp(1.95rem,7.4vw,4.15rem)] font-extrabold leading-[1.06] tracking-tight text-[#F4F2F8] max-w-[16ch] sm:max-w-none"
            />

            <p className="text-sm sm:text-lg text-[#A7ADBE] max-w-2xl leading-relaxed">
              Soy <strong className="text-[#F4F2F8] font-semibold">Mel Vitorgan</strong>. Diseño programas de
              fuerza, recomposición corporal y preparación competitiva con seguimiento cercano, datos claros y cero
              improvisación.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('planes')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl font-semibold text-sm bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] text-[#12151C] shadow-[0_14px_34px_rgba(201,182,228,0.28)] hover:brightness-105 transition cursor-pointer"
              >
                <span>Empezar Plan Online</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('calculadoras')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl font-semibold text-sm glass-panel text-[#F4F2F8] hover:border-[#8EE3DF]/50 transition cursor-pointer"
              >
                <Calculator className="w-4 h-4 text-[#8EE3DF]" />
                <span>Ver Calculadoras</span>
              </button>
            </div>

            {/* Key Trust Strip */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-5 pt-3 sm:pt-4 max-w-xl">
              <div className="glass-panel-soft rounded-2xl p-2.5 sm:p-3.5">
                <p className="font-mono-num text-sm sm:text-2xl font-semibold text-[#F4F2F8]">1RM + TDEE</p>
                <p className="text-[11px] sm:text-xs text-[#A7ADBE] mt-0.5">Calculadoras</p>
              </div>
              <div className="glass-panel-soft rounded-2xl p-2.5 sm:p-3.5">
                <p className="font-mono-num text-sm sm:text-2xl font-semibold text-[#8EE3DF]">24/7</p>
                <p className="text-[11px] sm:text-xs text-[#A7ADBE] mt-0.5">Asistente & logs</p>
              </div>
              <div className="glass-panel-soft rounded-2xl p-2.5 sm:p-3.5">
                <p className="font-mono-num text-sm sm:text-2xl font-semibold text-[#C9B6E4]">NOA / AR</p>
                <p className="text-[11px] sm:text-xs text-[#A7ADBE] mt-0.5">Presencial & Online</p>
              </div>
            </div>
          </div>

          {/* Right ScrollWorld Visual Slot (poster + video ready) */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              {/* Floating back card */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#C9B6E4]/20 via-transparent to-[#8EE3DF]/20 blur-xl"
              />
              <div className="relative glass-panel rounded-[2rem] p-3 overflow-hidden">
                <div className="relative aspect-[4/5] rounded-[1.45rem] overflow-hidden bg-[#161616]">
                  <img
                    src="/media/mel2.jpg"
                    alt="Mel Vitorgan · Atleta NPC"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12151C] via-[#12151C]/20 to-transparent" />

                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#12151C]/75 backdrop-blur-md border border-white/10 text-[#8EE3DF]">
                      Mel Vitorgan · Atleta NPC
                    </span>
                    <span className="w-9 h-9 rounded-full bg-[#12151C]/75 backdrop-blur-md border border-white/15 flex items-center justify-center text-[#C9B6E4]">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 glass-panel-soft rounded-2xl p-4">
                    <div className="flex items-center justify-between text-xs text-[#A7ADBE] mb-1">
                      <span className="uppercase tracking-wider text-[#C9B6E4] font-semibold">
                        {currentStage.badge}
                      </span>
                      <span className="font-mono-num">
                        Scroll {Math.round(scrollProgress * 100)}%
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#F4F2F8]">{currentStage.title}</p>
                    <p className="text-xs text-[#A7ADBE] mt-1 line-clamp-2">{currentStage.subtitle}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: MÉTODO & TRANSICIÓN SCROLLWORLD */}
      <section
        id="metodo"
        className="relative z-10 min-h-[95svh] sm:min-h-[125vh] flex items-center py-16 sm:py-24 px-4 sm:px-8 lg:px-16"
      >
        <div className="max-w-7xl mx-auto w-full space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-[0.2em] text-[#8EE3DF]">
                <Sparkles className="w-3.5 h-3.5" />
                ScrollWorld · Método Vitorgan
              </span>
              <AnimatedSectionTitle
                as="h2"
                text="Del gimnasio a la tarima: precisión sin obsesión."
                className="font-display text-[clamp(1.65rem,6vw,3rem)] leading-[1.1] font-bold text-[#F4F2F8]"
              />
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#A7ADBE] leading-relaxed">
              Mientras recorrés el ScrollWorld, cada capa refleja cómo trabajamos: técnica grabada y corregida,
              progresión semanal y hábitos medibles para que tus resultados duren todo el año.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {METHOD_PILLARS.map((pillar) => (
              <article
                key={pillar.code}
                className="glass-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#C9B6E4]/35 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono-num text-sm font-semibold ${pillar.accent}`}>
                    {pillar.code}
                  </span>
                  <Activity className="w-4 h-4 text-white/30" />
                </div>
                <div className="space-y-2.5">
                  <h3 className="font-display text-xl font-bold text-[#F4F2F8]">{pillar.title}</h3>
                  <p className="text-sm text-[#A7ADBE] leading-relaxed">{pillar.desc}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Competition & Training Dual Media Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel rounded-3xl p-3">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#161616]">
                <img
                  src="/media/mel.jpg"
                  alt="Mel Vitorgan en tarima Wellness"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12151C]/90 via-[#12151C]/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono-num uppercase tracking-wider text-[#8EE3DF]">
                      Atleta Wellness · Tarima
                    </span>
                    <p className="text-sm font-semibold text-[#F4F2F8]">
                      Preparación estética, simetría y presencia escénica
                    </p>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-[#C9B6E4] shrink-0" />
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-3">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#161616]">
                <img
                  src="/media/mel-evolucion.jpg"
                  alt="Mel Vitorgan · NPC Argentina 3 años de evolución"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12151C]/90 via-[#12151C]/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono-num uppercase tracking-wider text-[#C9B6E4]">
                      NPC Argentina · 3 años de evolución
                    </span>
                    <p className="text-sm font-semibold text-[#F4F2F8]">
                      Desarrollo de tren inferior y disciplina sostenida
                    </p>
                  </div>
                  <Play className="w-5 h-5 text-[#8EE3DF] shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
