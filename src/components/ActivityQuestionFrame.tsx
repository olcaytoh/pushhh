import React from 'react';
import { AutoFitQuestionBox } from './AutoFitQuestionBox';

/**
 * AKILLI TAHTA STANDART 1 KİŞİLİK ETKİNLİK KARTI ÖLÇÜLERİ:
 * Tüm etkinlikler (Matematik, Türkçe, Hayat Bilgisi, 5N1K, Yazım, Noktalama vb.)
 * aynı dengeli yatay kart genişliği (1024px) ve maksimum yükseklik (600-640px) ile açılır.
 * Böylece kısa sorularda kocaman boş beyaz sütunlar oluşmaz, küçük ekranlarda da %100'e uyar.
 */
export const SMARTBOARD_1P_CARD_WRAPPER =
  'flex-1 w-full max-w-4xl lg:max-w-5xl mx-auto flex flex-col justify-center items-center min-h-0 z-10 shrink py-1 sm:py-1.5';

export const SMARTBOARD_1P_CARD_HEIGHT =
  'w-full h-full max-h-[min(600px,100%)] xl:max-h-[min(640px,100%)] my-auto';

export const SMARTBOARD_1P_OPTION_BTN_HEIGHT =
  'min-h-[56px] sm:min-h-[64px] md:min-h-[70px]';

/**
 * Tüm etkinliklerde ORTAK soru kutusu (İleri Üçer Sayma ile aynı tasarım):
 *  - koyu zemin + amber çerçeve
 *  - içerik (soru görseli + soru cümlesi) kutuyu dolduracak şekilde otomatik ölçeklenir
 *  - 1 / 2 / 3 kişilik modlarda aynı yazı ölçeği
 */
interface ActivityQuestionFrameProps {
  mode: 1 | 2 | 3;
  /** Soru değiştiğinde ölçeği yeniden hesaplatmak için (ör. soru numarası) */
  contentKey?: string | number;
  className?: string;
  /** Soru içeriği çerçeveyi daha çok doldursun (5N1K gibi uzun metinli etkinlikler) */
  fillWide?: boolean;
  /** Göz yormayan açık sınıf tahtası ('light') veya mat koyu arduvaz ('slate') */
  theme?: 'slate' | 'light';
  children: React.ReactNode;
}

export const ActivityQuestionFrame: React.FC<ActivityQuestionFrameProps> = ({
  mode,
  contentKey,
  className = '',
  fillWide = false,
  theme = 'light',
  children,
}) => {
  const isLight = theme === 'light';
  const frameClasses = isLight
    ? `bg-white/65 border ${
        mode === 1 ? 'border-[#BFDBFE]/80' : 'border-[#BFDBFE]/70'
      }`
    : `bg-gradient-to-b from-[#233f5b] to-[#1b334b] border-2 ${
        mode === 1 ? 'sm:border-[2.5px] border-sky-300/80' : 'border-sky-300/75'
      } shadow-[0_8px_26px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.14)]`;

  return (
    <div
      className={`relative flex-1 min-h-0 w-full rounded-2xl sm:rounded-3xl ${frameClasses} overflow-hidden ${className}`}
    >
      <div className={`relative z-10 w-full h-full flex items-center justify-center min-h-0 max-h-full overflow-hidden ${fillWide ? 'px-1 sm:px-2' : 'px-1.5 sm:px-3'}`}>
        <AutoFitQuestionBox mode={mode} notebookTheme={isLight} contentKey={contentKey} fillWide={fillWide}>
          {children}
        </AutoFitQuestionBox>
      </div>
    </div>
  );
};

/** Küçük etiket rozeti (ör. "BİLEŞİK SÖZCÜKLER • SORU") - tüm etkinliklerde aynı boyut */
export const QuestionBadge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-block px-3 py-0.5 mb-1 rounded-full bg-[#DBEAFE] text-[#1D4ED8] font-black text-[11px] sm:text-xs uppercase tracking-wider border border-[#93C5FD] [text-shadow:none] drop-shadow-none">
    {children}
  </span>
);

/** Soru görseli / kelimesi (emoji, büyük kelime, defter satırı vb.) - ölçekle büyür */
export const QuestionVisual: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`flex items-center justify-center gap-2 mb-1 leading-tight ${className}`}>{children}</div>
);

/** Soru cümlesi: ortak font ölçeği (ActivityQuestionFrame içinde otomatik ölçeklenir) */
export const QuestionSentence: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={`font-black leading-snug text-center px-1 ${className}`}>{children}</p>
);

export default ActivityQuestionFrame;
