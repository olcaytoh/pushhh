import React from 'react';

export type ArithmeticOp = '+' | '-' | '×' | '÷';

export interface ParsedArithmeticQuestion {
  top: string;
  bottom: string;
  op: ArithmeticOp;
  /** Eksik toplanan/eksilen vb. varsa sonuç satırını gösterir */
  resultRow?: string;
  /** Yuvarlama / tahmin sorusu ise ≈ göstergesi ve kısa alt bilgi */
  isEstimate?: boolean;
  /** Soru satırındaki kısa etiket (ör. "En yakın onluğa yuvarla") */
  subLabel?: string;
  /** Hangi satırda eksik sembol var? */
  topMissing?: boolean;
  bottomMissing?: boolean;
}

const ARITHMETIC_TOPIC_KEYS = new Set<string>([
  // 1. Sınıf
  'toplama_20_ici',
  'toplama_onluk',
  'verilmeyen_toplanan',
  'zihinden_toplama',
  'cikarma_20_ici',
  'cikarma_onluk',
  'zihinden_cikarma',
  'sureli_toplama_cikarma',
  'sureli_on_tamamlama',
  'halat_toplama_1',
  'halat_cikarma_1',

  // 2. Sınıf
  'toplama_eldesiz_50',
  'toplama_eldeli_50',
  'verilmeyen_toplanani_bul',
  'cikarma_onluksuz_50',
  'cikarma_onluklu_50',
  'ritmik_carpim',
  'kalansiz_bolme',
  'sureli_carpma_bolme',
  'halat_toplama_2',
  'halat_cikarma_2',
  'halat_carpma_2',
  'halat_bolme_2',

  // 3. Sınıf
  'g3_zihinden_toplama_cikarma_tahmin',
  'g3_carpma_bolme_pratik',
  'g3_verilmeyen_ogeyi_bulma',
  'sureli_carpma_3',
  'sureli_bolme_3',
  'halat_toplama_3',
  'halat_cikarma_3',
  'halat_carpma_3',
  'halat_bolme_3',

  // 4. Sınıf
  'g4_dort_islem_toplama_cikarma',
  'g4_carpma_islemi_3basamakli',
  'g4_kisa_yoldan_carpma_5',
  'g4_kisa_yoldan_carpma_50',
  'g4_kisa_yoldan_carpma_25',
  'g4_bolme_islemi_4basamakli',
  'g4_zihinden_carpma_bolme_10_100_1000',
  'sureli_carpma_4',
  'sureli_bolme_4',
  'halat_toplama_4',
  'halat_cikarma_4',
  'halat_carpma_4',
  'halat_bolme_4',
]);

export function isStackedArithmeticTopic(topicKey: string): boolean {
  return ARITHMETIC_TOPIC_KEYS.has(topicKey);
}

const MISSING_TOKEN_RE = /^(\?|▲|■|●|◆|★|🔺|🟥|🟦|🟩|🟨|🟪|🟧)$/;

function normalizeOp(raw: string): ArithmeticOp | null {
  const s = raw.trim();
  if (s === '+') return '+';
  if (s === '-' || s === '−' || s === '–') return '-';
  if (s === '×' || s === 'x' || s === 'X' || s === '✖' || s === '✕' || s === '*') return '×';
  if (s === '÷' || s === '➗' || s === '/' || s === ':') return '÷';
  return null;
}

/**
 * Herhangi bir 4 işlem soru metninden (1–4. sınıf, halat çekme, süreli işlem)
 * alt alta gösterim için operand ve operatörü güvenli şekilde ayırır.
 */
