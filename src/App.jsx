import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import SideIndicator from './components/SideIndicator';
import ScrollWorldSection from './components/ScrollWorldSection';
import { loadLogbook, saveLogbook } from './utils/storage';
import { SECTION_LINKS } from './data/siteData';

const CalculatorsSection = lazy(() => import('./components/CalculatorsSection'));
const AthletesCarousel3D = lazy(() => import('./components/AthletesCarousel3D'));
const AthleteHubSection = lazy(() => import('./components/AthleteHubSection'));
const PlansSection = lazy(() => import('./components/PlansSection'));
const BotDrawer = lazy(() => import('./components/BotDrawer'));
const Footer = lazy(() => import('./components/Footer'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [botOpen, setBotOpen] = useState(false);
  const [logbook, setLogbook] = useState(() => loadLogbook());
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const lenisRef = useRef(null);

  // Listen for OS prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Global tactile press animation + pastel ripple on button/CTA clicks & taps
  useEffect(() => {
    if (reducedMotion) return;

    const handlePointerDown = (e) => {
      const target = e.target?.closest?.('button, a[href]');
      if (!target || target.dataset.noBtnPop === 'true') return;

      target.classList.remove('mel-btn-pop');
      void target.offsetWidth;
      target.classList.add('mel-btn-pop');
      const cleanupClass = () => target.classList.remove('mel-btn-pop');
      target.addEventListener('animationend', cleanupClass, { once: true });

      const ripple = document.createElement('span');
      ripple.className = 'mel-tap-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 440);
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [reducedMotion]);

  // Initialize Lenis + GSAP ScrollTrigger sync
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Track active section (including lazy-mounted sections via MutationObserver)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-32% 0px -45% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    const observeAll = () => {
      SECTION_LINKS.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el) observer.observe(el);
      });
    };

    observeAll();
    const mut = new MutationObserver(observeAll);
    mut.observe(document.body, { childList: true, subtree: true });

    return () => {
      mut.disconnect();
      observer.disconnect();
    };
  }, []);

  // Persist logbook changes
  useEffect(() => {
    saveLogbook(logbook);
  }, [logbook]);

  const handleNavigate = useCallback(
    (sectionId) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [reducedMotion]
  );

  const handleAddLogEntry = useCallback((entry) => {
    const nowLabel = new Date().toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    const newEntry = {
      id: `log-${Date.now()}`,
      date: nowLabel,
      ...entry,
    };
    setLogbook((prev) => [newEntry, ...prev]);
  }, []);

  const handleDeleteLogEntry = useCallback((id) => {
    setLogbook((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearLogbook = useCallback(() => {
    setLogbook([]);
  }, []);

  return (
    <div className="min-h-screen text-[#F4F2F8] relative isolate">
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />
      <SideIndicator activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="relative z-10">
        <ScrollWorldSection onNavigate={handleNavigate} reducedMotion={reducedMotion} />
        <Suspense fallback={<div className="min-h-[40vh]" />}>
          <CalculatorsSection onSaveToLogbook={handleAddLogEntry} onNavigate={handleNavigate} />
          <AthletesCarousel3D reducedMotion={reducedMotion} />
          <AthleteHubSection
            logbook={logbook}
            onAddLogEntry={handleAddLogEntry}
            onDeleteLogEntry={handleDeleteLogEntry}
            onClearLogbook={handleClearLogbook}
          />
          <PlansSection onOpenBot={() => setBotOpen(true)} />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
        <BotDrawer open={botOpen} onToggle={setBotOpen} onNavigate={handleNavigate} />
      </Suspense>
    </div>
  );
}
