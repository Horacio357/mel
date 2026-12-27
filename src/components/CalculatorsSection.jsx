import React, { useMemo, useState } from 'react';
import {
  Dumbbell,
  Flame,
  BookmarkPlus,
  Check,
  Copy,
  MessageCircle,
  Info,
  ArrowUpRight,
} from 'lucide-react';
import { EXERCISES_1RM, PERCENTAGE_ZONES } from '../data/siteData';
import { buildWhatsAppUrl, copyToClipboard } from '../utils/whatsapp';
import AnimatedSectionTitle from './AnimatedSectionTitle';

const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentario (oficina / < 4k pasos)', factor: 1.2 },
  { id: 'light', label: 'Ligero (1–2 días gym / 5–7k pasos)', factor: 1.375 },
  { id: 'moderate', label: 'Moderado (3–4 días fuerza)', factor: 1.55 },
  { id: 'intense', label: 'Intenso (5–6 días fuerza + pasos)', factor: 1.725 },
  { id: 'athlete', label: 'Atleta (doble turno / alto gasto)', factor: 1.9 },
];

const GOALS = [
  { id: 'deficit', label: 'Déficit', multiplier: 0.82, proteinPerKg: 2.1, fatPerKg: 0.8, desc: '-18% sobre TDEE' },
  { id: 'recomp', label: 'Recomposición', multiplier: 1.0, proteinPerKg: 2.0, fatPerKg: 0.85, desc: 'Mantenimiento exacto' },
  { id: 'volumen', label: 'Volumen', multiplier: 1.12, proteinPerKg: 1.9, fatPerKg: 0.9, desc: '+12% superávit limpio' },
];

function roundHalf(val) {
  return Math.round(val * 2) / 2;
}

