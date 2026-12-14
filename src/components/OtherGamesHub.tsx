import React from 'react';
import { Sparkles, ArrowLeft, Swords, BookOpen, Brain, Play, Star, Flame, Trophy, Home, Globe } from 'lucide-react';
import { getIconAccentColor } from '../App';
import { ActivityBackground } from './ActivityBackground';
import { useAppLanguage } from '../utils/appLanguage';
import { YerliGameId } from '../data/yerliSavunmaData';
import {
  kaanImg,
  kizilelmaImg,
  gokbeyImg,
  tcgAnadoluImg,
  toggImg,
} from './YerliSavunmaVehicleArt';

const EN_COMPATIBLE_GAME_IDS = new Set([
  'dortlu_sira',
  'trafikten_cikis',
  'hafiza_melodisi',
  'hanoi_kulesi',
  'farkli_olani_bul',
  'kure',
  'kodlama_mutfagi',
  'ritmik_balon',
  'carpim_balon',
  'aynisini_bul',
  'onu_bul',
  'yirmiyi_bul',
  'xox',
  'lab3d',
  'geoboard',
  'cisimler_acilimi',
  'geometrik_sekilleri_bul',
  'abluka',
  'gorselli_sudoku',
  'sudoku',
  'sivi_tahmin_akvaryum',
  'saat_zaman',
  'market_kasasi',
  'kesir_duvari_pizza',
  'denge_terazisi',
]);

interface OtherGamesHubProps {
  onClose: () => void;
  onGoHome?: () => void;
  onOpenXOX: () => void;
  onOpenZitAnlam: () => void;
  onOpenEsAnlam: () => void;
  onOpen3DLab?: () => void;
  onOpenGeoboard?: () => void;
  onOpenAynisiniBul?: () => void;
  onOpenOnuBul?: () => void;
  onOpenYirmiyiBul?: () => void;
  onOpenGeometricNets?: () => void;
  onOpenKuralliCumle?: () => void;
  onOpenSozlukSirala?: () => void;
  onOpenKelimeSirala?: () => void;
  onOpenHeceMakasi?: () => void;
  onOpenYazimDedektifi?: () => void;
  onOpenGeometrikSekilleriBul?: () => void;
  onOpenDedektif5N1K?: () => void;
  onOpenSatirSonuHece?: () => void;
  onOpenNoktalamaAvcisi?: () => void;
  onOpenHarfCorbasi?: () => void;
  onOpenGeriDonusum?: () => void;
  onOpenSaglikliTabak?: () => void;
  onOpenIstekIhtiyac?: () => void;
  onOpenMevsimGardirobu?: () => void;
  onOpenAbluka?: () => void;
  onOpenKure?: () => void;
  onOpenDortluSira?: () => void;
  onOpenTrafiktenCikis?: () => void;
  onOpenHafizaMelodisi?: () => void;
  onOpenHanoiKulesi?: () => void;
  onOpenFarkliOlaniBul?: () => void;
  onOpenSudoku?: () => void;
  onOpenGorselliSudoku?: () => void;
  onOpenSiviTahminAkvaryum?: () => void;
  onOpenSaatZaman?: () => void;
  onOpenMarketKasasi?: () => void;
  onOpenKesirDuvariPizza?: () => void;
  onOpenEsSesli?: () => void;
  onOpenDengeTerazisi?: () => void;
  onOpenKodlamaMutfagi?: () => void;
  onOpenRitmikBalon?: (step?: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10, mode?: 1 | 2) => void;
  onOpenCarpimBalon?: (step?: 2 | 3 | 4 | 5 | 6) => void;
  onOpenYerliGame?: (gameId: YerliGameId) => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
}

