import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Compass, Map, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type GeoTab = 'compass' | 'map';
type DirectionKey = 'K' | 'G' | 'D' | 'B' | 'KD' | 'KB' | 'GD' | 'GB';

interface DirectionQuestion {
  id: string;
  prompt: string;
  clue: string;
  answer: DirectionKey;
  answerLabel: string;
}

const DIRECTION_QUESTIONS: DirectionQuestion[] = [
  {
    id: 'd1',
    prompt: 'Güneş sabah hangi yönden doğar?',
    clue: 'Sağ kolumuzu güneşin doğduğu yere uzattığımızda o yönü gösterir.',
    answer: 'D',
    answerLabel: 'Doğu (D)',
  },
  {
    id: 'd2',
    prompt: 'Kutup Yıldızı (Demirkazık) geceleri daima hangi yönü gösterir?',
    clue: 'Pusulanın kırmızı ucu da aynı yönü gösterir.',
    answer: 'K',
    answerLabel: 'Kuzey (K)',
  },
  {
    id: 'd3',
    prompt: 'Ağaç gövdelerinin ve taşların yosun tutan tarafı genellikle hangi yöndür?',
    clue: 'Nemli ve güneşin daha az vurduğu ana yön.',
    answer: 'K',
    answerLabel: 'Kuzey (K)',
  },
  {
    id: 'd4',
    prompt: 'Güneş akşam hangi yönden batar?',
    clue: 'Doğu yönünün tam karşısındaki ana yön.',
    answer: 'B',
    answerLabel: 'Batı (B)',
  },
  {
    id: 'd5',
    prompt: 'Karınca yuvalarının giriş ağzı sıcak olduğu için hangi yöne bakar?',
    clue: 'Kuzeyin tam karşısındaki ana yön.',
    answer: 'G',
    answerLabel: 'Güney (G)',
  },
  {
    id: 'd6',
    prompt: 'Kuzey ile Doğu arasındaki ara yön hangisidir?',
    clue: 'Haritada sağ üst köşeye doğru uzanan ara yön.',
    answer: 'KD',
    answerLabel: 'Kuzeydoğu (KD)',
  },
  {
    id: 'd7',
    prompt: 'Güney ile Batı arasındaki ara yön hangisidir?',
    clue: 'Haritada sol alt köşeye doğru uzanan ara yön.',
    answer: 'GB',
    answerLabel: 'Güneybatı (GB)',
  },
  {
    id: 'd8',
    prompt: 'Kuzey ile Batı arasındaki ara yön hangisidir?',
    clue: 'Marmara Bölgemiz Türkiye’nin bu yönündedir.',
    answer: 'KB',
    answerLabel: 'Kuzeybatı (KB)',
  },
];

interface TurkeyRegion {
  id: string;
  name: string;
  fact: string;
  path: string;
  labelX: number;
  labelY: number;
  fill: string;
}

const TURKEY_REGIONS: TurkeyRegion[] = [
  {
    id: 'marmara',
    name: 'Marmara Bölgesi',
    fact: 'İstanbul, Bursa ve Çanakkale bu bölgededir; Asya ile Avrupa’yı bağlar.',
    path: 'M 40 90 L 145 78 L 210 105 L 195 162 L 105 160 L 42 135 Z',
    labelX: 122,
    labelY: 126,
    fill: '#8b5cf6',
  },
  {
    id: 'ege',
    name: 'Ege Bölgesi',
    fact: 'İzmir, zeytinlikler ve girintili çıkıntılı kıyılarıyla tanınır.',
    path: 'M 48 142 L 190 162 L 205 248 L 122 282 L 58 242 Z',
    labelX: 128,
    labelY: 215,
    fill: '#0ea5e9',
  },
  {
    id: 'karadeniz',
    name: 'Karadeniz Bölgesi',
    fact: 'Yeşil ormanları, yaylaları, çayı ve fındığıyla ünlüdür.',
    path: 'M 210 105 L 330 62 L 520 75 L 675 72 L 665 135 L 485 135 L 220 148 Z',
    labelX: 430,
    labelY: 105,
    fill: '#10b981',
  },
  {
    id: 'icanadolu',
    name: 'İç Anadolu Bölgesi',
    fact: 'Başkentimiz Ankara ve Tuz Gölü bu bölgemizdedir.',
    path: 'M 200 150 L 480 138 L 495 248 L 360 278 L 208 248 Z',
    labelX: 342,
    labelY: 205,
    fill: '#f59e0b',
  },
  {
    id: 'akdeniz',
    name: 'Akdeniz Bölgesi',
    fact: 'Antalya, Adana ve Mersin; sıcak iklimi ve turunçgilleriyle bilinir.',
    path: 'M 122 282 L 215 248 L 365 278 L 478 265 L 468 332 L 315 322 L 165 325 Z',
    labelX: 300,
    labelY: 298,
    fill: '#f97316',
  },
  {
    id: 'doguanadolu',
    name: 'Doğu Anadolu Bölgesi',
    fact: 'Ağrı Dağı ve Van Gölü bu bölgemizdedir; en yüksek bölgemizdir.',
    path: 'M 485 135 L 665 135 L 752 150 L 745 280 L 585 268 L 495 248 Z',
    labelX: 625,
    labelY: 202,
    fill: '#6366f1',
  },
  {
    id: 'guneydogu',
    name: 'Güneydoğu Anadolu',
    fact: 'Gaziantep, Şanlıurfa (Göbeklitepe) ve Fırat–Dicle nehirleri buradadır.',
    path: 'M 478 250 L 585 268 L 718 280 L 688 335 L 472 332 Z',
    labelX: 585,
    labelY: 304,
    fill: '#e11d48',
  },
];

