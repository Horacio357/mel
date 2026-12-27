export const BRAND_CONFIG = {
  name: 'Mel Vitorgan',
  tagline: 'Entrenadora Personal & Atleta Fitness',
  location: 'San Miguel de Tucumán, Argentina',
  studio: 'Saku Studio',
  whatsappNumber: '5493815550192', // Reemplazar por número real en formato internacional sin +
  instagramHandle: '@melvitorgan',
  aliasPago: 'MEL.VITORGAN.FIT',
  cbuEjemplo: '0000003100049201847291',
};

export const SECTION_LINKS = [
  { id: 'hero', navLabel: 'Inicio', indicatorCode: '01', indicatorLabel: 'Hero' },
  { id: 'metodo', navLabel: 'Método', indicatorCode: null, indicatorLabel: null },
  { id: 'calculadoras', navLabel: 'Calculadoras', indicatorCode: '02', indicatorLabel: 'Calculadoras' },
  { id: 'atletas', navLabel: 'Atletas 3D', indicatorCode: '03', indicatorLabel: 'Atletas 3D' },
  { id: 'herramientas', navLabel: 'Herramientas', indicatorCode: '04', indicatorLabel: 'Hub' },
  { id: 'planes', navLabel: 'Planes', indicatorCode: '05', indicatorLabel: 'Planes' },
];

export const SCROLL_STAGES = [
  {
    id: 'stage-hero',
    badge: '01 · Tucumán & Online',
    title: 'Fuerza medible, estética atlética.',
    subtitle: 'Bloques periodizados de hipertrofia y fuerza con seguimiento real desde Tucumán hacia todo el país.',
    poster: '/media/mel.jpg',
    videoSrc: '', // Colocar /media/hero-clip.mp4 cuando esté disponible
    accent: 'lilac',
  },
  {
    id: 'stage-method',
    badge: '02 · Método Vitorgan',
    title: 'Técnica limpia, sobrecarga progresiva y adherencia.',
    subtitle: 'Cada serie tiene intención: control de RIR/RPE, biomecánica aplicada y nutrición sin extremismos.',
    poster: '/media/mel2.jpg',
    videoSrc: '', // Colocar /media/reel-strength.mp4
    accent: 'turquoise',
  },
  {
    id: 'stage-comp',
    badge: '03 · Tarima & Disciplina',
    title: 'Mentalidad de atleta aplicada a tu vida real.',
    subtitle: 'De tus primeros 60 kg en sentadilla a preparación de tarima con métricas claras semana a semana.',
    poster: '/media/mel-evolucion.jpg',
    videoSrc: '', // Colocar /media/reel-stage-comp.mp4
    accent: 'lilac',
  },
];

export const EXERCISES_1RM = [
  { id: 'squat', name: 'Sentadilla Trasera', category: 'Tren Inferior' },
  { id: 'bench', name: 'Press Banca Plano', category: 'Empuje' },
  { id: 'deadlift', name: 'Peso Muerto Convencional', category: 'Bisagra' },
  { id: 'hipthrust', name: 'Hip Thrust con Barra', category: 'Glúteo' },
  { id: 'ohp', name: 'Press Militar de Pie', category: 'Hombros' },
  { id: 'row', name: 'Remo con Barra', category: 'Tracción' },
];

export const PERCENTAGE_ZONES = [
  { pct: 100, reps: '1 rep', zone: '1RM Máximo / Test' },
  { pct: 95, reps: '2 reps', zone: 'Fuerza Máxima' },
  { pct: 90, reps: '3–4 reps', zone: 'Fuerza Neural' },
  { pct: 85, reps: '5–6 reps', zone: 'Fuerza / Híbrido' },
  { pct: 80, reps: '7–8 reps', zone: 'Hipertrofia Pesada' },
  { pct: 75, reps: '9–10 reps', zone: 'Hipertrofia Base' },
  { pct: 70, reps: '11–12 reps', zone: 'Volumen Metabólico' },
  { pct: 65, reps: '14–15 reps', zone: 'Técnica & Bombeo' },
  { pct: 60, reps: '16–20 reps', zone: 'Aproximación / Control' },
];

