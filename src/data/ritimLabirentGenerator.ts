import { QuestionData } from '../types';
import { getAppLanguage } from '../utils/appLanguage';

export interface RitimLabirentConfig {
  steps: number[];
  maxNumber: number;
  desc: string;
}

function getAdimEkiTR(n: number): string {
  if (n === 2 || n === 7) return `${n}'şer`;
  if (n === 6) return `${n}'şar`;
  if (n === 9 || n === 10) return `${n}'ar`;
  return `${n}'er`;
}

function buildUniqueWrongOptions(correct: number, candidates: number[]): number[] {
  const result: number[] = [];
  const seen = new Set<number>([correct]);
  for (const cand of candidates) {
    if (result.length === 3) break;
    if (!seen.has(cand) && cand >= 0) {
      seen.add(cand);
      result.push(cand);
    }
  }
  let extra = 1;
  while (result.length < 3) {
    const up = correct + extra;
    if (!seen.has(up) && up >= 0) {
      seen.add(up);
      result.push(up);
    }
    if (result.length < 3) {
      const down = correct - extra;
      if (!seen.has(down) && down >= 0) {
        seen.add(down);
        result.push(down);
      }
    }
    extra++;
  }
  return result;
}

export function createRitimLabirentTopic(config: RitimLabirentConfig): {
  title: string;
  desc: string;
  generate: () => QuestionData;
} {
  const { steps, maxNumber, desc } = config;
  const safeSteps = steps.length > 0 ? steps : [2, 5];

  return {
    title: '🌀 Ritim Labirenti',
    desc,
    generate: () => {
      const isEn = getAppLanguage() === 'en';
      const adim = safeSteps[Math.floor(Math.random() * safeSteps.length)];
      const ileriMi = Math.random() < 0.65;
      const uzunluk = Math.random() < 0.55 ? 5 : 4;

      const effectiveMax = Math.max(adim * (uzunluk + 2), maxNumber);
      let baslangic: number;

      if (ileriMi) {
        const maxBaslangicKati = Math.max(1, Math.floor((effectiveMax - adim * (uzunluk - 1)) / adim));
        const kat = Math.floor(Math.random() * maxBaslangicKati) + 1;
        baslangic = kat * adim;
      } else {
        const minBaslangicKati = uzunluk - 1;
        const maxBaslangicKati = Math.max(minBaslangicKati + 1, Math.floor(effectiveMax / adim));
        const kat = Math.floor(Math.random() * (maxBaslangicKati - minBaslangicKati + 1)) + minBaslangicKati;
        baslangic = kat * adim;
      }

      const sayilar: number[] = Array.from({ length: uzunluk }, (_, idx) =>
        ileriMi ? baslangic + adim * idx : baslangic - adim * idx
      );

      // İlk kutu her zaman görünür kalsın ki başlangıç ve yön net olsun
      const boslukIndex = Math.floor(Math.random() * (uzunluk - 1)) + 1;
      const eksik: number = sayilar[boslukIndex];
      const sira: (number | string)[] = sayilar.map((val, idx) => (idx === boslukIndex ? '?' : val));

      const yonMetni = ileriMi ? 'ileri' : 'geriye';
      const adimEtiketi = getAdimEkiTR(adim);

      const headlineHTML = isEn
        ? `🌀 Skip counting <span class="text-cyan-300 underline decoration-cyan-400 font-extrabold text-base xs:text-lg sm:text-xl">${ileriMi ? 'forward' : 'backward'} by ${adim}s</span> through the maze:`
        : `🌀 <span class="text-cyan-300 underline decoration-cyan-400 font-extrabold text-base xs:text-lg sm:text-xl">${adimEtiketi} ${yonMetni}</span> ritmik sayarak labirentte ilerliyoruz:`;

      const footerHTML = isEn
        ? `Which number belongs in place of (<span class="text-rose-400 font-black">?</span>)?`
        : `Soru işareti (<span class="text-rose-400 font-black">?</span>) yerine hangi adım gelmelidir?`;

      const questionHTML = `
        <div class="flex flex-col items-center justify-center gap-2 sm:gap-3 text-center my-auto w-full px-1">
          <div class="text-sm xs:text-base sm:text-lg font-black text-white px-2 leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            ${headlineHTML}
          </div>
          <div class="flex items-center justify-center gap-1.5 sm:gap-2 my-1.5 flex-wrap">
            ${sira
              .map((item, idx) => {
                const box =
                  item === '?'
                    ? `<div class="px-3 py-1.5 xs:px-3.5 xs:py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-500 via-rose-600 to-pink-600 border-2 border-white text-white font-black text-lg xs:text-xl sm:text-2xl shadow-[0_4px_16px_rgba(244,63,94,0.7)] ring-2 ring-rose-400/50 shrink-0 select-none">?</div>`
                    : `<div class="px-3 py-1.5 xs:px-3.5 xs:py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 border-2 border-white text-slate-950 font-black text-lg xs:text-xl sm:text-2xl shadow-[0_4px_14px_rgba(245,158,11,0.5)] shrink-0">${item}</div>`;
                const sep =
                  idx < sira.length - 1
                    ? `<span class="text-cyan-300/90 font-black text-sm sm:text-base select-none">→</span>`
                    : '';
                return box + sep;
              })
              .join('')}
          </div>
          <div class="text-xs xs:text-sm sm:text-base font-black text-white px-2 leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] mt-0.5">
            ${footerHTML}
          </div>
        </div>
      `;

      const adayYanlislar = [
        eksik + adim,
        eksik - adim,
        eksik + 1,
        eksik - 1,
        eksik + 2,
        eksik - 2,
        eksik + adim * 2,
        eksik - adim * 2,
      ].sort(() => Math.random() - 0.5);

      return {
        question: isEn
          ? `🌀 Skip counting ${ileriMi ? 'forward' : 'backward'} by ${adim}s:\n\n[ ${sira.join('  -  ')} ]\n\nWhich number replaces (?)?`
          : `🌀 ${adimEtiketi} ${yonMetni} ritmik sayarak labirentte ilerliyoruz:\n\n[ ${sira.join('  -  ')} ]\n\nSoru işareti (?) yerine hangi adım gelmelidir?`,
        questionHTML,
        correct: eksik,
        wrong: buildUniqueWrongOptions(eksik, adayYanlislar),
        isLong: true,
        signature: `ritim_lab_${safeSteps.join('-')}_${yonMetni}_${adim}_${baslangic}_${boslukIndex}_${uzunluk}`,
      };
    },
  };
}
