import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardList,
  Flame,
  Disc,
  Timer,
  Send,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  MessageCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WARMUP_PROTOCOLS } from '../data/siteData';
import { buildWhatsAppUrl, copyToClipboard } from '../utils/whatsapp';
import { loadCheckinDraft, saveCheckinDraft } from '../utils/storage';
import AnimatedSectionTitle from './AnimatedSectionTitle';

const HUB_TABS = [
  { id: 'logbook', label: 'Bitácora rápida', icon: ClipboardList },
  { id: 'warmup', label: 'Warm-up', icon: Flame },
  { id: 'plates', label: 'Discos barra', icon: Disc },
  { id: 'timer', label: 'Timer / EMOM', icon: Timer },
  { id: 'checkin', label: 'Check-in semanal', icon: Send },
];

const KG_PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
const LB_PLATES = [45, 35, 25, 10, 5, 2.5];

const PLATE_COLORS = {
  25: 'bg-rose-400/80 border-rose-300 text-[#12151C] h-20',
  45: 'bg-[#8EE3DF]/85 border-[#8EE3DF] text-[#12151C] h-20',
  20: 'bg-[#8EE3DF]/85 border-[#8EE3DF] text-[#12151C] h-18',
  35: 'bg-[#C9B6E4]/85 border-[#C9B6E4] text-[#12151C] h-18',
  15: 'bg-amber-300/85 border-amber-200 text-[#12151C] h-16',
  10: 'bg-[#C9B6E4]/85 border-[#C9B6E4] text-[#12151C] h-14',
  5: 'bg-slate-200/85 border-white text-[#12151C] h-12',
  2.5: 'bg-slate-400/85 border-slate-300 text-[#12151C] h-10',
  1.25: 'bg-slate-500/85 border-slate-400 text-[#F4F2F8] h-9',
};