export default function CalculatorsSection({ onSaveToLogbook, onNavigate }) {
  // --- 1RM State ---
  const [exercise, setExercise] = useState(EXERCISES_1RM[0].name);
  const [loadKg, setLoadKg] = useState(80);
  const [reps, setReps] = useState(5);
  const [savedToast, setSavedToast] = useState(false);

  const estimated1RM = useMemo(() => {
    const cleanLoad = Math.max(1, Number(loadKg) || 0);
    const cleanReps = Math.min(10, Math.max(1, Number(reps) || 1));
    if (cleanReps === 1) return cleanLoad;
    return cleanLoad * (1 + cleanReps / 30);
  }, [loadKg, reps]);

  const percentageRows = useMemo(() => {
    return PERCENTAGE_ZONES.map((row) => ({
      ...row,
      kg: roundHalf((estimated1RM * row.pct) / 100),
    }));
  }, [estimated1RM]);

  const handleSave1RM = () => {
    onSaveToLogbook({
      exercise,
      sets: `Test ${reps}RM`,
      loadKg: Number(loadKg) || 0,
      rpeOrRir: `1RM est. ${roundHalf(estimated1RM)} kg`,
      source: 'Calc 1RM',
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  // --- Nutrition & Macros State ---
  const [sex, setSex] = useState('female');
  const [weight, setWeight] = useState(64);
  const [height, setHeight] = useState(166);
  const [age, setAge] = useState(26);
  const [activityId, setActivityId] = useState('moderate');
  const [goalId, setGoalId] = useState('recomp');
  const [copiedMacros, setCopiedMacros] = useState(false);

  const macroResult = useMemo(() => {
    const w = Math.max(35, Number(weight) || 60);
    const h = Math.max(120, Number(height) || 165);
    const a = Math.max(15, Number(age) || 25);
    const activity = ACTIVITY_LEVELS.find((l) => l.id === activityId) || ACTIVITY_LEVELS[2];
    const goal = GOALS.find((g) => g.id === goalId) || GOALS[1];

    // Mifflin-St Jeor Equation
    const sOffset = sex === 'male' ? 5 : -161;
    const bmr = 10 * w + 6.25 * h - 5 * a + sOffset;
    const tdee = bmr * activity.factor;
    const targetKcal = Math.round(tdee * goal.multiplier);

    const proteinG = Math.round(w * goal.proteinPerKg);
    const fatG = Math.round(w * goal.fatPerKg);
    const proteinKcal = proteinG * 4;
    const fatKcal = fatG * 9;
    const remainingKcal = Math.max(200, targetKcal - proteinKcal - fatKcal);
    const carbsG = Math.round(remainingKcal / 4);

    const totalMacroKcal = proteinKcal + fatKcal + carbsG * 4;
    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      targetKcal,
      goalLabel: goal.label,
      goalDesc: goal.desc,
      proteinG,
      carbsG,
      fatG,
      proteinPct: Math.round((proteinKcal / totalMacroKcal) * 100),
      carbsPct: Math.round(((carbsG * 4) / totalMacroKcal) * 100),
      fatPct: Math.round((fatKcal / totalMacroKcal) * 100),
    };
  }, [sex, weight, height, age, activityId, goalId]);

  const macroSummaryText = `Hola Mel! Calculé mis macros orientativos en tu web:\n• Objetivo: ${macroResult.goalLabel} (${macroResult.targetKcal} kcal/día · TDEE ${macroResult.tdee} kcal)\n• Proteínas: ${macroResult.proteinG} g\n• Carbohidratos: ${macroResult.carbsG} g\n• Grasas: ${macroResult.fatG} g\n• Datos: ${weight} kg · ${height} cm · ${age} años`;

  const handleCopyMacros = async () => {
    await copyToClipboard(macroSummaryText);
    setCopiedMacros(true);
    setTimeout(() => setCopiedMacros(false), 2200);
  };

  return (
    <section
      id="calculadoras"
      className="section-perf relative z-10 py-20 sm:py-28 px-4 sm:px-8 lg:px-16 bg-[#12151C]/86 backdrop-blur-[2px] border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono-num text-xs uppercase tracking-[0.22em] text-[#8EE3DF]">
              02 · Laboratorio de Cargas & Energía
            </span>
            <AnimatedSectionTitle
              as="h2"
              text="Calculadoras interactivas para entrenar con precisión."
              className="font-display text-[clamp(1.65rem,6vw,3rem)] leading-[1.1] font-bold text-[#F4F2F8]"
            />
          </div>
          <p className="text-sm text-[#A7ADBE] max-w-md">
            Estimá tu 1RM real con fórmula de Epley, guardalo directo en tu bitácora y calculá tus macros base con
            Mifflin-St Jeor.
          </p>
        </div>

        {/* Two Interactive Calculators */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-7">
          {/* 1RM CALCULATOR */}
          <div className="xl:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#C9B6E4]/15 border border-[#C9B6E4]/30 flex items-center justify-center text-[#C9B6E4]">
                    <Dumbbell className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F4F2F8]">Calculadora 1RM (Epley)</h3>
                    <p className="text-xs text-[#A7ADBE]">1RM = carga × (1 + reps / 30)</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] uppercase tracking-wider text-[#A7ADBE] block">1RM Estimado</span>
                  <span className="font-mono-num text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] bg-clip-text text-transparent">
                    {roundHalf(estimated1RM)} kg
                  </span>
                </div>
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-[#A7ADBE] mb-1.5" htmlFor="calc-exercise">
                    Ejercicio principal
                  </label>
                  <select
                    id="calc-exercise"
                    value={exercise}
                    onChange={(e) => setExercise(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-[#161616] border border-white/12 px-3.5 py-2.5 text-base sm:text-sm text-[#F4F2F8] focus:outline-none focus:border-[#C9B6E4]"
                  >
                    {EXERCISES_1RM.map((ex) => (
                      <option key={ex.id} value={ex.name}>
                        {ex.name} ({ex.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#A7ADBE] mb-1.5" htmlFor="calc-load">
                    Carga levantada (kg)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="calc-load"
                      type="number"
                      min="10"
                      max="400"
                      step="2.5"
                      value={loadKg}
                      onChange={(e) => setLoadKg(e.target.value)}
                      className="w-24 sm:w-28 min-h-[44px] rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-base sm:text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                    />
                    <input
                      type="range"
                      min="20"
                      max="240"
                      step="2.5"
                      value={Math.min(240, Math.max(20, Number(loadKg) || 20))}
                      onChange={(e) => setLoadKg(Number(e.target.value))}
                      aria-label="Deslizador de carga en kg"
                      className="mel-slider flex-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7ADBE] mb-1.5" htmlFor="calc-reps">
                    Repeticiones (1–10)
                  </label>
                  <div className="flex items-center justify-between rounded-xl bg-[#161616] border border-white/12 px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setReps((r) => Math.max(1, r - 1))}
                      className="w-8 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-[#F4F2F8] font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span id="calc-reps" className="font-mono-num text-sm font-semibold text-[#8EE3DF]">
                      {reps}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReps((r) => Math.min(10, r + 1))}
                      className="w-8 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-[#F4F2F8] font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Percentage Table (60% to 100%) */}
              <div className="rounded-2xl bg-[#161616]/85 border border-white/8 overflow-hidden">
                <div className="grid grid-cols-12 px-4 py-2.5 text-[11px] font-mono-num uppercase tracking-wider text-[#A7ADBE] border-b border-white/8">
                  <span className="col-span-3">% 1RM</span>
                  <span className="col-span-3">Carga</span>
                  <span className="col-span-6">Zona / Reps aprox.</span>
                </div>
                <div className="divide-y divide-white/5 max-h-[260px] overflow-y-auto thin-scroll">
                  {percentageRows.map((row) => (
                    <div
                      key={row.pct}
                      className={`grid grid-cols-12 items-center px-4 py-2 text-xs ${
                        row.pct === 100 ? 'bg-[#C9B6E4]/10' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="col-span-3 font-mono-num font-semibold text-[#C9B6E4]">{row.pct}%</span>
                      <span className="col-span-3 font-mono-num font-semibold text-[#F4F2F8]">{row.kg} kg</span>
                      <span className="col-span-6 text-[#A7ADBE]">
                        {row.zone} <span className="text-[#8EE3DF]/80">({row.reps})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Save to Logbook Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
              <button
                type="button"
                onClick={handleSave1RM}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#C9B6E4] text-[#12151C] hover:brightness-105 transition cursor-pointer"
              >
                {savedToast ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
                <span>{savedToast ? 'Guardado en tu bitácora' : 'Guardar en bitácora'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('herramientas')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8EE3DF] hover:underline cursor-pointer"
              >
                <span>Ver en Hub de Atletas</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* NUTRITION & MACROS CALCULATOR */}
          <div className="xl:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#8EE3DF]/15 border border-[#8EE3DF]/30 flex items-center justify-center text-[#8EE3DF]">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F4F2F8]">Nutrientes & Macros</h3>
                    <p className="text-xs text-[#A7ADBE]">Cálculo TDEE (Mifflin-St Jeor)</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] uppercase tracking-wider text-[#A7ADBE] block">Objetivo Diario</span>
                  <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#8EE3DF]">
                    {macroResult.targetKcal} kcal
                  </span>
                </div>
              </div>

              {/* Biometrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-[#A7ADBE] mb-1">Sexo</label>
                  <div className="grid grid-cols-2 rounded-xl bg-[#161616] border border-white/12 p-1">
                    {[
                      { id: 'female', label: 'Mujer' },
                      { id: 'male', label: 'Varón' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSex(opt.id)}
                        className={`py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          sex === opt.id ? 'bg-[#C9B6E4] text-[#12151C]' : 'text-[#A7ADBE]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="macro-weight" className="block text-xs text-[#A7ADBE] mb-1">
                    Peso (kg)
                  </label>
                  <input
                    id="macro-weight"
                    type="number"
                    min="35"
                    max="180"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                  />
                </div>

                <div>
                  <label htmlFor="macro-height" className="block text-xs text-[#A7ADBE] mb-1">
                    Altura (cm)
                  </label>
                  <input
                    id="macro-height"
                    type="number"
                    min="130"
                    max="220"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                  />
                </div>

                <div>
                  <label htmlFor="macro-age" className="block text-xs text-[#A7ADBE] mb-1">
                    Edad
                  </label>
                  <input
                    id="macro-age"
                    type="number"
                    min="16"
                    max="85"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-xl bg-[#161616] border border-white/12 px-3 py-2 font-mono-num text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                  />
                </div>
              </div>

              {/* Activity & Goal */}
              <div className="space-y-3">
                <div>
                  <label htmlFor="macro-activity" className="block text-xs text-[#A7ADBE] mb-1.5">
                    Nivel de actividad semanal
                  </label>
                  <select
                    id="macro-activity"
                    value={activityId}
                    onChange={(e) => setActivityId(e.target.value)}
                    className="w-full rounded-xl bg-[#161616] border border-white/12 px-3.5 py-2.5 text-sm text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
                  >
                    {ACTIVITY_LEVELS.map((act) => (
                      <option key={act.id} value={act.id}>
                        {act.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs text-[#A7ADBE] mb-1.5">Objetivo actual</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {GOALS.map((g) => {
                      const active = goalId === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGoalId(g.id)}
                          className={`rounded-xl px-3 py-2.5 text-left border transition cursor-pointer ${
                            active
                              ? 'bg-[#8EE3DF]/14 border-[#8EE3DF]/55 text-[#F4F2F8]'
                              : 'bg-[#161616]/80 border-white/10 text-[#A7ADBE] hover:border-white/25'
                          }`}
                        >
                          <span className="text-xs font-semibold block">{g.label}</span>
                          <span className="text-[10px] opacity-80 block mt-0.5">{g.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* TDEE Summary + Macro Bars */}
              <div className="rounded-2xl bg-[#161616]/85 border border-white/8 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A7ADBE] pb-2 border-b border-white/8">
                  <span>
                    BMR basal: <strong className="font-mono-num text-[#F4F2F8]">{macroResult.bmr} kcal</strong>
                  </span>
                  <span>
                    TDEE mantenimiento:{' '}
                    <strong className="font-mono-num text-[#C9B6E4]">{macroResult.tdee} kcal</strong>
                  </span>
                </div>

                {[
                  {
                    label: 'Proteínas',
                    grams: macroResult.proteinG,
                    pct: macroResult.proteinPct,
                    barClass: 'bg-[#8EE3DF]',
                    textClass: 'text-[#8EE3DF]',
                  },
                  {
                    label: 'Carbohidratos',
                    grams: macroResult.carbsG,
                    pct: macroResult.carbsPct,
                    barClass: 'bg-[#C9B6E4]',
                    textClass: 'text-[#C9B6E4]',
                  },
                  {
                    label: 'Grasas',
                    grams: macroResult.fatG,
                    pct: macroResult.fatPct,
                    barClass: 'bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF]',
                    textClass: 'text-[#F4F2F8]',
                  },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#F4F2F8]">{bar.label}</span>
                      <span className={`font-mono-num font-semibold ${bar.textClass}`}>
                        {bar.grams} g <span className="text-[#A7ADBE] font-normal">({bar.pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${bar.barClass}`}
                        style={{ width: `${Math.min(100, Math.max(8, bar.pct))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Export & Disclaimer */}
            <div className="space-y-3 pt-2 border-t border-white/8">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyMacros}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/8 border border-white/12 text-[#F4F2F8] hover:bg-white/12 transition cursor-pointer"
                >
                  {copiedMacros ? <Check className="w-4 h-4 text-[#8EE3DF]" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedMacros ? 'Resumen copiado' : 'Copiar resumen'}</span>
                </button>

                <a
                  href={buildWhatsAppUrl(macroSummaryText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#8EE3DF] to-[#C9B6E4] text-[#12151C] hover:brightness-105 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enviar a WhatsApp</span>
                </a>
              </div>

              <p className="flex items-start gap-2 text-[11px] text-[#A7ADBE]/85 leading-relaxed">
                <Info className="w-3.5 h-3.5 text-[#C9B6E4] shrink-0 mt-0.5" />
                <span>
                  Valores orientativos basados en ecuaciones estándar. Estas calculadoras no reemplazan el
                  asesoramiento médico ni nutricional individualizado.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
