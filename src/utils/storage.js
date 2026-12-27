const LOGBOOK_KEY = 'mel_vitorgan_logbook_v1';
const CHECKIN_KEY = 'mel_vitorgan_checkin_v1';

const DEFAULT_LOGS = [
  {
    id: 'seed-1',
    date: 'Hoy · Bloque Fuerza',
    exercise: 'Sentadilla Trasera',
    sets: '4x5',
    loadKg: 95,
    rpeOrRir: 'RIR 2',
    source: 'Sesión',
  },
  {
    id: 'seed-2',
    date: 'Ayer · Bloque Glúteo',
    exercise: 'Hip Thrust con Barra',
    sets: '3x8',
    loadKg: 120,
    rpeOrRir: 'RPE 8.5',
    source: 'Sesión',
  },
];

export function loadLogbook() {
  try {
    const raw = localStorage.getItem(LOGBOOK_KEY);
    if (!raw) return DEFAULT_LOGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_LOGS;
  } catch {
    return DEFAULT_LOGS;
  }
}

export function saveLogbook(entries) {
  try {
    localStorage.setItem(LOGBOOK_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadCheckinDraft() {
  try {
    const raw = localStorage.getItem(CHECKIN_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveCheckinDraft(draft) {
  try {
    localStorage.setItem(CHECKIN_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage errors
  }
}