export const OtherGamesHub: React.FC<OtherGamesHubProps> = ({
  onClose,
  onGoHome,
  onOpenXOX,
  onOpenZitAnlam,
  onOpenEsAnlam,
  onOpen3DLab,
  onOpenGeoboard,
  onOpenAynisiniBul,
  onOpenOnuBul,
  onOpenYirmiyiBul,
  onOpenGeometricNets,
  onOpenKuralliCumle,
  onOpenSozlukSirala,
  onOpenKelimeSirala,
  onOpenHeceMakasi,
  onOpenYazimDedektifi,
  onOpenGeometrikSekilleriBul,
  onOpenDedektif5N1K,
  onOpenSatirSonuHece,
  onOpenNoktalamaAvcisi,
  onOpenHarfCorbasi,
  onOpenGeriDonusum,
  onOpenSaglikliTabak,
  onOpenIstekIhtiyac,
  onOpenMevsimGardirobu,
  onOpenAbluka,
  onOpenKure,
  onOpenDortluSira,
  onOpenTrafiktenCikis,
  onOpenHafizaMelodisi,
  onOpenHanoiKulesi,
  onOpenFarkliOlaniBul,
  onOpenSudoku,
  onOpenGorselliSudoku,
  onOpenSiviTahminAkvaryum,
  onOpenSaatZaman,
  onOpenMarketKasasi,
  onOpenKesirDuvariPizza,
  onOpenEsSesli,
  onOpenDengeTerazisi,
  onOpenKodlamaMutfagi,
  onOpenRitmikBalon,
  onOpenCarpimBalon,
  onOpenYerliGame,
  playMp3
}) => {
  const { lang, setLang, effectiveLang } = useAppLanguage();
  const isEn = effectiveLang === 'en';

  const triggerSound = (src: string) => {
    if (playMp3) {
      playMp3(src);
    }
  };

  const games = [
    {
      id: 'ritmik_balon_solo',
      title: 'Tek Kişilik Ritmik Balon Patlatma',
      subtitle: "1 Kişilik Ritmik Sayma (2'şer - 10'ar)",
      icon: '/MENUIKON/grid_icon_03.webp',
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenRitmikBalon) onOpenRitmikBalon(3, 1);
      },
    },
    {
      id: 'ritmik_balon',
      title: 'Ritmik Balon Patlatma Düellosu',
      subtitle: '2 Kişilik Ritmik Sayma Yarışı (3, 4, 5, 6)',
      icon: '/MENUIKON/grid_icon_03.webp',
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenRitmikBalon) onOpenRitmikBalon(3, 2);
      },
    },
    {
      id: 'carpim_balon',
      title: 'Çarpım Tablosu Balon Düellosu',
      subtitle: "2'den 6'ya Çarpım Tablosu (2, 3, 4, 5, 6)",
      icon: '/MENUIKON/grid_icon_15.webp',
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenCarpimBalon) onOpenCarpimBalon(2);
      },
    },
    {
      id: 'yerli_teknoloji_filosu',
      title: 'Yerli Teknoloji Filosu',
      subtitle: '1–3 Kişilik • Kara, Hava, Deniz',
      icon: kaanImg,
      isRoundedIcon: true,
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenYerliGame) onOpenYerliGame('yerli_teknoloji_filosu');
      },
    },
    {
      id: 'yerli_muhendislik_atolyesi',
      title: 'Yerli Mühendislik Atölyesi',
      subtitle: '1–3 Kişilik • Görev & Araç Eşle',
      icon: tcgAnadoluImg,
      isRoundedIcon: true,
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenYerliGame) onOpenYerliGame('yerli_muhendislik_atolyesi');
      },
    },
    {
      id: 'yerli_kimim_ben',
      title: 'Kimim Ben? Yerli Araç Tahmini',
      subtitle: '1–3 Kişilik • 3 İpucu ile Bul',
      icon: kizilelmaImg,
      isRoundedIcon: true,
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenYerliGame) onOpenYerliGame('yerli_kimim_ben');
      },
    },
    {
      id: 'yerli_savunma_matematik',
      title: 'Savunma Sanayii Matematik',
      subtitle: '1–3 Kişilik • 1–4. Sınıf Görevi',
      icon: gokbeyImg,
      isRoundedIcon: true,
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenYerliGame) onOpenYerliGame('yerli_savunma_matematik');
      },
    },
    {
      id: 'yerli_uretim_dedektifi',
      title: 'Yerli Üretim Dedektifi',
      subtitle: '1–3 Kişilik • Yerli Ürün & D/Y',
      icon: toggImg,
      isRoundedIcon: true,
      sound: '/op.mp3',
      isNew: true,
      action: () => {
        if (onOpenYerliGame) onOpenYerliGame('yerli_uretim_dedektifi');
      },
    },
    {
      id: 'sozluk_sirala',
      title: 'Sözlük Sıralama',
      subtitle: 'Harf Sıralama Yarışı',
      icon: '/MENUIKON/grid_icon_25.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenSozlukSirala) onOpenSozlukSirala();
      },
    },
    {
      id: 'kelime_sirala',
      title: 'Kelime Sıralama',
      subtitle: 'Sözlük Sırasına Dizme',
      icon: '/MENUIKON/grid_icon_26.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenKelimeSirala) onOpenKelimeSirala();
      },
    },
    {
      id: 'hece_makasi',
      title: 'Hece Makası',
      subtitle: 'Hecelere Ayırma Oyunu',
      icon: '/MENUIKON/grid_icon_35.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenHeceMakasi) onOpenHeceMakasi();
      },
    },
    {
      id: 'yazim_dedektifi',
      title: 'Yazım Yanlışı Dedektifi',
      subtitle: 'Hatalı Sözcük Avı',
      icon: '/MENUIKON/grid_icon_21.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenYazimDedektifi) onOpenYazimDedektifi();
      },
    },
    {
      id: 'onu_bul',
      title: "10'u Bul",
      subtitle: 'Toplamı 10 Yapan Çiftler',
      icon: '/MENUIKON/grid_icon_18.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenOnuBul) onOpenOnuBul();
      },
    },
    {
      id: 'yirmiyi_bul',
      title: "20'yi Bul",
      subtitle: 'Toplamı 20 Yapan Çiftler',
      icon: '/MENUIKON/grid_icon_19.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenYirmiyiBul) onOpenYirmiyiBul();
      },
    },
    {
      id: 'zit_anlam',
      title: 'Zıt Anlamlı Kelimeler',
      subtitle: 'Karşıt Kelime Kapışması',
      icon: '/MENUIKON/grid_icon_27.webp',
      sound: '/farklilvl.mp3',
      action: onOpenZitAnlam,
    },
    {
      id: 'es_anlam',
      title: 'Eş Anlamlı Kelimeler',
      subtitle: 'Anlamdaş Kelime Kapışması',
      icon: '/MENUIKON/grid_icon_21.webp',
      sound: '/para.mp3',
      action: onOpenEsAnlam,
    },
    {
      id: 'lab3d',
      title: '3D Geometri Laboratuvarı',
      subtitle: '3 Boyutlu Cisim Keşfi',
      icon: '/MENUIKON/grid_icon_39.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpen3DLab) onOpen3DLab();
      },
    },
    {
      id: 'geoboard',
      title: 'Geometri Tahtası',
      subtitle: 'Noktalı Tahta Çizimi',
      icon: '/MENUIKON/grid_icon_29.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenGeoboard) onOpenGeoboard();
      },
    },
    {
      id: 'cisimler_acilimi',
      title: 'Geometrik Cisimler Açılımı',
      subtitle: '3D Yüzey Açınımı',
      icon: '/MENUIKON/grid_icon_10.webp',
      sound: '/para.mp3',
      action: () => {
        if (onOpenGeometricNets) onOpenGeometricNets();
      },
    },
    {
      id: 'kuralli_cumle',
      title: 'Kurallı Cümle Oluştur',
      subtitle: 'Kurallı Cümle Kurma',
      icon: '/MENUIKON/grid_icon_28.webp',
      sound: '/farklilvl.mp3',
      action: () => {
        if (onOpenKuralliCumle) onOpenKuralliCumle();
      },
    },
    {
      id: 'geometrik_sekilleri_bul',
      title: 'Geometrik Cisimleri Bul',
      subtitle: 'Hızlı Cisim & Eşya Avı',
      icon: '/MENUIKON/grid_icon_39.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenGeometrikSekilleriBul) onOpenGeometrikSekilleriBul();
      },
    },
    {
      id: 'dedektif_5n1k',
      title: '5N 1K Dedektifi',
      subtitle: '5N 1K İpucu Çözme',
      icon: '/MENUIKON/grid_icon_33.webp',
      sound: '/para.mp3',
      action: () => {
        if (onOpenDedektif5N1K) onOpenDedektif5N1K();
      },
    },
    {
      id: 'satir_sonu_hece',
      title: 'Satır Sonu Hece Ayırma',
      subtitle: 'Kısa Çizgi ve Heceleme',
      icon: '/MENUIKON/grid_icon_32.webp',
      sound: '/op.mp3',
      action: () => {
        if (onOpenSatirSonuHece) onOpenSatirSonuHece();
      },
    },
    {
      id: 'noktalama_avcisi',
      title: 'Noktalama İşareti Avcısı',
      subtitle: 'Cümle İçi İşaret Avı',
      icon: '/MENUIKON/grid_icon_25.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenNoktalamaAvcisi) onOpenNoktalamaAvcisi();
      },
    },
    {
      id: 'harf_corbasi',
      title: 'Harf Çorbası / Anagram',
      subtitle: 'Gizli Kelimeyi Bul',
      icon: '/MENUIKON/grid_icon_26.webp',
      sound: '/farklilvl.mp3',
      action: () => {
        if (onOpenHarfCorbasi) onOpenHarfCorbasi();
      },
    },
    {
      id: 'geri_donusum',
      title: 'Geri Dönüşüm Kahramanı',
      subtitle: 'Geri Dönüşüm Bilinci',
      icon: '/MENUIKON/grid_icon_05.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenGeriDonusum) onOpenGeriDonusum();
      },
    },
    {
      id: 'saglikli_tabak',
      title: 'Sağlıklı Tabak Şefi',
      subtitle: 'Dengeli Beslenme Şefi',
      icon: '/MENUIKON/grid_icon_27.webp',
      sound: '/para.mp3',
      action: () => {
        if (onOpenSaglikliTabak) onOpenSaglikliTabak();
      },
    },
    {
      id: 'istek_ihtiyac',
      title: 'İstek mi, İhtiyaç mı?',
      subtitle: 'İstek ve İhtiyaç Ayrımı',
      icon: '/MENUIKON/grid_icon_20.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenIstekIhtiyac) onOpenIstekIhtiyac();
      },
    },
    {
      id: 'mevsim_gardirobu',
      title: 'Mevsim Gardırobu',
      subtitle: 'Hava & Mevsim Kıyafeti',
      icon: '/MENUIKON/grid_icon_28.webp',
      sound: '/farklilvl.mp3',
      action: () => {
        if (onOpenMevsimGardirobu) onOpenMevsimGardirobu();
      },
    },
    {
      id: 'sivi_tahmin_akvaryum',
      title: 'Sıvı Ölçme Tahmini',
      subtitle: 'Akvaryum, Kova & Sürahi',
      icon: '/MENUIKON/grid_icon_37.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenSiviTahminAkvaryum) onOpenSiviTahminAkvaryum();
      },
    },
    {
      id: 'saat_zaman',
      title: 'İnteraktif Saat & Zaman',
      subtitle: 'Analog & Dijital Saat Kurma',
      icon: '/MENUIKON/grid_icon_19.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenSaatZaman) onOpenSaatZaman();
      },
    },
    {
      id: 'market_kasasi',
      title: 'Bakkal & Market Kasası',
      subtitle: 'Paralarımız ve Para Üstü',
      icon: '/MENUIKON/grid_icon_18.webp',
      sound: '/para.mp3',
      action: () => {
        if (onOpenMarketKasasi) onOpenMarketKasasi();
      },
    },
    {
      id: 'kesir_duvari_pizza',
      title: 'Pizza & Pasta Kesir Atölyesi',
      subtitle: 'Dilimleme & Kesir Duvarı',
      icon: '/MENUIKON/grid_icon_20.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenKesirDuvariPizza) onOpenKesirDuvariPizza();
      },
    },
    {
      id: 'es_sesli',
      title: 'Eş Sesli Kelimeler Dedektifi',
      subtitle: 'Sesteş Sözcükleri Eşle',
      icon: '/MENUIKON/grid_icon_25.webp',
      sound: '/farklilvl.mp3',
      action: () => {
        if (onOpenEsSesli) onOpenEsSesli();
      },
    },
    {
      id: 'denge_terazisi',
      title: 'Eşit Kollu Denge Terazisi',
      subtitle: 'Kütle & Tartma Dengesi',
      icon: '/MENUIKON/grid_icon_30.webp',
      sound: '/coin.mp3',
      action: () => {
        if (onOpenDengeTerazisi) onOpenDengeTerazisi();
      },
    }
  ];

  const visibleGames = isEn ? games.filter((g) => EN_COMPATIBLE_GAME_IDS.has(g.id)) : games;

  return (
    <div className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-slate-900 text-white">
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ DİĞER OYUNLAR MERKEZİ ARKA PLANI (DOĞA GÖRSELİMİZ) */}
      <ActivityBackground theme="doga" />

      {/* 2. GAMES CONTAINER */}
      <main className="relative z-10 flex-1 p-2 sm:p-4 max-w-6xl mx-auto w-full overflow-y-auto no-scrollbar flex flex-col items-center gap-2 sm:gap-2.5 pt-3 sm:pt-4 md:pt-5">
        {/* GLOWING HEADER BADGE - 5. DİĞER OYUNLAR */}
        <div className="flex flex-col items-center justify-center mt-0.5 sm:mt-1 mb-1.5 sm:mb-2 max-w-2xl w-full mx-auto shrink-0 py-0.5">
          <div className="w-full flex items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-r from-[#121c2e] via-[#1b2b48] to-[#121c2e] border-2 border-amber-400/90 shadow-[0_0_20px_rgba(245,158,11,0.3)] border-l-4 border-l-amber-400">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <img src="/icon_5.webp" alt="5. Diğer Oyunlar" className="w-6 h-6 sm:w-7 sm:h-7 object-contain filter drop-shadow-sm shrink-0" />
              <span className="text-xs sm:text-sm md:text-base font-black text-white tracking-wider uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] whitespace-nowrap">
                5. DİĞER OYUNLAR
              </span>
              <span className="text-amber-400/60 font-bold hidden sm:inline">•</span>
              <span className="hidden sm:inline text-[10px] sm:text-xs md:text-sm font-black text-amber-300 tracking-wider uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] truncate">
                OYUNUNU SEÇ VE BAŞLA
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0" data-no-translate="true">
              <div className="inline-flex items-center bg-slate-950/90 p-0.5 rounded-xl border border-amber-400/50 shadow-inner">
                <button
                  type="button"
                  onClick={() => {
                    triggerSound('/op.mp3');
                    setLang('tr');
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                    lang === 'tr'
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  TR
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerSound('/op.mp3');
                    setLang('en');
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                    lang === 'en'
                      ? 'bg-cyan-400 text-slate-950 shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Globe size={11} />
                  EN
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2 md:gap-2.5 w-full">
          {visibleGames.map((game, index) => {
            const isNew = (game as any).isNew;
            return (
              <div
                key={game.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  triggerSound(game.sound);
                  game.action();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerSound(game.sound);
                    game.action();
                  }
                }}
                className={`group relative w-full ${
                  isNew
                    ? 'bg-gradient-to-r from-[#2c1d0a] via-[#422912] to-[#2c1d0a] hover:from-[#3a270f] hover:via-[#523318] hover:to-[#3a270f] border-2 border-amber-400 border-l-4 border-l-amber-300 hover:border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.35)] hover:shadow-[0_0_28px_rgba(245,158,11,0.55)]'
                    : 'bg-gradient-to-r from-[#2c0f24] via-[#411635] to-[#2c0f24] hover:from-[#3a1430] hover:via-[#541c45] hover:to-[#3a1430] border-2 border-pink-500/70 border-l-4 border-l-pink-400 hover:border-pink-400 shadow-[0_0_16px_rgba(244,114,182,0.22)] hover:shadow-[0_0_22px_rgba(244,114,182,0.4)]'
                } rounded-xl px-2 sm:px-2.5 py-1.5 pr-2 sm:pr-2.5 h-[58px] sm:h-[62px] md:h-[66px] min-h-[58px] sm:min-h-[62px] md:min-h-[66px] max-h-[58px] sm:max-h-[62px] md:max-h-[66px] flex items-center gap-2 sm:gap-2.5 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer overflow-hidden text-left `}
              >
                {/* SAĞ ÜST KÖŞE: GÖZ ALICI VE BELİRGİN "YENİ" İBARESİ */}
                {isNew && (
                  <div className="absolute top-0 right-0 z-30 flex items-center gap-1 px-2 py-0.5 rounded-bl-xl bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 text-white font-black text-[9px] sm:text-[10px] uppercase tracking-wider shadow-[0_2px_12px_rgba(239,68,68,0.7)] border-b-2 border-l-2 border-yellow-300 animate-pulse select-none pointer-events-none">
                    <span className="text-yellow-200">✨</span>
                    <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">YENİ</span>
                  </div>
                )}

                {/* Left 3D Icon - Enlarged 100%, pure 3D borderless icon with rich depth shadow */}
                <div className="relative shrink-0 z-10 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 -my-0.5">
                  <img
                    src={game.icon}
                    alt={game.title}
                    className={`w-full h-full filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)] group-hover:scale-115 group-hover:-rotate-3 transition-transform select-none pointer-events-none ${
                      game.icon.startsWith('/assets/farkbl/')
                        ? 'object-contain rounded-xl bg-white p-0.5'
                        : (game as { isRoundedIcon?: boolean }).isRoundedIcon
                          ? 'object-cover rounded-xl border border-white/30'
                          : 'object-contain'
                    }`}
                  />
                </div>

                {/* Center Text Body - Exactly same as classroom topic buttons */}
                <div className="flex-1 text-left min-w-0 py-0.5 z-10">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-black text-[11px] sm:text-xs md:text-[13px] text-slate-100 group-hover:text-white transition-colors leading-snug drop-shadow-xs uppercase tracking-wide truncate">
                      {game.title}
                    </h4>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                    {game.id === 'ritmik_balon_solo' && onOpenRitmikBalon ? (
                      <div className="flex items-center gap-1 flex-wrap z-20" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                        {([2, 3, 4, 5, 6, 7, 8, 9, 10] as const).map(step => {
                          const suffix = step === 2 || step === 7 ? 'şer' : step === 6 ? 'şar' : step === 9 || step === 10 ? 'ar' : 'er';
                          return (
                            <button
                              key={step}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerSound('/op.mp3');
                                onOpenRitmikBalon(step, 1);
                              }}
                              onKeyDown={(e) => e.stopPropagation()}
                              className="px-1.5 py-0.5 rounded bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-slate-950 font-black text-[10px] shadow cursor-pointer transition-all border border-emerald-200"
                              title={`Tek Kişilik ${step}'${suffix} Ritmik Balon`}
                            >
                              {step}'{suffix}
                            </button>
                          );
                        })}
                      </div>
                    ) : game.id === 'ritmik_balon' && onOpenRitmikBalon ? (
                      <div className="flex items-center gap-1 z-20" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                        {([3, 4, 5, 6] as const).map(step => (
                          <button
                            key={step}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerSound('/op.mp3');
                              onOpenRitmikBalon(step, 2);
                            }}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="px-1.5 py-0.5 rounded bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-[10px] shadow cursor-pointer transition-all border border-amber-200"
                            title={`${step}'${step === 6 ? 'şar' : 'er'} Ritmik Balon`}
                          >
                            {step}'{step === 6 ? 'şar' : 'er'}
                          </button>
                        ))}
                      </div>
                    ) : game.id === 'carpim_balon' && onOpenCarpimBalon ? (
                      <div className="flex items-center gap-1 z-20" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                        {([2, 3, 4, 5, 6] as const).map(step => (
                          <button
                            key={step}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerSound('/op.mp3');
                              onOpenCarpimBalon(step);
                            }}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="px-1.5 py-0.5 rounded bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-slate-950 font-black text-[10px] shadow cursor-pointer transition-all border border-emerald-200"
                            title={`${step}'${step === 6 ? 'lar' : 'ler'} Çarpım Tablosu Balonu`}
                          >
                            {step}'{step === 6 ? 'lar' : 'ler'}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className={`inline-flex items-center gap-1.5 px-1.5 py-px rounded bg-black/35 border ${
                        isNew ? 'border-amber-400/40 text-amber-300' : 'border-pink-400/30 text-pink-300'
                      } text-[9px] sm:text-[10px] font-bold uppercase tracking-wide shadow-xs truncate max-w-full`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isNew ? 'bg-amber-400' : 'bg-pink-400'} inline-block shrink-0`} />
                        <span className="truncate">{game.subtitle}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Right Action: Clean BAŞLA Action badge - Exactly same as classroom topic buttons */}
                <div className="z-10 shrink-0 flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-lg bg-black/25 group-hover:bg-black/40 border border-white/15 shadow-inner group-hover:scale-105 group-hover:translate-x-0.5 transition-all">
                  <span className={`font-black hidden xl:inline text-[10px] ${isNew ? 'text-amber-300' : 'text-pink-300'} tracking-wider uppercase drop-shadow`}>
                    BAŞLA
                  </span>
                  <div className={`w-5 h-5 rounded-md ${isNew ? 'bg-amber-400' : 'bg-pink-400'} text-slate-950 flex items-center justify-center font-black text-[10px] shadow group-hover:rotate-6 transition-transform`}>
                    ▶
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};