export function parseArithmeticExpression(
  topicKey: string,
  questionText?: string
): ParsedArithmeticQuestion | null {
  if (!isStackedArithmeticTopic(topicKey) || !questionText) return null;

  // Parantez içi ifade ve çok satırlı soru metinlerinden önce ana satırı yakala
  const cleaned = questionText
    .replace(/[\uFE0F]/g, '')
    .replace(/✖/g, '×')
    .replace(/✕/g, '×')
    .replace(/➗/g, '÷')
    .replace(/−/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

  // Kısa yoldan çarpma kuralı / eşdeğerlik soruları gibi sözel soruları normal görünümde bırak
  if (
    /kuralı|sırası|yapılışı|adımlarında/i.test(cleaned) &&
    !(/^\d[\d.]*\s*[+×x÷-]\s*\d/.test(cleaned))
  ) {
    return null;
  }

  // Parantezli "(8 + 5 = ?)" kalıbı
  const parenMatch = cleaned.match(/\(([^)]*[+×x÷-][^)]*[=≈][^)]*)\)/);
  const candidate = parenMatch ? parenMatch[1].trim() : cleaned;

  // A op B = C  veya  A op B ≈ ?  (A/B/C sayı ya da ?/▲/■ olabilir)
  const eqRegex =
    /([\d.]+|\?|▲|■|●|◆|★|🔺|🟥|🟦|🟩|🟨|🟪|🟧)\s*([+\-×xX÷:])\s*([\d.]+|\?|▲|■|●|◆|★|🔺|🟥|🟦|🟩|🟨|🟪|🟧)\s*(=|≈)\s*([\d.]+|\?|▲|■|●|◆|★|🔺|🟥|🟦|🟩|🟨|🟪|🟧)/;

  const mEq = candidate.match(eqRegex);
  if (mEq) {
    const rawA = mEq[1];
    const op = normalizeOp(mEq[2]);
    const rawB = mEq[3];
    const eqSign = mEq[4];
    const rawC = mEq[5];
    if (!op) return null;

    const aMissing = MISSING_TOKEN_RE.test(rawA);
    const bMissing = MISSING_TOKEN_RE.test(rawB);
    const cMissing = MISSING_TOKEN_RE.test(rawC);

    // Eğer sonuç verilmiş ama operandlardan biri eksikse (verilmeyen toplanan / eksilen)
    const isEstimate = eqSign === '≈' || topicKey === 'g3_zihinden_toplama_cikarma_tahmin';

    let subLabel: string | undefined;
    if (isEstimate) subLabel = 'En yakın onluğa yuvarla';
    else if (topicKey === 'g4_bolme_islemi_4basamakli') subLabel = 'Bölüm kaçtır?';
    else if (topicKey === 'g4_kisa_yoldan_carpma_5') subLabel = '5 ile kısa yoldan çarp';
    else if (topicKey === 'g4_kisa_yoldan_carpma_50') subLabel = '50 ile kısa yoldan çarp';
    else if (topicKey === 'g4_kisa_yoldan_carpma_25') subLabel = '25 ile kısa yoldan çarp';

    return {
      top: aMissing ? '?' : rawA,
      bottom: bMissing ? '?' : rawB,
      op,
      resultRow: !cMissing ? rawC : undefined,
      isEstimate,
      subLabel,
      topMissing: aMissing,
      bottomMissing: bMissing,
    };
  }

  // Eşittir olmadan "1.250 + 3.400 işleminin sonucu kaçtır?" kalıbı
  const noEqRegex = /([\d.]+)\s*([+\-×xX÷:])\s*([\d.]+)/;
  const mNoEq = candidate.match(noEqRegex);
  if (mNoEq) {
    const op = normalizeOp(mNoEq[2]);
    if (!op) return null;
    const isEstimate = topicKey === 'g3_zihinden_toplama_cikarma_tahmin';
    let subLabel: string | undefined;
    if (isEstimate) subLabel = 'En yakın onluğa yuvarla';
    else if (topicKey === 'g4_bolme_islemi_4basamakli') subLabel = 'Bölüm kaçtır?';
    else if (topicKey === 'g4_kisa_yoldan_carpma_5') subLabel = '5 ile kısa yoldan çarp';
    else if (topicKey === 'g4_kisa_yoldan_carpma_50') subLabel = '50 ile kısa yoldan çarp';
    else if (topicKey === 'g4_kisa_yoldan_carpma_25') subLabel = '25 ile kısa yoldan çarp';

    return {
      top: mNoEq[1],
      bottom: mNoEq[3],
      op,
      isEstimate,
      subLabel,
    };
  }

  return null;
}

