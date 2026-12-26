import React, { useRef, useLayoutEffect, useState, useEffect } from 'react';

interface AutoFitOptionContentProps {
  opt: string | number;
  displayOpt: string | number;
  isGrade4?: boolean;
  mode?: 1 | 2 | 3;
  fallbackFontClass?: string;
  isLarge?: boolean;
  tone?: 'dark' | 'light';
}

function formatOptionText(
  rawText: string | number,
  mode: 1 | 2 | 3,
  isLarge: boolean = false,
  isNarrowContainer: boolean = false
): string | number {
  if (typeof rawText !== 'string') return rawText;
  if (rawText.includes('<')) return rawText; // HTML tags (fractions etc.)
  const clean = rawText.trim();
  const words = clean.split(/\s+/);
  if (words.length <= 1) return clean;

  const mode1Threshold = isNarrowContainer ? (isLarge ? 14 : 8) : (isLarge ? 22 : 13);
  // 2 Kişilik modda genişlik ferah olduğu için sadece gerçekten uzun şıkları (18+ karakter) 2 satıra böl
  const mode2Threshold = isNarrowContainer ? 10 : (isLarge ? 18 : 14);
  // 3 Kişilik modda dar sütun olduğu için 8+ karakterli çok kelimeli şıkları 2 satıra böl
  const mode3Threshold = isLarge ? 8 : 7;

  if (
    (mode === 3 && clean.length > mode3Threshold) ||
    (mode === 2 && clean.length > mode2Threshold) ||
    (mode === 1 && clean.length > mode1Threshold)
  ) {
    if (isNarrowContainer && words.length >= 4 && clean.length > 26) {
      const third = Math.ceil(words.length / 3);
      return [
        words.slice(0, third).join(' '),
        words.slice(third, third * 2).join(' '),
        words.slice(third * 2).join(' '),
      ]
        .filter(Boolean)
        .join('\n');
    }
    if (words.length === 2) {
      return words[0] + '\n' + words[1];
    }
    // 3 veya daha fazla kelime varsa ortadan dengeli 2 satıra böl
    const half = Math.ceil(words.length / 2);
    return words.slice(0, half).join(' ') + '\n' + words.slice(half).join(' ');
  }

  return clean;
}