export const ATHLETES_DATA = [
  {
    id: 'mora-g',
    name: 'Mora G.',
    city: 'Yerba Buena, Tucumán',
    program: 'Recomposición & Glúteo',
    duration: '16 semanas',
    highlightMetric: '+32 kg en Hip Thrust',
    secondaryMetric: '-5.4% grasa estimada',
    image: '/media/athlete-sample-gym.jpg',
    quote: 'Pasé de entrenar sin rumbo a entender mi RIR y disfrutar cada sesión sin vivir a lechuga.',
    metrics: [
      { label: 'Sentadilla', before: '45 kg', after: '77.5 kg' },
      { label: 'Hip Thrust', before: '70 kg', after: '102.5 kg' },
      { label: 'Adherencia', before: '2 días/sem', after: '4 días/sem' },
    ],
    focusTags: ['Biomecánica', 'Progresión lineal', 'Macros flexibles'],
  },
  {
    id: 'camila-s',
    name: 'Camila S.',
    city: 'San Miguel de Tucumán',
    program: 'Prep Tarima & Pose',
    duration: '24 semanas',
    highlightMetric: 'Top 3 Regional NOA',
    secondaryMetric: '100% check-ins cumplidos',
    image: '/media/athlete-sample-npc.jpg',
    quote: 'Mel ajustó mi volumen y mis cargas en la recta final cuidando mi descanso y mi cabeza.',
    metrics: [
      { label: 'Peso Muerto Rumano', before: '65 kg', after: '95 kg' },
      { label: 'Press Inclinado', before: '14 kg c/u', after: '22 kg c/u' },
      { label: 'Pasos diarios', before: '5.5k', after: '9.8k' },
    ],
    focusTags: ['Peak Week', 'Posing', 'Control de fatiga'],
  },
  {
    id: 'facundo-r',
    name: 'Facundo R.',
    city: 'Online · Salta / Tucumán',
    program: 'Powerbuilding Híbrido',
    duration: '20 semanas',
    highlightMetric: '145 kg Sentadilla',
    secondaryMetric: '+4.2 kg masa magra',
    image: '/media/athlete-facundo.svg',
    quote: 'Las correcciones por video y el cálculo exacto de porcentajes destrabaron mis marcas.',
    metrics: [
      { label: 'Press Banca', before: '78 kg', after: '100 kg' },
      { label: 'Sentadilla', before: '110 kg', after: '145 kg' },
      { label: 'Remo Pendlay', before: '65 kg', after: '90 kg' },
    ],
    focusTags: ['Fuerza + Estética', 'Video-feedback', 'RPE 8–9'],
  },
  {
    id: 'valentina-m',
    name: 'Valentina M.',
    city: 'San Miguel de Tucumán',
    program: 'Fuerza Base & Postura',
    duration: '12 semanas',
    highlightMetric: '0 dolor lumbar',
    secondaryMetric: '+20 kg Peso Muerto',
    image: '/media/athlete-valentina.svg',
    quote: 'Arranqué con miedo a la barra y hoy es mi cable a tierra después de la facultad.',
    metrics: [
      { label: 'Peso Muerto', before: '40 kg', after: '60 kg' },
      { label: 'Dominadas asist.', before: '30 kg ayuda', after: '3 libres' },
      { label: 'Sueño promedio', before: '5.5 h', after: '7.5 h' },
    ],
    focusTags: ['Técnica segura', 'Core & Escápulas', 'Hábitos'],
  },
  {
    id: 'tomas-b',
    name: 'Tomás B.',
    city: 'Online · Córdoba',
    program: 'Volumen Controlado',
    duration: '14 semanas',
    highlightMetric: '+22 kg Press Banca',
    secondaryMetric: 'Superávit limpio +280 kcal',
    image: '/media/athlete-tomas.svg',
    quote: 'Tener todo medido en la app y en las calculadoras hace imposible improvisar.',
    metrics: [
      { label: 'Press Banca', before: '70 kg', after: '92 kg' },
      { label: 'Sentadilla Frontal', before: '60 kg', after: '88 kg' },
      { label: 'Peso corporal', before: '71.2 kg', after: '75.0 kg' },
    ],
    focusTags: ['Superávit limpio', 'Bloques 4 semanas', 'Check-in semanal'],
  },
];