const COMPASS_BUTTONS: { key: DirectionKey; label: string; x: number; y: number; major: boolean }[] = [
  { key: 'K', label: 'K', x: 150, y: 34, major: true },
  { key: 'KD', label: 'KD', x: 232, y: 68, major: false },
  { key: 'D', label: 'D', x: 266, y: 150, major: true },
  { key: 'GD', label: 'GD', x: 232, y: 232, major: false },
  { key: 'G', label: 'G', x: 150, y: 266, major: true },
  { key: 'GB', label: 'GB', x: 68, y: 232, major: false },
  { key: 'B', label: 'B', x: 34, y: 150, major: true },
  { key: 'KB', label: 'KB', x: 68, y: 68, major: false },
];

export const TurkiyeYonlerGame: React.FC<NewActivityCommonProps> = ({
  grade,
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students,
  selectedStudentIds,
  onSelectStudentForPlayer,
  onOpenRoster,
  onAnswerRecorded,
}) => {
  const [tab, setTab] = useState<GeoTab>('compass');
  const [score, setScore] = useState(0);

  // Compass quiz
  const [dirIdx, setDirIdx] = useState(0);
  const [dirFeedback, setDirFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Turkey map quiz
  const [mapOrderIdx, setMapOrderIdx] = useState(0);
  const [foundRegions, setFoundRegions] = useState<string[]>([]);
  const [mapFeedback, setMapFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const currentDirQ = DIRECTION_QUESTIONS[dirIdx];
  const targetRegion = TURKEY_REGIONS[mapOrderIdx % TURKEY_REGIONS.length];

  const handleCompassPick = (key: DirectionKey) => {
    if (key === currentDirQ.answer) {
      playMp3?.('/alkis.mp3');
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.65 } });
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      setDirFeedback({ ok: true, text: `Doğru! Cevap: ${currentDirQ.answerLabel}.` });
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setDirFeedback({ ok: false, text: `İpucu: ${currentDirQ.clue}` });
    }
  };

  const handleRegionClick = (region: TurkeyRegion) => {
    if (region.id === targetRegion.id) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 20);
      onAnswerRecorded?.(true, 0);
      const nextFound = foundRegions.includes(region.id) ? foundRegions : [...foundRegions, region.id];
      setFoundRegions(nextFound);
      setMapFeedback({ ok: true, text: `Harika! ${region.name}: ${region.fact}` });
      if (nextFound.length === TURKEY_REGIONS.length) {
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setMapFeedback({
        ok: false,
        text: `Burası ${region.name}. Biz ${targetRegion.name}’ni arıyoruz — tekrar dene!`,
      });
    }
  };

  return (
    <NewActivityShell
      title="Türkiye Haritası ve Yön Bulma"
      subject="Sosyal Bilgiler"
      grade={grade}
      score={score}
      progressLabel={
        tab === 'compass'
          ? `Yön ${dirIdx + 1}/${DIRECTION_QUESTIONS.length}`
          : `Bölge ${foundRegions.length}/${TURKEY_REGIONS.length}`
      }
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        setDirIdx(0);
        setDirFeedback(null);
        setMapOrderIdx(0);
        setFoundRegions([]);
        setMapFeedback(null);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-teal-50 via-white to-emerald-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => setTab('compass')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer ${
              tab === 'compass' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-4 h-4" /> Pusula & Yönler
          </button>
          <button
            type="button"
            onClick={() => setTab('map')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer ${
              tab === 'map' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map className="w-4 h-4" /> Türkiye’nin 7 Bölgesi
          </button>
        </div>
      }
    >
      {tab === 'compass' ? (
        <div className="h-full flex flex-col lg:flex-row items-center justify-center gap-6 py-2">
          {/* Etkileşimli 8 Yönlü Pusula */}
          <div className="bg-white border-2 border-teal-200 rounded-3xl p-5 shadow-lg">
            <svg viewBox="0 0 300 300" className="w-72 h-72 sm:w-80 sm:h-80 select-none">
              <circle cx="150" cy="150" r="136" fill="#f0fdfa" stroke="#0d9488" strokeWidth="4" />
              <circle cx="150" cy="150" r="92" fill="none" stroke="#99f6e4" strokeWidth="2" strokeDasharray="5 5" />
              {/* Pusula Yıldızı */}
              <polygon points="150,55 164,136 150,150 136,136" fill="#e11d48" />
              <polygon points="150,245 164,164 150,150 136,164" fill="#334155" />
              <polygon points="245,150 164,164 150,150 164,136" fill="#0d9488" />
              <polygon points="55,150 136,164 150,150 136,136" fill="#0d9488" />
              <circle cx="150" cy="150" r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />

              {COMPASS_BUTTONS.map((btn) => (
                <g
                  key={btn.key}
                  onClick={() => handleCompassPick(btn.key)}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={btn.x}
                    cy={btn.y}
                    r={btn.major ? 22 : 18}
                    fill={btn.key === 'K' ? '#e11d48' : btn.major ? '#0f766e' : '#0ea5e9'}
                    stroke="#ffffff"
                    strokeWidth="3"
                  />
                  <text
                    x={btn.x}
                    y={btn.y + 5}
                    textAnchor="middle"
                    fontSize={btn.major ? 16 : 12}
                    fontWeight="900"
                    fill="#ffffff"
                  >
                    {btn.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Soru Kartı */}
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 shadow-md space-y-4">
            <div className="text-xs font-black text-teal-700 uppercase">Pusula Üzerinde Doğru Yöne Tıkla</div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
              {currentDirQ.prompt}
            </h2>
            <p className="text-sm font-semibold text-slate-500">
              Ana yönler: Kuzey (K), Güney (G), Doğu (D), Batı (B) · Ara yönler: KD, KB, GD, GB
            </p>

            {dirFeedback && (
              <div
                className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                  dirFeedback.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-rose-50 border-rose-300 text-rose-900'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                  {dirFeedback.ok ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  {dirFeedback.text}
                </div>
                {dirFeedback.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      setDirIdx((i) => (i + 1) % DIRECTION_QUESTIONS.length);
                      setDirFeedback(null);
                    }}
                    className="shrink-0 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm inline-flex items-center gap-1 cursor-pointer"
                  >
                    Sonraki <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TÜRKİYE'NİN 7 BÖLGESİ HARİTA ETKİNLİĞİ */
        <div className="max-w-5xl mx-auto py-2 space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Haritada <span className="text-teal-700">{targetRegion.name}</span>’ni bul ve tıkla!
            </h2>
          </div>

          <div className="bg-sky-100 border-2 border-teal-200 rounded-3xl p-3 sm:p-5 shadow-lg overflow-x-auto">
            <svg viewBox="0 0 790 385" className="w-full min-w-[600px] h-auto select-none">
              {/* Deniz İsimleri */}
              <text x="395" y="38" textAnchor="middle" fontSize="15" fontWeight="900" fill="#0369a1" letterSpacing="3">
                KARADENİZ
              </text>
              <text x="26" y="215" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0369a1" transform="rotate(-90 26 215)">
                EGE DENİZİ
              </text>
              <text x="285" y="366" textAnchor="middle" fontSize="15" fontWeight="900" fill="#0369a1" letterSpacing="3">
                AKDENİZ
              </text>

              {/* 7 Coğrafi Bölge */}
              {TURKEY_REGIONS.map((reg) => {
                const isFound = foundRegions.includes(reg.id);
                return (
                  <g key={reg.id} onClick={() => handleRegionClick(reg)} className="cursor-pointer group">
                    <path
                      d={reg.path}
                      fill={isFound ? reg.fill : '#ffffff'}
                      fillOpacity={isFound ? 0.9 : 0.95}
                      stroke="#0f172a"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      className="transition-all hover:opacity-85"
                    />
                    <text
                      x={reg.labelX}
                      y={reg.labelY}
                      textAnchor="middle"
                      fontSize="12.5"
                      fontWeight="900"
                      fill={isFound ? '#ffffff' : '#64748b'}
                    >
                      {isFound ? reg.name.replace(' Bölgesi', '') : '?'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {mapFeedback && (
            <div
              className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                mapFeedback.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                {mapFeedback.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                {mapFeedback.text}
              </div>
              {mapFeedback.ok && (
                <button
                  type="button"
                  onClick={() => {
                    setMapOrderIdx((i) => (i + 1) % TURKEY_REGIONS.length);
                    setMapFeedback(null);
                  }}
                  className="shrink-0 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm inline-flex items-center gap-1 cursor-pointer"
                >
                  Sonraki Bölge <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </NewActivityShell>
  );
};
