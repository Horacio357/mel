import React, { useEffect, useRef, useState } from 'react';
import { Bot, X, Send, MessageCircle, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const QUICK_REPLIES = [
  { id: 'planes', label: 'Planes y precios' },
  { id: 'horarios', label: 'Horarios en Tucumán' },
  { id: 'calculadoras', label: '¿Cómo uso las calculadoras?' },
  { id: 'whatsapp', label: 'Hablar por WhatsApp' },
];

function generateBotReply(text) {
  const q = text.toLowerCase();
  if (q.includes('plan') || q.includes('precio') || q.includes('costo') || q.includes('ar')) {
    return {
      text: 'Mel trabaja con 3 modalidades: Plan Online Esencial ($42.000/mes), Coaching Híbrido Tucumán ($68.000/mes) y Preparación Atleta / Tarima ($85.000/mes). Podés abonar por Mercado Pago, Transferencia, MODO o efectivo presencial.',
      action: { label: 'Ver sección Planes', targetId: 'planes' },
    };
  }
  if (q.includes('horario') || q.includes('tucum') || q.includes('presencial') || q.includes('lugar')) {
    return {
      text: 'Las sesiones presenciales / híbridas se coordinan en San Miguel de Tucumán y Yerba Buena en franjas de mañana (07:30 a 12:00) y tarde (16:00 a 21:00). El seguimiento online está disponible 24/7 con check-ins semanales.',
      action: { label: 'Consultar cupos por WhatsApp', waText: 'Hola Mel! Quiero consultar horarios presenciales disponibles en Tucumán.' },
    };
  }
  if (q.includes('calcul') || q.includes('1rm') || q.includes('macro') || q.includes('tdee')) {
    return {
      text: 'En la sección Calculadoras podés estimar tu 1RM (fórmula Epley) y guardarlo directo en tu Bitácora local, o calcular tu TDEE y gramos de macros orientativos listos para mandar por WhatsApp.',
      action: { label: 'Ir a Calculadoras', targetId: 'calculadoras' },
    };
  }
  if (q.includes('whatsapp') || q.includes('mel') || q.includes('contacto') || q.includes('hablar')) {
    return {
      text: 'Te derivo directo al WhatsApp oficial de Mel para coordinar tu diagnóstico inicial y objetivos.',
      action: { label: 'Abrir WhatsApp ahora', waText: 'Hola Mel! Vengo desde el asistente 24/7 de tu web y quiero asesoramiento.' },
    };
  }
  return {
    text: '¡Gracias por escribir! Puedo contarte sobre los planes online e híbridos en Tucumán, horarios, cómo usar las calculadoras o derivarte directo con Mel por WhatsApp.',
    action: { label: 'Ir a Planes', targetId: 'planes' },
  };
}

export default function BotDrawer({ open, onToggle, onNavigate }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: '¡Hola! Soy el asistente 24/7 de Mel Vitorgan. ¿En qué te ayudo hoy?',
      action: null,
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: clean };
    const reply = generateBotReply(clean);
    const botMsg = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      action: reply.action,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <>
      {/* Floating Trigger Buttons (Bot 24/7 + Quick WhatsApp) */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
        {!open && (
          <button
            type="button"
            onClick={() => onToggle(true)}
            aria-label="Abrir asistente 24/7"
            className="group inline-flex items-center gap-2.5 pl-4 pr-4 py-3 rounded-2xl glass-panel border-[#C9B6E4]/40 text-[#F4F2F8] shadow-[0_18px_40px_rgba(0,0,0,0.65)] hover:border-[#8EE3DF]/60 transition cursor-pointer"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8EE3DF] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#8EE3DF]" />
            </span>
            <Bot className="w-4 h-4 text-[#C9B6E4]" />
            <span className="text-xs font-semibold">Bot 24/7</span>
          </button>
        )}
      </div>

      {/* Chat Drawer */}
      {open && (
        <aside
          aria-label="Asistente 24/7 de Mel Vitorgan"
          className="fixed bottom-3 right-3 left-3 sm:bottom-4 sm:right-4 sm:left-auto sm:w-[390px] z-50 glass-panel rounded-3xl overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.8)] border border-[#C9B6E4]/35 flex flex-col max-h-[82dvh]"
        >
          {/* Drawer Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-[#C9B6E4]/18 to-[#8EE3DF]/14 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C9B6E4] to-[#8EE3DF] text-[#12151C] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[#F4F2F8]">Asistente Mel 24/7</p>
                <p className="text-[11px] text-[#8EE3DF]">Simulador interactivo · Tucumán</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Cerrar asistente"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#A7ADBE] hover:text-[#F4F2F8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="p-4 space-y-3 overflow-y-auto thin-scroll flex-1 min-h-[240px] max-h-[340px] bg-[#12151C]/75">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] text-[#12151C] font-medium'
                      : 'bg-[#1A1D26] border border-white/8 text-[#F4F2F8]'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.action && (
                  <div className="mt-1.5">
                    {msg.action.targetId ? (
                      <button
                        type="button"
                        onClick={() => {
                          onToggle(false);
                          onNavigate(msg.action.targetId);
                        }}
                        className="text-[11px] font-semibold text-[#8EE3DF] hover:underline cursor-pointer"
                      >
                        {msg.action.label} →
                      </button>
                    ) : (
                      <a
                        href={buildWhatsAppUrl(msg.action.waText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-[#8EE3DF]/15 border border-[#8EE3DF]/35 text-[#8EE3DF] hover:bg-[#8EE3DF]/25 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{msg.action.label}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Replies */}
          <div className="px-4 py-2.5 border-t border-white/8 bg-[#151821] flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr.id}
                type="button"
                onClick={() => sendMessage(qr.label)}
                className="px-2.5 py-1 rounded-full text-[11px] bg-white/5 border border-white/10 text-[#C9B6E4] hover:border-[#8EE3DF]/45 hover:text-[#F4F2F8] transition cursor-pointer"
              >
                {qr.label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-white/8 bg-[#12151C] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribí tu consulta..."
              className="flex-1 min-h-[42px] rounded-xl bg-[#161616] border border-white/12 px-3 py-2 text-base sm:text-xs text-[#F4F2F8] focus:outline-none focus:border-[#8EE3DF]"
            />
            <button
              type="submit"
              aria-label="Enviar mensaje"
              className="p-2.5 rounded-xl bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] text-[#12151C] hover:brightness-105 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
