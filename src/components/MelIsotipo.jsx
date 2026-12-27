import React from 'react';

/**
 * Geometric SVG placeholder for Mel Vitorgan's fitness isotipo.
 * Pastel Lilac (#C9B6E4) + Pastel Turquoise (#8EE3DF).
 * Replace inner paths with final brand SVG when ready.
 */
export default function MelIsotipo({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Isotipo Mel Vitorgan"
    >
      <defs>
        <linearGradient id="mel-iso-grad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C9B6E4" />
          <stop offset="100%" stopColor="#8EE3DF" />
        </linearGradient>
      </defs>
      {/* Outer athletic hexagon/diamond frame */}
      <path
        d="M32 4L56 18V46L32 60L8 46V18L32 4Z"
        stroke="url(#mel-iso-grad)"
        strokeWidth="2.4"
        strokeLinejoin="round"
        fill="rgba(201, 182, 228, 0.06)"
      />
      {/* Stylized M + V geometric bar */}
      <path
        d="M17 41V22L32 34L47 22V41"
        stroke="#C9B6E4"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23 44L32 28L41 44"
        stroke="#8EE3DF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="15" r="2.2" fill="#8EE3DF" />
    </svg>
  );
}
