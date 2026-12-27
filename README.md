# Mel Vitorgan — Web Oficial & Hub de Atletas

Aplicación web interactiva para la marca personal de **Mel Vitorgan** (Entrenadora Personal & Atleta Fitness, San Miguel de Tucumán, Argentina), desarrollada por **Saku Studio**.

## Stack Técnico
- **React 19 + Vite**
- **Tailwind CSS v4**
- **GSAP (ScrollTrigger) + Lenis** para capas ScrollWorld con respeto a `prefers-reduced-motion`
- **CSS 3D Perspective Transforms** para el carrusel interactivo de atletas

## Instalación y Desarrollo
```bash
npm install
npm run dev
npm run build
```

---

## 1. Dónde colocar las fotos, videos y el isotipo real de Mel
Todos los assets visuales están centralizados en `public/media/` y referenciados en [`src/data/siteData.js`](./src/data/siteData.js):

- **Isotipo SVG final**: reemplazar las rutas geométricas dentro de [`src/components/MelIsotipo.jsx`](./src/components/MelIsotipo.jsx) o importar el `.svg` definitivo.
- **ScrollWorld (Hero, Método y Tarima)**:
  - Fotos reales cargadas en `public/media/`:
    - `public/media/mel.jpg` (fondo ScrollWorld etapa 1 y tarjeta Tarima Wellness)
    - `public/media/mel2.jpg` (fondo ScrollWorld etapa 2 y tarjeta principal Hero)
    - `public/media/mel-evolucion.jpg` (fondo ScrollWorld etapa 3 y tarjeta Evolución NPC)
  - Para usar videos reales (`.mp4` / `.webm` optimizados): colocá los archivos en `public/media/` (ej. `public/media/hero-clip.mp4`, `public/media/reel-strength.mp4`) y actualizá la propiedad `videoSrc` en `SCROLL_STAGES` dentro de [`src/data/siteData.js`](./src/data/siteData.js). Los `<video>` ya cuentan con `poster`, `muted`, `loop`, `playsInline` y `object-fit: cover`.
- **Carrusel 3D de Atletas**:
  - Actualmente incluye `public/media/athlete-sample-gym.jpg` (`Mora G.`) y `public/media/athlete-sample-npc.jpg` (`Camila S.`) a modo de muestra junto con los placeholders `.svg` (`athlete-facundo.svg`, `athlete-valentina.svg`, `athlete-tomas.svg`). Podés sumar o reemplazar por fotos aprobadas en `public/media/` y actualizar `ATHLETES_DATA` en `src/data/siteData.js`.

---

## 2. Configuración de WhatsApp y Datos de Pago
En [`src/data/siteData.js`](./src/data/siteData.js), editá `BRAND_CONFIG`:
- `whatsappNumber`: número real en formato internacional sin `+` (ej. `549381XXXXXXX`).
- `aliasPago` y `cbuEjemplo`: alias/CBU reales para transferencias bancarias.

---

## 3. Cómo conectar el Webhook de Pagos (Mercado Pago / MODO)
Actualmente la sección **Planes & Billeteras** ([`src/components/PlansSection.jsx`](./src/components/PlansSection.jsx)) genera un flujo listo hacia WhatsApp por medio de pago. Para automatizar el cobro y alta del alumno:

1. Creá un endpoint backend (por ejemplo en Cloudflare Workers, Vercel Functions o Node/Express):
   - `POST /api/checkout`: crea una preferencia en la API de **Mercado Pago** (`/checkout/preferences`) con `notification_url: "https://tu-dominio.com/api/webhooks/mercadopago"` y devuelve `init_point`.
   - `POST /api/webhooks/mercadopago`: recibe la notificación `payment`, valida la firma `x-signature` con tu `MP_WEBHOOK_SECRET`, consulta el pago vía `GET /v1/payments/{id}` y, si `status === "approved"`, dispara el alta en tu CRM/planilla o envía mensaje automático de bienvenida por WhatsApp Cloud API.
2. En `PlansSection.jsx`, conectá el botón de acción de `mercadopago` a `fetch('/api/checkout', ...)` y redirigí a `init_point`.

---

## 4. Cómo conectar el Bot 24/7 a un Backend / IA Real
El componente [`src/components/BotDrawer.jsx`](./src/components/BotDrawer.jsx) funciona actualmente en modo simulador local sin dependencias externas (`generateBotReply`). Para conectarlo a un asistente real (por ejemplo Gemini API, OpenAI o flujo n8n / Make / WhatsApp Business):

1. Exponé un endpoint seguro en tu backend: `POST /api/assistant` que reciba `{ messages, context: 'mel-vitorgan' }`.
2. Reemplazá la llamada síncrona `generateBotReply(clean)` en `BotDrawer.jsx` por un `await fetch('/api/assistant', { method: 'POST', ... })` con estado de carga (`typing`).
3. Mantené el botón de derivación directa a WhatsApp (`buildWhatsAppUrl(...)`) como salida rápida ante consultas de lesiones o presupuestos personalizados.
