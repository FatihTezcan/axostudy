import React from 'react';

/** Öğretmen paneli logosu: açık kitabın üstünden bakan aksolotl. Yazı ve zemin yok, BrandMark baloncuğu ekler. */
export const TeacherMark: React.FC = () => (
  <svg viewBox="78 60 204 184" style={{ width: '100%', height: '100%', transform: 'none', marginTop: 0 }} aria-hidden="true">
    <defs>
      <linearGradient id="tmBook" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3E9AA6" />
        <stop offset="100%" stopColor="#226F7A" />
      </linearGradient>
      <linearGradient id="tmFace" x1="20%" y1="10%" x2="80%" y2="90%">
        <stop offset="0%" stopColor="#FFE1EA" />
        <stop offset="100%" stopColor="#F6AFC1" />
      </linearGradient>
    </defs>
    <g transform="translate(180, 152)">
      <circle cx="0" cy="0" r="102" fill="#EDF6F6" />
      <path
        d="M0 -88 Q3 -76 15 -73 Q3 -70 0 -58 Q-3 -70 -15 -73 Q-3 -76 0 -88 Z"
        fill="#E8AF38"
        stroke="#9B6E14"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <g fill="#E8738A" stroke="#5D3247" strokeWidth="3.6" strokeLinejoin="round">
        <path d="M-46 -18 C-74 -42, -96 -36, -92 -18 C-89 -8, -70 -4, -48 -4 Z" />
        <path d="M-50 -2 C-82 -8, -102 4, -94 20 C-88 30, -68 24, -48 12 Z" />
        <path d="M-44 16 C-68 22, -82 36, -70 46 C-62 52, -46 40, -38 26 Z" />
        <path d="M46 -18 C74 -42, 96 -36, 92 -18 C89 -8, 70 -4, 48 -4 Z" />
        <path d="M50 -2 C82 -8, 102 4, 94 20 C88 30, 68 24, 48 12 Z" />
        <path d="M44 16 C68 22, 82 36, 70 46 C62 52, 46 40, 38 26 Z" />
      </g>
      <ellipse cx="0" cy="4" rx="54" ry="44" fill="url(#tmFace)" stroke="#5D3247" strokeWidth="4" />
      <ellipse cx="-32" cy="14" rx="8" ry="4.5" fill="#EF8AA0" opacity="0.55" />
      <ellipse cx="32" cy="14" rx="8" ry="4.5" fill="#EF8AA0" opacity="0.55" />
      <circle cx="-20" cy="0" r="9" fill="#472838" />
      <circle cx="-22.5" cy="-3" r="3.2" fill="#FFFFFF" />
      <circle cx="20" cy="0" r="9" fill="#472838" />
      <circle cx="17.5" cy="-3" r="3.2" fill="#FFFFFF" />
      <path d="M-13 15 Q0 27 13 15" fill="none" stroke="#5D3247" strokeWidth="3.8" strokeLinecap="round" />
      <path
        d="M-92 38 C-62 24, -22 30, 0 48 C22 30, 62 24, 92 38 L84 82 C54 68, 20 74, 0 92 C-20 74, -54 68, -84 82 Z"
        fill="url(#tmBook)"
        stroke="#1E5861"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M-82 34 C-56 22, -20 26, 0 44 C20 26, 56 22, 82 34 L76 68 C50 56, 18 60, 0 76 C-18 60, -50 56, -76 68 Z"
        fill="#FFFDF8"
        stroke="#1E5861"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <line x1="0" y1="44" x2="0" y2="90" stroke="#1E5861" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="-26" cy="34" rx="11" ry="7.5" fill="#FFD9E4" stroke="#5D3247" strokeWidth="3.2" />
      <ellipse cx="26" cy="34" rx="11" ry="7.5" fill="#FFD9E4" stroke="#5D3247" strokeWidth="3.2" />
    </g>
  </svg>
);
