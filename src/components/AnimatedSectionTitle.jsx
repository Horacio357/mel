import React, { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Editorial section title with:
 * 1) Subtle periodic wave loop (letters gently scale up & shift between lilac/turquoise).
 * 2) Direct pointer/finger sweep interaction (touchmove & pointermove via elementFromPoint).
 * Respects prefers-reduced-motion.
 */
export default function AnimatedSectionTitle({
  as: Tag = 'h2',
  segments,
  text,
  className = '',
  loopIntervalMs = 4800,
}) {
  const containerRef = useRef(null);
  const [hoverIdx, setHoverIdx] = useState(null);
  const [waveIdx, setWaveIdx] = useState(-1);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Build normalized word & character list with global character indices
  const { words, totalChars } = useMemo(() => {
    const rawSegments = segments && segments.length > 0 ? segments : [{ text: text || '', accent: false }];
    const builtWords = [];
    let charCounter = 0;

    rawSegments.forEach((seg) => {
      const tokens = seg.text.split(/(\s+)/);
      tokens.forEach((token) => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          builtWords.push({ type: 'space', value: ' ' });
        } else {
          const chars = Array.from(token).map((ch) => {
            const idx = charCounter;
            charCounter += 1;
            return { ch, idx, accent: Boolean(seg.accent) };
          });
          builtWords.push({ type: 'word', chars });
        }
      });
    });

    return { words: builtWords, totalChars: charCounter };
  }, [segments, text]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track visibility so off-screen titles don't waste timers
  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  // Periodic loop wave across characters
  useEffect(() => {
    if (reducedMotion || !isVisible || totalChars === 0) {
      setWaveIdx(-1);
      return;
    }

    let stepTimer = null;
    const runWave = () => {
      if (hoverIdx !== null) return;
      let current = 0;
      clearInterval(stepTimer);
      stepTimer = setInterval(() => {
        setWaveIdx(current);
        current += 1;
        if (current > totalChars + 3) {
          clearInterval(stepTimer);
          setWaveIdx(-1);
        }
      }, 38);
    };

    const initialTimer = setTimeout(runWave, 900);
    const loopTimer = setInterval(runWave, loopIntervalMs);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(loopTimer);
      clearInterval(stepTimer);
    };
  }, [reducedMotion, isVisible, totalChars, loopIntervalMs, hoverIdx]);

  const updatePointerAt = (clientX, clientY) => {
    if (reducedMotion) return;
    const el = document.elementFromPoint(clientX, clientY);
    const charEl = el?.closest?.('[data-char-idx]');
    if (charEl && containerRef.current?.contains(charEl)) {
      const idx = Number(charEl.getAttribute('data-char-idx'));
      if (!Number.isNaN(idx)) {
        setHoverIdx(idx);
        return;
      }
    }
    setHoverIdx(null);
  };

  const handlePointerMove = (e) => {
    updatePointerAt(e.clientX, e.clientY);
  };

  const handleTouchMove = (e) => {
    const t = e.touches?.[0];
    if (t) updatePointerAt(t.clientX, t.clientY);
  };

  const clearInteraction = () => setHoverIdx(null);

  const getCharStyle = (idx, isAccent) => {
    if (reducedMotion) {
      return isAccent ? { color: '#C9B6E4' } : undefined;
    }

    const activeCenter = hoverIdx !== null ? hoverIdx : waveIdx;
    const dist = activeCenter >= 0 ? Math.abs(idx - activeCenter) : 999;

    if (dist === 0) {
      return {
        transform: 'translateY(-3px) scale(1.16)',
        color: '#8EE3DF',
        textShadow: '0 0 18px rgba(142, 227, 223, 0.45)',
      };
    }
    if (dist === 1) {
      return {
        transform: 'translateY(-1.5px) scale(1.09)',
        color: '#C9B6E4',
        textShadow: '0 0 14px rgba(201, 182, 228, 0.35)',
      };
    }
    if (dist === 2) {
      return {
        transform: 'translateY(-0.5px) scale(1.04)',
        color: '#E5DCF5',
      };
    }

    return isAccent
      ? { color: '#C9B6E4' }
      : undefined;
  };

  return (
    <Tag
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={clearInteraction}
      onTouchStart={handleTouchMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={clearInteraction}
      onTouchCancel={clearInteraction}
      className={`select-none cursor-default ${className}`}
    >
      {words.map((item, wIdx) => {
        if (item.type === 'space') {
          return <React.Fragment key={`sp-${wIdx}`}> </React.Fragment>;
        }
        return (
          <span key={`w-${wIdx}`} className="inline-block whitespace-nowrap">
            {item.chars.map(({ ch, idx, accent }) => (
              <span
                key={idx}
                data-char-idx={idx}
                style={getCharStyle(idx, accent)}
                className="inline-block transition-[transform,color,text-shadow] duration-200 ease-out will-change-transform"
              >
                {ch}
              </span>
            ))}
          </span>
        );
      })}
    </Tag>
  );
}