/** Referans görseldeki oyuncu panel tema renkleri (1: Mavi, 2: Turuncu, 3: Yeşil) */
export function getCleanArithmeticTheme(playerIndex: number) {
  if (playerIndex === 1) {
    return {
      panelBg: 'bg-[#FFF8EE]',
      cardBg: 'bg-[#FFF8EE]',
      panelBorder: 'border-[#F97316]',
      cardBorder: 'border-[#F97316]',
      headerBorder: 'border-[#FDBA74]',
      headerText: 'text-[#EA580C]',
      headerAccent: 'text-[#EA580C]',
      scoreText: 'text-[#C2410C]',
      scoreBorder: 'border-[#1E293B]',
      btnDefault:
        'bg-[#FF6B00] hover:bg-[#EA5E00] active:bg-[#C94F00] text-white border-transparent shadow-[0_3px_0_rgba(194,65,12,0.55)]',
      btnBg: 'bg-[#FF6B00] hover:bg-[#EA5E00]',
      btnBorder: 'border-[#C94F00]',
      divider: 'border-[#FED7AA]',
      footerBorder: 'border-[#FED7AA]',
    };
  }
  if (playerIndex === 2) {
    return {
      panelBg: 'bg-[#F2FDF6]',
      cardBg: 'bg-[#F2FDF6]',
      panelBorder: 'border-[#16A34A]',
      cardBorder: 'border-[#16A34A]',
      headerBorder: 'border-[#86EFAC]',
      headerText: 'text-[#059669]',
      headerAccent: 'text-[#059669]',
      scoreText: 'text-[#047857]',
      scoreBorder: 'border-[#1E293B]',
      btnDefault:
        'bg-[#00B84B] hover:bg-[#009F40] active:bg-[#008535] text-white border-transparent shadow-[0_3px_0_rgba(4,120,87,0.55)]',
      btnBg: 'bg-[#00B84B] hover:bg-[#009F40]',
      btnBorder: 'border-[#008535]',
      divider: 'border-[#BBF7D0]',
      footerBorder: 'border-[#BBF7D0]',
    };
  }
  return {
    panelBg: 'bg-[#F3F8FF]',
    cardBg: 'bg-[#F3F8FF]',
    panelBorder: 'border-[#3B82F6]',
    cardBorder: 'border-[#3B82F6]',
    headerBorder: 'border-[#93C5FD]',
    headerText: 'text-[#1D4ED8]',
    headerAccent: 'text-[#1D4ED8]',
    scoreText: 'text-[#1D4ED8]',
    scoreBorder: 'border-[#1E293B]',
    btnDefault:
      'bg-[#1A73F8] hover:bg-[#155FE0] active:bg-[#104CC2] text-white border-transparent shadow-[0_3px_0_rgba(29,78,216,0.55)]',
    btnBg: 'bg-[#1A73F8] hover:bg-[#155FE0]',
    btnBorder: 'border-[#155FE0]',
    divider: 'border-[#BFDBFE]',
    footerBorder: 'border-[#BFDBFE]',
  };
}

interface StackedArithmeticDisplayProps {
  parsed: ParsedArithmeticQuestion;
  mode: 1 | 2 | 3;
}

/**
 * Referans görseldeki sade, yüksek kontrastlı alt alta 4 işlem gösterimi.
 * +, -, × için sağa hizalı alt alta işlem; ÷ için klasik Türk bölme şeması.
 */