export const AutoFitOptionContent: React.FC<AutoFitOptionContentProps> = ({
  opt,
  displayOpt,
  isGrade4 = false,
  mode = 1,
  fallbackFontClass = '',
  isLarge = false,
  tone = 'dark',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [isNarrowContainer, setIsNarrowContainer] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const formattedDisplayOpt = React.useMemo(() => {
    return formatOptionText(displayOpt, mode, isLarge, isNarrowContainer);
  }, [displayOpt, mode, isLarge, isNarrowContainer]);

  const hasLineBreak = typeof formattedDisplayOpt === 'string' && formattedDisplayOpt.includes('\n');
  const isHTML = typeof displayOpt === 'string' && displayOpt.includes('<');

  // Compute adaptive base font class based on character count and player mode
  const baseFontClass = React.useMemo(() => {
    const clean = String(opt ?? '').replace(/<[^>]*>/g, '').trim();
    const len = clean.length;
    const isFraction = clean.includes('/') || (typeof displayOpt === 'string' && displayOpt.includes('inline-flex flex-col'));

    if (isFraction) {
      if (mode === 1) return "text-xl sm:text-2xl md:text-3xl font-black";
      if (mode === 2) return "text-lg sm:text-xl md:text-2xl font-black";
      return "text-base sm:text-lg font-black";
    }

    const formattedStr = typeof formattedDisplayOpt === 'string' ? formattedDisplayOpt : String(formattedDisplayOpt ?? '');
    const lines = formattedStr.split('\n');
    const effectiveLen = Math.max(...lines.map(l => l.trim().length), 1);

    if (mode === 1) {
      if (isLarge) {
        if (effectiveLen <= 6) return "text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black";
        if (effectiveLen <= 12) return "text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black";
        if (effectiveLen <= 20) return "text-lg sm:text-xl md:text-2xl lg:text-3xl font-black";
        if (effectiveLen <= 32) return "text-base sm:text-lg md:text-xl lg:text-2xl font-black";
        return "text-sm sm:text-base md:text-lg lg:text-xl font-bold";
      }

      if (effectiveLen <= 3) return "text-2xl sm:text-3xl md:text-4xl font-black";
      if (effectiveLen <= 6) return "text-xl sm:text-2xl md:text-3xl font-black";
      if (effectiveLen <= 9) return "text-base sm:text-lg md:text-xl lg:text-2xl font-black";
      if (effectiveLen <= 14) return "text-sm sm:text-base md:text-lg lg:text-xl font-bold";
      if (effectiveLen <= 20) return "text-xs sm:text-sm md:text-base font-bold";
      return "text-xs sm:text-sm md:text-base font-bold";
    }

    if (mode === 2) {
      if (isLarge) {
        if (effectiveLen <= 6) return "text-xl sm:text-2xl md:text-3xl font-black";
        if (effectiveLen <= 12) return "text-lg sm:text-xl md:text-2xl font-black";
        if (effectiveLen <= 18) return "text-base sm:text-lg md:text-xl font-bold";
        if (effectiveLen <= 26) return "text-sm sm:text-base md:text-lg font-bold";
        return "text-sm sm:text-base md:text-lg font-bold";
      }

      if (effectiveLen <= 3) return "text-lg sm:text-xl md:text-2xl font-black";
      if (effectiveLen <= 6) return "text-base sm:text-lg md:text-xl font-black";
      if (effectiveLen <= 12) return "text-sm sm:text-base md:text-lg font-bold";
      if (effectiveLen <= 18) return "text-xs sm:text-sm md:text-base font-bold";
      return "text-xs sm:text-sm font-bold";
    }

    // mode === 3: 3 Kişilik mod
    if (isLarge) {
      if (effectiveLen <= 6) return "text-base sm:text-lg md:text-xl font-black";
      if (effectiveLen <= 10) return "text-sm sm:text-base md:text-lg font-black";
      if (effectiveLen <= 16) return "text-xs sm:text-sm md:text-base font-bold";
      return "text-xs sm:text-sm font-bold";
    }

    if (effectiveLen <= 3) return "text-base sm:text-lg font-black";
    if (effectiveLen <= 6) return "text-sm sm:text-base font-black";
    if (effectiveLen <= 12) return "text-xs sm:text-sm md:text-base font-bold";
    if (effectiveLen <= 18) return "text-xs sm:text-sm font-bold";
    return "text-xs sm:text-sm font-bold";
  }, [opt, displayOpt, formattedDisplayOpt, mode, isLarge]);

  const updateScale = React.useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    // Temporarily reset transform to measure natural size
    content.style.transform = 'none';

    const availW = container.clientWidth;
    const availH = container.clientHeight;
    if (availW <= 0 || availH <= 0) return;

    const narrowNow = availW < 215 || (typeof window !== 'undefined' && window.innerWidth < 640);
    setIsNarrowContainer((prev) => (prev === narrowNow ? prev : narrowNow));

    // Measure accurate natural content dimensions without artificial flex stretching
    const naturalW = content.offsetWidth || content.scrollWidth;
    const naturalH = content.offsetHeight || content.scrollHeight;
    if (naturalW <= 0 || naturalH <= 0) return;

    // Target available dimensions with generous horizontal padding so content never touches borders
    const targetW = Math.max(8, availW - 4);
    const targetH = Math.max(8, availH - 2);

    const scaleW = targetW / naturalW;
    const scaleH = targetH / naturalH;
    let s = Math.min(scaleW, scaleH);

    // If s > 1, short numbers/visuals expand nicely up to 1.5x for visuals or 1.2x for text
    // On narrow mobile option buttons, allow scaling down cleanly so nothing clips horizontally
    if (s > 1.0) {
      s = Math.min(s, isHTML ? 1.5 : 1.2);
    } else {
      const minFloor = narrowNow ? 0.38 : (mode === 3 ? 0.78 : mode === 2 ? 0.82 : 0.65);
      s = Math.max(s, minFloor);
    }

    setScale(s);
  }, [isHTML, mode]);

  useLayoutEffect(() => {
    updateScale();
  }, [updateScale, opt, displayOpt, formattedDisplayOpt, baseFontClass]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      updateScale();
    });
    ro.observe(container);

    // Watch for image loads inside visual options to ensure accurate sizing
    if (contentRef.current) {
      const imgs = contentRef.current.querySelectorAll('img');
      imgs.forEach((img) => {
        if (!img.complete) {
          img.addEventListener('load', updateScale);
          img.addEventListener('error', updateScale);
        }
      });
    }

    return () => ro.disconnect();
  }, [updateScale, displayOpt, formattedDisplayOpt]);

  return (
    <div
      ref={containerRef}
      className="relative z-10 w-full h-full flex items-center justify-center overflow-hidden px-1 py-0.5 pointer-events-none select-none"
    >
      <div
        ref={contentRef}
        style={{
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'center center',
        }}
        className={`inline-flex flex-col items-center justify-center text-center font-black ${
          tone === 'light' ? 'text-slate-900' : 'text-white'
        } ${
          hasLineBreak
            ? 'whitespace-pre-line leading-[1.14] break-words'
            : isNarrowContainer
            ? 'whitespace-normal leading-[1.14] break-words'
            : 'whitespace-nowrap leading-tight'
        } px-0.5 shrink-0 ${
          isHTML
            ? ''
            : tone === 'light'
            ? baseFontClass
            : `${baseFontClass}`
        }`}
        {...(isHTML
          ? { dangerouslySetInnerHTML: { __html: formattedDisplayOpt as string } }
          : { children: formattedDisplayOpt })}
      />
    </div>
  );
};