export const WARMUP_PROTOCOLS = {
  lower: {
    label: 'Tren Inferior',
    subtitle: 'Sentadilla, Peso Muerto, Hip Thrust & Prensas',
    phases: [
      {
        title: '1. Movilidad Articular (4 min)',
        items: [
          '90/90 de cadera con rotación interna/externa — 8 reps por lado',
          'Dorsiflexión de tobillo en pared o estocada — 10 reps por pierna',
          'Cat-Cow + extensión torácica en banco — 8 respiraciones lentas',
        ],
      },
      {
        title: '2. Activación Neural & Core (4 min)',
        items: [
          'Dead bug con pausa de 2 seg — 2 × 8 por lado',
          'Clamshell o monster walk con banda — 2 × 15 pasos',
          'Puente de glúteo a 1 pierna con pausa — 2 × 10 por lado',
        ],
      },
      {
        title: '3. Series de Aproximación (5 min)',
        items: [
          'Barra sola (20 kg): 1 × 8 reps foco en recorrido y braceo',
          '50% del peso objetivo: 1 × 5 reps explosivas en concéntrica',
          '70% del peso objetivo: 1 × 3 reps · 85%: 1 × 1–2 reps antes de la efectiva',
        ],
      },
    ],
  },
  upper: {
    label: 'Tren Superior',
    subtitle: 'Press Banca, Militar, Remos & Dominadas',
    phases: [
      {
        title: '1. Movilidad Escapular & Hombro (4 min)',
        items: [
          'Dislocaciones de hombro con banda o palo — 12 reps amplias',
          'Rotaciones torácicas en cuadrupedia — 8 reps por lado',
          'Deslizamiento escapular en pared (Wall Slides) — 10 reps',
        ],
      },
      {
        title: '2. Activación Manguito & Tracción (4 min)',
        items: [
          'Band pull-aparts a la altura del pecho — 2 × 15 reps',
          'Rotación externa con banda codo pegado — 2 × 12 por brazo',
          'Scapular push-ups en plancha — 2 × 10 reps controladas',
        ],
      },
      {
        title: '3. Series de Aproximación (4 min)',
        items: [
          'Barra sola o mancuernas livianas: 1 × 10 reps con pausa en pecho',
          '50% de la carga efectiva: 1 × 6 reps',
          '75% de la carga efectiva: 1 × 3 reps · 85%: 1 × 1 rep de acople',
        ],
      },
    ],
  },
  fullbody: {
    label: 'Full Body / Core',
    subtitle: 'Circuitos Atléticos, Metabólicos & EMOM/AMRAP',
    phases: [
      {
        title: '1. Temperatura & Flujo Global (3 min)',
        items: [
          'Jumping jacks o remo/bici suave — 2 min ritmo conversacional',
          'World’s Greatest Stretch (estocada + rotación) — 5 por lado',
          'Inchworms con pausa en plancha — 6 reps completas',
        ],
      },
      {
        title: '2. Estabilidad Central (4 min)',
        items: [
          'Pallof press con banda — 2 × 10 por lado',
          'Bird-dog con extensión completa — 2 × 8 por lado',
          'Sentadilla goblet con pausa de 3 seg abajo — 2 × 6 reps',
        ],
      },
      {
        title: '3. Potenciación Rápida (3 min)',
        items: [
          '2 × 4 saltos verticales o lanzamientos suaves (si aplica al bloque)',
          '1 ronda técnica al 50% de los ejercicios principales del circuito',
          'Chequeo de respiración nasal y ajuste de cronómetro',
        ],
      },
    ],
  },
};

export const COACHING_PLANS = [
  {
    id: 'online-esencial',
    name: 'Plan Online Esencial',
    badge: 'Más elegido',
    priceArs: '$42.000',
    period: '/ mes',
    description: 'Programación 100% personalizada en bloques de 4 semanas, adaptada a tu gimnasio o casa.',
    features: [
      'Planilla de cargas + progresión por RIR/RPE',
      'Guía de macros y objetivos calóricos orientativos',
      'Corrección de técnica por video semanal',
      'Check-in quincenal + soporte por WhatsApp',
    ],
    accent: 'turquoise',
  },
  {
    id: 'hibrido-tucuman',
    name: 'Coaching Híbrido Tucumán',
    badge: 'Cupos limitados',
    priceArs: '$68.000',
    period: '/ mes',
    description: 'Seguimiento presencial en San Miguel de Tucumán / Yerba Buena combinado con planificación digital.',
    features: [
      '2 sesiones presenciales semanales de técnica y empuje',
      'Periodización completa para los días restantes',
      'Check-in semanal de sueño, fatiga y medidas',
      'Acceso prioritario a horarios y ajustes de carga',
    ],
    accent: 'lilac',
  },
  {
    id: 'atleta-comp',
    name: 'Preparación Atleta / Tarima',
    badge: 'Alto rendimiento',
    priceArs: '$85.000',
    period: '/ mes',
    description: 'Para atletas de fuerza o físico que buscan competir o llevar su estética al siguiente nivel.',
    features: [
      'Control diario de métricas, pasos y respuesta metabólica',
      'Estrategia de descarga, peak week y posing',
      'Video-análisis biomecánico ilimitado',
      'Reunión 1:1 semanal + soporte directo 24/7',
    ],
    accent: 'turquoise',
  },
];

export const PAYMENT_METHODS = [
  {
    id: 'mercadopago',
    name: 'Mercado Pago',
    subtitle: 'Link de pago o QR inmediato',
    detail: 'Pagá con dinero en cuenta, débito o cuotas sin salir de tu celular. Confirmación automática vía webhook.',
    badge: 'Instantáneo',
    actionText: 'Generar link Mercado Pago',
  },
  {
    id: 'transferencia',
    name: 'Transferencia Bancaria',
    subtitle: `Alias: ${BRAND_CONFIG.aliasPago}`,
    detail: `CBU ${BRAND_CONFIG.cbuEjemplo} · Sin recargos. Enviá el comprobante por WhatsApp para activar tu bloque.`,
    badge: '0% recargo',
    actionText: 'Enviar comprobante por WhatsApp',
  },
  {
    id: 'modo',
    name: 'MODO / Tarjetas',
    subtitle: 'Débito y Crédito bancario',
    detail: 'Compatible con bancos adheridos en Argentina. Consultá por cuotas vigentes en tu banco.',
    badge: 'Bancos AR',
    actionText: 'Solicitar botón MODO',
  },
  {
    id: 'efectivo',
    name: 'Efectivo Tucumán',
    subtitle: 'Solo plan presencial / híbrido',
    detail: 'Abonás directamente en la primera sesión presencial en San Miguel de Tucumán o Yerba Buena.',
    badge: 'Presencial',
    actionText: 'Coordinar primera sesión',
  },
];