function playChime(muted) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Audio playback safely ignored if unavailable
  }
}

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function AthleteHubSection({ logbook, onAddLogEntry, onDeleteLogEntry, onClearLogbook }) {
  const [activeTab, setActiveTab] = useState('logbook');

  // --- 1. Bitácora State ---
  const [logExercise, setLogExercise] = useState('Hip Thrust con Barra');
  const [logSets, setLogSets] = useState('4x8');
  const [logLoad, setLogLoad] = useState('110');
  const [logRpe, setLogRpe] = useState('RIR 2');

  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!logExercise.trim()) return;
    onAddLogEntry({
      exercise: logExercise.trim(),
      sets: logSets.trim() || '3x10',
      loadKg: Number(logLoad) || 0,
      rpeOrRir: logRpe.trim() || 'RPE 8',
      source: 'Sesión',
    });
  };

  // --- 2. Warm-up Generator State ---
  const [warmupPattern, setWarmupPattern] = useState('lower');
  const [checkedSteps, setCheckedSteps] = useState({});

  const currentWarmup = WARMUP_PROTOCOLS[warmupPattern];
  const toggleWarmupItem = (key) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // --- 3. Plate Calculator State ---
  const [unit, setUnit] = useState('kg');
  const [targetWeight, setTargetWeight] = useState(100);

  const handleUnitToggle = (nextUnit) => {
    if (nextUnit === unit) return;
    if (nextUnit === 'lb') {
      setTargetWeight((w) => Math.round((Number(w) || 20) * 2.20462));
    } else {
      setTargetWeight((w) => Math.round((Number(w) || 45) / 2.20462));
    }
    setUnit(nextUnit);
  };

  const plateBreakdown = useMemo(() => {
    const barWeight = unit === 'kg' ? 20 : 45;
    const available = unit === 'kg' ? KG_PLATES : LB_PLATES;
    const cleanTarget = Math.max(barWeight, Number(targetWeight) || barWeight);
    let perSideRemaining = (cleanTarget - barWeight) / 2;
    const platesPerSide = [];

    for (const plate of available) {
      const count = Math.floor((perSideRemaining + 1e-6) / plate);
      if (count > 0) {
        platesPerSide.push({ weight: plate, count });
        perSideRemaining = Number((perSideRemaining - count * plate).toFixed(3));
      }
    }

    const perSideLoaded = platesPerSide.reduce((acc, p) => acc + p.weight * p.count, 0);
    const actualTotal = Number((barWeight + perSideLoaded * 2).toFixed(2));
    const diff = Number((cleanTarget - actualTotal).toFixed(2));

    return { barWeight, platesPerSide, perSideLoaded, actualTotal, diff };
  }, [targetWeight, unit]);

  // --- 4. Timer & EMOM / AMRAP State ---
  const [timerMode, setTimerMode] = useState('rest'); // rest | emom | amrap
  const [presetSec, setPresetSec] = useState(90);
  const [emomMinutes, setEmomMinutes] = useState(8);
  const [amrapMinutes, setAmrapMinutes] = useState(10);
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [running, setRunning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [emomRound, setEmomRound] = useState(1);
  const intervalRef = useRef(null);

  const selectTimerMode = (mode) => {
    setRunning(false);
    setTimerMode(mode);
    if (mode === 'rest') {
      setSecondsLeft(presetSec);
    } else if (mode === 'emom') {
      setEmomRound(1);
      setSecondsLeft(60);
    } else {
      setSecondsLeft(amrapMinutes * 60);
    }
  };

  const applyRestPreset = (sec) => {
    setRunning(false);
    setTimerMode('rest');
    setPresetSec(sec);
    setSecondsLeft(sec);
  };

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          playChime(muted);
          if (timerMode === 'emom') {
            if (emomRound < emomMinutes) {
              setEmomRound((r) => r + 1);
              return 60;
            }
          }
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, timerMode, emomRound, emomMinutes, muted]);

  const resetTimer = () => {
    setRunning(false);
    if (timerMode === 'rest') setSecondsLeft(presetSec);
    else if (timerMode === 'emom') {
      setEmomRound(1);
      setSecondsLeft(60);
    } else {
      setSecondsLeft(amrapMinutes * 60);
    }
  };

  // --- 5. Weekly Check-in State ---
  const initialDraft = useMemo(() => loadCheckinDraft(), []);
  const [checkinWeight, setCheckinWeight] = useState(initialDraft?.weight ?? '63.8');
  const [checkinSleep, setCheckinSleep] = useState(initialDraft?.sleep ?? '7.5');
  const [checkinFatigue, setCheckinFatigue] = useState(initialDraft?.fatigue ?? 4);
  const [checkinNotes, setCheckinNotes] = useState(
    initialDraft?.notes ?? 'Buena energía en tren inferior, cumplí 4/4 sesiones.'
  );
  const [copiedCheckin, setCopiedCheckin] = useState(false);

  useEffect(() => {
    saveCheckinDraft({
      weight: checkinWeight,
      sleep: checkinSleep,
      fatigue: checkinFatigue,
      notes: checkinNotes,
    });
  }, [checkinWeight, checkinSleep, checkinFatigue, checkinNotes]);

  const checkinFormatted = `*Check-in Semanal · Mel Vitorgan*\n• Peso promedio: ${checkinWeight} kg\n• Sueño promedio: ${checkinSleep} h/noche\n• Fatiga percibida: ${checkinFatigue}/10\n• Sensaciones / notas: ${checkinNotes || 'Sin observaciones'}`;

  const handleCopyCheckin = async () => {
    await copyToClipboard(checkinFormatted);
    setCopiedCheckin(true);
    setTimeout(() => setCopiedCheckin(false), 2200);
  };

  return (
    <section
      id="herramientas"
      className="section-perf relative z-10 py-20 sm:py-28 px-4 sm:px-8 lg:px-16 bg-[#12151C]/88 backdrop-blur-[2px] border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono-num text-xs uppercase tracking-[0.22em] text-[#8EE3DF]">
              04 · Hub de Herramientas para Atletas
            </span>
            <AnimatedSectionTitle
              as="h2"
              text="Tu consola de entrenamiento en el gimnasio."
              className="font-display text-[clamp(1.65rem,6vw,3rem)] leading-[1.1] font-bold text-[#F4F2F8]"
            />
          </div>
          <p className="text-sm text-[#A7ADBE] max-w-md">
            Registrá series en vivo, armá tu entrada en calor, calculá discos por lado, controlá descansos o
            EMOM/AMRAP y enviá tu check-in semanal en segundos.
          </p>
        </div>

        {/* Navigation Tabs (horizontal scroll on narrow mobile, wrapped on tablet+) */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 -mx-1 px-1">
          {HUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 min-h-[44px] rounded-2xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#C9B6E4]/25 to-[#8EE3DF]/20 border-[#C9B6E4]/50 text-[#F4F2F8] shadow-[0_8px_24px_rgba(201,182,228,0.14)]'
                    : 'bg-[#161616]/80 border-white/10 text-[#A7ADBE] hover:text-[#F4F2F8] hover:border-white/25'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#8EE3DF]' : 'text-[#A7ADBE]'}`} />
                <span>{tab.label}</span>
                {tab.id === 'logbook' && (
                  <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded-md bg-white/10 text-[#C9B6E4]">
                    {logbook.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tool Panels */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          {/* 1. BITÁCORA RÁPIDA */}
          {activeTab === 'logbook' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handleLogSubmit} className="lg:col-span-5 space-y-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F2F8]">Bitácora rápida de sesiones</h3>
                  <p className="text-xs text-[#A7ADBE] mt-1">
                    Se guarda automáticamente en este dispositivo (`localStorage`), incluyendo tus tests de 1RM.
                  </p>
                </div>

                <div>
                  <label htmlFor="log-ex" className="block text-xs text-[#A7ADBE] mb-1">
                    Ejercicio
                  </label>
                  <input
                    id="log-ex"
                    type="text"
                    value={logExercise}
                    onChange={(e) => setLogExercise(e.target.value)}
                    placeholder="Ej. Sentadilla Trasera"
                    className="w-full rounded-xl bg-[#161616] border border-white/12 px-3.5 py-2.5 text-sm text-[#F4F2F8] focus:outline-none focus:border-[#C9B6E4]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="log-sets" className="block text-xs text-[#A7ADBE] mb-1">
                      Serie × Reps
                    </label>
                    <input
                      id="log-sets"
                      type="text"
                      value={logSets}
                      onChange={(e) => setLogSets(e.target.value)}
                      placeholder="4x8"
                      className="w-full rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="log-load" className="block text-xs text-[#A7ADBE] mb-1">
                      Carga (kg)
                    </label>
                    <input
                      id="log-load"
                      type="number"
                      step="0.5"
                      min="0"
                      value={logLoad}
                      onChange={(e) => setLogLoad(e.target.value)}
                      className="w-full rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="log-rpe" className="block text-xs text-[#A7ADBE] mb-1">
                      RPE / RIR
                    </label>
                    <input
                      id="log-rpe"
                      type="text"
                      value={logRpe}
                      onChange={(e) => setLogRpe(e.target.value)}
                      placeholder="RIR 2"
                      className="w-full rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] text-[#12151C] hover:brightness-105 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Registrar serie en bitácora</span>
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-num uppercase tracking-wider text-[#C9B6E4]">
                    Registros guardados ({logbook.length})
                  </span>
                  {logbook.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearLogbook}
                      className="text-xs text-[#A7ADBE] hover:text-rose-300 transition cursor-pointer"
                    >
                      Vaciar bitácora
                    </button>
                  )}
                </div>

                {logbook.length === 0 ? (
                  <div className="rounded-2xl bg-[#161616]/75 border border-dashed border-white/15 p-8 text-center text-sm text-[#A7ADBE]">
                    Todavía no hay series registradas. Agregá una a la izquierda o guardá un cálculo desde 1RM.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto thin-scroll pr-1">
                    {logbook.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl bg-[#161616]/85 border border-white/8 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm text-[#F4F2F8] truncate">{entry.exercise}</p>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num bg-[#C9B6E4]/15 text-[#C9B6E4]">
                              {entry.source}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#A7ADBE] mt-0.5">{entry.date}</p>
                        </div>

                        <div className="flex items-center gap-4 ml-auto">
                          <div className="text-right font-mono-num">
                            <span className="text-sm font-semibold text-[#8EE3DF] block">
                              {entry.sets} · {entry.loadKg} kg
                            </span>
                            <span className="text-[11px] text-[#A7ADBE]">{entry.rpeOrRir}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteLogEntry(entry.id)}
                            aria-label={`Eliminar ${entry.exercise}`}
                            className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 text-[#A7ADBE] hover:text-rose-300 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. GENERADOR DE WARM-UP */}
          {activeTab === 'warmup' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F2F8]">
                    Generador de warm-up inteligente
                  </h3>
                  <p className="text-xs text-[#A7ADBE] mt-1">{currentWarmup.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'lower', label: 'Tren inferior' },
                    { id: 'upper', label: 'Tren superior' },
                    { id: 'fullbody', label: 'Full body / Core' },
                  ].map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setWarmupPattern(pat.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        warmupPattern === pat.id
                          ? 'bg-[#8EE3DF] text-[#12151C] border-[#8EE3DF]'
                          : 'bg-[#161616] text-[#A7ADBE] border-white/10 hover:text-[#F4F2F8]'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCheckedSteps({})}
                    className="px-3 py-2 rounded-xl text-xs text-[#C9B6E4] bg-white/5 hover:bg-white/10 transition cursor-pointer"
                  >
                    Reiniciar checks
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {currentWarmup.phases.map((phase) => (
                  <div
                    key={phase.title}
                    className="rounded-2xl bg-[#161616]/85 border border-white/8 p-5 space-y-3.5"
                  >
                    <h4 className="font-display text-sm font-bold text-[#C9B6E4]">{phase.title}</h4>
                    <ul className="space-y-2.5">
                      {phase.items.map((item, idx) => {
                        const key = `${warmupPattern}-${phase.title}-${idx}`;
                        const done = Boolean(checkedSteps[key]);
                        return (
                          <li key={key}>
                            <button
                              type="button"
                              onClick={() => toggleWarmupItem(key)}
                              className="w-full flex items-start gap-2.5 text-left text-xs leading-relaxed cursor-pointer group"
                            >
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-[#8EE3DF] shrink-0 mt-0.5" />
                              ) : (
                                <Circle className="w-4 h-4 text-white/30 group-hover:text-[#C9B6E4] shrink-0 mt-0.5" />
                              )}
                              <span className={done ? 'line-through text-[#A7ADBE]/60' : 'text-[#F4F2F8]'}>
                                {item}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. CALCULADORA DE DISCOS */}
          {activeTab === 'plates' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F4F2F8]">Calculadora de discos</h3>
                    <p className="text-xs text-[#A7ADBE] mt-1">
                      Barra olímpica ({plateBreakdown.barWeight} {unit}) · Desglose exacto por lado
                    </p>
                  </div>

                  {/* kg / lb toggle */}
                  <div className="inline-flex rounded-xl bg-[#161616] border border-white/12 p-1">
                    {['kg', 'lb'].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => handleUnitToggle(u)}
                        className={`px-3 py-1 rounded-lg font-mono-num text-xs font-semibold uppercase transition cursor-pointer ${
                          unit === u ? 'bg-[#C9B6E4] text-[#12151C]' : 'text-[#A7ADBE]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="plate-target" className="block text-xs text-[#A7ADBE] mb-1.5">
                    Peso total objetivo ({unit})
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="plate-target"
                      type="number"
                      min={plateBreakdown.barWeight}
                      step={unit === 'kg' ? 2.5 : 5}
                      value={targetWeight}
                      onChange={(e) => setTargetWeight(e.target.value)}
                      className="w-28 rounded-xl bg-[#161616] border border-white/12 px-3.5 py-2.5 font-mono-num text-base font-semibold text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                    />
                    <input
                      type="range"
                      min={plateBreakdown.barWeight}
                      max={unit === 'kg' ? 240 : 525}
                      step={unit === 'kg' ? 2.5 : 5}
                      value={Math.max(plateBreakdown.barWeight, Number(targetWeight) || plateBreakdown.barWeight)}
                      onChange={(e) => setTargetWeight(Number(e.target.value))}
                      aria-label="Peso total objetivo"
                      className="mel-slider flex-1"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#161616]/85 border border-white/8 p-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A7ADBE]">Carga por lado:</span>
                    <span className="font-mono-num font-semibold text-[#8EE3DF]">
                      {plateBreakdown.perSideLoaded} {unit} / lado
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A7ADBE]">Total cargado en barra:</span>
                    <span className="font-mono-num font-semibold text-[#F4F2F8]">
                      {plateBreakdown.actualTotal} {unit}
                    </span>
                  </div>
                  {plateBreakdown.diff !== 0 && (
                    <p className="text-[11px] text-[#C9B6E4] pt-1">
                      Nota: diferencia de {plateBreakdown.diff} {unit} por disponibilidad estándar de discos.
                    </p>
                  )}
                </div>
              </div>

              {/* Visual Barbell Sleeve Preview */}
              <div className="lg:col-span-7 space-y-5">
                <div className="rounded-2xl bg-[#161616]/90 border border-white/8 p-6 overflow-x-auto">
                  <p className="text-[11px] font-mono-num uppercase tracking-wider text-[#A7ADBE] mb-4">
                    Vista lateral de carga (1 lado de la barra)
                  </p>
                  <div className="flex items-center min-h-[112px]">
                    {/* Bar shaft */}
                    <div className="w-16 sm:w-24 h-3.5 rounded-l-full bg-gradient-to-r from-slate-500 to-slate-300 shrink-0" />
                    {/* Collar */}
                    <div className="w-3.5 h-10 rounded-sm bg-slate-200 border border-slate-400 shrink-0" />
                    {/* Loaded plates */}
                    <div className="flex items-center gap-1 px-1">
                      {plateBreakdown.platesPerSide.length === 0 ? (
                        <span className="text-xs text-[#A7ADBE] px-3">Solo barra ({plateBreakdown.barWeight} {unit})</span>
                      ) : (
                        plateBreakdown.platesPerSide.flatMap((group) =>
                          Array.from({ length: group.count }).map((_, i) => (
                            <div
                              key={`${group.weight}-${i}`}
                              className={`w-7 sm:w-8 rounded-md border flex items-center justify-center font-mono-num text-[10px] font-bold shadow-md ${
                                PLATE_COLORS[group.weight] || 'bg-[#C9B6E4] text-[#12151C] h-14'
                              }`}
                              title={`${group.weight} ${unit}`}
                            >
                              {group.weight}
                            </div>
                          ))
                        )
                      )}
                    </div>
                    {/* Sleeve end */}
                    <div className="flex-1 min-w-[32px] h-4 rounded-r-md bg-slate-400/70" />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {plateBreakdown.platesPerSide.map((p) => (
                    <span
                      key={p.weight}
                      className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 font-mono-num text-xs text-[#F4F2F8]"
                    >
                      <strong className="text-[#8EE3DF]">{p.count}×</strong> {p.weight} {unit} por lado
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. TEMPORIZADOR DESCANSO & EMOM / AMRAP */}
          {activeTab === 'timer' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F2F8]">
                    Temporizador de descanso & EMOM / AMRAP
                  </h3>
                  <p className="text-xs text-[#A7ADBE] mt-1">
                    Presets rápidos de recuperación entre series o bloques metabólicos cronometrados.
                  </p>
                </div>

                {/* Mode Tabs */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'rest', label: 'Descanso' },
                    { id: 'emom', label: 'EMOM' },
                    { id: 'amrap', label: 'AMRAP' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => selectTimerMode(m.id)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        timerMode === m.id
                          ? 'bg-[#C9B6E4] text-[#12151C] border-[#C9B6E4]'
                          : 'bg-[#161616] text-[#A7ADBE] border-white/10 hover:text-[#F4F2F8]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {timerMode === 'rest' && (
                  <div className="space-y-2">
                    <span className="text-xs text-[#A7ADBE] block">Presets recomendados</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: '1:30 · Accesorios', sec: 90 },
                        { label: '2:30 · Hipertrofia', sec: 150 },
                        { label: '3:00 · Fuerza', sec: 180 },
                      ].map((p) => (
                        <button
                          key={p.sec}
                          type="button"
                          onClick={() => applyRestPreset(p.sec)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-mono-num border transition cursor-pointer ${
                            presetSec === p.sec
                              ? 'bg-[#8EE3DF]/20 border-[#8EE3DF]/50 text-[#8EE3DF]'
                              : 'bg-[#161616] border-white/10 text-[#A7ADBE] hover:text-[#F4F2F8]'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {timerMode === 'emom' && (
                  <div className="flex items-center gap-3">
                    <label htmlFor="emom-mins" className="text-xs text-[#A7ADBE]">
                      Duración total (rondas de 1 min):
                    </label>
                    <select
                      id="emom-mins"
                      value={emomMinutes}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setEmomMinutes(val);
                        setRunning(false);
                        setEmomRound(1);
                        setSecondsLeft(60);
                      }}
                      className="rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-xs text-[#F4F2F8]"
                    >
                      {[6, 8, 10, 12, 16].map((n) => (
                        <option key={n} value={n}>
                          {n} min ({n} rondas)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {timerMode === 'amrap' && (
                  <div className="flex items-center gap-3">
                    <label htmlFor="amrap-mins" className="text-xs text-[#A7ADBE]">
                      Ventana AMRAP:
                    </label>
                    <select
                      id="amrap-mins"
                      value={amrapMinutes}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setAmrapMinutes(val);
                        setRunning(false);
                        setSecondsLeft(val * 60);
                      }}
                      className="rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-xs text-[#F4F2F8]"
                    >
                      {[5, 8, 10, 12, 15, 20].map((n) => (
                        <option key={n} value={n}>
                          {n}:00 minutos
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Digital Clock & Controls */}
              <div className="lg:col-span-6 rounded-3xl bg-[#161616]/90 border border-white/10 p-6 sm:p-8 flex flex-col items-center text-center gap-5">
                <div className="flex items-center justify-between w-full text-xs text-[#A7ADBE]">
                  <span className="font-mono-num uppercase tracking-wider text-[#C9B6E4]">
                    {timerMode === 'rest'
                      ? 'Modo Descanso'
                      : timerMode === 'emom'
                      ? `EMOM · Ronda ${emomRound} / ${emomMinutes}`
                      : `AMRAP · ${amrapMinutes} min`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
                    className="p-1.5 rounded-lg bg-white/5 text-[#A7ADBE] hover:text-[#F4F2F8] cursor-pointer"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <div className="font-mono-num text-5xl sm:text-6xl font-bold tracking-tight bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] bg-clip-text text-transparent">
                  {formatClock(secondsLeft)}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold bg-gradient-to-r from-[#8EE3DF] to-[#C9B6E4] text-[#12151C] hover:brightness-105 transition cursor-pointer"
                  >
                    {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{running ? 'Pausar' : 'Iniciar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetTimer}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium bg-white/5 border border-white/10 text-[#F4F2F8] hover:bg-white/10 transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reiniciar</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. CHECK-IN SEMANAL RÁPIDO */}
          {activeTab === 'checkin' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F2F8]">Check-in semanal rápido</h3>
                  <p className="text-xs text-[#A7ADBE] mt-1">
                    Completá tus métricas semanales y enviá el reporte formateado directo al WhatsApp de Mel.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ci-weight" className="block text-xs text-[#A7ADBE] mb-1">
                      Peso promedio (kg)
                    </label>
                    <input
                      id="ci-weight"
                      type="number"
                      step="0.1"
                      value={checkinWeight}
                      onChange={(e) => setCheckinWeight(e.target.value)}
                      className="w-full rounded-xl bg-[#161616] border border-white/12 px-3.5 py-2.5 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="ci-sleep" className="block text-xs text-[#A7ADBE] mb-1">
                      Sueño (horas/noche)
                    </label>
                    <input
                      id="ci-sleep"
                      type="number"
                      step="0.5"
                      min="3"
                      max="12"
                      value={checkinSleep}
                      onChange={(e) => setCheckinSleep(e.target.value)}
                      className="w-full rounded-xl bg-[#161616] border border-white/12 px-3.5 py-2.5 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#A7ADBE]">Fatiga acumulada (1 muy fresco · 10 agotado)</span>
                    <span className="font-mono-num font-semibold text-[#C9B6E4]">{checkinFatigue}/10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={checkinFatigue}
                    onChange={(e) => setCheckinFatigue(Number(e.target.value))}
                    className="mel-slider w-full"
                  />
                </div>

                <div>
                  <label htmlFor="ci-notes" className="block text-xs text-[#A7ADBE] mb-1">
                    Notas de la semana (cargas, apetito, molestias)
                  </label>
                  <textarea
                    id="ci-notes"
                    rows={3}
                    value={checkinNotes}
                    onChange={(e) => setCheckinNotes(e.target.value)}
                    className="w-full rounded-xl bg-[#161616] border border-white/12 px-3.5 py-2.5 text-sm text-[#F4F2F8] focus:outline-none focus:border-[#C9B6E4]"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#161616]/90 border border-white/10 p-5">
                <div className="space-y-3">
                  <span className="text-[11px] font-mono-num uppercase tracking-wider text-[#8EE3DF]">
                    Vista previa lista para WhatsApp
                  </span>
                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#F4F2F8] bg-[#12151C] rounded-xl p-4 border border-white/8 leading-relaxed">
                    {checkinFormatted}
                  </pre>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyCheckin}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/8 border border-white/12 text-[#F4F2F8] hover:bg-white/12 transition cursor-pointer"
                  >
                    {copiedCheckin ? <Check className="w-4 h-4 text-[#8EE3DF]" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCheckin ? 'Copiado' : 'Copiar texto'}</span>
                  </button>

                  <a
                    href={buildWhatsAppUrl(checkinFormatted)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#8EE3DF] to-[#C9B6E4] text-[#12151C] hover:brightness-105 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar check-in por WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