export const StackedArithmeticDisplay: React.FC<StackedArithmeticDisplayProps> = ({
  parsed,
  mode,
}) => {
  const maxDigits = Math.max(
    parsed.top.length,
    parsed.bottom.length,
    parsed.resultRow?.length ?? 0
  );

  // Ekran ve oyuncu sayısına göre dev ama taşmayan tipografi
  const sizeClass =
    mode === 1
      ? maxDigits >= 5
        ? 'text-5xl sm:text-7xl md:text-8xl'
        : 'text-6xl sm:text-8xl md:text-[108px]'
      : mode === 2
        ? maxDigits >= 5
          ? 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl'
          : 'text-5xl sm:text-6xl md:text-7xl lg:text-[84px]'
        : maxDigits >= 5
          ? 'text-3xl sm:text-4xl md:text-5xl'
          : 'text-4xl sm:text-5xl md:text-6xl lg:text-[68px]';

  const lineThickness =
    mode === 1
      ? 'h-[6px] sm:h-[8px]'
      : mode === 2
        ? 'h-[5px] sm:h-[7px]'
        : 'h-[4.5px] sm:h-[6px]';

  const opSymbol = parsed.op === '-' ? '−' : parsed.op;

  if (parsed.op === '÷' && !parsed.resultRow) {
    // Klasik Türk bölme şeması (bölünen | bölen, altında bölüm "?")
    return (
      <div className="flex flex-col items-center justify-center w-full h-full select-none">
        {parsed.subLabel && (
          <div className="mb-3 px-3 py-1 rounded-full bg-slate-900/5 border border-slate-900/10 text-slate-700 font-extrabold text-xs sm:text-sm tracking-wide">
            {parsed.subLabel}
          </div>
        )}
        <div
          className={`flex items-stretch font-black tabular-nums text-[#14213D] leading-none ${sizeClass}`}
        >
          <div className="pr-3 sm:pr-5 pb-2 flex items-start justify-end">
            <span>{parsed.top}</span>
          </div>
          <div className="border-l-[5px] sm:border-l-[6px] border-[#14213D] flex flex-col min-w-[1.6em]">
            <div className="pl-3 sm:pl-4 pb-2 sm:pb-3 pr-2 border-b-[5px] sm:border-b-[6px] border-[#14213D] text-center">
              <span>{parsed.bottom}</span>
            </div>
            <div className="pl-3 sm:pl-4 pt-2 sm:pt-3 pr-2 text-center text-sky-600">
              <span>?</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center w-full h-full select-none">
      {parsed.subLabel && (
        <div className="mb-3 px-3 py-1 rounded-full bg-slate-900/5 border border-slate-900/10 text-slate-700 font-extrabold text-xs sm:text-sm tracking-wide">
          {parsed.subLabel}
        </div>
      )}
      <div className={`inline-flex flex-col items-stretch font-black tabular-nums text-[#14213D] leading-[1.06] ${sizeClass}`}>
        {/* 1. Sayı (üst satır, sağa hizalı) */}
        <div className="flex items-center justify-end gap-3 sm:gap-4 pl-[1em] pr-1">
          {parsed.topMissing ? (
            <span className="inline-flex items-center justify-center px-3 py-0.5 rounded-2xl bg-amber-300/90 border-2 border-amber-500 text-[#14213D] leading-none">
              ?
            </span>
          ) : (
            <span>{parsed.top}</span>
          )}
        </div>

        {/* 2. Sayı + solda işlem işareti */}
        <div className="flex items-center justify-between gap-3 sm:gap-5 pr-1 mt-0.5 sm:mt-1">
          <span className="text-[#14213D] font-black leading-none w-[0.75em] text-center">
            {opSymbol}
          </span>
          {parsed.bottomMissing ? (
            <span className="inline-flex items-center justify-center px-3 py-0.5 rounded-2xl bg-amber-300/90 border-2 border-amber-500 text-[#14213D] leading-none">
              ?
            </span>
          ) : (
            <span className="text-right">{parsed.bottom}</span>
          )}
        </div>

        {/* Kalın koyu lacivert işlem çizgisi */}
        <div className={`w-full rounded-full bg-[#14213D] mt-2 sm:mt-3 ${lineThickness}`} />

        {/* Verilmeyen toplanan / eksilen varsa sonuç satırı */}
        {parsed.resultRow && (
          <div className="flex items-center justify-end pr-1 mt-1.5 sm:mt-2 text-[#1E3A8A]">
            <span>{parsed.resultRow}</span>
          </div>
        )}

        {/* Tahmin sorusu ise küçük ≈ ? işareti */}
        {parsed.isEstimate && !parsed.resultRow && (
          <div className="flex items-center justify-end gap-2 pr-1 mt-1.5 sm:mt-2 text-slate-500 text-[0.55em]">
            <span>≈ ?</span>
          </div>
        )}
      </div>
    </div>
  );
};
