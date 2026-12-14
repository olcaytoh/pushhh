import React, { useState } from 'react';
import { VehicleArtKey } from '../data/yerliSavunmaData';

import kaanImg from '../assets/images/yerli_kaan_jet_1797276398677.jpg';
import kizilelmaImg from '../assets/images/yerli_iha_kizilelma_1797276399762.jpg';
import gokbeyImg from '../assets/images/yerli_gokbey_helikopter_1797276399324.jpg';
import tcgAnadoluImg from '../assets/images/yerli_tcg_anadolu_1797276400984.jpg';
import altayImg from '../assets/images/yerli_altay_tank_1797276401419.jpg';
import toggImg from '../assets/images/yerli_togg_otonom_1797276399984.jpg';

const PHOTO_ART_MAP: Partial<Record<VehicleArtKey, string>> = {
  kaan: kaanImg,
  kizilelma: kizilelmaImg,
  gokbey: gokbeyImg,
  tcg_anadolu: tcgAnadoluImg,
  altay: altayImg,
  togg: toggImg,
};

interface YerliSavunmaVehicleArtProps {
  artKey: VehicleArtKey;
  alt: string;
  className?: string;
}

const VectorVehicleScene: React.FC<{ artKey: VehicleArtKey }> = ({ artKey }) => {
  switch (artKey) {
    case 'tb2':
    case 'akinci':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="skyTb2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#skyTb2)" />
          <circle cx="268" cy="40" r="22" fill="#fde047" opacity="0.95" />
          <ellipse cx="70" cy="48" rx="34" ry="14" fill="#ffffff" opacity="0.85" />
          <ellipse cx="220" cy="145" rx="46" ry="16" fill="#ffffff" opacity="0.7" />
          <path d="M0 165 Q90 135 170 160 T320 150 L320 200 L0 200 Z" fill="#15803d" />
          {/* UAV Fuselage + High Wings */}
          <g transform="translate(160 100) rotate(-6)">
            <ellipse cx="0" cy="0" rx="58" ry="10" fill="#f8fafc" stroke="#1e293b" strokeWidth="3" />
            <path d="M-12 -5 L-98 -34 L-92 -22 L-4 -2 Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.5" />
            <path d="M8 2 L98 22 L92 32 L4 6 Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.5" />
            {artKey === 'akinci' && (
              <>
                <circle cx="-48" cy="-16" r="7" fill="#334155" />
                <circle cx="48" cy="14" r="7" fill="#334155" />
              </>
            )}
            <path d="M35 -4 L62 -24 L68 -20 L48 0 Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.5" />
            <circle cx="-26" cy="12" r="8" fill="#0f172a" />
            <circle cx="-24" cy="12" r="4" fill="#38bdf8" />
            <rect x="54" y="-7" width="8" height="14" rx="2" fill="#dc2626" />
          </g>
        </svg>
      );

    case 'hurjet':
    case 'anka3':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="skyJet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#skyJet)" />
          <path d="M0 175 Q110 140 210 165 T320 155 L320 200 L0 200 Z" fill="#334155" opacity="0.45" />
          <ellipse cx="65" cy="145" rx="48" ry="15" fill="#fff" opacity="0.65" />
          <ellipse cx="255" cy="52" rx="40" ry="14" fill="#fff" opacity="0.7" />
          {artKey === 'hurjet' ? (
            <g transform="translate(160 100) rotate(-14)">
              <path d="M-80 28 L-115 24 L-95 16 Z" fill="#f97316" opacity="0.9" />
              <path d="M-68 10 L75 0 L-68 -10 Z" fill="#f1f5f9" stroke="#0f172a" strokeWidth="3" />
              <path d="M-20 -4 L-45 -44 L-10 -8 Z" fill="#dc2626" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M-20 4 L-40 42 L-6 8 Z" fill="#dc2626" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M-55 -6 L-72 -32 L-42 -6 Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.5" />
              <ellipse cx="24" cy="-6" rx="22" ry="6" fill="#f59e0b" stroke="#0f172a" strokeWidth="2" />
            </g>
          ) : (
            <g transform="translate(162 104) rotate(-8)">
              {/* Flying wing ANKA-3 */}
              <path
                d="M78 0 L-46 -56 L-64 -38 L-34 0 L-64 38 L-46 56 Z"
                fill="#334155"
                stroke="#0f172a"
                strokeWidth="3"
              />
              <path d="M55 0 L-22 -24 L-12 0 L-22 24 Z" fill="#475569" />
              <circle cx="24" cy="0" r="6" fill="#38bdf8" />
              <rect x="-46" y="-6" width="14" height="12" rx="4" fill="#f59e0b" />
            </g>
          )}
        </svg>
      );

    case 'atak':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="skyAtak" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#fed7aa" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#skyAtak)" />
          <path d="M0 160 L75 110 L145 148 L235 100 L320 152 L320 200 L0 200 Z" fill="#3f6212" />
          <g transform="translate(162 104) rotate(-4)">
            <rect x="-82" y="-36" width="164" height="5" rx="2.5" fill="#0f172a" />
            <rect x="-4" y="-36" width="8" height="20" fill="#334155" />
            <path d="M-92 -2 L65 -14 L82 -2 L52 16 L-55 12 L-92 4 Z" fill="#365314" stroke="#0f172a" strokeWidth="3" />
            <path d="M18 -11 L52 -8 L44 2 L12 0 Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
            <path d="M-92 -2 L-102 -20 L-82 -20 L-76 -2 Z" fill="#4d7c0f" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="-94" cy="-16" r="10" fill="none" stroke="#1e293b" strokeWidth="2.5" />
            <line x1="-22" y1="14" x2="-30" y2="30" stroke="#0f172a" strokeWidth="3" />
            <line x1="25" y1="14" x2="32" y2="30" stroke="#0f172a" strokeWidth="3" />
            <line x1="-45" y1="30" x2="48" y2="30" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'ulaq':
    case 'milgem':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="skySea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="58%" stopColor="#bae6fd" />
              <stop offset="59%" stopColor="#0e7490" />
              <stop offset="100%" stopColor="#083344" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#skySea)" />
          <circle cx="56" cy="42" r="20" fill="#fde047" />
          <path d="M0 142 Q40 134 80 142 T160 142 T240 142 T320 142" fill="none" stroke="#67e8f9" strokeWidth="3" opacity="0.6" />
          {artKey === 'ulaq' ? (
            <g transform="translate(160 118)">
              <path d="M-85 10 L75 10 L105 -12 L-65 -8 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <path d="M-30 -8 L25 -8 L12 -30 L-22 -30 Z" fill="#475569" stroke="#0f172a" strokeWidth="2.5" />
              <circle cx="-4" cy="-19" r="5" fill="#38bdf8" />
              <line x1="2" y1="-30" x2="2" y2="-46" stroke="#f8fafc" strokeWidth="3" />
              <circle cx="2" cy="-48" r="4" fill="#ef4444" />
              <path d="M-112 14 Q-90 4 -72 14" fill="none" stroke="#e0f2fe" strokeWidth="4" strokeLinecap="round" />
            </g>
          ) : (
            <g transform="translate(160 112)">
              <path d="M-110 12 L96 12 L120 -14 L-95 -10 Z" fill="#64748b" stroke="#0f172a" strokeWidth="3" />
              <rect x="-52" y="-36" width="84" height="26" rx="4" fill="#94a3b8" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M-14 -36 L-6 -64 L10 -64 L18 -36 Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2.5" />
              <rect x="-4" y="-76" width="12" height="10" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
              <rect x="46" y="-20" width="22" height="10" rx="2" fill="#334155" />
              <line x1="68" y1="-16" x2="90" y2="-24" stroke="#0f172a" strokeWidth="3" />
            </g>
          )}
        </svg>
      );

    case 'kirpi':
    case 'hisar':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="skyLand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="68%" stopColor="#fef08a" />
              <stop offset="69%" stopColor="#65a30d" />
              <stop offset="100%" stopColor="#365314" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#skyLand)" />
          <path d="M0 138 L60 95 L130 138 L220 98 L320 138 Z" fill="#78716c" opacity="0.55" />
          <rect x="0" y="150" width="320" height="24" fill="#92400e" opacity="0.55" />
          {artKey === 'kirpi' ? (
            <g transform="translate(160 122)">
              <path d="M-86 10 L76 10 L86 -14 L64 -38 L-78 -38 L-86 -10 Z" fill="#4d7c0f" stroke="#0f172a" strokeWidth="3" />
              <rect x="26" y="-30" width="28" height="16" rx="3" fill="#bae6fd" stroke="#0f172a" strokeWidth="2" />
              <rect x="-56" y="-28" width="20" height="12" rx="2" fill="#bae6fd" stroke="#0f172a" strokeWidth="2" />
              <rect x="-24" y="-28" width="20" height="12" rx="2" fill="#bae6fd" stroke="#0f172a" strokeWidth="2" />
              <circle cx="-54" cy="16" r="20" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <circle cx="-54" cy="16" r="8" fill="#94a3b8" />
              <circle cx="52" cy="16" r="20" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <circle cx="52" cy="16" r="8" fill="#94a3b8" />
            </g>
          ) : (
            <g transform="translate(158 128)">
              <rect x="-94" y="-18" width="188" height="26" rx="5" fill="#475569" stroke="#0f172a" strokeWidth="3" />
              <path d="M46 -18 L46 -50 L84 -50 L94 -18 Z" fill="#64748b" stroke="#0f172a" strokeWidth="3" />
              <rect x="60" y="-42" width="22" height="14" rx="2" fill="#bae6fd" stroke="#0f172a" strokeWidth="2" />
              {/* Vertical Defense Launchers + Radar */}
              <rect x="-78" y="-82" width="20" height="64" rx="4" fill="#dc2626" stroke="#0f172a" strokeWidth="2.5" />
              <rect x="-52" y="-82" width="20" height="64" rx="4" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.5" />
              <rect x="-12" y="-56" width="38" height="24" rx="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.5" />
              <circle cx="-64" cy="14" r="15" fill="#0f172a" />
              <circle cx="-22" cy="14" r="15" fill="#0f172a" />
              <circle cx="62" cy="14" r="15" fill="#0f172a" />
            </g>
          )}
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#0f172a" />
          <circle cx="160" cy="100" r="56" fill="#1e293b" stroke="#38bdf8" strokeWidth="4" />
        </svg>
      );
  }
};

export const YerliSavunmaVehicleArt: React.FC<YerliSavunmaVehicleArtProps> = ({
  artKey,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = PHOTO_ART_MAP[artKey];

  if (photoSrc && !imgFailed) {
    return (
      <img
        src={photoSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover select-none pointer-events-none ${className}`}
      />
    );
  }

  return (
    <div className={`w-full h-full overflow-hidden select-none pointer-events-none ${className}`}>
      <VectorVehicleScene artKey={photoSrc ? 'hurjet' : artKey} />
    </div>
  );
};

export {
  kaanImg,
  kizilelmaImg,
  gokbeyImg,
  tcgAnadoluImg,
  altayImg,
  toggImg,
};
