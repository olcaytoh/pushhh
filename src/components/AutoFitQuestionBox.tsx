import React, { useRef, useLayoutEffect, useState, useEffect, useCallback, useMemo } from 'react';

const DARK_BG_RE =
  /(?:^|\s)bg-(?:slate-[789]00|slate-950|gray-[789]00|zinc-[789]00|neutral-[789]00|black|blue-[56789]00|blue-950|sky-[56789]00|sky-950|indigo-[56789]00|indigo-950|purple-[56789]00|purple-950|violet-[56789]00|violet-950|fuchsia-[56789]00|pink-[56789]00|rose-[56789]00|rose-950|red-[56789]00|orange-[56789]00|amber-[56789]00|emerald-[56789]00|emerald-950|green-[56789]00|teal-[56789]00|cyan-[56789]00|gradient-to-|\[#0|\[#1|\[#2)/;

const LIGHT_BG_RE =
  /(?:^|\s)bg-(?:white(?:\s|$|\/[89])|slate-(?:50|100|200)|gray-(?:50|100|200)|sky-(?:50|100|200)|blue-(?:50|100|200)|amber-(?:50|100|200|300|400)|yellow-(?:50|100|200|300|400)|emerald-(?:50|100|200)|green-(?:50|100|200)|rose-(?:50|100|200)|pink-(?:50|100|200)|orange-(?:50|100|200)|purple-(?:50|100|200)|indigo-(?:50|100|200)|cyan-(?:50|100|200)|\[#[fFeE])/;

const LIGHT_TEXT_MAP: Record<string, string> = {
  'text-white': 'text-[#14213D]',
  'text-white/95': 'text-[#14213D]',
  'text-white/90': 'text-[#14213D]',
  'text-white/80': 'text-slate-700',
  'text-white/75': 'text-slate-600',
  'text-white/70': 'text-slate-600',
  'text-white/60': 'text-slate-500',
  'text-slate-50': 'text-[#14213D]',
  'text-slate-100': 'text-[#14213D]',
  'text-slate-200': 'text-slate-800',
  'text-slate-300': 'text-slate-700',
  'text-slate-400': 'text-slate-600',
  'text-amber-100': 'text-amber-800',
  'text-amber-200': 'text-amber-700',
  'text-amber-300': 'text-amber-700',
  'text-yellow-100': 'text-amber-800',
  'text-yellow-200': 'text-amber-700',
  'text-yellow-300': 'text-amber-700',
  'text-yellow-400': 'text-amber-700',
  'text-cyan-100': 'text-blue-800',
  'text-cyan-200': 'text-blue-700',
  'text-cyan-300': 'text-blue-700',
  'text-cyan-300/90': 'text-blue-700',
  'text-sky-100': 'text-blue-800',
  'text-sky-200': 'text-blue-700',
  'text-sky-300': 'text-blue-700',
  'text-blue-100': 'text-blue-800',
  'text-blue-200': 'text-blue-700',
  'text-blue-300': 'text-blue-700',
  'text-indigo-200': 'text-indigo-700',
  'text-indigo-300': 'text-indigo-700',
  'text-emerald-200': 'text-emerald-700',
  'text-emerald-300': 'text-emerald-700',
  'text-green-200': 'text-emerald-700',
  'text-green-300': 'text-emerald-700',
  'text-lime-200': 'text-emerald-700',
  'text-lime-300': 'text-emerald-700',
  'text-teal-200': 'text-teal-700',
  'text-teal-300': 'text-teal-700',
  'text-rose-200': 'text-rose-700',
  'text-rose-300': 'text-rose-700',
  'text-pink-200': 'text-rose-700',
  'text-pink-300': 'text-rose-700',
  'text-red-200': 'text-red-700',
  'text-red-300': 'text-red-700',
  'text-purple-200': 'text-purple-700',
  'text-purple-300': 'text-purple-700',
  'text-violet-200': 'text-violet-700',
  'text-violet-300': 'text-violet-700',
  'text-fuchsia-200': 'text-fuchsia-700',
  'text-fuchsia-300': 'text-fuchsia-700',
  'text-orange-200': 'text-orange-700',
  'text-orange-300': 'text-orange-700',
};

function adaptQuestionHtmlForLightCanvas(rawHtml: string): string {
  if (typeof window === 'undefined' || !rawHtml) return rawHtml;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${rawHtml}</div>`, 'text/html');
    const root = doc.body.firstElementChild;
    if (!root) return rawHtml;

    const walk = (el: Element, parentInsideDark: boolean) => {
      const tag = el.tagName.toLowerCase();
      const cls = el.getAttribute('class') || '';
      const styleAttr = el.getAttribute('style') || '';

      const isOwnDarkBg =
        DARK_BG_RE.test(` ${cls} `) ||
        /background(?:-color)?\s*:\s*(?:#0|#1|#2|rgb\(\s*[0-5]\d|rgba\(\s*[0-5]\d|linear-gradient)/i.test(styleAttr);
      const isOwnLightBg = LIGHT_BG_RE.test(` ${cls} `);
      const isDarkContext = isOwnDarkBg ? true : isOwnLightBg ? false : parentInsideDark;

      if (!isDarkContext) {
        if (cls) {
          const tokens = cls.split(/\s+/).filter(Boolean);
          const nextTokens: string[] = [];
          for (const tok of tokens) {
            if (LIGHT_TEXT_MAP[tok]) {
              nextTokens.push(LIGHT_TEXT_MAP[tok]);
            } else if (/^drop-shadow-\[0_/.test(tok) || tok === 'drop-shadow-lg' || tok === 'drop-shadow-md' || tok === 'drop-shadow') {
              // Strip heavy dark-canvas drop shadow halos on crisp light text
              continue;
            } else if (/^bg-white\/(5|10|15|20|25)$/.test(tok)) {
              nextTokens.push('bg-white/95');
            } else if (/^border-white\/(10|15|20|25|30|40)$/.test(tok)) {
              nextTokens.push('border-blue-200');
            } else if (tok === 'decoration-amber-400' || tok === 'decoration-yellow-400') {
              nextTokens.push('decoration-amber-600');
            } else if (tok === 'decoration-cyan-400') {
              nextTokens.push('decoration-blue-600');
            } else {
              nextTokens.push(tok);
            }
          }
          el.setAttribute('class', nextTokens.join(' '));
        }

        // Adapt light yellow perimeter/area SVG labels (outside colored shapes) to crisp deep navy
        if (tag === 'text') {
          const fill = (el.getAttribute('fill') || '').trim().toLowerCase();
          if (fill === '#fde047' || fill === '#fef08a' || fill === '#facc15') {
            el.setAttribute('fill', '#14213D');
          }
        }
      }

      for (let i = 0; i < el.children.length; i++) {
        walk(el.children[i], isDarkContext);
      }
    };

    for (let i = 0; i < root.children.length; i++) {
      walk(root.children[i], false);
    }

    return root.innerHTML;
  } catch {
    return rawHtml;
  }
}

interface AutoFitQuestionBoxProps {
  questionHTML?: string;
  questionText?: string;
  mode?: 1 | 2 | 3;
  className?: string;
  notebookTheme?: boolean;
  /** Serbest React içeriği (HTML/metin yerine). Verilirse questionHTML/questionText yerine gösterilir. */
  children?: React.ReactNode;
  /** children değiştiğinde ölçeği yeniden hesaplatmak için anahtar (ör. soru numarası) */
  contentKey?: string | number;
  /** Geniş çerçeveyi doldur: daha geniş tasarım genişlikleri dener, daha az boşluk bırakır, ölçek sınırını yükseltir */
  fillWide?: boolean;
  /** Dışarıdan hesaplanan dinamik soru font sınıfı (getDynamicQuestionFontClass) */
  fontClassOverride?: string;
}

export const AutoFitQuestionBox: React.FC<AutoFitQuestionBoxProps> = ({
  questionHTML,
  questionText,
  mode = 1,
  className = '',
  notebookTheme = true,
  children,
  contentKey,
  fillWide = false,
  fontClassOverride,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [isReady, setIsReady] = useState<boolean>(false);

  const hasChildren = children !== undefined && children !== null;

  const processedHTML = useMemo(() => {
    if (!questionHTML) return undefined;
    return notebookTheme ? adaptQuestionHtmlForLightCanvas(questionHTML) : questionHTML;
  }, [questionHTML, notebookTheme]);

  const calculateScale = useCallback(() => {
    const container = containerRef.current;
    const measureEl = measureRef.current;
    if (!container || !measureEl) return;

    // Temporarily reset transform to measure true unscaled natural dimensions!
    measureEl.style.transform = 'none';

    // ---- SERBEST İÇERİK (children): dengeli akıllı tahta standardına göre sığdır ----
    // Geniş, tutarlı tasarım genişlikleri dener ve aşırı büyüme yerine tüm etkinliklerle aynı okunaklı ölçekte tutar.
    if (hasChildren) {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      const padX = mode === 3 ? 6 : mode === 2 ? 10 : 16;
      const padY = mode === 3 ? 6 : mode === 2 ? 8 : 12;
      const fillRatio = fillWide ? 0.90 : 0.92;
      const availW = Math.max(10, (cw - padX) * fillRatio);
      const availH = Math.max(10, (ch - padY) * fillRatio);
      const candidateWidths =
        mode === 1
          ? fillWide
            ? [540, 640, 740, 840, 920]
            : [440, 540, 660, 780, 880]
          : mode === 2
            ? [320, 400, 480, 580, 680]
            : [250, 310, 380, 460];
      let bestScale = 0;
      let bestWidth = candidateWidths[1] || candidateWidths[0];
      for (const w of candidateWidths) {
        measureEl.style.width = `${w}px`;
        const h = measureEl.scrollHeight || measureEl.offsetHeight;
        if (h <= 0) continue;
        const sc = Math.min(availW / w, availH / h);
        if (sc > bestScale) {
          bestScale = sc;
          bestWidth = w;
        }
      }
      measureEl.style.width = `${bestWidth}px`;
      // 26px temel yazı üzerinden standart üst sınır: 1P'de ~38-44px aralığında kalır, devleşmez
      const maxFill = fillWide
        ? (mode === 1 ? 1.50 : mode === 2 ? 1.30 : 1.15)
        : (mode === 1 ? 1.80 : mode === 2 ? 1.50 : 1.25);
      const fitted = Math.max(0.32, Math.min(bestScale || 1, maxFill));
      const finalScale = Math.round(fitted * 1000) / 1000;
      // Ölçeği doğrudan uygula: React aynı değeri tekrar basmayacağı için transform sıfırda kalmasın
      measureEl.style.transform = `scale(${finalScale})`;
      setScale(finalScale);
      setIsReady(true);
      return;
    }

    const availWidth = container.clientWidth;
    const availHeight = container.clientHeight;

    if (availWidth <= 0 || availHeight <= 0) return;

    // Detect if content has full-width image container (such as uzamsal iliskiler)
    const hasFullWidthImage = !!measureEl.querySelector('[data-full-width="true"], .uzamsal-soru-container');
    const hasHalatBox = !!measureEl.querySelector('.halat-islem-box');
    const isClockQuestion = !!measureEl.querySelector('.analog-clock-svg, .clock-svg-container');

    // For full-width image questions, let flexbox naturally fill 100% height and width
    if (hasFullWidthImage) {
      measureEl.style.transform = 'none';
      setScale(1);
      setIsReady(true);
      return;
    }

    // Measure natural (unscaled) content dimensions
    // w-fit sayesinde grafik/tablo/kısa metin gerçek doğal genişliğini verir ve doğru ölçeklenir
    const rect = measureEl.getBoundingClientRect();
    const trueNaturalWidth = Math.max(measureEl.scrollWidth, Math.ceil(rect.width), measureEl.offsetWidth);
    const trueNaturalHeight = Math.max(measureEl.scrollHeight, Math.ceil(rect.height), measureEl.offsetHeight);

    if (trueNaturalWidth <= 0 || trueNaturalHeight <= 0) return;

    // Margins
    const marginX = hasHalatBox ? 4 : (mode === 3 ? 6 : mode === 2 ? 10 : 18);
    const marginY = hasHalatBox ? 4 : isClockQuestion ? 14 : (mode === 3 ? 6 : mode === 2 ? 10 : 14);

    const targetAvailW = Math.max(10, availWidth - marginX);
    const targetAvailH = Math.max(10, availHeight - marginY);

    const scaleX = targetAvailW / trueNaturalWidth;
    const scaleY = targetAvailH / trueNaturalHeight;

    // Scale required so that neither width nor height overflows the card frame
    let computedScale = Math.min(scaleX, scaleY);

    // Kompakt HTML görseller (ör. grafik okuma, abaküs, onluk blok) rahatça okunur boyuta büyür;
    // düz metin sorular ise zaten dinamik font sınıfıyla geldiği için dengeli (en fazla ~1.22x) ölçeklenir.
    const isHtmlContent = Boolean(processedHTML);
    const maxEnlargeScale = isClockQuestion
      ? 1.18
      : isHtmlContent
        ? (mode === 1 ? 1.65 : mode === 2 ? 1.38 : 1.18)
        : (mode === 1 ? 1.22 : mode === 2 ? 1.15 : 1.10);
    const minShrinkScale = mode === 3 ? 0.35 : mode === 2 ? 0.42 : 0.48;

    if (computedScale > 1.02) {
      computedScale = Math.min(computedScale, maxEnlargeScale);
    } else if (computedScale >= 0.98) {
      computedScale = 1;
    } else {
      computedScale = Math.max(minShrinkScale, computedScale * 0.975);
    }

    // Round to 3 decimals to avoid subpixel fluttering
    const rounded = Math.round(computedScale * 1000) / 1000;
    measureEl.style.transform = `scale(${rounded})`;
    setScale(rounded);
    setIsReady(true);
  }, [mode, hasChildren, fillWide, processedHTML]);

  // Recalculate whenever question, mode, or layout changes
  useLayoutEffect(() => {
    calculateScale();
  }, [processedHTML, questionText, mode, contentKey, calculateScale]);

  useEffect(() => {
    const container = containerRef.current;
    const measureEl = measureRef.current;
    if (!container) return;

    // ResizeObserver on container and content
    const ro = new ResizeObserver(() => {
      calculateScale();
    });
    ro.observe(container);
    if (measureEl) ro.observe(measureEl);

    // Watch for images loading
    if (measureEl) {
      const imgs = measureEl.querySelectorAll('img');
      imgs.forEach((img) => {
        if (!img.complete) {
          img.addEventListener('load', calculateScale);
          img.addEventListener('error', calculateScale);
        }
      });
    }

    const timer = setTimeout(calculateScale, 50);

    return () => {
      ro.disconnect();
      clearTimeout(timer);
    };
  }, [calculateScale, processedHTML, questionText, contentKey]);

  // Responsive font size baseline based on mode (or smart dynamic override)
  const fontClass = fontClassOverride || (mode === 1
    ? 'text-2xl sm:text-3xl md:text-4xl'
    : mode === 2
    ? 'text-lg sm:text-xl md:text-2xl'
    : 'text-base sm:text-lg md:text-xl');

  // Detect if question contains a full-width/full-height visual container (like uzamsal iliskiler)
  const isFullImageQuestion = Boolean(
    processedHTML && (processedHTML.includes('uzamsal-soru-container') || processedHTML.includes('data-full-width="true"'))
  );

  const htmlHasQuestion = Boolean(
    processedHTML && (
      (questionText && processedHTML.toLowerCase().includes(questionText.trim().toLowerCase().slice(0, 15))) ||
      processedHTML.includes('?') ||
      processedHTML.includes('hangisidir') ||
      processedHTML.includes('kaçtır') ||
      processedHTML.includes('nedir') ||
      processedHTML.includes('soru')
    )
  );
  const shouldRenderSeparateQuestionText = Boolean(questionText && questionText.trim().length > 0 && !htmlHasQuestion);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full flex ${isFullImageQuestion ? 'flex-col justify-between' : 'items-center justify-center'} overflow-hidden min-h-0 relative select-none`}
    >
      <div
        ref={measureRef}
        style={{
          transform: isFullImageQuestion ? 'none' : `scale(${scale})`,
          transformOrigin: 'center center',
          opacity: isReady ? 1 : 0.95,
          ...(hasChildren ? { flexShrink: 0, maxWidth: 'none', width: 540 } : {}),
        }}
        className={`${
          hasChildren
            ? ''
            : isFullImageQuestion
              ? 'w-full max-w-full h-full flex flex-col justify-between'
              : 'w-fit max-w-full flex flex-col items-center justify-center'
        } text-center ${className}`}
      >
        {children ? (
          <div
            className={`flex flex-col items-center justify-center w-full font-black tracking-wide leading-snug ${
              notebookTheme
                ? 'text-[#14213D]'
                : 'text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] [text-shadow:0_2px_4px_#000]'
            } text-[26px]`}
          >
            {children}
          </div>
        ) : processedHTML ? (
          <div className={`flex flex-col items-center justify-center ${isFullImageQuestion ? 'w-full h-full' : 'w-fit max-w-full'}`}>
            <div
              dangerouslySetInnerHTML={{ __html: processedHTML }}
              className={`question-visual-box multi-player-${mode} ${
                isFullImageQuestion
                  ? 'w-full h-full flex flex-col justify-between'
                  : 'w-fit max-w-full flex flex-col items-center justify-center'
              } font-black tracking-wide leading-snug ${
                notebookTheme
                  ? 'text-[#14213D]'
                  : 'drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] [text-shadow:0_2px_4px_#000] text-white'
              } ${fontClass}`}
            />
            {shouldRenderSeparateQuestionText && (
              <div className={`mt-2.5 text-lg sm:text-xl md:text-2xl font-black text-center leading-snug px-3 max-w-[34ch] [text-wrap:balance] ${
                notebookTheme
                  ? 'text-[#14213D]'
                  : 'text-amber-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]'
              }`}>
                {questionText}
              </div>
            )}
          </div>
        ) : (
          <div
            className={`my-auto font-black tracking-wide leading-snug px-3 py-1 max-w-[min(820px,100%)] text-center [text-wrap:balance] ${
              notebookTheme
                ? 'text-[#14213D]'
                : 'text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] [text-shadow:_0_2px_6px_#000,_0_4px_14px_rgba(0,0,0,0.9)]'
            } ${fontClass}`}
          >
            {questionText}
          </div>
        )}
      </div>
    </div>
  );
};
export default AutoFitQuestionBox;
