import React, { useState } from 'react';
import {
  Check,
  Wallet,
  CreditCard,
  Landmark,
  Banknote,
  MessageCircle,
  Copy,
  Info,
  Sparkles,
} from 'lucide-react';
import { BRAND_CONFIG, COACHING_PLANS, PAYMENT_METHODS } from '../data/siteData';
import { buildWhatsAppUrl, copyToClipboard } from '../utils/whatsapp';
import AnimatedSectionTitle from './AnimatedSectionTitle';

const WALLET_ICONS = {
  mercadopago: Wallet,
  transferencia: Landmark,
  modo: CreditCard,
  efectivo: Banknote,
};

export default function PlansSection({ onOpenBot }) {
  const [selectedPlanId, setSelectedPlanId] = useState(COACHING_PLANS[0].id);
  const [selectedWalletId, setSelectedWalletId] = useState(PAYMENT_METHODS[0].id);
  const [copiedAlias, setCopiedAlias] = useState(false);

  const selectedPlan = COACHING_PLANS.find((p) => p.id === selectedPlanId) || COACHING_PLANS[0];
  const selectedWallet = PAYMENT_METHODS.find((w) => w.id === selectedWalletId) || PAYMENT_METHODS[0];

  const handleCopyAlias = async () => {
    await copyToClipboard(BRAND_CONFIG.aliasPago);
    setCopiedAlias(true);
    setTimeout(() => setCopiedAlias(false), 2000);
  };

  const checkoutMessage = `Hola Mel! Quiero sumarme al *${selectedPlan.name}* (${selectedPlan.priceArs}/mes) pagando con *${selectedWallet.name}*. ¿Cómo seguimos con la activación?`;

  return (
    <section
      id="planes"
      className="section-perf relative z-10 py-20 sm:py-28 px-4 sm:px-8 lg:px-16 bg-gradient-to-b from-[#12151C]/88 to-[#161616]/94 border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono-num text-xs uppercase tracking-[0.22em] text-[#C9B6E4]">
              05 · Coaching & Billeteras
            </span>
            <AnimatedSectionTitle
              as="h2"
              text="Elegí tu modalidad y activá tu bloque hoy."
              className="font-display text-[clamp(1.65rem,6vw,3rem)] leading-[1.1] font-bold text-[#F4F2F8]"
            />
          </div>
          <p className="text-sm text-[#A7ADBE] max-w-md">
            Cupos organizados por bloques de 4 semanas para asegurar corrección real de videos, cargas y respuestas sin
            demoras.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {COACHING_PLANS.map((plan) => {
            const isSelected = plan.id === selectedPlanId;
            return (
              <article
                key={plan.id}
                onClick={() => setSelectedPlanId(plan.id)}
                className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'glass-panel border-[#8EE3DF]/55 shadow-[0_24px_60px_rgba(142,227,223,0.14)] -translate-y-1'
                    : 'glass-panel-soft hover:border-[#C9B6E4]/35'
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                        plan.accent === 'turquoise'
                          ? 'bg-[#8EE3DF]/15 text-[#8EE3DF] border border-[#8EE3DF]/30'
                          : 'bg-[#C9B6E4]/15 text-[#C9B6E4] border border-[#C9B6E4]/30'
                      }`}
                    >
                      {plan.badge}
                    </span>
                    {isSelected && (
                      <span className="text-[11px] font-mono-num text-[#8EE3DF] flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Seleccionado
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#F4F2F8]">{plan.name}</h3>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-mono-num text-3xl font-bold text-[#F4F2F8]">{plan.priceArs}</span>
                      <span className="text-xs text-[#A7ADBE]">{plan.period}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#A7ADBE] mt-3 leading-relaxed">{plan.description}</p>
                  </div>

                  <ul className="space-y-2.5 pt-2 border-t border-white/8">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F4F2F8]/90">
                        <Check className="w-4 h-4 text-[#8EE3DF] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlanId(plan.id);
                  }}
                  className={`w-full py-3 rounded-2xl text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] text-[#12151C]'
                      : 'bg-white/6 border border-white/10 text-[#F4F2F8] hover:bg-white/12'
                  }`}
                >
                  {isSelected ? 'Plan seleccionado abajo ↓' : 'Elegir este plan'}
                </button>
              </article>
            );
          })}
        </div>

        {/* Visual Wallet & Payment Selector */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#F4F2F8]">
                Billeteras & medios de pago habilitados
              </h3>
              <p className="text-xs text-[#A7ADBE] mt-1">
                Plan elegido: <strong className="text-[#8EE3DF]">{selectedPlan.name}</strong> ({selectedPlan.priceArs}
                /mes)
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenBot}
              className="self-start md:self-auto px-4 py-2 rounded-xl text-xs font-medium bg-[#C9B6E4]/15 border border-[#C9B6E4]/35 text-[#C9B6E4] hover:bg-[#C9B6E4]/25 transition cursor-pointer"
            >
              ¿Dudas? Consultá al Bot 24/7
            </button>
          </div>

          {/* Wallet Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PAYMENT_METHODS.map((wallet) => {
              const Icon = WALLET_ICONS[wallet.id] || Wallet;
              const active = wallet.id === selectedWalletId;
              return (
                <button
                  key={wallet.id}
                  type="button"
                  onClick={() => setSelectedWalletId(wallet.id)}
                  className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                    active
                      ? 'bg-[#8EE3DF]/12 border-[#8EE3DF]/55'
                      : 'bg-[#161616]/80 border-white/8 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        active ? 'bg-[#8EE3DF] text-[#12151C]' : 'bg-white/6 text-[#C9B6E4]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num bg-white/8 text-[#A7ADBE]">
                      {wallet.badge}
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-[#F4F2F8]">{wallet.name}</p>
                  <p className="text-xs text-[#A7ADBE] mt-0.5">{wallet.subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* Active Wallet Checkout Bar */}
          <div className="rounded-2xl bg-[#161616]/90 border border-white/8 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-sm font-semibold text-[#F4F2F8]">
                {selectedWallet.name} — {selectedPlan.name}
              </p>
              <p className="text-xs text-[#A7ADBE] leading-relaxed">{selectedWallet.detail}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {selectedWallet.id === 'transferencia' && (
                <button
                  type="button"
                  onClick={handleCopyAlias}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono-num font-semibold bg-white/8 border border-white/12 text-[#F4F2F8] hover:bg-white/12 transition cursor-pointer"
                >
                  {copiedAlias ? <Check className="w-4 h-4 text-[#8EE3DF]" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedAlias ? 'Alias copiado' : BRAND_CONFIG.aliasPago}</span>
                </button>
              )}

              <a
                href={buildWhatsAppUrl(checkoutMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#C9B6E4] to-[#8EE3DF] text-[#12151C] hover:brightness-105 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{selectedWallet.actionText}</span>
              </a>
            </div>
          </div>

          {/* Orientative Medical/Nutritional Disclaimer */}
          <p className="flex items-start gap-2.5 text-xs text-[#A7ADBE]/90 leading-relaxed pt-2 border-t border-white/8">
            <Info className="w-4 h-4 text-[#C9B6E4] shrink-0 mt-0.5" />
            <span>
              Nota orientativa: Las calculadoras (1RM, TDEE y macronutrientes) y guías generales incluidas en este
              sitio son herramientas educativas de apoyo y no reemplazan el asesoramiento médico, kinesiológico ni
              nutricional clínico personalizado.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
