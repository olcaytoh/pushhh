import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Sun, Moon, Volume2, VolumeX, Trophy, Heart, Flame, RotateCcw, Home, BarChart2,
  ChevronDown, ChevronRight, Play, Sparkles, X, Trash2, ArrowLeft, Grid, Check, Image, Plus,
  Award, Lock, ShieldCheck, Medal, Activity, SkipBack, SkipForward, Mail, User as UserIcon, Users, UserPlus,
  Cloud, Globe
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { lazyComponent } from './utils/lazyComponent';
import { QuestionTimerBadge, createTimerStore } from './components/QuestionTimerBadge';
import { AdSenseBanner } from './components/AdSenseBanner';
import { speakTurkish } from './utils/turkishSpeech';
import { AppLanguageProvider, useAppLanguage } from './utils/appLanguage';
import { QuestionData, StatRecord, PlayerData, GroupStatsRecord, SinglePlayerStatsRecord } from './types';
import { RecentTopicsTicker, RecentTopicActionId } from './components/RecentTopicsTicker';
import { ScreenDrawOverlay } from './components/ScreenDrawOverlay';
import { PenToolIcon } from './pdfEditor/components/Icons';
import { HomeEducationalGuide } from './components/HomeEducationalGuide';
import { createSpaLinkHandler } from './utils/siteNavigation';
import { NewActivityRenderer } from './components/newActivities/NewActivityRenderer';
import { NEW_ACTIVITIES_META, isNewActivityId, type NewActivityId } from './components/newActivities/newActivitiesRegistry';
import type { RitmikStep } from './components/RitmikBalonPatlatmaGame';
import {
  isStackedArithmeticTopic,
  parseArithmeticExpression,
  getCleanArithmeticTheme,
  StackedArithmeticDisplay,
} from './components/StackedArithmeticCard';

const HeaderLanguageToggle: React.FC<{ onPlayClick?: () => void; variant?: 'header' | 'home' }> = ({
  onPlayClick,
  variant = 'header',
}) => {
  const { lang, setLang } = useAppLanguage();

  if (variant === 'home') {
    return (
      <div
        data-no-translate="true"
        role="group"
        aria-label="Dil Seçimi / Language Selection"
        className="inline-flex items-center gap-1 bg-gradient-to-r from-[#0e1729] via-[#152442] to-[#0e1729] p-1 rounded-2xl border-2 border-cyan-400/75 shadow-[0_0_20px_rgba(34,211,238,0.28)] shrink-0"
        title={lang === 'en' ? 'Türkçeye Geç (TR)' : 'Switch to English (EN)'}
      >
        <button
          type="button"
          onClick={() => {
            onPlayClick?.();
            setLang('tr');
          }}
          className={`px-3 sm:px-3.5 h-8 sm:h-9 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            lang === 'tr'
              ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>🇹🇷</span>
          <span>Türkçe</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onPlayClick?.();
            setLang('en');
          }}
          className={`px-3 sm:px-3.5 h-8 sm:h-9 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            lang === 'en'
              ? 'bg-gradient-to-r from-cyan-400 to-sky-300 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.5)]'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Globe size={14} className="shrink-0" />
          <span>English</span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-no-translate="true"
      className="flex items-center bg-[#0f182c] p-0.5 rounded-xl sm:rounded-2xl border border-cyan-400/50 shadow-md shrink-0"
      title={lang === 'en' ? 'Türkçeye Geç (TR)' : 'Switch to English (EN)'}
    >
      <button
        type="button"
        onClick={() => {
          onPlayClick?.();
          setLang('tr');
        }}
        className={`px-2 sm:px-2.5 h-7 min-[390px]:h-8 sm:h-10 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center justify-center ${
          lang === 'tr'
            ? 'bg-amber-400 text-slate-950 shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        TR
      </button>
      <button
        type="button"
        onClick={() => {
          onPlayClick?.();
          setLang('en');
        }}
        className={`px-2 sm:px-2.5 h-7 min-[390px]:h-8 sm:h-10 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1 ${
          lang === 'en'
            ? 'bg-cyan-400 text-slate-950 shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <Globe size={12} className="hidden sm:inline" />
        EN
      </button>
    </div>
  );
};
import { auth, onAuthStateChanged, User } from './firebase';
import { GoogleAuthSyncModal } from './components/GoogleAuthSyncModal';
import {
  signInWithGoogle,
  signInWithRedirectGoogle,
  checkRedirectResult,
  signOutUser,
  saveUserDataToCloud,
  loadUserDataFromCloud,
  subscribeToUserDataInCloud,
  loadLocalGameStats,
  mergeSingleStats,
  mergeStatsRecords,
  mergeGroupStats,
  getLocalLastSyncedAt,
  isFirestoreQuotaExceeded,
  clearFirestoreQuotaExceeded,
  onFirestoreQuotaExceeded,
  getCloudSyncMode,
  setCloudSyncMode,
  CloudSyncMode
} from './services/cloudSyncService';
import { BADGES, BadgeItem, getBadgeRepeatCount } from './badges';
import { AslanSVG } from './components/Mascot';
const Geometry3DLab = lazyComponent(() => import('./components/Geometry3DLab'), 'Geometry3DLab');
const GeoboardActivity = lazyComponent(() => import('./components/GeoboardActivity'), 'GeoboardActivity');
const GeometricNetsActivity = lazyComponent(() => import('./components/GeometricNetsActivity'), 'GeometricNetsActivity');
const XOXGame = lazyComponent(() => import('./components/XOXGame'), 'XOXGame');
const AynisiniBulGame = lazyComponent(() => import('./components/AynisiniBulGame'), 'AynisiniBulGame');
const OnuBulGame = lazyComponent(() => import('./components/OnuBulGame'), 'OnuBulGame');
const YirmiyiBulGame = lazyComponent(() => import('./components/YirmiyiBulGame'), 'YirmiyiBulGame');
const RitmikBalonPatlatmaGame = lazyComponent(() => import('./components/RitmikBalonPatlatmaGame'), 'RitmikBalonPatlatmaGame');
const CarpimTablosuBalonGame = lazyComponent(() => import('./components/CarpimTablosuBalonGame'), 'CarpimTablosuBalonGame');
import { EnYakinOnlugaYuvarlamaGame, isRoundingGameKey, getRoundingGameConfig } from './components/EnYakinOnlugaYuvarlamaGame';
const OtherGamesHub = lazyComponent(() => import('./components/OtherGamesHub'), 'OtherGamesHub');
const KuralliCumleActivity = lazyComponent(() => import('./components/KuralliCumleActivity'), 'KuralliCumleActivity');
const HeceSayisiActivity = lazyComponent(() => import('./components/HeceSayisiActivity'), 'HeceSayisiActivity');
const SozlukSiralaGame = lazyComponent(() => import('./components/SozlukSiralaGame'), 'SozlukSiralaGame');
const KelimeSiralaGame = lazyComponent(() => import('./components/KelimeSiralaGame'), 'KelimeSiralaGame');
const HeceMakasiGame = lazyComponent(() => import('./components/HeceMakasiGame'), 'HeceMakasiGame');
const YazimDedektifiGame = lazyComponent(() => import('./components/YazimDedektifiGame'), 'YazimDedektifiGame');
const GeometrikSekilleriBulActivity = lazyComponent(() => import('./components/GeometrikSekilleriBulActivity'), 'GeometrikSekilleriBulActivity');
const Dedektif5N1KGame = lazyComponent(() => import('./components/Dedektif5N1KGame'), 'Dedektif5N1KGame');
const OnlukBirlikGame = lazyComponent(() => import('./components/OnlukBirlikGame'), 'OnlukBirlikGame');
const SayiBasketiGame = lazyComponent(() => import('./components/SayiBasketiGame'), 'SayiBasketiGame');
const SatirSonuHeceGame = lazyComponent(() => import('./components/SatirSonuHeceGame'), 'SatirSonuHeceGame');
const LessonVideoPlayer = lazyComponent(() => import('./components/LessonVideoPlayer'), 'LessonVideoPlayer');
const NoktalamaAvcisiGame = lazyComponent(() => import('./components/NoktalamaAvcisiGame'), 'NoktalamaAvcisiGame');
const NoktalamaSurukleBirakGame = lazyComponent(() => import('./components/NoktalamaSurukleBirakGame'), 'NoktalamaSurukleBirakGame');
const HarfCorbasiGame = lazyComponent(() => import('./components/HarfCorbasiGame'), 'HarfCorbasiGame');
const GeriDonusumGame = lazyComponent(() => import('./components/GeriDonusumGame'), 'GeriDonusumGame');
const YerliSavunmaGames = lazyComponent(() => import('./components/YerliSavunmaGames'), 'YerliSavunmaGames');
import type { YerliGameId } from './data/yerliSavunmaData';
const SaglikliTabakGame = lazyComponent(() => import('./components/SaglikliTabakGame'), 'SaglikliTabakGame');
const GuvenliInternetGame = lazyComponent(() => import('./components/GuvenliInternetGame'), 'GuvenliInternetGame');
const SaglikliBuyumeGame = lazyComponent(() => import('./components/SaglikliBuyumeGame'), 'SaglikliBuyumeGame');
const TrafikLevhalariGame = lazyComponent(() => import('./components/TrafikLevhalariGame'), 'TrafikLevhalariGame');
const IstekIhtiyacGame = lazyComponent(() => import('./components/IstekIhtiyacGame'), 'IstekIhtiyacGame');
const MevsimGardirobuGame = lazyComponent(() => import('./components/MevsimGardirobuGame'), 'MevsimGardirobuGame');
const AdresimiBiliyorumGame = lazyComponent(() => import('./components/AdresimiBiliyorumGame'), 'AdresimiBiliyorumGame');
const AblukaGame = lazyComponent(() => import('./components/AblukaGame'), 'AblukaGame');
const KureGame = lazyComponent(() => import('./components/KureGame'), 'KureGame');
const PentagoGame = lazyComponent(() => import('./components/PentagoGame'), 'PentagoGame');
const QBitzGame = lazyComponent(() => import('./components/QBitzGame'), 'QBitzGame');
const AkilZekaHub = lazyComponent(() => import('./components/AkilZekaHub'), 'AkilZekaHub');
const DortluSiraGame = lazyComponent(() => import('./components/DortluSiraGame'), 'DortluSiraGame');
const TrafiktenCikisGame = lazyComponent(() => import('./components/TrafiktenCikisGame'), 'TrafiktenCikisGame');
const HafizaMelodisiGame = lazyComponent(() => import('./components/HafizaMelodisiGame'), 'HafizaMelodisiGame');
const HanoiKulesiGame = lazyComponent(() => import('./components/HanoiKulesiGame'), 'HanoiKulesiGame');
const FarkliOlaniBulGame = lazyComponent(() => import('./components/FarkliOlaniBulGame'), 'FarkliOlaniBulGame');
const SudokuGame = lazyComponent(() => import('./components/SudokuGame'), 'SudokuGame');
const GorselliSudokuGame = lazyComponent(() => import('./components/GorselliSudokuGame'), 'GorselliSudokuGame');
const SchoolLifeGame = lazyComponent(() => import('./components/SchoolLifeGame'), 'SchoolLifeGame');
const SiviMiktariTahminGame = lazyComponent(() => import('./components/SiviMiktariTahminGame'), 'SiviMiktariTahminGame');
const StandartOlmayanSiviOlcmeVideoModal = lazyComponent(() => import('./components/StandartOlmayanSiviOlcmeVideoModal'), 'StandartOlmayanSiviOlcmeVideoModal');
const SaatZamanActivity = lazyComponent(() => import('./components/SaatZamanActivity'), 'SaatZamanActivity');
const MarketKasasiGame = lazyComponent(() => import('./components/MarketKasasiGame'), 'MarketKasasiGame');
const KesirDuvariPizzaGame = lazyComponent(() => import('./components/KesirDuvariPizzaGame'), 'KesirDuvariPizzaGame');
const EsSesliKelimelerGame = lazyComponent(() => import('./components/EsSesliKelimelerGame'), 'EsSesliKelimelerGame');
const DengeTerazisiGame = lazyComponent(() => import('./components/DengeTerazisiGame'), 'DengeTerazisiGame');
const KodlamaAlgoritmaMutfagiGame = lazyComponent(() => import('./components/KodlamaAlgoritmaMutfagiGame'), 'KodlamaAlgoritmaMutfagiGame');
import { ActivityBackground } from './components/ActivityBackground';
const RandomStudentWheelModal = lazyComponent(() => import('./components/RandomStudentWheelModal'), 'RandomStudentWheelModal');
const EnglishGamesHub = lazyComponent(() => import('./components/EnglishGamesHub'), 'EnglishGamesHub');
const BilsemHub = lazyComponent(() => import('./components/BilsemHub'), 'BilsemHub');
const BilsemGameModal = lazyComponent(() => import('./components/BilsemGameModal'), 'BilsemGameModal');
const OkumaYazmaHub = lazyComponent(() => import('./components/OkumaYazmaHub'), 'OkumaYazmaHub');
const OkumaYazmaGameModal = lazyComponent(() => import('./components/OkumaYazmaGameModal'), 'OkumaYazmaGameModal');
const WordGameModal = lazyComponent(() => import('./components/WordGameModal'), 'WordGameModal');
const FeedbackModal = lazyComponent(() => import('./components/FeedbackModal'), 'FeedbackModal');
import { GlossyRoundButton, GlossyPillButton, GlossyCompleteCard, GlossyArrowIcon, GlossyScreenRotateIcon, GoldCoinDisplayCard } from './components/GameUIButtons';
import {
  GameCelebrationStage,
  GameTrophyMotion,
  GameVictoryBadges,
  BadgeUnlockToastMotion
} from './components/AchievementMotionBadges';
import { evaluateGameResultBadges } from './utils/achievementBadges';
const ModernStatsView = lazyComponent(() => import('./components/ModernStatsView'), 'ModernStatsView');
const ClassCountersModal = lazyComponent(() => import('./components/ClassCountersModal'), 'ClassCountersModal');
const ClassBehaviorModal = lazyComponent(() => import('./components/ClassBehaviorModal'), 'ClassBehaviorModal');
import { ClassButtonBadgeIcon } from './data/classAvatarIcons';
import { loadLastSelectedClass } from './utils/classBehaviorStore';
import { Student } from './types/student';
import { 
  loadStudents, 
  saveStudents, 
  DEFAULT_STUDENTS,
  getDefaultStudentsForUser,
  sanitizeStudentsForUser,
  setActiveStoreUser,
  setActiveStoreUserId,
  getActiveStoreUserId,
  isDefaultSampleList,
  recoverLegacyOrBackupStudents,
  mergeStudentLists,
  calculateStudentListTotalSolved,
  saveToMultiUserVault,
  loadFromMultiUserVault,
  getAllUsersFromVault,
  loadSelectedStudentIdsForGrade, 
  saveSelectedStudentIdsForGrade, 
  recordStudentAnswer, 
  recordStudentGameResult,
  resetAllStudentStats,
  resetGradeStudentStats,
  resetTopicStatsForAllStudents,
  deduplicateStudents
} from './utils/studentStore';
import { getCurriculumTopicsForGrade } from './utils/topicHelper';
import { loadClassBehaviorFromCloud } from './utils/classBehaviorStore';
import { StudentAvatarDock } from './components/StudentAvatarDock';
const StudentRosterModal = lazyComponent(() => import('./components/StudentRosterModal'), 'StudentRosterModal');
const OdevAkvaryumuModal = lazyComponent(() => import('./components/OdevAkvaryumuModal'), 'OdevAkvaryumuModal');
import { 
  loadHomeworkData, 
  saveHomeworkData, 
  setActiveStoreHomeworkUser,
  setActiveStoreHomeworkUserId,
  sanitizeHomeworkForUser,
  mergeHomeworkData,
  recoverAllPossibleHomeworkData,
  calculateTotalHomework
} from './utils/homeworkStore';
const AndroidAppsModal = lazyComponent(() => import('./components/AndroidAppsModal'), 'AndroidAppsModal');
const SchoolSettingsModal = lazyComponent(() => import('./components/SchoolSettingsModal'), 'SchoolSettingsModal');
import { 
  ClassCountersData, 
  loadCounters, 
  saveCounters,
  recordSiteVisit, 
  recordClassClick, 
  recordClassQuestionSolved,
  syncHistoricalQuestions,
  GradeCategoryKey,
  setActiveCounterEmail,
  sanitizeCountersForUser,
  resetAllCounters
} from './utils/counterStorage';
import { startDailyAutoBackupScheduler } from './services/autoDailyBackupService';
import { syncAndRecordGlobalVisit, refreshWorldwideVisitorCount } from './utils/globalVisitorTracker';
import { ChromaKeyVideo } from './components/ChromaKeyVideo';
import { AutoFitQuestionBox } from './components/AutoFitQuestionBox';
import { AutoFitOptionContent } from './components/AutoFitOptionContent';
import { BasketballRaceTrack, SingleBasketballTrack } from './components/BasketballRaceTrack';
import { TugOfWarTrack } from './components/TugOfWarTrack';
import { topics1stGrade } from './data/topics1stGrade';
import { topics2ndGrade } from './data/topics2ndGrade';
import { topics3rdGrade } from './data/topics3rdGrade';
import { topics4thGrade } from './data/topics4thGrade';
import { halatCekmeTopics, sureliExtraTopics } from './data/halatCekmeTopics';
import { ZIT_ANLAM_DATA, ES_ANLAM_DATA, INGILIZCE_DATA } from './data/wordPairsData';
import { ALL_ACTIVITIES_LIST, findActivityIndex, OTHER_GAMES_HUB_LIST, AKIL_ZEKA_GAMES_LIST, getGradeOtherGamesList, G2_HAYAT_BILGISI_ACTIVITIES } from './data/allActivitiesRegistry';
import {
  BILSEM_ACTIVITIES,
  BilsemActivityId,
  BilsemDifficultyMode,
  BilsemGrade,
  getActivitiesForGrade,
  normalizeBilsemGrade,
} from './data/bilsemActivitiesData';
import {
  LetterGroupId,
  OKUMA_YAZMA_ACTIVITIES,
  OkumaYazmaActivityId,
  getOkumaYazmaActivityMeta,
} from './data/okumaYazmaData';

// --- TOPICS FOR OTHER WORD GAMES (STANDARDIZED WITH ALL OTHER ACTIVITIES) ---
const topicsWordGames: Record<string, { title: string; desc: string; icon?: string; generate: () => QuestionData }> = {
  other_zit_anlam: {
    title: "Zıt Anlamlı Kelimeler",
    desc: "Verilen kelimenin zıt (karşıt) anlamlısını bulma.",
    icon: "/MENUIKON/grid_icon_27.webp",
    generate: () => {
      const secilen = ZIT_ANLAM_DATA[Math.floor(Math.random() * ZIT_ANLAM_DATA.length)];
      const yanlislar = ZIT_ANLAM_DATA
        .filter(d => d.word !== secilen.word && d.match !== secilen.match)
        .map(d => d.match)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const soru = `"${secilen.word}" kelimesinin ZIT (KARŞIT) anlamlısı hangisidir?`;
      const soruHTML = `
        <div class="flex flex-col items-center justify-center gap-1.5 sm:gap-2 my-auto">
          <div class="px-5 py-1.5 sm:py-2 rounded-2xl bg-amber-400 text-slate-950 font-black text-2xl xs:text-3xl sm:text-4xl border-2 border-white shadow-lg drop-shadow-md">
            ${secilen.emoji ? `${secilen.emoji} ` : ''}${secilen.word}
          </div>
          <div class="text-base xs:text-lg sm:text-xl md:text-2xl font-black text-white text-center leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] max-w-lg px-2 mt-1">
            kelimesinin <b>ZIT (KARŞIT)</b> anlamlısı hangisidir?
          </div>
        </div>
      `;
      return {
        question: soru,
        questionHTML: soruHTML,
        correct: secilen.match,
        wrong: yanlislar,
        isLong: false
      };
    }
  },
  other_es_anlam: {
    title: "Eş Anlamlı Kelimeler",
    desc: "Verilen kelimenin eş (anlamdaş) anlamlısını bulma.",
    icon: "/MENUIKON/grid_icon_21.webp",
    generate: () => {
      const secilen = ES_ANLAM_DATA[Math.floor(Math.random() * ES_ANLAM_DATA.length)];
      const yanlislar = ES_ANLAM_DATA
        .filter(d => d.word !== secilen.word && d.match !== secilen.match)
        .map(d => d.match)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const soru = `"${secilen.word}" kelimesinin EŞ (ANLAMDAŞ) anlamlısı hangisidir?`;
      const soruHTML = `
        <div class="flex flex-col items-center justify-center gap-1.5 sm:gap-2 my-auto">
          <div class="px-5 py-1.5 sm:py-2 rounded-2xl bg-emerald-400 text-slate-950 font-black text-2xl xs:text-3xl sm:text-4xl border-2 border-white shadow-lg drop-shadow-md">
            ${secilen.emoji ? `${secilen.emoji} ` : ''}${secilen.word}
          </div>
          <div class="text-base xs:text-lg sm:text-xl md:text-2xl font-black text-white text-center leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] max-w-lg px-2 mt-1">
            kelimesinin <b>EŞ (ANLAMDAŞ)</b> anlamlısı hangisidir?
          </div>
        </div>
      `;
      return {
        question: soru,
        questionHTML: soruHTML,
        correct: secilen.match,
        wrong: yanlislar,
        isLong: false
      };
    }
  },
  other_ingilizce: {
    title: "İngilizce Kelime Oyunu",
    desc: "İngilizce kelimelerin Türkçe karşılıklarını bulma.",
    icon: "/MENUIKON/grid_icon_14.webp",
    generate: () => {
      const secilen = INGILIZCE_DATA[Math.floor(Math.random() * INGILIZCE_DATA.length)];
      const yanlislar = INGILIZCE_DATA
        .filter(d => d.word !== secilen.word && d.match !== secilen.match)
        .map(d => d.match)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const soru = `"${secilen.word}" kelimesinin TÜRKÇE karşılığı hangisidir?`;
      const soruHTML = `
        <div class="flex flex-col items-center justify-center gap-1.5 sm:gap-2 my-auto">
          <div class="px-5 py-1.5 sm:py-2 rounded-2xl bg-cyan-400 text-slate-950 font-black text-2xl xs:text-3xl sm:text-4xl border-2 border-white shadow-lg drop-shadow-md">
            🇬🇧 ${secilen.word}
          </div>
          <div class="text-base xs:text-lg sm:text-xl md:text-2xl font-black text-white text-center leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] max-w-lg px-2 mt-1">
            kelimesinin <b>TÜRKÇE</b> karşılığı hangisidir?
          </div>
        </div>
      `;
      return {
        question: soru,
        questionHTML: soruHTML,
        correct: secilen.match,
        wrong: yanlislar,
        isLong: false
      };
    }
  }
};

// --- SVG & IMAGE DATA & HELPERS ---
const SINIF_OGRENCILERI = [
  "AYBÜKE", "BETÜL SARE", "BUĞLEM", "ÇINAR EYMEN", "DERİN DEFNE", "EFEKAN",
  "ELİF SU", "ESLEM", "EYMEN", "GÜNEŞ", "HARUN", "MİRAÇ", "MUHAMMED EYMEN",
  "OSMAN EMİR", "ÖMER ASAF", "ÖMER FARUK", "RAVZA", "SUDEM", "UMUT", "ZEYNEP",
  "ZİLAN", "ÖYKÜ LİYA", "HARUN ALİ"
];

function toTitleCaseTR(str: string): string {
  return str
    .split(' ')
    .map(word => {
      if (!word) return '';
      const lower = word.toLocaleLowerCase('tr-TR');
      return lower.charAt(0).toLocaleUpperCase('tr-TR') + lower.slice(1);
    })
    .join(' ');
}

function getRastgeleOgrenci(): string {
  const raw = SINIF_OGRENCILERI[Math.floor(Math.random() * SINIF_OGRENCILERI.length)];
  return toTitleCaseTR(raw);
}

// DYNAMIC QUESTION FONT SIZING HELPER (RESPONSIVE, LENGTH & WORD-AWARE AUTO-SCALING)
export function getDynamicQuestionFontClass(
  questionText: string = '',
  hasHTML: boolean = false,
  mode: 1 | 2 | 3 = 1
): string {
  const raw = questionText || '';
  const cleanText = raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  const len = cleanText.length;
  const lineCount = Math.max(1, raw.split(/<br\s*\/?>|\n/i).length);
  const longestWord = cleanText
    .split(/\s+/)
    .reduce((max, w) => Math.max(max, w.length), 0);

  // Uzun tek kelimeler ve çok satırlı sorular için etkili uzunluk ağırlığı
  const effectiveLen = Math.max(len, longestWord * 2.2, lineCount > 1 ? len + (lineCount - 1) * 18 : len);
  const baseFill = 'w-full max-w-full [text-wrap:balance] break-words';

  if (mode === 1) {
    if (hasHTML) {
      if (effectiveLen <= 28) return `${baseFill} text-xl xs:text-2xl sm:text-3xl md:text-4xl font-black leading-tight`;
      if (effectiveLen <= 70) return `${baseFill} text-lg xs:text-xl sm:text-2xl md:text-3xl font-black leading-snug`;
      return `${baseFill} text-base xs:text-lg sm:text-xl md:text-2xl font-black leading-snug`;
    }
    if (effectiveLen <= 14 && lineCount === 1) {
      return `${baseFill} text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-wide leading-none whitespace-nowrap`;
    }
    if (effectiveLen <= 26 && lineCount === 1) {
      return `${baseFill} text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-wide leading-tight`;
    }
    if (effectiveLen <= 48) {
      return `${baseFill} text-xl xs:text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-normal leading-tight`;
    }
    if (effectiveLen <= 85) {
      return `${baseFill} text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black leading-snug`;
    }
    if (effectiveLen <= 140) {
      return `${baseFill} text-base xs:text-lg sm:text-xl md:text-2xl lg:text-3xl font-black leading-snug`;
    }
    return `${baseFill} text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl font-extrabold leading-snug`;
  }

  if (mode === 2) {
    if (hasHTML) {
      if (effectiveLen <= 30) return `${baseFill} text-lg xs:text-xl sm:text-2xl md:text-3xl font-black leading-tight`;
      return `${baseFill} text-base xs:text-lg sm:text-xl md:text-2xl font-black leading-snug`;
    }
    if (effectiveLen <= 14 && lineCount === 1) {
      return `${baseFill} text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-black tracking-wide leading-none whitespace-nowrap`;
    }
    if (effectiveLen <= 30) {
      return `${baseFill} text-xl xs:text-2xl sm:text-3xl md:text-4xl font-black tracking-normal leading-tight`;
    }
    if (effectiveLen <= 65) {
      return `${baseFill} text-lg xs:text-xl sm:text-2xl md:text-3xl font-black leading-snug`;
    }
    if (effectiveLen <= 115) {
      return `${baseFill} text-base xs:text-lg sm:text-xl md:text-2xl font-black leading-snug`;
    }
    return `${baseFill} text-sm xs:text-base sm:text-lg md:text-xl font-extrabold leading-snug`;
  }

  // mode === 3 (3 Players — dar kolon genişliği için optimize edilmiş ölçekleme)
  if (hasHTML) {
    return `${baseFill} text-sm xs:text-base sm:text-lg md:text-xl font-black leading-snug`;
  }
  if (effectiveLen <= 12 && lineCount === 1) {
    return `${baseFill} text-xl xs:text-2xl sm:text-3xl md:text-4xl font-black tracking-wide leading-none whitespace-nowrap`;
  }
  if (effectiveLen <= 28) {
    return `${baseFill} text-lg xs:text-xl sm:text-2xl md:text-3xl font-black leading-tight`;
  }
  if (effectiveLen <= 65) {
    return `${baseFill} text-base xs:text-lg sm:text-xl md:text-2xl font-black leading-snug`;
  }
  if (effectiveLen <= 110) {
    return `${baseFill} text-sm xs:text-base sm:text-lg md:text-xl font-black leading-snug`;
  }
  return `${baseFill} text-xs xs:text-sm sm:text-base md:text-lg font-extrabold leading-snug`;
}

// GUARANTEED EXACTLY 4 DISTINCT OPTIONS HELPER (PREVENTS MISSING 4TH OPTION)
export function ensureFourOptions(correct: string | number, wrong: (string | number)[] = []): (string | number)[] {
  const correctStr = String(correct ?? '').trim();
  const uniqueWrong: (string | number)[] = [];
  const seen = new Set<string>();
  seen.add(correctStr);

  for (const w of wrong) {
    const wStr = String(w ?? '').trim();
    if (wStr && !seen.has(wStr)) {
      seen.add(wStr);
      uniqueWrong.push(w);
      if (uniqueWrong.length === 3) break;
    }
  }

  if (uniqueWrong.length < 3) {
    const match = correctStr.match(/^([+-]?\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (match) {
      const baseNum = parseFloat(match[1].replace(',', '.'));
      const unit = match[2] ? ` ${match[2]}` : '';
      const isInteger = Number.isInteger(baseNum);
      const deltas = [1, -1, 2, -2, 3, -3, 5, -5, 10, -10, 4, -4, 20, -20];

      for (const d of deltas) {
        if (uniqueWrong.length >= 3) break;
        const candidateNum = baseNum + d;
        if (candidateNum > 0 || (baseNum <= 0 && candidateNum !== baseNum)) {
          const candidateStr = isInteger ? `${Math.round(candidateNum)}${unit}` : `${candidateNum}${unit}`;
          if (!seen.has(candidateStr)) {
            seen.add(candidateStr);
            uniqueWrong.push(typeof correct === 'number' && !unit ? candidateNum : candidateStr);
          }
        }
      }
    } else {
      const fallbacks = ["A", "B", "C", "D", "E"];
      for (const fb of fallbacks) {
        if (uniqueWrong.length >= 3) break;
        if (!seen.has(fb)) {
          seen.add(fb);
          uniqueWrong.push(fb);
        }
      }
    }
  }

  return [correct, ...uniqueWrong.slice(0, 3)];
}

// UNIFORM OPTION FONT SIZING HELPER (PROPORTIONALLY SCALED TO PREVENT TEXT CLIPPING)
function getDynamicOptionFontClass(
  options: (string | number)[] = [],
  mode: 1 | 2 | 3 = 1,
  grade: number = 2
): string {
  const maxLen: number = options.reduce<number>((max, opt) => {
    const clean = String(opt ?? '').replace(/<[^>]*>/g, '').trim();
    if ((mode === 3 || mode === 2) && clean.includes(' ')) {
      const words = clean.split(/\s+/);
      if (words.length === 2) {
        return Math.max(max, words[0].length, words[1].length);
      }
      const half = Math.ceil(words.length / 2);
      const line1 = words.slice(0, half).join(' ').length;
      const line2 = words.slice(half).join(' ').length;
      return Math.max(max, line1, line2);
    }
    return Math.max(max, clean.length);
  }, 0);

  // 4. SINIF: 4K Akıllı Tahta için şık yazıları belirgin şekilde büyütülür
  if (grade === 4) {
    if (mode === 1) {
      if (maxLen <= 3) return "text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-snug";
      if (maxLen <= 6) return "text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black leading-snug";
      if (maxLen <= 12) return "text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black leading-snug";
      if (maxLen <= 20) return "text-lg sm:text-xl md:text-2xl lg:text-3xl font-extrabold leading-snug";
      if (maxLen <= 30) return "text-base sm:text-lg md:text-xl lg:text-2xl font-bold leading-snug";
      return "text-sm sm:text-base md:text-lg lg:text-xl font-bold leading-snug";
    }

    if (mode === 2) {
      if (maxLen <= 3) return "text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black leading-snug";
      if (maxLen <= 6) return "text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black leading-snug";
      if (maxLen <= 12) return "text-lg sm:text-xl md:text-2xl lg:text-3xl font-black leading-snug";
      if (maxLen <= 20) return "text-base sm:text-lg md:text-xl lg:text-2xl font-extrabold leading-snug";
      if (maxLen <= 30) return "text-sm sm:text-base md:text-lg lg:text-xl font-bold leading-snug";
      return "text-xs sm:text-sm md:text-base lg:text-lg font-bold leading-snug";
    }

    // 3 Players
    if (maxLen <= 3) return "text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black leading-snug";
    if (maxLen <= 6) return "text-lg sm:text-xl md:text-2xl lg:text-3xl font-black leading-snug";
    if (maxLen <= 12) return "text-base sm:text-lg md:text-xl lg:text-2xl font-black leading-snug";
    if (maxLen <= 20) return "text-sm sm:text-base md:text-lg lg:text-xl font-extrabold leading-snug";
    return "text-xs sm:text-sm md:text-base lg:text-lg font-bold leading-snug";
  }

  if (mode === 1) {
    if (maxLen <= 3) return "text-xl xs:text-2xl sm:text-3xl font-black leading-snug";
    if (maxLen <= 6) return "text-lg xs:text-xl sm:text-2xl font-black leading-snug";
    if (maxLen <= 9) return "text-base xs:text-lg sm:text-xl font-black leading-snug";
    if (maxLen <= 14) return "text-sm xs:text-base sm:text-lg font-black leading-snug";
    if (maxLen <= 20) return "text-xs xs:text-sm sm:text-base font-extrabold leading-snug";
    return "text-[11px] xs:text-xs sm:text-sm font-bold leading-snug";
  }

  if (mode === 2) {
    if (maxLen <= 3) return "text-base sm:text-lg md:text-xl font-black leading-snug";
    if (maxLen <= 6) return "text-sm sm:text-base md:text-lg font-black leading-snug";
    if (maxLen <= 10) return "text-xs sm:text-sm md:text-base font-bold leading-snug";
    if (maxLen <= 16) return "text-[11px] sm:text-xs font-bold leading-snug";
    return "text-[10px] sm:text-[11px] font-bold leading-snug";
  }

  // 3 Players: Şıklar alt alta kaysın, yazı büyüklüğü korunsun
  if (maxLen <= 3) return "text-base sm:text-lg md:text-xl font-black leading-snug";
  if (maxLen <= 6) return "text-sm sm:text-base md:text-lg font-black leading-snug";
  if (maxLen <= 10) return "text-xs sm:text-sm md:text-base font-black leading-snug";
  if (maxLen <= 14) return "text-[11px] sm:text-xs md:text-sm font-black leading-snug";
  return "text-[10px] sm:text-[11px] md:text-xs font-bold leading-snug";
}

// KULLANICI KURALI: "tüm kesirleri alt alta yaz, pay altında kesir çizgisi onunda altında payda. yan yana yazma."
export function renderFractionHTML(pay: string | number, payda: string | number, tam?: string | number, isGrade4: boolean = false): string {
  const tamClass = isGrade4
    ? "text-lg sm:text-xl md:text-2xl lg:text-3xl font-black text-amber-300 mr-1"
    : "text-base sm:text-lg md:text-xl font-black text-amber-300 mr-0.5";
  const numClass = isGrade4
    ? "text-sm sm:text-base md:text-lg lg:text-xl font-black px-1.5 leading-none py-0.5"
    : "text-xs sm:text-sm md:text-base font-black px-1 leading-none py-0.5";
  const lineClass = isGrade4
    ? "w-full h-[2px] sm:h-[3px] bg-white rounded-full my-[1px] min-w-[18px]"
    : "w-full h-[2px] bg-white rounded-full my-[1.5px] min-w-[14px]";

  return `<span class="inline-flex items-center justify-center gap-1.5 font-black align-middle select-none">${
    tam ? `<span class="${tamClass}">${tam}</span>` : ''
  }<span class="inline-flex flex-col items-center justify-center leading-none text-center"><span class="${numClass}">${pay}</span><span class="${lineClass}"></span><span class="${numClass}">${payda}</span></span></span>`;
}

// KULLANICI KURALI: Şıkta hem yazı hem görsel olmasın; hangisi yeterliyse o olsun.
export function cleanOptionForDisplay(opt: string | number, isGrade4: boolean = false): string | number {
  if (typeof opt !== 'string') {
    return opt;
  }

  // KULLANICI KURALI: Şıkların üstüne A, B, C, D yazılmasın (A), B), C), D) kaldırılır)
  opt = opt.replace(/^[A-Da-d][\)\.]\s*/, '');

  // KULLANICI KURALI: Tüm kesirler alt alta: pay, kesir çizgisi, payda
  const pureFractionMatch = opt.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if (pureFractionMatch) {
    return renderFractionHTML(pureFractionMatch[1], pureFractionMatch[2], undefined, isGrade4);
  }

  const mixedFractionMatch = opt.trim().match(/^(\d+)\s+(?:tam\s+)?(\d+)\s*\/\s*(\d+)$/i);
  if (mixedFractionMatch) {
    return renderFractionHTML(mixedFractionMatch[2], mixedFractionMatch[3], mixedFractionMatch[1], isGrade4);
  }

  if (/\b\d+\s*\/\s*\d+\b/.test(opt) && !opt.includes('<')) {
    return opt.replace(/(\d+)\s*\/\s*(\d+)/g, (_, p, d) => renderFractionHTML(p, d, undefined, isGrade4));
  }

  if (!opt.includes('<')) {
    return opt;
  }
  const hasImgOrSvg = opt.includes('<img') || opt.includes('<svg');
  if (!hasImgOrSvg) {
    return opt;
  }

  // HTML etiketlerini ayıklayarak saf metin var mı bakalım
  const textContent = opt.replace(/<[^>]*>/g, '').trim();
  if (!textContent) {
    // Sadece görsel var, yazı yok -> görsel tek başına yeterlidir
    return opt;
  }

  // Hem görsel hem yazı var: Hangisi yeterliyse o kalmalı!
  // Eğer soru bir sıra / derece / numara sorusu ise (örn: "1.", "1. (Birinci)", "Birinci", "2. Sıra"):
  // Cevap sıra yazısıdır, nesne görseli fuzulidir -> sadece metin yeterlidir:
  if (/(\d+\.|\b(birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı|yedinci|sekizinci|dokuzuncu|onuncu|sıra)\b)/i.test(textContent)) {
    return textContent;
  }

  // Eğer nesne/şekil sorusu ise nesnenin görseli tek başına yeterlidir, yanındaki isim metni fuzulidir -> sadece görsel:
  const imgMatch = opt.match(/<img[^>]*>|<svg[\s\S]*?<\/svg>/i);
  if (imgMatch) {
    return imgMatch[0];
  }

  return opt;
}

const CISIM_SVG: Record<string, string> = {
  kup: '<img src="/geos/kups.webp" alt="Küp" class="geo-cisim-img max-h-24 sm:max-h-28 md:max-h-32 w-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] mx-auto inline-block hover:scale-105 transition-transform" />',
  kure: '<img src="/geos/kures.webp" alt="Küre" class="geo-cisim-img max-h-24 sm:max-h-28 md:max-h-32 w-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] mx-auto inline-block hover:scale-105 transition-transform" />',
  silindir: '<img src="/geos/slndrs.webp" alt="Silindir" class="geo-cisim-img max-h-24 sm:max-h-28 md:max-h-32 w-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] mx-auto inline-block hover:scale-105 transition-transform" />',
  dikdortgen_prizma: '<img src="/geos/dikdprz.webp" alt="Dikdörtgenler Prizması" class="geo-cisim-img max-h-24 sm:max-h-28 md:max-h-32 w-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] mx-auto inline-block hover:scale-105 transition-transform" />',
  kare_prizma: '<img src="/geos/kareprz.webp" alt="Kare Prizma" class="geo-cisim-img max-h-24 sm:max-h-28 md:max-h-32 w-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] mx-auto inline-block hover:scale-105 transition-transform" />',
  ucgen_prizma: '<img src="/geos/ucgenprz.webp" alt="Üçgen Prizma" class="geo-cisim-img max-h-24 sm:max-h-28 md:max-h-32 w-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] mx-auto inline-block hover:scale-105 transition-transform" />'
};

const CISIM_OZELLIK: Record<string, { ad: string; yüz: number; ayrıt: number; köşe: number }> = {
  kup: { ad: 'Küp', yüz: 6, ayrıt: 12, köşe: 8 },
  kure: { ad: 'Küre', yüz: 1, ayrıt: 0, köşe: 0 },
  silindir: { ad: 'Silindir', yüz: 3, ayrıt: 0, köşe: 0 },
  dikdortgen_prizma: { ad: 'Dikdörtgenler Prizması', yüz: 6, ayrıt: 12, köşe: 8 },
  kare_prizma: { ad: 'Kare Prizma', yüz: 6, ayrıt: 12, köşe: 8 },
  ucgen_prizma: { ad: 'Üçgen Prizma', yüz: 5, ayrıt: 9, köşe: 6 }
};

function getCisimTamlayan(ad: string): string {
  switch (ad) {
    case 'Küp': return "Küp'ün";
    case 'Küre': return "Kürenin";
    case 'Silindir': return "Silindirin";
    case 'Dikdörtgenler Prizması': return "Dikdörtgenler Prizmasının";
    case 'Kare Prizma': return "Kare Prizmasının";
    case 'Üçgen Prizma': return "Üçgen Prizmanın";
    default: return `${ad}'nin`;
  }
}

function getIsimTamlayan(isim: string): string {
  const clean = toTitleCaseTR(isim.trim());
  if (!clean) return isim;

  // "Su" istisnası (ör. Elif Su -> Elif Su'yun)
  if (clean.endsWith("Su")) {
    return `${clean}'yun`;
  }

  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const lastChar = clean.slice(-1).toLowerCase();
  const isVowel = vowels.includes(lastChar);

  let lastVowel = 'i';
  for (let i = clean.length - 1; i >= 0; i--) {
    const char = clean[i].toLowerCase();
    if (vowels.includes(char)) {
      lastVowel = char;
      break;
    }
  }

  let suffix = '';
  if (['a', 'ı'].includes(lastVowel)) suffix = isVowel ? 'nın' : 'ın';
  else if (['e', 'i'].includes(lastVowel)) suffix = isVowel ? 'nin' : 'in';
  else if (['o', 'u'].includes(lastVowel)) suffix = isVowel ? 'nun' : 'un';
  else if (['ö', 'ü'].includes(lastVowel)) suffix = isVowel ? 'nün' : 'ün';

  return `${clean}'${suffix}`;
}

// Cins isimlerde kesme işareti KULLANILMAZ ve ünsüz yumuşaması/ses uyumları uygulanır
function getNesneBelirtme(nesne: string): string {
  const dict: Record<string, string> = {
    "kitap": "kitabı",
    "oyuncak": "oyuncağı",
    "kalem": "kalemi",
    "defter": "defteri",
    "top": "topu",
    "şapka": "şapkayı",
    "çanta": "çantayı",
    "kalemlik": "kalemliği",
    "silgi": "silgiyi",
    "elma": "elmayı",
    "karpuz": "karpuzu",
    "domates": "domatesi",
    "pizza": "pizzayı",
    "waffle": "waffle'ı",
    "biber": "biberi",
    "portakal": "portakalı",
    "kivi": "kiviyi",
    "armut": "armudu",
    "çilek": "çileği",
    "cilek": "çileği",
    "muz": "muzu",
    "limon": "limonu",
    "üzüm": "üzümü",
    "uzum": "üzümü",
    "şeftali": "şeftaliyi",
    "seftali": "şeftaliyi",
    "ananas": "ananası",
    "kiraz": "kirazı",
    "kavun": "kavunu",
    "mandalina": "mandalinayı",
    "erik": "eriği",
    "kurabiye": "kurabiyeyi",
    "donut": "donutu",
    "ceviz": "cevizi",
    "fındık": "fındığı",
    "bilye": "bilyeyi",
    "balon": "balonu",
    "çıkartma": "çıkartmayı",
    "ekmek": "ekmeği",
    "pasta": "pastayı"
  };
  const key = nesne.toLowerCase().trim();
  if (dict[key]) return dict[key];

  const clean = nesne.trim();
  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const lastChar = clean.slice(-1).toLowerCase();
  const isVowel = vowels.includes(lastChar);

  let stem = clean;
  if (!isVowel) {
    if (stem.endsWith('k') || stem.endsWith('K')) stem = stem.slice(0, -1) + 'ğ';
    else if (stem.endsWith('p') || stem.endsWith('P')) stem = stem.slice(0, -1) + 'b';
    else if (stem.endsWith('ç') || stem.endsWith('Ç')) stem = stem.slice(0, -1) + 'c';
    else if (stem.endsWith('t') || stem.endsWith('T')) stem = stem.slice(0, -1) + 'd';
  }

  let lastVowel = 'i';
  for (let i = clean.length - 1; i >= 0; i--) {
    const char = clean[i].toLowerCase();
    if (vowels.includes(char)) {
      lastVowel = char;
      break;
    }
  }

  let suffix = '';
  if (['a', 'ı'].includes(lastVowel)) suffix = isVowel ? 'yı' : 'ı';
  else if (['e', 'i'].includes(lastVowel)) suffix = isVowel ? 'yi' : 'i';
  else if (['o', 'u'].includes(lastVowel)) suffix = isVowel ? 'yu' : 'u';
  else if (['ö', 'ü'].includes(lastVowel)) suffix = isVowel ? 'yü' : 'ü';

  return stem + suffix;
}

function getNesneAyrilma(nesne: string): string {
  const dict: Record<string, string> = {
    "kitap": "kitaptan",
    "oyuncak": "oyuncaktan",
    "kalem": "kalemden",
    "defter": "defterden",
    "top": "toptan",
    "şapka": "şapkadan",
    "çanta": "çantadan",
    "kalemlik": "kalemlikten",
    "silgi": "silgiden",
    "elma": "elmadan",
    "karpuz": "karpuzdan",
    "domates": "domatesten",
    "pizza": "pizzadan",
    "waffle": "waffle'dan",
    "biber": "biberden",
    "portakal": "portakaldan",
    "kivi": "kividen",
    "armut": "armuttan",
    "çilek": "çilekten",
    "cilek": "çilekten",
    "muz": "muzdan",
    "limon": "limondan",
    "üzüm": "üzümden",
    "uzum": "üzümden",
    "şeftali": "şeftaliden",
    "seftali": "şeftaliden",
    "ananas": "ananasdan",
    "kiraz": "kirazdan",
    "kavun": "kavundan",
    "mandalina": "mandalinadan",
    "erik": "erikten",
    "kurabiye": "kurabiyeden",
    "donut": "donuttan",
    "ceviz": "cevizden",
    "fındık": "fındıktan",
    "bilye": "bilyeden",
    "balon": "balondan",
    "çıkartma": "çıkartmadan"
  };
  const key = nesne.toLowerCase().trim();
  if (dict[key]) return dict[key];

  const clean = nesne.trim();
  const fistikci = ['f', 's', 't', 'k', 'ç', 'ş', 'h', 'p'];
  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const lastChar = clean.slice(-1).toLowerCase();

  let lastVowel = 'i';
  for (let i = clean.length - 1; i >= 0; i--) {
    const char = clean[i].toLowerCase();
    if (vowels.includes(char)) {
      lastVowel = char;
      break;
    }
  }

  const startChar = fistikci.includes(lastChar) ? 't' : 'd';
  const endChar = ['a', 'ı', 'o', 'u'].includes(lastVowel) ? 'an' : 'en';

  return clean + startChar + endChar;
}

function getNesneYonelme(nesne: string): string {
  const dict: Record<string, string> = {
    "kitap": "kitaba",
    "oyuncak": "oyuncağa",
    "kalem": "kaleme",
    "defter": "deftere",
    "top": "topa",
    "şapka": "şapkaya",
    "çanta": "çantaya",
    "kalemlik": "kalemliğe",
    "silgi": "silgiye",
    "elma": "elmaya",
    "karpuz": "karpuza",
    "domates": "domatese",
    "pizza": "pizzaya",
    "waffle": "waffle'a",
    "biber": "bibere",
    "portakal": "portakala",
    "kivi": "kiviye",
    "armut": "armuda",
    "çilek": "çileğe",
    "cilek": "çileğe",
    "muz": "muza",
    "limon": "limona",
    "üzüm": "üzüme",
    "uzum": "üzüme",
    "şeftali": "şeftaliye",
    "seftali": "şeftaliye",
    "ananas": "ananasa",
    "kiraz": "kiraza",
    "kavun": "kavuna",
    "mandalina": "mandalinaya",
    "erik": "eriğe",
    "kurabiye": "kurabiyeye",
    "donut": "donuta",
    "ceviz": "cevize",
    "fındık": "fındığa",
    "bilye": "bilyeye",
    "balon": "balona"
  };
  const key = nesne.toLowerCase().trim();
  if (dict[key]) return dict[key];

  const clean = nesne.trim();
  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const lastChar = clean.slice(-1).toLowerCase();
  const isVowel = vowels.includes(lastChar);

  let stem = clean;
  if (!isVowel) {
    if (stem.endsWith('k') || stem.endsWith('K')) stem = stem.slice(0, -1) + 'ğ';
    else if (stem.endsWith('p') || stem.endsWith('P')) stem = stem.slice(0, -1) + 'b';
    else if (stem.endsWith('ç') || stem.endsWith('Ç')) stem = stem.slice(0, -1) + 'c';
    else if (stem.endsWith('t') || stem.endsWith('T')) stem = stem.slice(0, -1) + 'd';
  }

  let lastVowel = 'i';
  for (let i = clean.length - 1; i >= 0; i--) {
    const char = clean[i].toLowerCase();
    if (vowels.includes(char)) {
      lastVowel = char;
      break;
    }
  }

  const suffix = ['a', 'ı', 'o', 'u'].includes(lastVowel) ? (isVowel ? 'ya' : 'a') : (isVowel ? 'ye' : 'e');
  return stem + suffix;
}

function getNesneIyelik(nesne: string): string {
  const dict: Record<string, string> = {
    "bilye": "bilyesi",
    "fındık": "fındığı",
    "kalem": "kalemi",
    "çıkartma": "çıkartması",
    "balon": "balonu",
    "elma": "elması",
    "karpuz": "karpuzu",
    "domates": "domatesi",
    "pizza": "pizzası",
    "waffle": "waffle'ı",
    "biber": "biberi",
    "portakal": "portakalı",
    "kivi": "kivisi",
    "armut": "armudu",
    "çilek": "çileği",
    "cilek": "çileği",
    "muz": "muzu",
    "limon": "limonu",
    "üzüm": "üzümü",
    "uzum": "üzümü",
    "şeftali": "şeftalisi",
    "seftali": "şeftalisi",
    "ananas": "ananası",
    "kiraz": "kirazı",
    "kavun": "kavunu",
    "mandalina": "mandalinası",
    "erik": "eriği",
    "kurabiye": "kurabiyesi",
    "donut": "donutu",
    "ceviz": "cevizi",
    "oyuncak": "oyuncağı",
    "top": "topu",
    "kitap": "kitabı",
    "silgi": "silgisi",
    "kalemlik": "kalemliği"
  };
  const key = nesne.toLowerCase().trim();
  if (dict[key]) return dict[key];

  const clean = nesne.trim();
  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const lastChar = clean.slice(-1).toLowerCase();
  const isVowel = vowels.includes(lastChar);

  let stem = clean;
  if (stem.endsWith('k') || stem.endsWith('K')) {
    stem = stem.slice(0, -1) + 'ğ';
  } else if (stem.endsWith('p') || stem.endsWith('P')) {
    stem = stem.slice(0, -1) + 'b';
  } else if (stem.endsWith('ç') || stem.endsWith('Ç')) {
    stem = stem.slice(0, -1) + 'c';
  } else if (stem.endsWith('t') || stem.endsWith('T')) {
    stem = stem.slice(0, -1) + 'd';
  }

  let lastVowel = 'i';
  for (let i = clean.length - 1; i >= 0; i--) {
    const char = clean[i].toLowerCase();
    if (vowels.includes(char)) {
      lastVowel = char;
      break;
    }
  }

  let suffix = '';
  if (['a', 'ı'].includes(lastVowel)) suffix = isVowel ? 'sı' : 'ı';
  else if (['e', 'i'].includes(lastVowel)) suffix = isVowel ? 'si' : 'i';
  else if (['o', 'u'].includes(lastVowel)) suffix = isVowel ? 'su' : 'u';
  else if (['ö', 'ü'].includes(lastVowel)) suffix = isVowel ? 'sü' : 'ü';

  return stem + suffix;
}

const OZELLIK_EK: Record<string, { buyuk: string; kucuk: string }> = {
  yüz: { buyuk: 'YÜZÜ', kucuk: 'yüzü' },
  ayrıt: { buyuk: 'AYRITI', kucuk: 'ayrıtı' },
  köşe: { buyuk: 'KÖŞESİ', kucuk: 'köşesi' }
};

function generateClockSVG(hour: number, minute: number): string {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;

  const hRad = (hourAngle - 90) * (Math.PI / 180);
  const mRad = (minuteAngle - 90) * (Math.PI / 180);

  const hX = 50 + 22 * Math.cos(hRad);
  const hY = 50 + 22 * Math.sin(hRad);

  const mX = 50 + 32 * Math.cos(mRad);
  const mY = 50 + 32 * Math.sin(mRad);

  let numbersHTML = '';
  for (let h = 1; h <= 12; h++) {
    const angleRad = (h * 30 - 90) * (Math.PI / 180);
    const nx = 50 + 36 * Math.cos(angleRad);
    const ny = 50 + 36 * Math.sin(angleRad);
    numbersHTML += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="7.5" font-weight="900" fill="#1E293B">${h}</text>`;
  }

  let ticksHTML = '';
  for (let m = 0; m < 60; m++) {
    if (m % 5 === 0) continue;
    const angleRad = (m * 6 - 90) * (Math.PI / 180);
    const x1 = 50 + 44 * Math.cos(angleRad);
    const y1 = 50 + 44 * Math.sin(angleRad);
    const x2 = 50 + 46 * Math.cos(angleRad);
    const y2 = 50 + 46 * Math.sin(angleRad);
    ticksHTML += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#94A3B8" stroke-width="0.8" />`;
  }

  return `
    <svg viewBox="0 0 100 100" class="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 drop-shadow-md mx-auto">
      <circle cx="50" cy="50" r="48" fill="#FFFFFF" stroke="#2563EB" stroke-width="3" />
      <circle cx="50" cy="50" r="44" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1" />
      ${ticksHTML}
      ${numbersHTML}
      <!-- Akrep (Hour Hand - Red) -->
      <line x1="50" y1="50" x2="${hX.toFixed(1)}" y2="${hY.toFixed(1)}" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round" />
      <!-- Yelkovan (Minute Hand - Blue) -->
      <line x1="50" y1="50" x2="${mX.toFixed(1)}" y2="${mY.toFixed(1)}" stroke="#2563EB" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="50" cy="50" r="3" fill="#1E293B" stroke="#FFFFFF" stroke-width="1" />
      <circle cx="50" cy="50" r="1.2" fill="#F59E0B" />
    </svg>
  `;
}

function benzersizYanlislar(correct: number, adaylar: number[], minVal = 0): number[] {
  // İlkokul müfredatında eksi sayı kavramı yoktur: adaylar ve sonuçlar daima pozitif olmalıdır!
  const safeMin = Math.max(0, minVal);
  const sonuc: number[] = [];
  const gorulen = new Set<number>([correct]);
  for (const aday of adaylar) {
    if (sonuc.length === 3) break;
    if (!gorulen.has(aday) && aday >= safeMin) {
      gorulen.add(aday);
      sonuc.push(aday);
    }
  }
  let ek = 1;
  while (sonuc.length < 3) {
    const aday = Math.max(safeMin, correct) + 10 + ek;
    if (!gorulen.has(aday) && aday >= safeMin) {
      gorulen.add(aday);
      sonuc.push(aday);
    }
    ek++;
  }
  return sonuc;
}

const MEYVE_KESIR_LISTESI = [
  { key: 'elma', ad: 'elma' },
  { key: 'karpuz', ad: 'karpuz' },
  { key: 'portakal', ad: 'portakal' },
  { key: 'armut', ad: 'armut' },
  { key: 'kivi', ad: 'kivi' },
  { key: 'cilek', ad: 'çilek' },
  { key: 'muz', ad: 'muz' },
  { key: 'limon', ad: 'limon' },
  { key: 'uzum', ad: 'üzüm' },
  { key: 'seftali', ad: 'şeftali' },
  { key: 'ananas', ad: 'ananas' },
  { key: 'kiraz', ad: 'kiraz' },
  { key: 'kavun', ad: 'kavun' },
  { key: 'mandalina', ad: 'mandalina' },
  { key: 'erik', ad: 'erik' },
  { key: 'pizza', ad: 'pizza' },
  { key: 'kurabiye', ad: 'kurabiye' },
  { key: 'donut', ad: 'donut' },
  { key: 'waffle', ad: 'waffle' },
  { key: 'domates', ad: 'domates' },
  { key: 'biber', ad: 'biber' }
];

function benzersizYanlislarString(correctStr: string, adaylar: string[]): string[] {
  const sonuc: string[] = [];
  const gorulen = new Set<string>([correctStr]);
  for (const aday of adaylar) {
    if (sonuc.length === 3) break;
    if (aday && !gorulen.has(aday)) {
      gorulen.add(aday);
      sonuc.push(aday);
    }
  }
  let fallbackCount = 1;
  while (sonuc.length < 3) {
    const fallback = `${fallbackCount} Bütün`;
    if (!gorulen.has(fallback)) {
      gorulen.add(fallback);
      sonuc.push(fallback);
    }
    fallbackCount++;
  }
  return sonuc;
}

function getMeyveKesirSVG(key: string, durum: 'bütün' | 'yarım' | 'çeyrek', size = 80): string {
  const s = size;
  const wrap = (content: string) => `
    <svg width="${s}" height="${s}" viewBox="0 0 100 100" class="filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)] hover:scale-105 transition-transform inline-block" xmlns="http://www.w3.org/2000/svg">
      ${content}
    </svg>
  `;

  switch (key) {
    case 'elma':
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 50 22 C 40 10, 18 15, 18 45 C 18 78, 42 90, 50 88 C 58 90, 82 78, 82 45 C 82 15, 60 10, 50 22 Z" fill="#e53e3e" stroke="#9b1c1c" stroke-width="2"/>
          <path d="M 50 22 Q 52 10 58 6" stroke="#5a3825" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M 56 10 Q 70 8 68 18 Q 58 18 56 10 Z" fill="#38a169"/>
          <ellipse cx="32" cy="35" rx="5" ry="12" fill="#ffffff" opacity="0.35" transform="rotate(-20 32 35)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 50 15 C 20 15, 18 50, 20 85 L 50 85 Z" fill="#e53e3e" stroke="#9b1c1c" stroke-width="2"/>
          <path d="M 50 17 L 50 83 C 25 83, 23 50, 50 17 Z" fill="#fefcbf" stroke="#e53e3e" stroke-width="1.5"/>
          <ellipse cx="38" cy="45" rx="2" ry="4" fill="#4a2e19" transform="rotate(-15 38 45)"/>
          <ellipse cx="42" cy="55" rx="2" ry="4" fill="#4a2e19" transform="rotate(-10 42 55)"/>
          <path d="M 50 17 Q 52 10 56 7" stroke="#5a3825" stroke-width="3" fill="none"/>
        `);
      } else {
        return wrap(`
          <path d="M 50 20 C 35 25, 25 45, 30 75 L 50 75 Z" fill="#e53e3e" stroke="#9b1c1c" stroke-width="2"/>
          <path d="M 50 22 L 50 73 L 34 73 C 30 50, 38 32, 50 22 Z" fill="#fefcbf" stroke="#e53e3e" stroke-width="1.5"/>
          <ellipse cx="42" cy="50" rx="2" ry="3.5" fill="#4a2e19" transform="rotate(-15 42 50)"/>
        `);
      }

    case 'karpuz':
      if (durum === 'bütün') {
        return wrap(`
          <ellipse cx="50" cy="50" rx="42" ry="38" fill="#276749" stroke="#1c4532" stroke-width="2"/>
          <path d="M 20 20 Q 25 50 20 80" stroke="#1c4532" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path d="M 38 14 Q 42 50 38 86" stroke="#1c4532" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path d="M 62 14 Q 58 50 62 86" stroke="#1c4532" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path d="M 80 20 Q 75 50 80 80" stroke="#1c4532" stroke-width="5" fill="none" stroke-linecap="round"/>
          <ellipse cx="32" cy="32" rx="4" ry="10" fill="#ffffff" opacity="0.25" transform="rotate(-25 32 32)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 10 50 A 40 40 0 0 0 90 50 Z" fill="#276749" stroke="#1c4532" stroke-width="2"/>
          <path d="M 15 50 A 35 35 0 0 0 85 50 Z" fill="#f0fff4"/>
          <path d="M 18 50 A 32 32 0 0 0 82 50 Z" fill="#e53e3e"/>
          <ellipse cx="32" cy="62" rx="2" ry="3.5" fill="#1a202c" transform="rotate(-15 32 62)"/>
          <ellipse cx="45" cy="70" rx="2" ry="3.5" fill="#1a202c" transform="rotate(-5 45 70)"/>
          <ellipse cx="58" cy="70" rx="2" ry="3.5" fill="#1a202c" transform="rotate(5 58 70)"/>
          <ellipse cx="70" cy="62" rx="2" ry="3.5" fill="#1a202c" transform="rotate(15 70 62)"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#276749"/>
          <path d="M 24 76 L 76 76 A 52 52 0 0 0 24 24 Z" fill="#f0fff4"/>
          <path d="M 27 73 L 73 73 A 46 46 0 0 0 27 27 Z" fill="#e53e3e"/>
          <ellipse cx="42" cy="55" rx="2" ry="3.5" fill="#1a202c" transform="rotate(-25 42 55)"/>
          <ellipse cx="55" cy="65" rx="2" ry="3.5" fill="#1a202c" transform="rotate(10 55 65)"/>
        `);
      }

    case 'portakal':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="52" r="38" fill="#ed8936" stroke="#c05621" stroke-width="2"/>
          <path d="M 50 14 Q 52 8 58 4" stroke="#5a3825" stroke-width="3" fill="none"/>
          <path d="M 56 8 Q 70 6 66 16 Q 56 16 56 8 Z" fill="#38a169"/>
          <circle cx="35" cy="38" r="1.5" fill="#c05621"/>
          <circle cx="65" cy="42" r="1.5" fill="#c05621"/>
          <circle cx="48" cy="68" r="1.5" fill="#c05621"/>
          <ellipse cx="36" cy="36" rx="4" ry="9" fill="#ffffff" opacity="0.3" transform="rotate(-20 36 36)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#dd6b20" stroke="#c05621" stroke-width="2"/>
          <circle cx="50" cy="50" r="34" fill="#fbd38d"/>
          <circle cx="50" cy="50" r="31" fill="#ed8936"/>
          <circle cx="50" cy="50" r="4" fill="#fbd38d"/>
          <line x1="50" y1="19" x2="50" y2="81" stroke="#fbd38d" stroke-width="2"/>
          <line x1="19" y1="50" x2="81" y2="50" stroke="#fbd38d" stroke-width="2"/>
          <line x1="28" y1="28" x2="72" y2="72" stroke="#fbd38d" stroke-width="2"/>
          <line x1="28" y1="72" x2="72" y2="28" stroke="#fbd38d" stroke-width="2"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#dd6b20"/>
          <path d="M 24 76 L 76 76 A 52 52 0 0 0 24 24 Z" fill="#fbd38d"/>
          <path d="M 27 73 L 73 73 A 46 46 0 0 0 27 27 Z" fill="#ed8936"/>
          <line x1="27" y1="73" x2="62" y2="38" stroke="#fbd38d" stroke-width="2"/>
        `);
      }

    case 'kivi':
      if (durum === 'bütün') {
        return wrap(`
          <ellipse cx="50" cy="50" rx="42" ry="32" fill="#744210" stroke="#4a2e19" stroke-width="2"/>
          <ellipse cx="50" cy="50" rx="40" ry="30" fill="#975a16" opacity="0.6"/>
          <circle cx="30" cy="40" r="1" fill="#4a2e19"/>
          <circle cx="65" cy="55" r="1" fill="#4a2e19"/>
          <circle cx="45" cy="62" r="1" fill="#4a2e19"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#744210" stroke="#4a2e19" stroke-width="2"/>
          <circle cx="50" cy="50" r="34" fill="#48bb78"/>
          <ellipse cx="50" cy="50" rx="10" ry="14" fill="#fefcbf"/>
          <circle cx="50" cy="32" r="1.5" fill="#1a202c"/>
          <circle cx="63" cy="37" r="1.5" fill="#1a202c"/>
          <circle cx="68" cy="50" r="1.5" fill="#1a202c"/>
          <circle cx="63" cy="63" r="1.5" fill="#1a202c"/>
          <circle cx="50" cy="68" r="1.5" fill="#1a202c"/>
          <circle cx="37" cy="63" r="1.5" fill="#1a202c"/>
          <circle cx="32" cy="50" r="1.5" fill="#1a202c"/>
          <circle cx="37" cy="37" r="1.5" fill="#1a202c"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#744210"/>
          <path d="M 25 75 L 75 75 A 50 50 0 0 0 25 25 Z" fill="#48bb78"/>
          <path d="M 25 75 L 42 75 A 17 17 0 0 0 25 58 Z" fill="#fefcbf"/>
          <circle cx="38" cy="58" r="1.5" fill="#1a202c"/>
          <circle cx="48" cy="65" r="1.5" fill="#1a202c"/>
          <circle cx="32" cy="48" r="1.5" fill="#1a202c"/>
        `);
      }

    case 'armut':
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 50 18 C 42 18, 38 32, 28 48 C 18 64, 22 86, 50 86 C 78 86, 82 64, 72 48 C 62 32, 58 18, 50 18 Z" fill="#ecc94b" stroke="#d69e2e" stroke-width="2"/>
          <path d="M 50 18 Q 52 10 58 6" stroke="#5a3825" stroke-width="3" fill="none"/>
          <path d="M 56 10 Q 70 8 66 18 Q 56 18 56 10 Z" fill="#38a169"/>
          <ellipse cx="36" cy="58" rx="4" ry="10" fill="#ffffff" opacity="0.3" transform="rotate(-15 36 58)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 50 18 C 38 18, 22 50, 22 84 L 50 84 Z" fill="#ecc94b" stroke="#d69e2e" stroke-width="2"/>
          <path d="M 50 20 L 50 82 C 26 82, 26 50, 48 20 Z" fill="#fefcbf" stroke="#d69e2e" stroke-width="1.5"/>
          <ellipse cx="38" cy="58" rx="2" ry="4" fill="#4a2e19" transform="rotate(-10 38 58)"/>
          <path d="M 50 20 Q 52 12 56 8" stroke="#5a3825" stroke-width="3" fill="none"/>
        `);
      } else {
        return wrap(`
          <path d="M 50 25 C 38 32, 28 55, 30 80 L 50 80 Z" fill="#ecc94b" stroke="#d69e2e" stroke-width="2"/>
          <path d="M 50 27 L 50 78 L 34 78 C 32 58, 40 36, 50 27 Z" fill="#fefcbf" stroke="#d69e2e" stroke-width="1.5"/>
          <ellipse cx="42" cy="60" rx="2" ry="3.5" fill="#4a2e19" transform="rotate(-10 42 60)"/>
        `);
      }

    case 'cilek':
    case 'çilek':
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 50 25 C 20 25 15 55 35 85 C 45 95 55 95 65 85 C 85 55 80 25 50 25 Z" fill="#e53e3e" stroke="#c53030" stroke-width="2"/>
          <path d="M 50 25 L 42 12 L 50 18 L 58 12 Z" fill="#38a169"/>
          <path d="M 38 25 L 28 15 L 36 22 Z" fill="#38a169"/>
          <path d="M 62 25 L 72 15 L 64 22 Z" fill="#38a169"/>
          <circle cx="35" cy="40" r="1.5" fill="#f6e05e"/>
          <circle cx="50" cy="45" r="1.5" fill="#f6e05e"/>
          <circle cx="65" cy="40" r="1.5" fill="#f6e05e"/>
          <circle cx="40" cy="60" r="1.5" fill="#f6e05e"/>
          <circle cx="60" cy="60" r="1.5" fill="#f6e05e"/>
          <circle cx="50" cy="75" r="1.5" fill="#f6e05e"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 50 25 C 20 25 15 55 35 85 C 45 95 50 95 50 95 L 50 25 Z" fill="#e53e3e" stroke="#c53030" stroke-width="2"/>
          <path d="M 50 27 L 50 90 C 42 90 22 60 22 30 C 22 27 35 27 50 27 Z" fill="#fff5f5"/>
          <path d="M 50 35 Q 35 50 50 75 Z" fill="#fed7d7"/>
          <circle cx="35" cy="42" r="1.5" fill="#f6e05e"/>
          <circle cx="38" cy="62" r="1.5" fill="#f6e05e"/>
          <path d="M 50 25 L 42 12 L 50 18 Z" fill="#38a169"/>
        `);
      } else {
        return wrap(`
          <path d="M 50 25 C 30 28 20 50 30 80 L 50 80 Z" fill="#e53e3e" stroke="#c53030" stroke-width="2"/>
          <path d="M 50 28 L 50 78 L 33 78 C 26 55 35 32 50 28 Z" fill="#fff5f5"/>
          <circle cx="38" cy="50" r="1.5" fill="#f6e05e"/>
        `);
      }

    case 'muz':
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 20 30 Q 30 80 80 70 Q 50 90 15 40 Z" fill="#ecc94b" stroke="#d69e2e" stroke-width="2"/>
          <path d="M 80 70 L 86 68" stroke="#744210" stroke-width="4" stroke-linecap="round"/>
          <path d="M 20 30 L 15 22" stroke="#744210" stroke-width="4" stroke-linecap="round"/>
          <path d="M 22 35 Q 32 75 75 68" stroke="#d69e2e" stroke-width="1.5" fill="none"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 20 30 Q 30 75 50 75 L 50 50 Q 25 45 20 30 Z" fill="#ecc94b" stroke="#d69e2e" stroke-width="2"/>
          <path d="M 50 50 L 50 75 C 38 75 28 58 20 30 Z" fill="#fefcbf"/>
          <circle cx="42" cy="60" r="2" fill="#744210"/>
        `);
      } else {
        return wrap(`
          <path d="M 25 35 Q 30 65 50 65 L 50 50 Z" fill="#ecc94b" stroke="#d69e2e" stroke-width="2"/>
          <path d="M 50 50 L 50 65 C 38 65 30 52 25 35 Z" fill="#fefcbf"/>
        `);
      }

    case 'limon':
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 15 50 C 15 25 35 18 50 18 C 65 18 85 25 85 50 C 85 75 65 82 50 82 C 35 82 15 75 15 50 Z" fill="#f6e05e" stroke="#d69e2e" stroke-width="2"/>
          <path d="M 12 50 C 10 45 10 55 12 50 Z" stroke="#d69e2e" stroke-width="3"/>
          <path d="M 88 50 C 90 45 90 55 88 50 Z" stroke="#d69e2e" stroke-width="3"/>
          <ellipse cx="38" cy="38" rx="5" ry="10" fill="#ffffff" opacity="0.3" transform="rotate(-20 38 38)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <circle cx="50" cy="50" r="34" fill="#fefcbf"/>
          <circle cx="50" cy="50" r="31" fill="#f6e05e"/>
          <circle cx="50" cy="50" r="4" fill="#fefcbf"/>
          <line x1="50" y1="19" x2="50" y2="81" stroke="#fefcbf" stroke-width="2"/>
          <line x1="19" y1="50" x2="81" y2="50" stroke="#fefcbf" stroke-width="2"/>
          <line x1="28" y1="28" x2="72" y2="72" stroke="#fefcbf" stroke-width="2"/>
          <line x1="28" y1="72" x2="72" y2="28" stroke="#fefcbf" stroke-width="2"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#d69e2e"/>
          <path d="M 24 76 L 76 76 A 52 52 0 0 0 24 24 Z" fill="#fefcbf"/>
          <path d="M 27 73 L 73 73 A 46 46 0 0 0 27 27 Z" fill="#f6e05e"/>
          <line x1="27" y1="73" x2="62" y2="38" stroke="#fefcbf" stroke-width="2"/>
        `);
      }

    case 'uzum':
    case 'üzüm':
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 50 20 Q 52 10 58 5" stroke="#5a3825" stroke-width="3" fill="none"/>
          <path d="M 55 8 Q 70 5 65 18 Z" fill="#38a169"/>
          <circle cx="38" cy="35" r="11" fill="#805ad5"/>
          <circle cx="62" cy="35" r="11" fill="#805ad5"/>
          <circle cx="50" cy="32" r="12" fill="#6b46c1"/>
          <circle cx="40" cy="52" r="11" fill="#6b46c1"/>
          <circle cx="60" cy="52" r="11" fill="#6b46c1"/>
          <circle cx="50" cy="55" r="11" fill="#553c9a"/>
          <circle cx="45" cy="70" r="10" fill="#553c9a"/>
          <circle cx="55" cy="70" r="10" fill="#553c9a"/>
          <circle cx="50" cy="83" r="8" fill="#44337a"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 50 20 Q 52 10 58 5" stroke="#5a3825" stroke-width="3" fill="none"/>
          <circle cx="38" cy="35" r="11" fill="#805ad5"/>
          <circle cx="50" cy="32" r="12" fill="#6b46c1"/>
          <circle cx="40" cy="52" r="11" fill="#6b46c1"/>
          <circle cx="50" cy="55" r="11" fill="#553c9a"/>
          <circle cx="45" cy="70" r="10" fill="#553c9a"/>
          <line x1="50" y1="15" x2="50" y2="85" stroke="#ffffff" stroke-width="2" stroke-dasharray="3 3"/>
        `);
      } else {
        return wrap(`
          <circle cx="40" cy="52" r="11" fill="#6b46c1"/>
          <circle cx="50" cy="55" r="11" fill="#553c9a"/>
          <circle cx="45" cy="70" r="10" fill="#553c9a"/>
        `);
      }

    case 'seftali':
    case 'şeftali':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="52" r="38" fill="#ed8936" stroke="#dd6b20" stroke-width="2"/>
          <path d="M 50 14 C 38 25 38 75 50 88" stroke="#c05621" stroke-width="2.5" fill="none"/>
          <path d="M 50 14 Q 52 8 58 4" stroke="#5a3825" stroke-width="3" fill="none"/>
          <path d="M 56 8 Q 70 6 66 16 Q 56 16 56 8 Z" fill="#38a169"/>
          <ellipse cx="34" cy="38" rx="5" ry="12" fill="#ffffff" opacity="0.3" transform="rotate(-20 34 38)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#dd6b20" stroke="#c05621" stroke-width="2"/>
          <circle cx="50" cy="50" r="34" fill="#feebc8"/>
          <circle cx="50" cy="50" r="28" fill="#fbd38d"/>
          <ellipse cx="50" cy="50" rx="10" ry="14" fill="#744210"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#dd6b20"/>
          <path d="M 25 75 L 75 75 A 50 50 0 0 0 25 25 Z" fill="#fbd38d"/>
          <ellipse cx="40" cy="60" rx="7" ry="10" fill="#744210" transform="rotate(-20 40 60)"/>
        `);
      }

    case 'ananas':
      if (durum === 'bütün') {
        return wrap(`
          <ellipse cx="50" cy="60" rx="32" ry="32" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <!-- Spiky crown -->
          <path d="M 50 30 L 40 5 L 48 20 L 50 0 L 52 20 L 60 5 L 50 30 Z" fill="#2f855a"/>
          <path d="M 42 30 L 30 12 L 40 22 Z" fill="#38a169"/>
          <path d="M 58 30 L 70 12 L 60 22 Z" fill="#38a169"/>
          <!-- Pattern -->
          <path d="M 25 50 L 75 70 M 20 62 L 72 80 M 28 40 L 78 60" stroke="#b7791f" stroke-width="2"/>
          <path d="M 75 50 L 25 70 M 80 62 L 28 80 M 72 40 L 22 60" stroke="#b7791f" stroke-width="2"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 50 30 C 25 30 20 50 20 85 L 50 85 Z" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <path d="M 50 32 L 50 83 C 25 83 25 50 48 32 Z" fill="#fefcbf"/>
          <line x1="50" y1="32" x2="50" y2="83" stroke="#d69e2e" stroke-width="3"/>
          <path d="M 50 30 L 40 5 L 48 20 L 50 0 Z" fill="#2f855a"/>
        `);
      } else {
        return wrap(`
          <path d="M 50 35 C 32 40 25 60 28 80 L 50 80 Z" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <path d="M 50 38 L 50 78 L 33 78 C 30 60 38 42 50 38 Z" fill="#fefcbf"/>
        `);
      }

    case 'kiraz':
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 50 10 Q 30 25 32 50" stroke="#2f855a" stroke-width="3" fill="none"/>
          <path d="M 50 10 Q 70 25 68 50" stroke="#2f855a" stroke-width="3" fill="none"/>
          <circle cx="50" cy="10" r="3" fill="#2f855a"/>
          <circle cx="30" cy="62" r="18" fill="#9b2c2c" stroke="#742a2a" stroke-width="2"/>
          <circle cx="70" cy="62" r="18" fill="#9b2c2c" stroke="#742a2a" stroke-width="2"/>
          <ellipse cx="24" cy="55" rx="3" ry="6" fill="#ffffff" opacity="0.35" transform="rotate(-20 24 55)"/>
          <ellipse cx="64" cy="55" rx="3" ry="6" fill="#ffffff" opacity="0.35" transform="rotate(-20 64 55)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 50 10 Q 30 25 32 50" stroke="#2f855a" stroke-width="3" fill="none"/>
          <circle cx="30" cy="62" r="18" fill="#9b2c2c" stroke="#742a2a" stroke-width="2"/>
          <circle cx="30" cy="62" r="14" fill="#e53e3e"/>
          <circle cx="30" cy="62" r="5" fill="#744210"/>
        `);
      } else {
        return wrap(`
          <path d="M 30 80 L 70 80 A 40 40 0 0 0 30 40 Z" fill="#9b2c2c"/>
          <path d="M 33 77 L 67 77 A 34 34 0 0 0 33 43 Z" fill="#e53e3e"/>
          <circle cx="45" cy="68" r="4" fill="#744210"/>
        `);
      }

    case 'kavun':
      if (durum === 'bütün') {
        return wrap(`
          <ellipse cx="50" cy="52" rx="42" ry="34" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <ellipse cx="50" cy="52" rx="39" ry="31" fill="#ecc94b" opacity="0.7"/>
          <path d="M 20 35 Q 50 40 80 35 M 15 52 Q 50 58 85 52 M 20 70 Q 50 75 80 70" stroke="#fefcbf" stroke-width="1.5" stroke-dasharray="4 2" fill="none"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 10 50 A 40 40 0 0 0 90 50 Z" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <path d="M 15 50 A 35 35 0 0 0 85 50 Z" fill="#fefcbf"/>
          <path d="M 20 50 A 30 30 0 0 0 80 50 Z" fill="#feebc8"/>
          <ellipse cx="50" cy="60" rx="15" ry="6" fill="#d69e2e"/>
          <circle cx="42" cy="60" r="1.5" fill="#744210"/>
          <circle cx="50" cy="61" r="1.5" fill="#744210"/>
          <circle cx="58" cy="60" r="1.5" fill="#744210"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#d69e2e"/>
          <path d="M 24 76 L 76 76 A 52 52 0 0 0 24 24 Z" fill="#feebc8"/>
          <circle cx="40" cy="60" r="1.5" fill="#744210"/>
          <circle cx="48" cy="65" r="1.5" fill="#744210"/>
        `);
      }

    case 'mandalina':
      if (durum === 'bütün') {
        return wrap(`
          <ellipse cx="50" cy="54" rx="40" ry="32" fill="#ed8936" stroke="#dd6b20" stroke-width="2"/>
          <path d="M 50 22 Q 52 14 58 8" stroke="#5a3825" stroke-width="3" fill="none"/>
          <path d="M 56 12 Q 70 10 66 20 Q 56 20 56 12 Z" fill="#38a169"/>
          <circle cx="35" cy="42" r="1" fill="#c05621"/>
          <circle cx="65" cy="46" r="1" fill="#c05621"/>
          <circle cx="48" cy="68" r="1" fill="#c05621"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#dd6b20" stroke="#c05621" stroke-width="2"/>
          <circle cx="50" cy="50" r="34" fill="#feebc8"/>
          <circle cx="50" cy="50" r="31" fill="#ed8936"/>
          <circle cx="50" cy="50" r="4" fill="#feebc8"/>
          <line x1="50" y1="19" x2="50" y2="81" stroke="#feebc8" stroke-width="2"/>
          <line x1="19" y1="50" x2="81" y2="50" stroke="#feebc8" stroke-width="2"/>
          <line x1="28" y1="28" x2="72" y2="72" stroke="#feebc8" stroke-width="2"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#dd6b20"/>
          <path d="M 24 76 L 76 76 A 52 52 0 0 0 24 24 Z" fill="#feebc8"/>
          <path d="M 27 73 L 73 73 A 46 46 0 0 0 27 27 Z" fill="#ed8936"/>
        `);
      }

    case 'erik':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="52" r="38" fill="#553c9a" stroke="#322659" stroke-width="2"/>
          <path d="M 50 14 C 40 25 40 75 50 88" stroke="#322659" stroke-width="2" fill="none"/>
          <ellipse cx="34" cy="38" rx="5" ry="12" fill="#ffffff" opacity="0.3" transform="rotate(-20 34 38)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#553c9a" stroke="#322659" stroke-width="2"/>
          <circle cx="50" cy="50" r="34" fill="#feebc8"/>
          <circle cx="50" cy="50" r="28" fill="#d69e2e"/>
          <ellipse cx="50" cy="50" rx="9" ry="12" fill="#744210"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#553c9a"/>
          <path d="M 25 75 L 75 75 A 50 50 0 0 0 25 25 Z" fill="#d69e2e"/>
        `);
      }

    case 'pizza':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="50" r="42" fill="#d69e2e" stroke="#b7791f" stroke-width="3"/>
          <circle cx="50" cy="50" r="36" fill="#ecc94b"/>
          <circle cx="35" cy="35" r="7" fill="#c53030"/>
          <circle cx="65" cy="35" r="7" fill="#c53030"/>
          <circle cx="50" cy="55" r="7" fill="#c53030"/>
          <circle cx="32" cy="62" r="6" fill="#c53030"/>
          <circle cx="68" cy="62" r="6" fill="#c53030"/>
          <circle cx="48" cy="38" r="2" fill="#2f855a"/>
          <circle cx="58" cy="48" r="2" fill="#2f855a"/>
          <circle cx="40" cy="50" r="2" fill="#2f855a"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 10 50 A 40 40 0 0 0 90 50 Z" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <path d="M 14 50 A 36 36 0 0 0 86 50 Z" fill="#ecc94b"/>
          <circle cx="35" cy="65" r="6.5" fill="#c53030"/>
          <circle cx="65" cy="65" r="6.5" fill="#c53030"/>
          <circle cx="50" cy="72" r="6.5" fill="#c53030"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#d69e2e"/>
          <path d="M 24 76 L 76 76 A 52 52 0 0 0 24 24 Z" fill="#ecc94b"/>
          <circle cx="42" cy="58" r="6" fill="#c53030"/>
          <circle cx="58" cy="68" r="6" fill="#c53030"/>
        `);
      }

    case 'kurabiye':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#dd6b20" stroke="#c05621" stroke-width="2"/>
          <circle cx="32" cy="38" r="4.5" fill="#2d3748"/>
          <circle cx="55" cy="32" r="4" fill="#2d3748"/>
          <circle cx="65" cy="52" r="4.5" fill="#2d3748"/>
          <circle cx="42" cy="58" r="5" fill="#2d3748"/>
          <circle cx="55" cy="68" r="4" fill="#2d3748"/>
          <circle cx="30" cy="62" r="3.5" fill="#2d3748"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 10 50 A 40 40 0 0 0 90 50 Z" fill="#dd6b20" stroke="#c05621" stroke-width="2"/>
          <circle cx="32" cy="62" r="4.5" fill="#2d3748"/>
          <circle cx="50" cy="70" r="5" fill="#2d3748"/>
          <circle cx="68" cy="62" r="4.5" fill="#2d3748"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#dd6b20"/>
          <circle cx="42" cy="60" r="4.5" fill="#2d3748"/>
          <circle cx="58" cy="68" r="4" fill="#2d3748"/>
        `);
      }

    case 'donut':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="50" r="40" fill="#dd6b20" stroke="#c05621" stroke-width="2"/>
          <circle cx="50" cy="50" r="34" fill="#ed64a6"/>
          <circle cx="50" cy="50" r="14" fill="#1a202c"/>
          <rect x="30" y="30" width="6" height="2" fill="#ffffff" rx="1" transform="rotate(20 30 30)"/>
          <rect x="62" y="32" width="6" height="2" fill="#f6ad55" rx="1" transform="rotate(-30 62 32)"/>
          <rect x="32" y="65" width="6" height="2" fill="#63b3ed" rx="1" transform="rotate(45 32 65)"/>
          <rect x="65" y="62" width="6" height="2" fill="#68d391" rx="1" transform="rotate(-15 65 62)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 10 50 A 40 40 0 0 0 90 50 L 64 50 A 14 14 0 0 1 36 50 Z" fill="#ed64a6" stroke="#c05621" stroke-width="2"/>
          <rect x="28" y="62" width="6" height="2" fill="#ffffff" rx="1" transform="rotate(20 28 62)"/>
          <rect x="50" y="72" width="6" height="2" fill="#f6ad55" rx="1" transform="rotate(-30 50 72)"/>
          <rect x="70" y="62" width="6" height="2" fill="#68d391" rx="1" transform="rotate(-15 70 62)"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 L 20 50 A 30 30 0 0 1 50 80 Z" fill="#ed64a6"/>
          <rect x="42" y="62" width="6" height="2" fill="#ffffff" rx="1" transform="rotate(20 42 62)"/>
          <rect x="62" y="70" width="6" height="2" fill="#68d391" rx="1" transform="rotate(-15 62 70)"/>
        `);
      }

    case 'waffle':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="50" r="40" fill="#d69e2e" stroke="#b7791f" stroke-width="3"/>
          <path d="M 25 25 H 75 M 25 38 H 75 M 25 50 H 75 M 25 62 H 75 M 25 75 H 75" stroke="#b7791f" stroke-width="2"/>
          <path d="M 25 25 V 75 M 38 25 V 75 M 50 25 V 75 M 62 25 V 75 M 75 25 V 75" stroke="#b7791f" stroke-width="2"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 10 50 A 40 40 0 0 0 90 50 Z" fill="#d69e2e" stroke="#b7791f" stroke-width="2"/>
          <path d="M 20 62 H 80 M 25 75 H 75" stroke="#b7791f" stroke-width="2"/>
          <path d="M 32 50 V 78 M 50 50 V 90 M 68 50 V 78" stroke="#b7791f" stroke-width="2"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#d69e2e"/>
          <path d="M 20 62 H 72 M 20 42 H 58" stroke="#b7791f" stroke-width="2"/>
          <path d="M 38 80 V 28 M 58 80 V 42" stroke="#b7791f" stroke-width="2"/>
        `);
      }

    case 'domates':
      if (durum === 'bütün') {
        return wrap(`
          <circle cx="50" cy="52" r="38" fill="#e53e3e" stroke="#9b1c1c" stroke-width="2"/>
          <path d="M 50 14 L 46 22 L 36 16 L 42 24 L 32 28 L 44 28 L 50 14 Z" fill="#38a169"/>
          <path d="M 50 14 L 54 22 L 64 16 L 58 24 L 68 28 L 56 28 L 50 14 Z" fill="#38a169"/>
          <ellipse cx="34" cy="38" rx="4" ry="10" fill="#ffffff" opacity="0.35" transform="rotate(-20 34 38)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <circle cx="50" cy="50" r="38" fill="#c53030" stroke="#9b1c1c" stroke-width="2"/>
          <circle cx="50" cy="50" r="33" fill="#e53e3e"/>
          <circle cx="36" cy="42" r="8" fill="#9b1c1c"/>
          <circle cx="64" cy="42" r="8" fill="#9b1c1c"/>
          <circle cx="50" cy="65" r="9" fill="#9b1c1c"/>
          <circle cx="36" cy="42" r="1.5" fill="#ecc94b"/>
          <circle cx="64" cy="42" r="1.5" fill="#ecc94b"/>
          <circle cx="50" cy="65" r="1.5" fill="#ecc94b"/>
        `);
      } else {
        return wrap(`
          <path d="M 20 80 L 80 80 A 60 60 0 0 0 20 20 Z" fill="#c53030"/>
          <path d="M 25 75 L 75 75 A 50 50 0 0 0 25 25 Z" fill="#e53e3e"/>
          <circle cx="45" cy="58" r="7" fill="#9b1c1c"/>
          <circle cx="45" cy="58" r="1.5" fill="#ecc94b"/>
        `);
      }

    case 'biber':
    default:
      if (durum === 'bütün') {
        return wrap(`
          <path d="M 30 25 C 20 30, 20 75, 32 85 C 40 90, 48 82, 50 82 C 52 82, 60 90, 68 85 C 80 75, 80 30, 70 25 C 60 20, 40 20, 30 25 Z" fill="#e53e3e" stroke="#9b1c1c" stroke-width="2"/>
          <path d="M 50 22 L 50 10 C 50 8, 58 6, 56 12 Z" stroke="#2f855a" stroke-width="4" fill="none"/>
          <ellipse cx="36" cy="42" rx="4" ry="12" fill="#ffffff" opacity="0.3" transform="rotate(-15 36 42)"/>
        `);
      } else if (durum === 'yarım') {
        return wrap(`
          <path d="M 50 20 C 25 20, 20 50, 22 84 L 50 84 Z" fill="#e53e3e" stroke="#9b1c1c" stroke-width="2"/>
          <path d="M 50 23 L 50 82 C 28 82, 28 50, 46 23 Z" fill="#feb2b2"/>
          <circle cx="42" cy="45" r="4" fill="#ffffff"/>
          <circle cx="42" cy="45" r="1.5" fill="#d69e2e"/>
        `);
      } else {
        return wrap(`
          <path d="M 50 25 C 38 32, 28 55, 30 80 L 50 80 Z" fill="#e53e3e" stroke="#9b1c1c" stroke-width="2"/>
          <path d="M 50 28 L 50 78 L 34 78 C 32 58, 40 36, 50 28 Z" fill="#feb2b2"/>
        `);
      }
  }
}

function rastgeleSec<T>(dizi: T[], adet: number): T[] {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya.slice(0, adet);
}

const RITMIK_KARE_RENKLERI = [
  { emoji: '🟥', ad: 'kırmızı kare', bgClass: 'from-rose-500 via-red-500 to-rose-600 border-rose-200' },
  { emoji: '🟦', ad: 'mavi kare', bgClass: 'from-blue-500 via-indigo-500 to-sky-600 border-blue-200' },
  { emoji: '🟩', ad: 'yeşil kare', bgClass: 'from-emerald-500 via-green-500 to-teal-600 border-emerald-200' },
  { emoji: '🟧', ad: 'turuncu kare', bgClass: 'from-amber-500 via-orange-500 to-amber-600 border-amber-200' },
  { emoji: '🟪', ad: 'mor kare', bgClass: 'from-purple-500 via-fuchsia-500 to-violet-600 border-purple-200' },
];

function ritmikIleriUret(adim: number, ustSinir: number): QuestionData {
  const maxBaslangicKati = Math.max(Math.floor((ustSinir - adim * 4) / adim), 1);
  const kat = Math.floor(Math.random() * maxBaslangicKati) + 1;
  const baslangic = kat * adim;
  const dizi = [baslangic, baslangic + adim, baslangic + adim * 2, baslangic + adim * 3, baslangic + adim * 4];
  const boslukIndex = Math.floor(Math.random() * 3) + 1;
  const dogruCevap = dizi[boslukIndex];
  
  const secilenKare = RITMIK_KARE_RENKLERI[Math.floor(Math.random() * RITMIK_KARE_RENKLERI.length)];
  const gosterilecek = [...dizi];
  (gosterilecek as (number | string)[])[boslukIndex] = secilenKare.emoji;

  const sequenceHTML = dizi.map((val, idx) => {
    if (idx === boslukIndex) {
      return `<div class="w-6 h-6 xs:w-7 xs:h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 rounded-lg sm:rounded-xl bg-gradient-to-tr ${secilenKare.bgClass} border text-white font-black flex items-center justify-center shadow-md animate-pulse text-xs xs:text-sm sm:text-lg ring-2 ring-white/30 shrink-0">${secilenKare.emoji}</div>`;
    }
    return `<div class="px-1 py-0.5 xs:px-1.5 xs:py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-gradient-to-b from-blue-600/90 via-indigo-700/90 to-slate-800/90 border border-blue-300/80 text-white font-black text-[11px] xs:text-xs sm:text-sm md:text-base shadow-sm shrink-0 min-w-[22px] xs:min-w-[26px] sm:min-w-[32px] text-center">${val}</div>`;
  }).join('<span class="text-amber-300 font-extrabold text-[9px] xs:text-[11px] sm:text-xs md:text-sm mx-0.5 shrink-0">-</span>');

  const soruHTML = `<div class="flex flex-col items-center justify-center w-full h-full my-auto gap-1.5 sm:gap-2.5 py-0.5">
    <div class="text-sm xs:text-base sm:text-lg md:text-xl font-black text-white text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] px-1.5 leading-snug sm:leading-normal">
      Aşağıdaki ritmik sayma zincirinde <span class="text-amber-300 underline decoration-amber-400 font-extrabold">${secilenKare.ad}</span> yerine hangi sayı gelmelidir?
    </div>
    <div class="flex items-center justify-center gap-0.5 xs:gap-1 sm:gap-1.5 flex-nowrap max-w-full px-0.5">
      ${sequenceHTML}
    </div>
  </div>`;

  return {
    question: `Aşağıdaki ritmik sayma zincirinde ${secilenKare.ad} (${secilenKare.emoji}) yerine hangi sayı gelmelidir?\n\n ${gosterilecek.join(" - ")}`,
    questionHTML: soruHTML,
    correct: dogruCevap,
    wrong: benzersizYanlislar(dogruCevap, [dogruCevap + adim, dogruCevap - adim, dogruCevap + 1, dogruCevap - 1, dogruCevap + adim * 2], 1),
    isLong: true
  };
}

function ritmikGeriUret(adim: number): QuestionData {
  const minBaslangic = adim * 4 + adim;
  const baslangicKati = Math.floor(Math.random() * Math.floor((100 - minBaslangic) / adim + 1)) + Math.ceil(minBaslangic / adim);
  const baslangic = Math.min(baslangicKati * adim, 100);
  const dizi = [baslangic, baslangic - adim, baslangic - adim * 2, baslangic - adim * 3, baslangic - adim * 4];
  const boslukIndex = Math.floor(Math.random() * 3) + 1;
  const dogruCevap = dizi[boslukIndex];

  const secilenKare = RITMIK_KARE_RENKLERI[Math.floor(Math.random() * RITMIK_KARE_RENKLERI.length)];
  const gosterilecek = [...dizi];
  (gosterilecek as (number | string)[])[boslukIndex] = secilenKare.emoji;

  const sequenceHTML = dizi.map((val, idx) => {
    if (idx === boslukIndex) {
      return `<div class="w-6 h-6 xs:w-7 xs:h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 rounded-lg sm:rounded-xl bg-gradient-to-tr ${secilenKare.bgClass} border text-white font-black flex items-center justify-center shadow-md animate-pulse text-xs xs:text-sm sm:text-lg ring-2 ring-white/30 shrink-0">${secilenKare.emoji}</div>`;
    }
    return `<div class="px-1 py-0.5 xs:px-1.5 xs:py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-gradient-to-b from-blue-600/90 via-indigo-700/90 to-slate-800/90 border border-blue-300/80 text-white font-black text-[11px] xs:text-xs sm:text-sm md:text-base shadow-sm shrink-0 min-w-[22px] xs:min-w-[26px] sm:min-w-[32px] text-center">${val}</div>`;
  }).join('<span class="text-amber-300 font-extrabold text-[9px] xs:text-[11px] sm:text-xs md:text-sm mx-0.5 shrink-0">-</span>');

  const soruHTML = `<div class="flex flex-col items-center justify-center w-full h-full my-auto gap-1.5 sm:gap-2.5 py-0.5">
    <div class="text-sm xs:text-base sm:text-lg md:text-xl font-black text-white text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] px-1.5 leading-snug sm:leading-normal">
      Aşağıdaki geriye ritmik sayma zincirinde <span class="text-amber-300 underline decoration-amber-400 font-extrabold">${secilenKare.ad}</span> yerine hangi sayı gelmelidir?
    </div>
    <div class="flex items-center justify-center gap-0.5 xs:gap-1 sm:gap-1.5 flex-nowrap max-w-full px-0.5">
      ${sequenceHTML}
    </div>
  </div>`;

  return {
    question: `Aşağıdaki geriye ritmik sayma zincirinde ${secilenKare.ad} (${secilenKare.emoji}) yerine hangi sayı gelmelidir?\n\n ${gosterilecek.join(" - ")}`,
    questionHTML: soruHTML,
    correct: dogruCevap,
    wrong: benzersizYanlislar(dogruCevap, [dogruCevap + adim, dogruCevap - adim, dogruCevap - 1, dogruCevap + 1, dogruCevap - adim * 2], 0),
    isLong: true
  };
}

function toplamaUret(minToplam: number, maxToplam: number, eldeli: boolean) {
  let s1 = 0, s2 = 0, correct = 0, deneme = 0;
  do {
    s1 = Math.floor(Math.random() * 80) + 10;
    s2 = Math.floor(Math.random() * 80) + 10;
    correct = s1 + s2;
    deneme++;
  } while (deneme < 1500 && (
    correct < minToplam || correct > maxToplam ||
    (eldeli ? ((s1 % 10 + s2 % 10) < 10) : ((s1 % 10 + s2 % 10) >= 10))
  ));
  return { s1, s2, correct };
}

function cikarmaUret(minEksilen: number, maxEksilen: number, onlukBoz: boolean) {
  let s1 = 0, s2 = 0, correct = 0, deneme = 0;
  do {
    s1 = Math.floor(Math.random() * (maxEksilen - minEksilen + 1)) + minEksilen;
    s2 = Math.floor(Math.random() * 40) + 10;
    correct = s1 - s2;
    deneme++;
  } while (deneme < 1500 && (
    correct <= 0 ||
    (onlukBoz ? ((s1 % 10) >= (s2 % 10)) : ((s1 % 10) < (s2 % 10)))
  ));
  return { s1, s2, correct };
}

function ritmikIleri1Uret(): QuestionData {
  const baslangic = Math.floor(Math.random() * 46) + 1; // 1..46 (en fazla 50)
  const dizi = [baslangic, baslangic + 1, baslangic + 2, baslangic + 3, baslangic + 4];
  const boslukIndex = Math.floor(Math.random() * 3) + 1;
  const dogruCevap = dizi[boslukIndex];

  const secilenKare = RITMIK_KARE_RENKLERI[Math.floor(Math.random() * RITMIK_KARE_RENKLERI.length)];
  const gosterilecek = [...dizi];
  (gosterilecek as (number | string)[])[boslukIndex] = secilenKare.emoji;

  const sequenceHTML = dizi.map((val, idx) => {
    if (idx === boslukIndex) {
      return `<div class="w-6 h-6 xs:w-7 xs:h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 rounded-lg sm:rounded-xl bg-gradient-to-tr ${secilenKare.bgClass} border text-white font-black flex items-center justify-center shadow-md animate-pulse text-xs xs:text-sm sm:text-lg ring-2 ring-white/30 shrink-0">${secilenKare.emoji}</div>`;
    }
    return `<div class="px-1 py-0.5 xs:px-1.5 xs:py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-gradient-to-b from-blue-600/90 via-indigo-700/90 to-slate-800/90 border border-blue-300/80 text-white font-black text-[11px] xs:text-xs sm:text-sm md:text-base shadow-sm shrink-0 min-w-[22px] xs:min-w-[26px] sm:min-w-[32px] text-center">${val}</div>`;
  }).join('<span class="text-amber-300 font-extrabold text-[9px] xs:text-[11px] sm:text-xs md:text-sm mx-0.5 shrink-0">-</span>');

  const soruHTML = `<div class="flex flex-col items-center justify-center w-full h-full my-auto gap-1.5 sm:gap-2.5 py-0.5">
    <div class="text-sm xs:text-base sm:text-lg md:text-xl font-black text-white text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] px-1.5 leading-snug sm:leading-normal">
      Aşağıdaki ritmik sayma zincirinde <span class="text-amber-300 underline decoration-amber-400 font-extrabold">${secilenKare.ad}</span> yerine hangi sayı gelmelidir?
    </div>
    <div class="flex items-center justify-center gap-0.5 xs:gap-1 sm:gap-1.5 flex-nowrap max-w-full px-0.5">
      ${sequenceHTML}
    </div>
  </div>`;

  return {
    question: `Aşağıdaki ritmik sayma zincirinde ${secilenKare.ad} (${secilenKare.emoji}) yerine hangi sayı gelmelidir?\n\n ${gosterilecek.join(" - ")}`,
    questionHTML: soruHTML,
    correct: dogruCevap,
    wrong: benzersizYanlislar(dogruCevap, [dogruCevap + 1, dogruCevap - 1, dogruCevap + 2, dogruCevap - 2], 1),
    isLong: true
  };
}

function ritmikGeri1Uret(): QuestionData {
  const baslangic = Math.floor(Math.random() * 16) + 5; // 5..20 (20'den geriye 1'erli)
  const dizi = [baslangic, baslangic - 1, baslangic - 2, baslangic - 3, baslangic - 4];
  const boslukIndex = Math.floor(Math.random() * 3) + 1;
  const dogruCevap = dizi[boslukIndex];

  const secilenKare = RITMIK_KARE_RENKLERI[Math.floor(Math.random() * RITMIK_KARE_RENKLERI.length)];
  const gosterilecek = [...dizi];
  (gosterilecek as (number | string)[])[boslukIndex] = secilenKare.emoji;

  const sequenceHTML = dizi.map((val, idx) => {
    if (idx === boslukIndex) {
      return `<div class="w-6 h-6 xs:w-7 xs:h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 rounded-lg sm:rounded-xl bg-gradient-to-tr ${secilenKare.bgClass} border text-white font-black flex items-center justify-center shadow-md animate-pulse text-xs xs:text-sm sm:text-lg ring-2 ring-white/30 shrink-0">${secilenKare.emoji}</div>`;
    }
    return `<div class="px-1 py-0.5 xs:px-1.5 xs:py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-gradient-to-b from-blue-600/90 via-indigo-700/90 to-slate-800/90 border border-blue-300/80 text-white font-black text-[11px] xs:text-xs sm:text-sm md:text-base shadow-sm shrink-0 min-w-[22px] xs:min-w-[26px] sm:min-w-[32px] text-center">${val}</div>`;
  }).join('<span class="text-amber-300 font-extrabold text-[9px] xs:text-[11px] sm:text-xs md:text-sm mx-0.5 shrink-0">-</span>');

  const soruHTML = `<div class="flex flex-col items-center justify-center w-full h-full my-auto gap-1.5 sm:gap-2.5 py-0.5">
    <div class="text-sm xs:text-base sm:text-lg md:text-xl font-black text-white text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] px-1.5 leading-snug sm:leading-normal">
      Aşağıdaki geriye ritmik sayma zincirinde <span class="text-amber-300 underline decoration-amber-400 font-extrabold">${secilenKare.ad}</span> yerine hangi sayı gelmelidir?
    </div>
    <div class="flex items-center justify-center gap-0.5 xs:gap-1 sm:gap-1.5 flex-nowrap max-w-full px-0.5">
      ${sequenceHTML}
    </div>
  </div>`;

  return {
    question: `Aşağıdaki geriye ritmik sayma zincirinde ${secilenKare.ad} (${secilenKare.emoji}) yerine hangi sayı gelmelidir?\n\n ${gosterilecek.join(" - ")}`,
    questionHTML: soruHTML,
    correct: dogruCevap,
    wrong: benzersizYanlislar(dogruCevap, [dogruCevap + 1, dogruCevap - 1, dogruCevap + 2, dogruCevap - 2], 0),
    isLong: true
  };
}

const CATEGORY_MAP = [
  {
    id: 'geometri',
    name: "1. Nesnelerin Geometrisi",
    shortName: "Geometri",
    icon: "/MENUIKON/grid_icon_39.webp",
    keys: ["uzamsal_iliskiler", "es_nesneler", "geometrik_sekil_cisim", "geometri_tahtasi", "yuz_ayrit_kose", "geometrik_oruntu", "uzamsal_iliskiler_simetri", "standart_olmayan_sivi_olcme_video", "sivi_olcme", "sivi_tahmin_akvaryum", "tartma_olcme"]
  },
  {
    id: 'sayilar',
    name: "2. Sayılar ve Nicelikler",
    shortName: "Sayılar",
    icon: "/MENUIKON/grid_icon_09.webp",
    keys: [
      "nesne_sayisi", "sayi_basketi", "sira_sayilari", "cok_az_esit", "sayi_basamak_degeri", "onluk_birlik", "deste_duzine", "kesirler",
      "ritmik_balon_3", "ritmik_balon_4", "ritmik_balon_5", "ritmik_balon_6",
      "ritmik_ileri_1", "ritmik_ileri_2", "ritmik_ileri_3", "ritmik_ileri_4", "ritmik_ileri_5", "ritmik_ileri_10",
      "ritmik_geri_1", "ritmik_geri_2", "ritmik_geri_10",
      "sayi_karsilastirma", "paralarimiz", "zaman_olcme",
      "saat_tam", "saat_yarim", "saat_ceyrek_gece", "saat_ceyrek_kala", "uzunluk_olcme", "tartma", "sayi_sekil_oruntusu"
    ]
  },
  {
    id: 'islemler',
    name: "3. İşlemlerden Cebirsel Düşünmeye",
    shortName: "İşlemler ve Cebir",
    icon: "/MENUIKON/grid_icon_22.webp",
    keys: [
      "tek_islem_toplama_problemleri", "iki_islem_toplama_problemleri",
      "toplama_eldesiz_50", "toplama_eldeli_50", "eldeli_toplama_gorsel", "verilmeyen_toplanani_bul",
      "tek_islem_cikarma_problemleri", "iki_islem_cikarma_problemleri", "toplama_cikarma_problemleri",
      "cikarma_onluksuz_50", "cikarma_onluklu_50", "onluk_bozmali_cikarma_gorsel",
      "zihinden_toplama", "zihinden_cikarma",
      "ardisik_toplama", "ritmik_carpim", "esit_paylastirma", "ardisik_cikarma", "kalansiz_bolme"
    ]
  },
  {
    id: 'olcme',
    name: "4. Veri İşleme & Ölçme",
    shortName: "Veri ve Ölçme",
    icon: "/MENUIKON/grid_icon_14.webp",
    keys: ["veri_grafik", "takvim_olcme"]
  },
  {
    id: 'diger_oyunlar',
    name: "5. Diğer Oyunlar",
    shortName: "Diğer Oyunlar",
    icon: "/MENUIKON/grid_icon_17.webp",
    keys: [
      "halat_toplama_1", "halat_cikarma_1",
      "halat_toplama_2", "halat_cikarma_2", "halat_carpma_2", "halat_bolme_2",
      "halat_toplama_3", "halat_cikarma_3", "halat_carpma_3", "halat_bolme_3",
      "halat_toplama_4", "halat_cikarma_4", "halat_carpma_4", "halat_bolme_4",
      "sureli_toplama_cikarma", "sureli_on_tamamlama", "sureli_carpma_bolme",
      "sureli_carpma_3", "sureli_bolme_3", "sureli_carpma_4", "sureli_bolme_4",
      "aynisini_bul",
      "balon_patlatma_mat",
      "matematik_hafiza",
      "hizli_islem_carki",
      "sayi_dedektifi",
      "ritim_labirent",
      "geometri_eslestirme"
    ]
  },
  // 3. Sınıf Müfredatı 4 Ana Tema
  {
    id: 'g3_tema1',
    name: "1. Sayılar ve Nicelikler (1)",
    shortName: "Sayılar (1)",
    icon: "/MENUIKON/grid_icon_21.webp",
    keys: [
      "g3_uc_basamakli_okuma_yazma",
      "g3_sayi_cozumleme",
      "g3_sayi_siralama_karsilastirma",
      "g3_en_yakin_onluga_yuvarlama_100",
      "g3_en_yakin_onluga_yuvarlama",
      "g3_onluk_yuvarlama_oyunu",
      "g3_en_yakin_yuzluge_yuvarlama",
      "g3_yuzluk_yuvarlama_oyunu",
      "g3_ritmik_6",
      "g3_ritmik_7",
      "g3_ritmik_8",
      "g3_ritmik_9",
      "g3_ritmik_10",
      "g3_ritmik_100",
      "g3_tek_cift_20ye_kadar_islemler",
      "g3_tek_cift_sayilar",
      "g3_sayi_sekil_oruntuleri",
      "g3_nesne_tahmin_karsilastirma"
    ]
  },
  {
    id: 'g3_tema2',
    name: "2. Sayılar ve Nicelikler (2)",
    shortName: "Sayılar (2)",
    icon: "/MENUIKON/grid_icon_11.webp",
    keys: [
      "g3_birim_kesirler",
      "g3_pay_payda_modelleme",
      "g3_payda_10_100_kesir",
      "g3_zaman_olcme",
      "g3_uzunluk_kutle_sivi",
      "g3_paralarimiz_lira_kurus"
    ]
  },
  {
    id: 'g3_tema3',
    name: "3. İşlemlerden Cebirsel Düşünmeye",
    shortName: "İşlemler ve Cebir",
    icon: "/MENUIKON/grid_icon_04.webp",
    keys: [
      "g3_zihinden_toplama_cikarma_tahmin",
      "g3_toplama_cikarma_problemleri",
      "g3_carpma_bolme_pratik",
      "g3_verilmeyen_ogeyi_bulma"
    ]
  },
  {
    id: 'g3_tema4',
    name: "4. Nesnelerin Geometrisi ve Ölçme",
    shortName: "Geometri ve Ölçme",
    icon: "/MENUIKON/grid_icon_39.webp",
    keys: [
      "g3_geometrik_cisimler_ozellikleri",
      "g3_temel_geometri_kavramlari",
      "g3_cevre_ve_olculebilir_nitelikler"
    ]
  },

  // 4. Sınıf Müfredatı 4 Ana Tema
  {
    id: 'g4_tema1',
    name: "1. Sayılar ve Nicelikler (1)",
    shortName: "Sayılar (1)",
    icon: "/MENUIKON/grid_icon_21.webp",
    keys: [
      "g4_sayi_okuma_yazma",
      "g4_basamak_ve_cozumleme",
      "g4_sayi_siralama",
      "g4_en_yakin_onluk_yuzluk",
      "g4_onluk_yuvarlama_oyunu",
      "g4_yuzluk_yuvarlama_oyunu",
      "g4_ritmik_yuzer_biner",
      "g4_sayi_sekil_oruntuleri"
    ]
  },
  {
    id: 'g4_tema2',
    name: "2. Sayılar ve Nicelikler (2)",
    shortName: "Sayılar (2)",
    icon: "/MENUIKON/grid_icon_11.webp",
    keys: [
      "g4_kesir_cesitleri_modelleme",
      "g4_birim_kesirler_karsilastirma",
      "g4_paydalari_esit_kesir_islemleri",
      "g4_uzunluk_olculeri_donusum",
      "g4_kutle_olculeri_ton_kg_g"
    ]
  },
  {
    id: 'g4_tema3',
    name: "3. İşlemlerden Cebirsel Düşünmeye",
    shortName: "İşlemler ve Cebir",
    icon: "/MENUIKON/grid_icon_04.webp",
    keys: [
      "g4_dort_islem_toplama_cikarma",
      "g4_carpma_islemi_3basamakli",
      "g4_kisa_yoldan_carpma_5",
      "g4_kisa_yoldan_carpma_50",
      "g4_kisa_yoldan_carpma_25",
      "g4_bolme_islemi_4basamakli",
      "g4_zihinden_carpma_bolme_10_100_1000",
      "g4_esitlik_ve_verilmeyen_deger"
    ]
  },
  {
    id: 'g4_tema4',
    name: "4. Geometri, Veri ve Olasılık",
    shortName: "Geometri ve Veri",
    icon: "/MENUIKON/grid_icon_39.webp",
    keys: [
      "g4_geometrik_cisimler",
      "g4_cevre_uzunlugu",
      "g4_alan_tahmini_ve_birim_kare",
      "g4_dogru_isin_dogru_parcasi_acilar",
      "g4_simetri_dogrulari",
      "g4_sutun_grafigi_ve_tablolar",
      "g4_olaylarin_olasiligi"
    ]
  },
  {
    id: 'g3_fen_sosyal',
    name: '6. Fen, Sosyal & Türkçe Atölyesi',
    icon: '🔬',
    keys: ['elektrik_devresi', 'miknatis_madde', 'turkiye_yonler', 'deprem_cantasi', 'es_zit_eslestir', 'hizli_okuma']
  },
  {
    id: 'g4_fen_sosyal',
    name: '6. Fen, Sosyal & Türkçe Atölyesi',
    icon: '🔬',
    keys: ['elektrik_devresi', 'miknatis_madde', 'turkiye_yonler', 'deprem_cantasi', 'es_zit_eslestir', 'hizli_okuma']
  }
];

const getTopicIconVisual = (key: string) => {
  if (key.includes('geometrik_sekil_cisim') || key.includes('yuz_ayrit')) {
    return { emoji: '📐', bg: 'bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500' };
  }
  if (key.includes('oruntu')) {
    return { emoji: '🔷', bg: 'bg-gradient-to-br from-cyan-400 via-sky-400 to-blue-500' };
  }
  if (key.includes('simetri')) {
    return { emoji: '🪞', bg: 'bg-gradient-to-br from-pink-400 via-fuchsia-400 to-purple-500' };
  }
  if (key.includes('sivi')) {
    return { emoji: '🧪', bg: 'bg-gradient-to-br from-teal-300 via-emerald-400 to-cyan-500' };
  }
  if (key.includes('tartma')) {
    return { emoji: '⚖️', bg: 'bg-gradient-to-br from-purple-400 via-indigo-500 to-blue-500' };
  }
  if (key.includes('ritmik')) {
    return { emoji: '🔢', bg: 'bg-gradient-to-br from-emerald-400 via-teal-400 to-green-500' };
  }
  if (key.includes('saat') || key.includes('zaman')) {
    return { emoji: '⏰', bg: 'bg-gradient-to-br from-sky-400 via-cyan-400 to-blue-500' };
  }
  if (key.includes('para')) {
    return { emoji: '🪙', bg: 'bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500' };
  }
  if (key.includes('kesir')) {
    return { emoji: '🍕', bg: 'bg-gradient-to-br from-rose-400 via-red-400 to-amber-400' };
  }
  if (key.includes('toplama')) {
    return { emoji: '➕', bg: 'bg-gradient-to-br from-green-400 via-emerald-400 to-teal-500' };
  }
  if (key.includes('cikarma')) {
    return { emoji: '➖', bg: 'bg-gradient-to-br from-rose-400 via-pink-400 to-red-500' };
  }
  if (key.includes('carp') || key.includes('bol') || key.includes('paylas')) {
    return { emoji: '✖️', bg: 'bg-gradient-to-br from-violet-400 via-purple-500 to-indigo-600' };
  }
  if (key.includes('veri') || key.includes('grafik')) {
    return { emoji: '📊', bg: 'bg-gradient-to-br from-orange-400 via-amber-400 to-yellow-400' };
  }
  if (key.includes('uzunluk')) {
    return { emoji: '📏', bg: 'bg-gradient-to-br from-yellow-300 via-lime-400 to-emerald-400' };
  }
  if (key.includes('basamak') || key.includes('deste') || key.includes('nesne')) {
    return { emoji: '🔢', bg: 'bg-gradient-to-br from-teal-400 via-cyan-400 to-blue-500' };
  }
  return { emoji: '⭐', bg: 'bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-400' };
};

const getTopicEmoji = (key: string) => getTopicIconVisual(key).emoji;

const getCategoryIdForTopic = (topicKey: string): string => {
  if (topicKey.startsWith('halat_') || topicKey.startsWith('sureli_')) {
    return 'diger_oyunlar';
  }
  for (const cat of CATEGORY_MAP) {
    if (cat.keys.includes(topicKey)) {
      return cat.id;
    }
  }
  return 'diger_oyunlar';
};

const getGradeIconForTopic = (topicKey: string, currentGrade: number | null): string => {
  if (topicKey.startsWith('ing_') || topicKey === 'other_ingilizce') return '/icon_6.webp';
  if (
    topicKey.startsWith('other_') ||
    topicKey === 'balon_patlatma_mat' ||
    topicKey === 'matematik_hafiza' ||
    topicKey === 'hizli_islem_carki' ||
    topicKey === 'sayi_dedektifi' ||
    topicKey === 'ritim_labirent' ||
    topicKey === 'geometri_eslestirme'
  ) {
    return '/icon_5.webp';
  }
  if (topicKey.startsWith('g4_') || topicKey.endsWith('_4')) return '/icon_4.webp';
  if (topicKey.startsWith('g3_') || topicKey.endsWith('_3')) return '/icon_3.webp';
  if (topicKey.endsWith('_1')) return '/icon_1.webp';
  if (topicKey.endsWith('_2')) return '/icon_2.webp';
  if (currentGrade === 1) return '/icon_1.webp';
  if (currentGrade === 3) return '/icon_3.webp';
  if (currentGrade === 4) return '/icon_4.webp';
  return '/icon_2.webp';
};

export const TOPIC_3D_ICONS: Record<string, string> = {
  // 1. NESNELERİN GEOMETRİSİ (1. ve 2. Sınıf)
  uzamsal_iliskiler: '/MENUIKON/grid_icon_29.webp',
  es_nesneler: '/MENUIKON/grid_icon_27.webp',
  geometrik_sekil_cisim: '/MENUIKON/grid_icon_39.webp',
  geometri_tahtasi: '/MENUIKON/grid_icon_10.webp',
  cisimler_acilimi: '/MENUIKON/grid_icon_10.webp',
  yuz_ayrit_kose: '/MENUIKON/grid_icon_16.webp',
  geometrik_oruntu: '/MENUIKON/grid_icon_19.webp',
  uzamsal_iliskiler_simetri: '/MENUIKON/grid_icon_07.webp',
  standart_olmayan_sivi_olcme_video: '/MENUIKON/grid_icon_37.webp',
  sivi_olcme: '/MENUIKON/grid_icon_37.webp',
  sivi_tahmin_akvaryum: '/MENUIKON/grid_icon_37.webp',
  tartma_olcme: '/MENUIKON/grid_icon_40.webp',

  // 2. SAYILAR VE NİCELİKLER (1. ve 2. Sınıf)
  nesne_sayisi: '/MENUIKON/grid_icon_18.webp',
  sayi_basketi: '/MENUIKON/grid_icon_30.webp',
  sira_sayilari: '/MENUIKON/grid_icon_24.webp',
  cok_az_esit: '/MENUIKON/grid_icon_07.webp',
  sayi_basamak_degeri: '/MENUIKON/grid_icon_21.webp',
  onluk_birlik: '/MENUIKON/grid_icon_21.webp',
  deste_duzine: '/MENUIKON/grid_icon_27.webp',
  kesirler: '/MENUIKON/grid_icon_11.webp',
  sayi_karsilastirma: '/MENUIKON/grid_icon_07.webp',
  paralarimiz: '/MENUIKON/grid_icon_13.webp',
  zaman_olcme: '/MENUIKON/grid_icon_12.webp',
  uzunluk_olcme: '/MENUIKON/grid_icon_34.webp',
  tartma: '/MENUIKON/grid_icon_40.webp',
  takvim_olcme: '/MENUIKON/grid_icon_32.webp',
  sayi_sekil_oruntusu: '/MENUIKON/grid_icon_19.webp',
  en_yakin_onluk: '/MENUIKON/grid_icon_09.webp',
  en_yakin_onluk_oyunu: '/MENUIKON/grid_icon_20.webp',

  // 2 Kişilik Ritmik Balon Patlatma Düellosu (2. Sınıf)
  ritmik_balon_3: '/MENUIKON/grid_icon_03.webp',
  ritmik_balon_4: '/MENUIKON/grid_icon_14.webp',
  ritmik_balon_5: '/MENUIKON/grid_icon_05.webp',
  ritmik_balon_6: '/MENUIKON/grid_icon_16.webp',
  ritmik_balon_7: '/MENUIKON/grid_icon_05.webp',
  ritmik_balon_8: '/MENUIKON/grid_icon_16.webp',
  ritmik_balon_9: '/MENUIKON/grid_icon_38.webp',

  // Ritmik Saymalar (1. ve 2. Sınıf)
  ritmik_ileri_1: '/MENUIKON/grid_icon_09.webp',
  ritmik_ileri_2: '/MENUIKON/grid_icon_23.webp',
  ritmik_ileri_3: '/MENUIKON/grid_icon_03.webp',
  ritmik_ileri_4: '/MENUIKON/grid_icon_14.webp',
  ritmik_ileri_5: '/MENUIKON/grid_icon_05.webp',
  ritmik_ileri_10: '/MENUIKON/grid_icon_25.webp',
  ritmik_geri_1: '/MENUIKON/grid_icon_28.webp',
  ritmik_geri_2: '/MENUIKON/grid_icon_17.webp',
  ritmik_geri_10: '/MENUIKON/grid_icon_20.webp',

  // Saati Okuma (2. Sınıf)
  saat_tam: '/MENUIKON/grid_icon_16.webp',
  saat_yarim: '/MENUIKON/grid_icon_29.webp',
  saat_ceyrek_gece: '/MENUIKON/grid_icon_38.webp',
  saat_ceyrek_kala: '/MENUIKON/grid_icon_35.webp',

  // 3. İŞLEMLER VE CEBİR - TOPLAMA (1. ve 2. Sınıf)
  toplama_20_ici: '/MENUIKON/grid_icon_08.webp',
  toplama_onluk: '/MENUIKON/grid_icon_24.webp',
  verilmeyen_toplanan: '/MENUIKON/grid_icon_26.webp',
  toplama_eldesiz_50: '/MENUIKON/grid_icon_08.webp',
  toplama_eldeli_50: '/MENUIKON/grid_icon_24.webp',
  eldeli_toplama_gorsel: '/MENUIKON/grid_icon_21.webp',
  verilmeyen_toplanani_bul: '/MENUIKON/grid_icon_26.webp',
  zihinden_toplama: '/MENUIKON/grid_icon_05.webp',
  tek_islem_toplama_problemleri: '/MENUIKON/grid_icon_14.webp',
  iki_islem_toplama_problemleri: '/MENUIKON/grid_icon_33.webp',

  // ÇIKARMA (1. ve 2. Sınıf) - HER BUTON FARKLI!
  cikarma_20_ici: '/MENUIKON/grid_icon_30.webp',
  cikarma_onluk: '/MENUIKON/grid_icon_06.webp',
  cikarma_onluksuz_50: '/MENUIKON/grid_icon_31.webp',
  cikarma_onluklu_50: '/MENUIKON/grid_icon_06.webp',
  onluk_bozmali_cikarma_gorsel: '/MENUIKON/grid_icon_30.webp',
  zihinden_cikarma: '/MENUIKON/grid_icon_35.webp',
  tek_islem_cikarma_problemleri: '/MENUIKON/grid_icon_16.webp',
  iki_islem_cikarma_problemleri: '/MENUIKON/grid_icon_36.webp',

  // KARMA / ÇARPMA / BÖLME (2. Sınıf)
  toplama_cikarma_problemleri: '/MENUIKON/grid_icon_04.webp',
  ardisik_toplama: '/MENUIKON/grid_icon_28.webp',
  ritmik_carpim: '/MENUIKON/grid_icon_15.webp',
  esit_paylastirma: '/MENUIKON/grid_icon_27.webp',
  ardisik_cikarma: '/MENUIKON/grid_icon_30.webp',
  kalansiz_bolme: '/MENUIKON/grid_icon_03.webp',

  // 4. VERİ İŞLEME & ÖLÇME
  veri_grafik: '/MENUIKON/grid_icon_14.webp',

  // 5. DİĞER OYUNLAR (TÜM SINIFLAR)
  xox: '/MENUIKON/grid_icon_32.webp',
  other_xox: '/MENUIKON/grid_icon_32.webp',
  zit_anlam: '/MENUIKON/grid_icon_27.webp',
  other_zit_anlam: '/MENUIKON/grid_icon_27.webp',
  es_anlam: '/MENUIKON/grid_icon_21.webp',
  other_es_anlam: '/MENUIKON/grid_icon_21.webp',
  ingilizce: '/MENUIKON/grid_icon_14.webp',
  other_ingilizce: '/MENUIKON/grid_icon_14.webp',
  school_life: '/MENUIKON/grid_icon_23.webp',
  other_school_life: '/MENUIKON/grid_icon_23.webp',
  satir_sonu_hece: '/MENUIKON/grid_icon_31.webp',
  sudoku: '/MENUIKON/grid_icon_19.webp',
  abluka: '/MENUIKON/grid_icon_30.webp',
  kure: '/MENUIKON/grid_icon_39.webp',
  farkli_olani_bul: '/assets/farkbl/faces_odd_18.webp',
  lab3d: '/MENUIKON/grid_icon_38.webp',
  geoboard: '/MENUIKON/grid_icon_29.webp',
  sureli_toplama_cikarma: '/MENUIKON/grid_icon_22.webp',
  sureli_on_tamamlama: '/MENUIKON/grid_icon_09.webp',
  sureli_carpma: '/MENUIKON/grid_icon_04.webp',
  sureli_bolme: '/MENUIKON/grid_icon_05.webp',
  sureli_carpma_bolme: '/MENUIKON/grid_icon_28.webp',
  sureli_carpma_3: '/MENUIKON/grid_icon_04.webp',
  sureli_bolme_3: '/MENUIKON/grid_icon_05.webp',
  sureli_carpma_4: '/MENUIKON/grid_icon_04.webp',
  sureli_bolme_4: '/MENUIKON/grid_icon_05.webp',
  halat_toplama_1: '/MENUIKON/grid_icon_08.webp',
  halat_cikarma_1: '/MENUIKON/grid_icon_30.webp',
  halat_toplama_2: '/MENUIKON/grid_icon_08.webp',
  halat_cikarma_2: '/MENUIKON/grid_icon_30.webp',
  halat_carpma_2: '/MENUIKON/grid_icon_32.webp',
  halat_bolme_2: '/MENUIKON/grid_icon_03.webp',
  halat_toplama_3: '/MENUIKON/grid_icon_08.webp',
  halat_cikarma_3: '/MENUIKON/grid_icon_30.webp',
  halat_carpma_3: '/MENUIKON/grid_icon_32.webp',
  halat_bolme_3: '/MENUIKON/grid_icon_03.webp',
  halat_toplama_4: '/MENUIKON/grid_icon_08.webp',
  halat_cikarma_4: '/MENUIKON/grid_icon_30.webp',
  halat_carpma_4: '/MENUIKON/grid_icon_32.webp',
  halat_bolme_4: '/MENUIKON/grid_icon_03.webp',
  balon_patlatma_mat: '/MENUIKON/grid_icon_35.webp',
  matematik_hafiza: '/MENUIKON/grid_icon_06.webp',
  hizli_islem_carki: '/MENUIKON/grid_icon_10.webp',
  sayi_dedektifi: '/MENUIKON/grid_icon_36.webp',
  ritim_labirent: '/MENUIKON/grid_icon_17.webp',
  geometri_eslestirme: '/MENUIKON/grid_icon_39.webp',
  geometrik_sekilleri_bul: '/MENUIKON/grid_icon_39.webp',
  aynisini_bul: '/MENUIKON/grid_icon_20.webp',

  // 3. SINIF TEMA 1 (Sayılar ve Nicelikler 1) - HER BUTON FARKLI!
  g3_uc_basamakli_okuma_yazma: '/MENUIKON/grid_icon_21.webp',
  g3_sayi_cozumleme: '/MENUIKON/grid_icon_33.webp',
  g3_sayi_siralama_karsilastirma: '/MENUIKON/grid_icon_07.webp',
  g3_en_yakin_onluga_yuvarlama_100: '/MENUIKON/grid_icon_09.webp',
  g3_en_yakin_onluga_yuvarlama: '/MENUIKON/grid_icon_20.webp',
  g3_en_yakin_yuzluge_yuvarlama: '/MENUIKON/grid_icon_28.webp',
  g3_onluk_yuvarlama_oyunu: '/MENUIKON/grid_icon_20.webp',
  g3_yuzluk_yuvarlama_oyunu: '/MENUIKON/grid_icon_20.webp',
  g4_onluk_yuvarlama_oyunu: '/MENUIKON/grid_icon_20.webp',
  g4_yuzluk_yuvarlama_oyunu: '/MENUIKON/grid_icon_20.webp',

  // 3. Sınıf Ritmik Saymalar (HER BUTON FARKLI!)
  g3_ritmik_6: '/MENUIKON/grid_icon_03.webp',
  g3_ritmik_7: '/MENUIKON/grid_icon_05.webp',
  g3_ritmik_8: '/MENUIKON/grid_icon_16.webp',
  g3_ritmik_9: '/MENUIKON/grid_icon_38.webp',
  g3_ritmik_10: '/MENUIKON/grid_icon_14.webp',
  g3_ritmik_100: '/MENUIKON/grid_icon_25.webp',
  g3_ritmik_6_7: '/MENUIKON/grid_icon_03.webp',
  g3_ritmik_8_9: '/MENUIKON/grid_icon_16.webp',
  g3_ritmik_saymalar: '/MENUIKON/grid_icon_23.webp',

  // 3. Sınıf Tek-Çift ve Örüntü
  g3_tek_cift_nesne_toplami: '/MENUIKON/grid_icon_27.webp',
  g3_tek_cift_20ye_kadar_islemler: '/MENUIKON/grid_icon_26.webp',
  g3_tek_cift_sayilar: '/MENUIKON/grid_icon_10.webp',
  g3_tek_cift_islemler: '/MENUIKON/grid_icon_24.webp',
  g3_sayi_sekil_oruntuleri: '/MENUIKON/grid_icon_19.webp',
  g3_nesne_tahmin_karsilastirma: '/MENUIKON/grid_icon_18.webp',

  // 3. SINIF TEMA 2 (Sayılar ve Nicelikler 2)
  g3_birim_kesirler: '/MENUIKON/grid_icon_11.webp',
  g3_pay_payda_modelleme: '/MENUIKON/grid_icon_31.webp',
  g3_payda_10_100_kesir: '/MENUIKON/grid_icon_15.webp',
  g3_zaman_olcme: '/MENUIKON/grid_icon_12.webp',
  g3_uzunluk_kutle_sivi: '/MENUIKON/grid_icon_37.webp',
  g3_paralarimiz_lira_kurus: '/MENUIKON/grid_icon_13.webp',

  // 3. SINIF TEMA 3 (İşlemlerden Cebirsel Düşünmeye)
  g3_zihinden_toplama_cikarma_tahmin: '/MENUIKON/grid_icon_08.webp',
  g3_toplama_cikarma_problemleri: '/MENUIKON/grid_icon_22.webp',
  g3_carpma_bolme_pratik: '/MENUIKON/grid_icon_04.webp',
  g3_verilmeyen_ogeyi_bulma: '/MENUIKON/grid_icon_26.webp',

  // 3. SINIF TEMA 4 (Nesnelerin Geometrisi ve Ölçme)
  g3_geometrik_cisimler_ozellikleri: '/MENUIKON/grid_icon_39.webp',
  g3_temel_geometri_kavramlari: '/MENUIKON/grid_icon_29.webp',
  g3_cevre_ve_olculebilir_nitelikler: '/MENUIKON/grid_icon_40.webp',

  // 4. SINIF TEMA 1 (Sayılar ve Nicelikler 1)
  g4_sayi_okuma_yazma: '/MENUIKON/grid_icon_21.webp',
  g4_basamak_ve_cozumleme: '/MENUIKON/grid_icon_33.webp',
  g4_sayi_siralama: '/MENUIKON/grid_icon_07.webp',
  g4_en_yakin_onluk_yuzluk: '/MENUIKON/grid_icon_09.webp',
  g4_ritmik_yuzer_biner: '/MENUIKON/grid_icon_25.webp',
  g4_sayi_sekil_oruntuleri: '/MENUIKON/grid_icon_19.webp',

  // 4. SINIF TEMA 2 (Sayılar ve Nicelikler 2)
  g4_kesir_cesitleri_modelleme: '/MENUIKON/grid_icon_11.webp',
  g4_birim_kesirler_karsilastirma: '/MENUIKON/grid_icon_31.webp',
  g4_paydalari_esit_kesir_islemleri: '/MENUIKON/grid_icon_15.webp',
  g4_uzunluk_olculeri_donusum: '/MENUIKON/grid_icon_34.webp',
  g4_kutle_olculeri_ton_kg_g: '/MENUIKON/grid_icon_40.webp',

  // 4. SINIF TEMA 3 (İşlemlerden Cebirsel Düşünmeye)
  g4_dort_islem_toplama_cikarma: '/MENUIKON/grid_icon_22.webp',
  g4_carpma_islemi_3basamakli: '/MENUIKON/grid_icon_04.webp',
  g4_kisa_yoldan_carpma_5: '/MENUIKON/grid_icon_05.webp',
  g4_kisa_yoldan_carpma_50: '/MENUIKON/grid_icon_06.webp',
  g4_kisa_yoldan_carpma_25: '/MENUIKON/grid_icon_08.webp',
  g4_bolme_islemi_4basamakli: '/MENUIKON/grid_icon_03.webp',
  g4_zihinden_carpma_bolme_10_100_1000: '/MENUIKON/grid_icon_28.webp',
  g4_esitlik_ve_verilmeyen_deger: '/MENUIKON/grid_icon_26.webp',

  // 4. SINIF TEMA 4 (Geometri, Veri ve Olasılık)
  g4_geometrik_cisimler: '/MENUIKON/grid_icon_39.webp',
  g4_cevre_uzunlugu: '/MENUIKON/grid_icon_10.webp',
  g4_alan_tahmini_ve_birim_kare: '/MENUIKON/grid_icon_40.webp',
  g4_dogru_isin_dogru_parcasi_acilar: '/MENUIKON/grid_icon_29.webp',
  g4_simetri_dogrulari: '/MENUIKON/grid_icon_16.webp',
  g4_sutun_grafigi_ve_tablolar: '/MENUIKON/grid_icon_36.webp',
  g4_olaylarin_olasiligi: '/MENUIKON/grid_icon_35.webp',
};

// Reference 3D Cartoon Game UI Style (Pill Buttons)
const getTopicBadgeGradient = (topicKey: string) => {
  if (topicKey.startsWith('halat_')) {
    return 'from-amber-500 via-orange-500 to-amber-600';
  }
  if (topicKey.startsWith('sureli_')) {
    return 'from-rose-500 via-red-500 to-amber-500';
  }
  if (topicKey === 'sureli_on_tamamlama') {
    return 'from-amber-500 via-orange-500 to-red-600';
  }
  if (topicKey === 'sureli_carpma_bolme') {
    return 'from-amber-500 via-orange-500 to-red-600';
  }
  if (topicKey.includes('balon') || topicKey.includes('carki')) {
    return 'from-fuchsia-400 via-purple-500 to-pink-500';
  }
  if (topicKey.includes('hafiza') || topicKey.includes('dedektifi')) {
    return 'from-violet-400 via-indigo-500 to-purple-600';
  }
  if (topicKey.includes('labirent') || topicKey.includes('eslestirme')) {
    return 'from-cyan-400 via-teal-500 to-blue-600';
  }
  if (topicKey.includes('geometrik') || topicKey.includes('yuz') || topicKey.includes('oruntu')) {
    return 'from-teal-400 via-emerald-400 to-cyan-500';
  }
  if (topicKey.includes('ritmik') || topicKey.includes('nesne') || topicKey.includes('basamak')) {
    return 'from-amber-400 via-orange-400 to-rose-500';
  }
  if (topicKey.includes('toplama')) {
    return 'from-blue-500 via-indigo-500 to-purple-600';
  }
  if (topicKey.includes('cikarma')) {
    return 'from-pink-500 via-rose-500 to-red-500';
  }
  if (topicKey.includes('saat') || topicKey.includes('zaman')) {
    return 'from-yellow-400 via-amber-400 to-amber-600';
  }
  if (topicKey.includes('kesir') || topicKey.includes('para') || topicKey.includes('deste')) {
    return 'from-emerald-400 via-teal-500 to-cyan-600';
  }
  if (topicKey.includes('veri') || topicKey.includes('grafik') || topicKey.includes('tartma')) {
    return 'from-violet-500 via-purple-600 to-indigo-700';
  }
  return 'from-sky-400 via-blue-500 to-indigo-600';
};

export const GRID_ICON_COLORS: Record<string, { border: string; hover: string; dot: string }> = {
  'grid_icon_03.png': { border: 'border-l-teal-400', hover: 'hover:border-teal-400/60', dot: 'bg-teal-400' },
  'grid_icon_04.png': { border: 'border-l-fuchsia-400', hover: 'hover:border-fuchsia-400/60', dot: 'bg-fuchsia-400' },
  'grid_icon_05.png': { border: 'border-l-amber-400', hover: 'hover:border-amber-400/60', dot: 'bg-amber-400' },
  'grid_icon_06.png': { border: 'border-l-rose-400', hover: 'hover:border-rose-400/60', dot: 'bg-rose-400' },
  'grid_icon_07.png': { border: 'border-l-sky-400', hover: 'hover:border-sky-400/60', dot: 'bg-sky-400' },
  'grid_icon_08.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
  'grid_icon_09.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
  'grid_icon_10.png': { border: 'border-l-emerald-400', hover: 'hover:border-emerald-400/60', dot: 'bg-emerald-400' },
  'grid_icon_11.png': { border: 'border-l-rose-400', hover: 'hover:border-rose-400/60', dot: 'bg-rose-400' },
  'grid_icon_12.png': { border: 'border-l-purple-400', hover: 'hover:border-purple-400/60', dot: 'bg-purple-400' },
  'grid_icon_13.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
  'grid_icon_14.png': { border: 'border-l-sky-400', hover: 'hover:border-sky-400/60', dot: 'bg-sky-400' },
  'grid_icon_15.png': { border: 'border-l-amber-400', hover: 'hover:border-amber-400/60', dot: 'bg-amber-400' },
  'grid_icon_16.png': { border: 'border-l-sky-400', hover: 'hover:border-sky-400/60', dot: 'bg-sky-400' },
  'grid_icon_17.png': { border: 'border-l-teal-400', hover: 'hover:border-teal-400/60', dot: 'bg-teal-400' },
  'grid_icon_18.png': { border: 'border-l-emerald-400', hover: 'hover:border-emerald-400/60', dot: 'bg-emerald-400' },
  'grid_icon_19.png': { border: 'border-l-emerald-400', hover: 'hover:border-emerald-400/60', dot: 'bg-emerald-400' },
  'grid_icon_20.png': { border: 'border-l-blue-400', hover: 'hover:border-blue-400/60', dot: 'bg-blue-400' },
  'grid_icon_21.png': { border: 'border-l-blue-400', hover: 'hover:border-blue-400/60', dot: 'bg-blue-400' },
  'grid_icon_22.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
  'grid_icon_23.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
  'grid_icon_24.png': { border: 'border-l-emerald-400', hover: 'hover:border-emerald-400/60', dot: 'bg-emerald-400' },
  'grid_icon_25.png': { border: 'border-l-blue-400', hover: 'hover:border-blue-400/60', dot: 'bg-blue-400' },
  'grid_icon_26.png': { border: 'border-l-rose-400', hover: 'hover:border-rose-400/60', dot: 'bg-rose-400' },
  'grid_icon_27.png': { border: 'border-l-rose-400', hover: 'hover:border-rose-400/60', dot: 'bg-rose-400' },
  'grid_icon_28.png': { border: 'border-l-amber-400', hover: 'hover:border-amber-400/60', dot: 'bg-amber-400' },
  'grid_icon_29.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
  'grid_icon_30.png': { border: 'border-l-purple-400', hover: 'hover:border-purple-400/60', dot: 'bg-purple-400' },
  'grid_icon_31.png': { border: 'border-l-rose-400', hover: 'hover:border-rose-400/60', dot: 'bg-rose-400' },
  'grid_icon_32.png': { border: 'border-l-purple-400', hover: 'hover:border-purple-400/60', dot: 'bg-purple-400' },
  'grid_icon_33.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
  'grid_icon_34.png': { border: 'border-l-teal-400', hover: 'hover:border-teal-400/60', dot: 'bg-teal-400' },
  'grid_icon_35.png': { border: 'border-l-fuchsia-400', hover: 'hover:border-fuchsia-400/60', dot: 'bg-fuchsia-400' },
  'grid_icon_36.png': { border: 'border-l-fuchsia-400', hover: 'hover:border-fuchsia-400/60', dot: 'bg-fuchsia-400' },
  'grid_icon_37.png': { border: 'border-l-emerald-400', hover: 'hover:border-emerald-400/60', dot: 'bg-emerald-400' },
  'grid_icon_38.png': { border: 'border-l-emerald-400', hover: 'hover:border-emerald-400/60', dot: 'bg-emerald-400' },
  'grid_icon_39.png': { border: 'border-l-purple-400', hover: 'hover:border-purple-400/60', dot: 'bg-purple-400' },
  'grid_icon_40.png': { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400' },
};

export const getIconAccentColor = (iconUrl: string): { border: string; hover: string; dot: string; text: string } => {
  const filename = (iconUrl.split('/').pop() || '').replace(/\.webp$/i, '.png');
  if (GRID_ICON_COLORS[filename]) {
    const item = GRID_ICON_COLORS[filename];
    const textColor = item.border.replace('border-l-', 'text-').replace('-400', '-300');
    return { ...item, text: textColor };
  }
  if (filename === 'icon_1.png') return { border: 'border-l-blue-400', hover: 'hover:border-blue-400/60', dot: 'bg-blue-400', text: 'text-blue-300' };
  if (filename === 'icon_2.png') return { border: 'border-l-orange-400', hover: 'hover:border-orange-400/60', dot: 'bg-orange-400', text: 'text-orange-300' };
  if (filename === 'icon_3.png') return { border: 'border-l-emerald-400', hover: 'hover:border-emerald-400/60', dot: 'bg-emerald-400', text: 'text-emerald-300' };
  if (filename === 'icon_4.png') return { border: 'border-l-purple-400', hover: 'hover:border-purple-400/60', dot: 'bg-purple-400', text: 'text-purple-300' };
  if (filename === 'icon_5.png') return { border: 'border-l-fuchsia-400', hover: 'hover:border-fuchsia-400/60', dot: 'bg-fuchsia-400', text: 'text-fuchsia-300' };
  if (filename === 'icon_6.png') return { border: 'border-l-teal-400', hover: 'hover:border-teal-400/60', dot: 'bg-teal-400', text: 'text-teal-300' };
  return { border: 'border-l-blue-400', hover: 'hover:border-blue-400/60', dot: 'bg-blue-400', text: 'text-blue-300' };
};

const TopicButtonReferenceStyle: React.FC<{
  topicKey: string;
  title: string;
  onClick: () => void;
  compact?: boolean;
  categoryTheme?: string;
  badgeText?: string;
  isNew?: boolean;
}> = ({ topicKey, title, onClick, compact, categoryTheme, badgeText, isNew }) => {
  const iconUrl = TOPIC_3D_ICONS[topicKey] || '/MENUIKON/grid_icon_39.webp';
  const accent = getIconAccentColor(iconUrl);

  const themeMap: Record<string, {
    bg: string;
    border: string;
    hoverBorder: string;
    shadow: string;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    dot: string;
    btnText: string;
    btnBg: string;
  }> = {
    geometri: {
      bg: 'bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e]',
      border: 'border-2 border-emerald-500/70 border-l-4 border-l-emerald-400',
      hoverBorder: 'hover:border-emerald-400',
      shadow: 'shadow-[0_0_16px_rgba(16,185,129,0.22)] hover:shadow-[0_0_22px_rgba(16,185,129,0.4)]',
      badgeBg: 'bg-black/35',
      badgeBorder: 'border-emerald-400/30',
      badgeText: 'text-emerald-300',
      dot: 'bg-emerald-400',
      btnText: 'text-emerald-300',
      btnBg: 'bg-emerald-400',
    },
    sayilar: {
      bg: 'bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053]',
      border: 'border-2 border-sky-500/70 border-l-4 border-l-sky-400',
      hoverBorder: 'hover:border-sky-400',
      shadow: 'shadow-[0_0_16px_rgba(56,189,248,0.22)] hover:shadow-[0_0_22px_rgba(56,189,248,0.4)]',
      badgeBg: 'bg-black/35',
      badgeBorder: 'border-sky-400/30',
      badgeText: 'text-sky-300',
      dot: 'bg-sky-400',
      btnText: 'text-sky-300',
      btnBg: 'bg-sky-400',
    },
    islemler: {
      bg: 'bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a] hover:from-[#3b230d] hover:via-[#543112] hover:to-[#3b230d]',
      border: 'border-2 border-amber-500/70 border-l-4 border-l-amber-400',
      hoverBorder: 'hover:border-amber-400',
      shadow: 'shadow-[0_0_16px_rgba(245,158,11,0.22)] hover:shadow-[0_0_22px_rgba(245,158,11,0.4)]',
      badgeBg: 'bg-black/35',
      badgeBorder: 'border-amber-400/30',
      badgeText: 'text-amber-300',
      dot: 'bg-amber-400',
      btnText: 'text-amber-300',
      btnBg: 'bg-amber-400',
    },
    olcme: {
      bg: 'bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d] hover:from-[#251c4f] hover:via-[#35276c] hover:to-[#251c4f]',
      border: 'border-2 border-indigo-500/70 border-l-4 border-l-indigo-400',
      hoverBorder: 'hover:border-indigo-400',
      shadow: 'shadow-[0_0_16px_rgba(129,140,248,0.22)] hover:shadow-[0_0_22px_rgba(129,140,248,0.4)]',
      badgeBg: 'bg-black/35',
      badgeBorder: 'border-indigo-400/30',
      badgeText: 'text-indigo-300',
      dot: 'bg-indigo-400',
      btnText: 'text-indigo-300',
      btnBg: 'bg-indigo-400',
    },
    diger_oyunlar: {
      bg: 'bg-gradient-to-r from-[#2c0f24] via-[#411635] to-[#2c0f24] hover:from-[#3a1430] hover:via-[#541c45] hover:to-[#3a1430]',
      border: 'border-2 border-pink-500/70 border-l-4 border-l-pink-400',
      hoverBorder: 'hover:border-pink-400',
      shadow: 'shadow-[0_0_16px_rgba(244,114,182,0.22)] hover:shadow-[0_0_22px_rgba(244,114,182,0.4)]',
      badgeBg: 'bg-black/35',
      badgeBorder: 'border-pink-400/30',
      badgeText: 'text-pink-300',
      dot: 'bg-pink-400',
      btnText: 'text-pink-300',
      btnBg: 'bg-pink-400',
    },
    lab3d: {
      bg: 'bg-gradient-to-r from-[#141b36] via-[#1a254c] to-[#141b36] hover:from-[#1b2344] hover:via-[#222f60] hover:to-[#1b2344]',
      border: 'border-2 border-teal-500/70 border-l-4 border-l-teal-400',
      hoverBorder: 'hover:border-teal-400',
      shadow: 'shadow-[0_0_16px_rgba(45,212,191,0.22)] hover:shadow-[0_0_22px_rgba(45,212,191,0.4)]',
      badgeBg: 'bg-black/35',
      badgeBorder: 'border-teal-400/30',
      badgeText: 'text-teal-300',
      dot: 'bg-teal-400',
      btnText: 'text-teal-300',
      btnBg: 'bg-teal-400',
    },
    ingilizce: {
      bg: 'bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053]',
      border: 'border-2 border-sky-500/70 border-l-4 border-l-sky-400',
      hoverBorder: 'hover:border-sky-400',
      shadow: 'shadow-[0_0_16px_rgba(56,189,248,0.22)] hover:shadow-[0_0_22px_rgba(56,189,248,0.4)]',
      badgeBg: 'bg-black/35',
      badgeBorder: 'border-sky-400/30',
      badgeText: 'text-sky-300',
      dot: 'bg-sky-400',
      btnText: 'text-sky-300',
      btnBg: 'bg-sky-400',
    }
  };

  const activeTheme = categoryTheme ? themeMap[categoryTheme] : null;

  return (
    <button
      onClick={onClick}
      className={`group relative w-full ${
        isNew ? 'ring-2 ring-amber-400/90 shadow-[0_0_22px_rgba(251,191,36,0.45)]' : ''
      } ${
        activeTheme 
          ? `${activeTheme.bg} ${activeTheme.border} ${activeTheme.hoverBorder} ${activeTheme.shadow}`
          : `bg-[#121c2e] hover:bg-[#18263e] border-2 border-slate-700/80 border-l-4 ${accent.border} ${accent.hover} shadow-md hover:shadow-lg`
      } rounded-xl sm:rounded-2xl ${
        compact 
          ? 'px-2 sm:px-2.5 py-1.5 sm:py-2 pr-2.5 sm:pr-3 min-h-[60px] sm:min-h-[70px]' 
          : 'px-2.5 sm:px-3.5 py-2 sm:py-2.5 pr-3 sm:pr-3.5 min-h-[72px] sm:min-h-[82px] md:min-h-[90px]'
      } flex items-center gap-2.5 sm:gap-3.5 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer overflow-hidden`}
    >
      {/* Top-Right "YENİ" Badge if isNew and no activeTheme */}
      {isNew && !activeTheme && (
        <div className="absolute top-1 right-1.5 sm:top-1.5 sm:right-2 z-20 pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] md:text-[11px] tracking-wider shadow-[0_0_14px_rgba(244,63,94,0.7)] animate-pulse border-2 border-yellow-200 uppercase">
            ✨ YENİ
          </span>
        </div>
      )}

      {/* Left 3D Icon - Enlarged 100%, pure 3D borderless icon with rich depth shadow */}
      <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
        <img 
          src={iconUrl} 
          alt={title} 
          className={`${
            compact 
              ? 'w-11 h-11 sm:w-13 sm:h-13 md:w-14 md:h-14' 
              : 'w-13 h-13 sm:w-15 sm:h-15 md:w-17 md:h-17'
          } object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)] group-hover:scale-115 group-hover:-rotate-3 transition-transform`} 
        />
      </div>

      {/* Center Text Body */}
      <div className="flex-1 text-left min-w-0 py-0.5 z-10">
        <h4 className="font-black text-xs sm:text-sm md:text-base text-slate-100 group-hover:text-white transition-colors leading-snug drop-shadow-xs uppercase tracking-wide break-words">
          {title}
        </h4>
        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md ${
            isNew
              ? 'bg-gradient-to-r from-rose-950/80 to-amber-950/80 border border-amber-400/60 text-amber-300 font-extrabold shadow-[0_0_10px_rgba(251,191,36,0.2)]'
              : activeTheme 
                ? `${activeTheme.badgeBg} ${activeTheme.badgeBorder} ${activeTheme.badgeText}` 
                : 'bg-[#091122] border border-slate-700/70 text-slate-300'
          } text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-xs`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isNew ? 'bg-amber-400 animate-ping' : activeTheme ? activeTheme.dot : accent.dot} inline-block shrink-0`} />
            <span>{badgeText || (isNew ? '✨ YENİ' : 'Alıştırma & Oyun')}</span>
          </span>
        </div>
      </div>

      {/* Right Action: Clean BAŞLA Action badge (+ right-side YENİ badge when isNew) if activeTheme, otherwise fallback ply.png */}
      {activeTheme ? (
        <div className="z-10 shrink-0 flex flex-col items-end justify-center gap-1">
          {isNew && (
            <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider shadow-[0_0_12px_rgba(244,63,94,0.7)] animate-pulse border border-yellow-200 uppercase">
              ✨ YENİ
            </span>
          )}
          <div className={`flex items-center gap-1.5 ${
            compact ? 'px-2 py-1' : 'px-2.5 sm:px-3 py-1.5'
          } rounded-xl bg-black/25 group-hover:bg-black/40 border border-white/15 shadow-inner group-hover:scale-105 group-hover:translate-x-0.5 transition-all`}>
            <span className={`font-black ${compact ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-xs'} ${activeTheme.btnText} tracking-wider uppercase drop-shadow`}>
              BAŞLA
            </span>
            <div className={`${
              compact ? 'w-4 h-4 sm:w-5 sm:h-5 text-[9px]' : 'w-5 h-5 sm:w-6 sm:h-6 text-[10px] sm:text-xs'
            } rounded-md sm:rounded-lg ${activeTheme.btnBg} text-slate-950 flex items-center justify-center font-black shadow group-hover:rotate-6 transition-transform`}>
              ▶
            </div>
          </div>
        </div>
      ) : (
        <div className={`z-10 shrink-0 relative ${
          compact 
            ? 'w-[76px] h-[34px] sm:w-[88px] sm:h-[38px] md:w-[100px] md:h-[44px]' 
            : 'w-[84px] h-[38px] sm:w-[98px] sm:h-[44px] md:w-[112px] md:h-[50px]'
        } group-hover:scale-105 transition-transform filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)] flex items-center justify-center`}>
          <div 
            className="absolute inset-0 bg-contain bg-center bg-no-repeat pointer-events-none"
            style={{ backgroundImage: `url('/ply.webp')` }}
          />
        </div>
      )}
    </button>
  );
};

// Helper function for Infinite Level & Trophy Target calculations
const getPlayerLevelInfo = (statsData: Record<string, StatRecord>, badgeCounts: Record<string, number>, unlockedBadges: string[]) => {
  const totalCorrect = Object.values(statsData || {}).reduce((sum, item) => sum + ((item && item.dogru) || 0), 0);
  const totalSolved = Object.values(statsData || {}).reduce((sum, item) => sum + (((item && item.dogru) || 0) + ((item && item.yanlis) || 0)), 0);

  let totalBadgesEarned = (unlockedBadges || []).length;
  Object.values(badgeCounts || {}).forEach(c => {
    if (c > 1) totalBadgesEarned += (c - 1);
  });

  const LEVEL_THRESHOLDS = [
    { level: 1, title: 'Matematik Çırağı', icon: '/rozets/d5.webp', target: 20 },
    { level: 2, title: 'Sayı Ustası', icon: '/rozets/d9.webp', target: 50 },
    { level: 3, title: 'Geometri Mimarı', icon: '/rozets/d10.webp', target: 100 },
    { level: 4, title: 'Matematik Dâhisi', icon: '/rozets/d11.webp', target: 180 },
    { level: 5, title: 'Şampiyon Kaptan', icon: '/rozets/d12.webp', target: 280 },
    { level: 6, title: 'Galaksi Efsanesi', icon: '/rozets/d13.webp', target: 400 },
    { level: 7, title: 'Galaksi Üstadı', icon: '/rozets/d14.webp', target: 550 },
    { level: 8, title: 'Kozmik Profesör', icon: '/rozets/d15.webp', target: 750 },
    { level: 9, title: 'Kuantum Mantıkçısı', icon: '/rozets/d16.webp', target: 1000 },
  ];

  let currentLevel = 1;
  let levelTitle = 'Matematik Çırağı';
  let levelIcon = '/rozets/d5.webp';
  let prevTarget = 0;
  let currentTarget = 20;

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    const stage = LEVEL_THRESHOLDS[i];
    if (totalCorrect >= stage.target) {
      currentLevel = stage.level + 1;
      prevTarget = stage.target;
      if (i + 1 < LEVEL_THRESHOLDS.length) {
        currentTarget = LEVEL_THRESHOLDS[i + 1].target;
        levelTitle = LEVEL_THRESHOLDS[i + 1].title;
        levelIcon = LEVEL_THRESHOLDS[i + 1].icon;
      } else {
        const extraLevels = currentLevel - 9;
        currentTarget = 1000 + (extraLevels * 300);
        levelTitle = `Zirve Şampiyon Lvl ${currentLevel}`;
        levelIcon = '👑';
      }
    } else {
      currentLevel = stage.level;
      levelTitle = stage.title;
      levelIcon = stage.icon;
      currentTarget = stage.target;
      break;
    }
  }

  const levelProgress = Math.max(0, totalCorrect - prevTarget);
  const levelNeed = Math.max(1, currentTarget - prevTarget);
  const percent = Math.min(100, Math.round((levelProgress / levelNeed) * 100));

  return {
    totalCorrect,
    totalSolved,
    totalBadgesEarned,
    currentLevel,
    levelTitle,
    levelIcon,
    prevTarget,
    currentTarget,
    percent
  };
};

export default function App({ onOpenPdfEditor }: { onOpenPdfEditor?: () => void } = {}) {
  const [isLandscape, setIsLandscape] = useState<boolean>(false);
  const [showOrientationToast, setShowOrientationToast] = useState<string | null>(null);
  const [isScreenDrawOpen, setIsScreenDrawOpen] = useState<boolean>(false);

  const toggleOrientation = () => {
    try {
      const nextState = !isLandscape;
      setIsLandscape(nextState);
      const modeName = nextState ? "Yatay Ekran Modu (Landscape)" : "Dikey Ekran Modu (Portrait)";
      setShowOrientationToast(modeName);
      setTimeout(() => setShowOrientationToast(null), 2500);

      // Try native Screen Orientation API lock
      if (typeof window !== 'undefined' && window.screen && window.screen.orientation && typeof (window.screen.orientation as any).lock === 'function') {
        (window.screen.orientation as any).lock(nextState ? 'landscape' : 'portrait').catch(() => {});
      }
    } catch {
      // Ignore
    }
  };

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [bgImage, setBgImage] = useState<string>(() => {
    try {
      return localStorage.getItem('userCustomBg') || '';
    } catch {
      return '';
    }
  });

  const [customWinVideo, setCustomWinVideo] = useState<string | null>(() => {
    try {
      return localStorage.getItem('customWinVideo') || null;
    } catch {
      return null;
    }
  });

  const handleCustomVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (uploadEvent) => {
          const result = uploadEvent.target?.result as string;
          if (result) {
            setCustomWinVideo(result);
            try {
              localStorage.setItem('customWinVideo', result);
            } catch {
              // Ignore
            }
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      // Ignore
    }
  };

  const [bgOpacity, setBgOpacity] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('bgOpacity');
      return saved ? parseFloat(saved) : 0.22;
    } catch {
      return 0.22;
    }
  });

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (uploadEvent) => {
          const result = uploadEvent.target?.result as string;
          if (result) {
            setBgImage(result);
            try {
              localStorage.setItem('userCustomBg', result);
            } catch {
              // Ignore
            }
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      // Ignore
    }
  };

  const [selectedCategoryId, setSelectedCategoryIdState] = useState<string | null>(null);
  const [lastSelectedCategoryId, setLastSelectedCategoryId] = useState<string | null>(null);
  const setSelectedCategoryId = (cat: string | null) => {
    setSelectedCategoryIdState(cat);
    if (cat !== null) {
      setLastSelectedCategoryId(cat);
    }
  };
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [expandedModalCategories, setExpandedModalCategories] = useState<Record<string, boolean>>({});

  const toggleModalCategory = (catId: string) => {
    setExpandedModalCategories(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mathGameSound') !== '0';
    } catch {
      return true;
    }
  });

  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    'cat-geometri': true,
    'cat-sayilar': true,
    'cat-islemler': true,
    'cat-olcme': true
  });

  const [openSubGroups, setOpenSubGroups] = useState<Record<string, boolean>>({
    'subgrp-ritmik': true,
    'subgrp-saat': true,
    'subgrp-toplama': true,
    'subgrp-cikarma': true
  });

  const toggleCategory = (catId: string) => {
    setOpenCategories(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const toggleSubGroup = (subId: string) => {
    setOpenSubGroups(prev => ({
      ...prev,
      [subId]: !prev[subId]
    }));
  };
  const [currentTopic, setCurrentTopic] = useState<string>('nesne_sayisi');
  const [openedTopics, setOpenedTopics] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('openedTopics_v1');
      return saved ? JSON.parse(saved) : ['nesne_sayisi'];
    } catch {
      return ['nesne_sayisi'];
    }
  });
  const [gameState, setGameState] = useState<'welcome' | 'playing' | 'gameover'>('welcome');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<'matematik' | 'turkce' | 'hayat_bilgisi'>('matematik');
  const [lastSelectedGrade, setLastSelectedGrade] = useState<number | null>(1);

  const appHeaderRef = useRef<HTMLElement | null>(null);

  // Single Player Game State
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [hasHad3StreakInSession, setHasHad3StreakInSession] = useState(false);
  const [hasFailedAfter3Streak, setHasFailedAfter3Streak] = useState(false);

  // Player Count & Multi-Player Duel State (1 Oyuncu, 2 Oyuncu Düello, 3 Oyuncu Düello)
  const [playerCountMode, setPlayerCountMode] = useState<1 | 2 | 3>(1);
  const [players, setPlayers] = useState<PlayerData[]>([]);
  const [duelWinnerIndex, setDuelWinnerIndex] = useState<number | null>(null);
  const [trackVictoryVideoActive, setTrackVictoryVideoActive] = useState(false);
  const [pendingGameResult, setPendingGameResult] = useState<{
    reason: 'puan' | 'can' | 'sure';
    score: number;
    livesLeft: number;
    streak?: number;
    topicWinCount?: number;
    isThreeStarWin?: boolean;
  } | null>(null);
  const [showPodiumVideoModal, setShowPodiumVideoModal] = useState(false);

  // Tam Ekran Durumu
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  useEffect(() => {
    try {
      document.documentElement.classList.remove('smartboard-4k-active');
      localStorage.removeItem('smartboard_4k_mode');
    } catch {}
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } catch {}
  };

  // Winner specific celebration video config:
  // kap.png (1. GRUP, idx 0) -> kap.mp4
  // ejd.png (2. GRUP, idx 1) -> ejd.mp4
  // balta.png (3. GRUP, idx 2) -> sog.mp4
  const getWinnerVideoConfig = (winnerIdx: number | null) => {
    if (winnerIdx === 0) {
      return {
        videoSrc: '/kap.mp4',
        title: '1. GRUP (KAPLUMBAĞA) ŞAMPİYON! 🏆',
        img: '/kap.webp',
        badgeBg: 'from-blue-600 via-cyan-500 to-indigo-600',
        borderColor: 'border-cyan-400',
        glowColor: 'shadow-[0_0_35px_rgba(6,182,212,0.95)]'
      };
    }
    if (winnerIdx === 1) {
      return {
        videoSrc: '/ejd.mp4',
        title: '2. GRUP (EJDERHA) ŞAMPİYON! 🏆',
        img: '/ejd.webp',
        badgeBg: 'from-rose-600 via-pink-500 to-red-600',
        borderColor: 'border-pink-400',
        glowColor: 'shadow-[0_0_35px_rgba(244,63,94,0.95)]'
      };
    }
    if (winnerIdx === 2) {
      return {
        videoSrc: '/sog.mp4',
        title: '3. GRUP (SAVAŞÇI) ŞAMPİYON! 🏆',
        img: '/balta.webp',
        badgeBg: 'from-emerald-600 via-teal-500 to-green-600',
        borderColor: 'border-emerald-400',
        glowColor: 'shadow-[0_0_35px_rgba(16,185,129,0.95)]'
      };
    }
    return {
      videoSrc: '/kap.mp4',
      title: 'ŞAMPİYON! 🏆',
      img: '/kap.webp',
      badgeBg: 'from-blue-600 via-cyan-500 to-indigo-600',
      borderColor: 'border-cyan-400',
      glowColor: 'shadow-[0_0_35px_rgba(6,182,212,0.95)]'
    };
  };

  const handleTrackVideoComplete = () => {
    if (pendingGameResult) {
      setGameResult(pendingGameResult);
    }
    setTrackVictoryVideoActive(false);
    setGameState('gameover');
  };

  const sharedAudioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const unlockAudio = () => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        if (!sharedAudioCtxRef.current || sharedAudioCtxRef.current.state === 'closed') {
          sharedAudioCtxRef.current = new AudioContextClass();
        }
        if (sharedAudioCtxRef.current.state === 'suspended') {
          sharedAudioCtxRef.current.resume().catch(() => {});
        }
      } catch {
        // Ignore audio unlock errors silently
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  const playSynthSound = (src: string) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      if (!sharedAudioCtxRef.current || sharedAudioCtxRef.current.state === 'closed') {
        sharedAudioCtxRef.current = new AudioContextClass();
      }
      const ctx = sharedAudioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;

      if (src.includes('coin') || src.includes('para')) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.setValueAtTime(1318.51, now + 0.08);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (src.includes('tek') || src.includes('dtt')) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.06);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (src.includes('farklilvl') || src.includes('2ci3lude')) {
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0, now);
          gain.gain.setValueAtTime(0.2, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.3);
        });
      }
    } catch {
      // Ignore synth audio errors silently
    }
  };

  // Cache audio instances for instant playback across browsers
  const audioCacheRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  const playMp3 = (src: string, onEnded?: () => void) => {
    if (!soundEnabled) return;
    if (src.includes('nextlvl')) {
      if (onEnded) onEnded();
      return;
    }
    try {
      // Standardize clean path
      const cleanSrc = src.startsWith('/') ? src : `/${src.replace(/^\.\//, '')}`;
      let audio = audioCacheRef.current.get(cleanSrc);
      if (!audio) {
        audio = new Audio(cleanSrc);
        audioCacheRef.current.set(cleanSrc, audio);
      }
      if (audio.readyState > 0) {
        audio.currentTime = 0;
      }
      audio.volume = 1.0;

      let hasEnded = false;
      const triggerEnded = () => {
        if (!hasEnded) {
          hasEnded = true;
          if (onEnded) onEnded();
        }
      };

      audio.onended = () => {
        triggerEnded();
      };

      audio.onerror = () => {
        playSynthSound(cleanSrc);
        setTimeout(triggerEnded, 300);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          playSynthSound(cleanSrc);
          setTimeout(triggerEnded, 300);
        });
      }
    } catch {
      playSynthSound(src);
      if (onEnded) onEnded();
    }
  };

  const speakTurkishText = (text: string) => {
    if (!soundEnabled) return;
    speakTurkish(text, { kind: 'cumle' });
  };

  const playCoinSound = (_starCount: 3 | 5 | 7 = 3) => {
    playMp3('/coin.mp3');
  };

  const playParaSound = (onEnded?: () => void) => {
    playMp3('/para.mp3', onEnded);
  };

  const playTekSound = () => {
    playMp3('/tek.mp3');
  };

  const playParaAndTekSound = () => {
    playMp3('/para.mp3', () => {
      playMp3('/tek.mp3');
    });
  };

  const playCoinAndTekSound = () => {
    playMp3('/coin.mp3', () => {
      playMp3('/tek.mp3');
    });
  };

  const playGoldCoinSound = (_count = 3) => {
    // Sentetik ses kaldırıldı
  };

  const playFireworkSound = () => {
    // Sentetik ses kaldırıldı
  };

  const triggerFireworks = () => {
    // Konfeti efekti performans ve PC kasmasını önlemek için devre dışı bırakıldı
  };
  const [askedQuestions, setAskedQuestions] = useState<string[]>([]);
  const [currentQuestionData, setCurrentQuestionData] = useState<QuestionData | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<(string | number)[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | number | null>(null);
  const [feedbackState, setFeedbackState] = useState<'none' | 'correct' | 'wrong'>('none');
  // Geri sayım değeri state dışında tutulur: her saniye tüm App yeniden çizilmesin diye.
  // Sadece süre bittiğinde (timeIsUp) App güncellenir; ekrandaki sayı <QuestionTimerBadge /> ile çizilir.
  const questionTimerStore = useRef(createTimerStore(100)).current;
  const [timeIsUp, setTimeIsUp] = useState(false);
  const questionTimeLeft = timeIsUp ? 0 : questionTimerStore.get();
  const setQuestionTimeLeft = (value: number | ((prev: number) => number)) => {
    const next = typeof value === 'function' ? value(questionTimerStore.get()) : value;
    questionTimerStore.set(next);
    setTimeIsUp(next <= 0);
  };

  const isTimedTopic = (topicKey: string) => {
    if (!topicKey) return false;
    return (
      topicKey.startsWith('sureli_') ||
      topicKey.includes('sureli') ||
      topicKey === 'sureli_toplama_cikarma' ||
      topicKey === 'sureli_carpma_bolme' ||
      topicKey === 'sureli_on_tamamlama'
    );
  };

  const getTopicTimeLimit = (topicKey: string) => {
    return isTimedTopic(topicKey) ? 10 : 100;
  };

  const isHalatCekmeTopic = (topicKey: string) => {
    if (!topicKey) return false;
    return topicKey.startsWith('halat_') || topicKey.includes('halat_cekme');
  };

  // End Game Info
  const [gameResult, setGameResult] = useState<{
    reason: 'puan' | 'can' | 'sure';
    score: number;
    livesLeft: number;
    streak?: number;
    topicWinCount?: number;
    isThreeStarWin?: boolean;
  } | null>(null);

  const [topicWinCounts, setTopicWinCounts] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('mathGameTopicWins_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [statsInitialViewMode, setStatsInitialViewMode] = useState<'ogrenciler' | 'sinif_puanlari' | undefined>(undefined);
  const [showClassBehaviorModal, setShowClassBehaviorModal] = useState(false);
  const [classBehaviorModalGrade, setClassBehaviorModalGrade] = useState<number | null>(null);
  const [showSchoolSettingsModal, setShowSchoolSettingsModal] = useState(false);
  const [showOdevAkvaryumu, setShowOdevAkvaryumu] = useState(false);
  const [showAndroidAppsModal, setShowAndroidAppsModal] = useState(false);
  const [show3DLab, setShow3DLab] = useState(false);
  const [showGeoboard, setShowGeoboard] = useState(false);
  const [showGeometricNets, setShowGeometricNets] = useState(false);
  const [showOtherGamesModal, setShowOtherGamesModal] = useState(false);
  const [showEnglishGamesModal, setShowEnglishGamesModal] = useState(false);
  const [showBilsemHub, setShowBilsemHub] = useState(false);
  const [showAkilZekaHub, setShowAkilZekaHub] = useState(false);
  const [openedFromAkilZekaHub, setOpenedFromAkilZekaHub] = useState(false);
  const [activeBilsemActivityId, setActiveBilsemActivityId] = useState<BilsemActivityId | null>(null);
  const [bilsemSelectedGrade, setBilsemSelectedGrade] = useState<BilsemGrade>(2);
  const [bilsemDifficultyMode, setBilsemDifficultyMode] = useState<BilsemDifficultyMode>('asamali');
  const [completedBilsemIds, setCompletedBilsemIds] = useState<string[]>([]);
  const [showOkumaYazmaHub, setShowOkumaYazmaHub] = useState(false);
  const [activeOkumaYazmaActivityId, setActiveOkumaYazmaActivityId] = useState<OkumaYazmaActivityId | null>(null);
  const [okumaYazmaGroupId, setOkumaYazmaGroupId] = useState<LetterGroupId>('grup1');
  const [okumaYazmaFocusLetter, setOkumaYazmaFocusLetter] = useState<string | null>(null);
  const [completedOkumaYazmaIds, setCompletedOkumaYazmaIds] = useState<string[]>([]);
  const [openedFromOtherGamesModal, setOpenedFromOtherGamesModal] = useState(false);
  const [showXOXGame, setShowXOXGame] = useState(false);
  const [showAynisiniBul, setShowAynisiniBul] = useState(false);
  const [showOnuBul, setShowOnuBul] = useState(false);
  const [showYirmiyiBul, setShowYirmiyiBul] = useState(false);
  const [showRitmikBalon, setShowRitmikBalon] = useState(false);
  const [ritmikBalonStep, setRitmikBalonStep] = useState<RitmikStep>(3);
  const [ritmikBalonPlayerMode, setRitmikBalonPlayerMode] = useState<1 | 2>(1);
  const [showCarpimBalon, setShowCarpimBalon] = useState(false);
  const [carpimBalonStep, setCarpimBalonStep] = useState<2 | 3 | 4 | 5 | 6>(2);
  const [showKuralliCumle, setShowKuralliCumle] = useState(false);
  const [showHeceSayisi, setShowHeceSayisi] = useState(false);
  const [showSozlukSirala, setShowSozlukSirala] = useState(false);
  const [showKelimeSirala, setShowKelimeSirala] = useState(false);
  const [showHeceMakasi, setShowHeceMakasi] = useState(false);
  const [showYazimDedektifi, setShowYazimDedektifi] = useState(false);
  const [showGeometrikSekilleriBul, setShowGeometrikSekilleriBul] = useState(false);
  const [showDedektif5N1K, setShowDedektif5N1K] = useState(false);
  const [showOnlukBirlik, setShowOnlukBirlik] = useState(false);
  const [showSatirSonuHece, setShowSatirSonuHece] = useState(false);
  const [showLessonVideo, setShowLessonVideo] = useState(false);
  const [showNoktalamaAvcisi, setShowNoktalamaAvcisi] = useState(false);
  const [showNoktalamaSurukle, setShowNoktalamaSurukle] = useState(false);
  const [showHarfCorbasi, setShowHarfCorbasi] = useState(false);
  const [showGeriDonusum, setShowGeriDonusum] = useState(false);
  const [showSaglikliTabak, setShowSaglikliTabak] = useState(false);
  const [showGuvenliInternet, setShowGuvenliInternet] = useState(false);
  const [showSaglikliBuyume, setShowSaglikliBuyume] = useState(false);
  const [showTrafikLevhalari, setShowTrafikLevhalari] = useState(false);
  const [activeNewActivity, setActiveNewActivity] = useState<NewActivityId | null>(null);
  const [activeYerliGame, setActiveYerliGame] = useState<YerliGameId | null>(null);
  const [showIstekIhtiyac, setShowIstekIhtiyac] = useState(false);
  const [showMevsimGardirobu, setShowMevsimGardirobu] = useState(false);
  const [showAdresimiBiliyorum, setShowAdresimiBiliyorum] = useState(false);
  const [showAblukaGame, setShowAblukaGame] = useState(false);
  const [showKureGame, setShowKureGame] = useState(false);
  const [showPentago, setShowPentago] = useState(false);
  const [showQBitz, setShowQBitz] = useState(false);
  const [showDortluSira, setShowDortluSira] = useState(false);
  const [showTrafiktenCikis, setShowTrafiktenCikis] = useState(false);
  const [showHafizaMelodisi, setShowHafizaMelodisi] = useState(false);
  const [showHanoiKulesi, setShowHanoiKulesi] = useState(false);
  const [showFarkliOlaniBul, setShowFarkliOlaniBul] = useState(false);
  const [showSudokuGame, setShowSudokuGame] = useState(false);
  const [showGorselliSudoku, setShowGorselliSudoku] = useState(false);
  const [showSchoolLifeGame, setShowSchoolLifeGame] = useState(false);
  const [showSiviTahminAkvaryum, setShowSiviTahminAkvaryum] = useState(false);
  const [showSiviOlcmeVideoModal, setShowSiviOlcmeVideoModal] = useState(false);
  const [showSayiBasketi, setShowSayiBasketi] = useState(false);
  const [showOnlukYuvarlamaOyunu, setShowOnlukYuvarlamaOyunu] = useState(false);
  const [onlukYuvarlamaKey, setOnlukYuvarlamaKey] = useState<string>('en_yakin_onluk_oyunu');
  const [showSaatZaman, setShowSaatZaman] = useState(false);
  const [saatInitialMode, setSaatInitialMode] = useState<'tam' | 'yarim' | 'ceyrek' | 'hepsi'>('hepsi');
  const [showMarketKasasi, setShowMarketKasasi] = useState(false);
  const [showKesirDuvariPizza, setShowKesirDuvariPizza] = useState(false);
  const [showEsSesli, setShowEsSesli] = useState(false);
  const [showDengeTerazisi, setShowDengeTerazisi] = useState(false);
  const [showKodlamaMutfagi, setShowKodlamaMutfagi] = useState(false);
  const [showStudentWheel, setShowStudentWheel] = useState(false);
  const [wordGameType, setWordGameType] = useState<'zit_anlam' | 'es_anlam' | 'ingilizce' | null>(null);
  const [activityToast, setActivityToast] = useState<string | null>(null);

  // TÜM ETKİNLİKLERDE OYUNA GİRİLDİ Mİ KONTROLÜ (ETKİNLİK BAŞLIĞI VE GEZİNTİ İÇİN)
  const isInsideAnyGame = Boolean(
    gameState === 'playing' || 
    gameState === 'gameover' || 
    showGeoboard || 
    show3DLab || 
    showGeometricNets || 
    showAynisiniBul || 
    showOnuBul || 
    showYirmiyiBul || 
    showRitmikBalon || 
    showCarpimBalon || 
    showXOXGame || 
    showKuralliCumle || 
    showHeceSayisi || 
    showSozlukSirala || 
    showKelimeSirala || 
    showHeceMakasi || 
    showYazimDedektifi || 
    showGeometrikSekilleriBul || 
    showDedektif5N1K || 
    showOnlukBirlik || 
    showSayiBasketi ||
    showOnlukYuvarlamaOyunu ||
    showSatirSonuHece ||
    showLessonVideo ||
    showNoktalamaAvcisi || 
    showNoktalamaSurukle ||
    showHarfCorbasi || 
    showGeriDonusum || 
    showSaglikliTabak || 
    showGuvenliInternet ||
    showSaglikliBuyume ||
    showTrafikLevhalari ||
    activeNewActivity !== null ||
    activeYerliGame !== null ||
    showIstekIhtiyac || 
    showMevsimGardirobu || 
    showAdresimiBiliyorum ||
    showAblukaGame ||
    showKureGame ||
    showPentago ||
    showQBitz ||
    showDortluSira ||
    showTrafiktenCikis ||
    showHafizaMelodisi ||
    showHanoiKulesi ||
    showFarkliOlaniBul ||
    showSudokuGame ||
    showGorselliSudoku ||
    showSchoolLifeGame ||
    showSiviTahminAkvaryum ||
    showSiviOlcmeVideoModal ||
    showSaatZaman ||
    showMarketKasasi ||
    showKesirDuvariPizza ||
    showEsSesli ||
    showDengeTerazisi ||
    showKodlamaMutfagi ||
    activeBilsemActivityId !== null ||
    activeOkumaYazmaActivityId !== null ||
    wordGameType !== null
  );

  // SADECE 2. SINIF MATEMATİK VE İNGİLİZCEYE UYGUN DİĞER OYUNLARDA İNGİLİZCE DİL SEÇENEĞİ AKTİF OLUR
  const isNonEnglishEligibleOverlay = Boolean(
    showEnglishGamesModal ||
    showBilsemHub ||
    activeBilsemActivityId !== null ||
    showOkumaYazmaHub ||
    activeOkumaYazmaActivityId !== null ||
    showKuralliCumle ||
    showHeceSayisi ||
    showSozlukSirala ||
    showKelimeSirala ||
    showHeceMakasi ||
    showYazimDedektifi ||
    showDedektif5N1K ||
    showSatirSonuHece ||
    showNoktalamaAvcisi ||
    showNoktalamaSurukle ||
    showHarfCorbasi ||
    showGeriDonusum ||
    showSaglikliTabak ||
    showGuvenliInternet ||
    showSaglikliBuyume ||
    showTrafikLevhalari ||
    (activeNewActivity === 'es_zit_eslestir' || activeNewActivity === 'hizli_okuma') ||
    showIstekIhtiyac ||
    showMevsimGardirobu ||
    showAdresimiBiliyorum ||
    showSchoolLifeGame ||
    showEsSesli ||
    wordGameType !== null
  );

  const isGrade2OrOtherContext = selectedGrade === 2 || selectedGrade === null || openedFromOtherGamesModal;

  const isEnScopeActive =
    !isNonEnglishEligibleOverlay &&
    Boolean(
      showOtherGamesModal ||
      showAkilZekaHub ||
      activeYerliGame !== null ||
      (activeNewActivity !== null && activeNewActivity !== 'es_zit_eslestir' && activeNewActivity !== 'hizli_okuma') ||
      showFarkliOlaniBul ||
      showKureGame ||
      showPentago ||
      showQBitz ||
      showDortluSira ||
      showTrafiktenCikis ||
      showHafizaMelodisi ||
      showHanoiKulesi ||
      showAblukaGame ||
      showAynisiniBul ||
      showOnuBul ||
      showYirmiyiBul ||
      showXOXGame ||
      showSudokuGame ||
      showGorselliSudoku ||
      showKodlamaMutfagi ||
      (isGrade2OrOtherContext &&
        (showRitmikBalon ||
          showCarpimBalon ||
          show3DLab ||
          showGeoboard ||
          showGeometricNets ||
          showGeometrikSekilleriBul ||
          showOnlukBirlik ||
          showSayiBasketi ||
          showOnlukYuvarlamaOyunu ||
          showSaatZaman ||
          showMarketKasasi ||
          showKesirDuvariPizza ||
          showDengeTerazisi ||
          showSiviTahminAkvaryum)) ||
      (selectedGrade === 2 && selectedSubject === 'matematik')
    );

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (appHeaderRef.current) {
        const h = appHeaderRef.current.offsetHeight;
        if (h > 0) {
          document.documentElement.style.setProperty('--app-header-height', `${h}px`);
        }
      }
    };
    updateHeaderHeight();
    const ro = new ResizeObserver(updateHeaderHeight);
    if (appHeaderRef.current) {
      ro.observe(appHeaderRef.current);
    }
    window.addEventListener('resize', updateHeaderHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateHeaderHeight);
    };
  }, [isInsideAnyGame]);

  const [currentActivityIndex, setCurrentActivityIndex] = useState<number>(0);
  const [statsModalTab, setStatsModalTab] = useState<'rozetler' | 'istatistik'>('rozetler');
  const [confirmReset, setConfirmReset] = useState(false);
  const [showCountersModal, setShowCountersModal] = useState(false);
  const [countersData, setCountersData] = useState<ClassCountersData>(() => loadCounters());
  const [students, setStudents] = useState<Student[]>(() => deduplicateStudents(loadStudents()));
  const activeGradeNumber: number = (selectedGrade && [1, 2, 3, 4].includes(selectedGrade)) ? selectedGrade : 2;
  // En başta kimse seçili olmasın: [null, null, null]
  const [selectedStudentIds, setSelectedStudentIds] = useState<(string | null)[]>([null, null, null]);
  const [showStudentRosterModal, setShowStudentRosterModal] = useState(false);
  const [rosterModalGrade, setRosterModalGrade] = useState<number | null>(null);
  const [statsModalGrade, setStatsModalGrade] = useState<number | null>(null);

  // Google Auth & Cloud Synchronization States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showGoogleAuthModal, setShowGoogleAuthModal] = useState(false);
  const [lastCloudSyncedAt, setLastCloudSyncedAt] = useState<string | null>(() => getLocalLastSyncedAt());
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const isInitialCloudSyncDone = useRef(false);
  const currentLoadedUserRef = useRef<string | null>(null);
  const cloudSubscriptionRef = useRef<(() => void) | null>(null);
  const isApplyingCloudUpdateRef = useRef(false);
  const lastTabCloudRefreshRef = useRef(0);

  // Check for Google redirect sign-in result and listen to Firebase Auth state
  useEffect(() => {
    // Check if user returned from a Google OAuth redirect
    checkRedirectResult().catch(err => {
      console.warn('Redirect sign-in check failed:', err);
    });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // 1. Switch active store scope immediately to this user
        setActiveStoreUser(user.uid, user.email);
        setActiveStoreHomeworkUser(user.uid, user.email);
        setActiveCounterEmail(user.email);
        const initCounters = loadCounters(user.email);
        setCountersData(initCounters);
        isInitialCloudSyncDone.current = false;

        // 2. Load locally cached students strictly for THIS user
        let userLocalStudents = loadStudents(user.uid, user.email);

        // If local had students, update UI immediately
        if (userLocalStudents && userLocalStudents.length > 0) {
          currentLoadedUserRef.current = user.uid;
          setStudents(userLocalStudents);
        }
        setLastCloudSyncedAt(getLocalLastSyncedAt(user.uid));

        setIsCloudSyncing(true);
        try {
          // Eski zaman aşımı kilitlerinin buluttan okumayı engellemesini önle (salt okunur)
          await clearFirestoreQuotaExceeded();
          // 3. Load from Firestore Cloud (including class_behavior points, read-only)
          const [cloudData] = await Promise.all([
            loadUserDataFromCloud(user.uid, user.email),
            loadClassBehaviorFromCloud(user.uid, user.email, { forceServer: true }),
          ]);
          let finalStudents = userLocalStudents;

          if (cloudData && Array.isArray(cloudData.students) && cloudData.students.length > 0) {
            finalStudents = mergeStudentLists(userLocalStudents, cloudData.students, user.email);

            if (cloudData.counters) {
              const cleanedCounters = sanitizeCountersForUser(cloudData.counters, user.email);
              setCountersData(cleanedCounters);
              saveCounters(cleanedCounters);
              try {
                localStorage.setItem(`olcico_class_counters_user_${user.uid}`, JSON.stringify(cleanedCounters));
              } catch {}
            }
            if (cloudData.selectedStudentIds && Array.isArray(cloudData.selectedStudentIds)) {
              setSelectedStudentIds(cloudData.selectedStudentIds);
            }
            if (cloudData.homeworkData) {
              const localHw = loadHomeworkData(user.uid, user.email);
              const cleanedCloudHw = sanitizeHomeworkForUser(cloudData.homeworkData, user.email);
              const mergedHw = mergeHomeworkData(localHw, cleanedCloudHw);
              saveHomeworkData(mergedHw, user.uid, user.email);
            }
            if (cloudData.singleStatsData) {
              setSingleStatsData(prev => {
                const merged = mergeSingleStats(prev, cloudData.singleStatsData);
                try {
                  localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(merged));
                } catch {}
                return merged;
              });
            }
            if (cloudData.statsData) {
              setStatsData(prev => {
                const merged = mergeStatsRecords(prev, cloudData.statsData);
                try {
                  localStorage.setItem('mathGameStats_v1', JSON.stringify(merged));
                } catch {}
                return merged;
              });
            }
            if (cloudData.groupStatsData) {
              setGroupStatsData(prev => {
                const merged = mergeGroupStats(prev, cloudData.groupStatsData);
                try {
                  localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(merged));
                } catch {}
                return merged;
              });
            }
            if (cloudData.lastSyncedAt) {
              setLastCloudSyncedAt(cloudData.lastSyncedAt);
            }
          }

          if (!finalStudents || finalStudents.length === 0) {
            finalStudents = getDefaultStudentsForUser(user.email);
          }

          currentLoadedUserRef.current = user.uid;
          setStudents(finalStudents);
          saveStudents(finalStudents, user.uid);
          saveToMultiUserVault(user.uid, finalStudents, { userId: user.uid, userEmail: user.email || undefined });
          if (user.email) {
            saveToMultiUserVault(user.email.toLowerCase(), finalStudents, { userId: user.uid, userEmail: user.email });
          }

          setActivityToast(`Google Hesabı Bağlandı (${user.displayName || user.email})! Bilgileriniz başarıyla yüklendi. ☁️`);
          setTimeout(() => setActivityToast(null), 3500);
        } catch (err: any) {
          console.error('Cloud auto-sync error on login:', err);
          currentLoadedUserRef.current = user.uid;
          if (userLocalStudents && userLocalStudents.length > 0) {
            setStudents(userLocalStudents);
          }
        } finally {
          setIsCloudSyncing(false);
          // Mark initial load complete and wait past React effect flush so initial setStudents doesn't echo-write to Firestore
          isApplyingCloudUpdateRef.current = true;
          isInitialCloudSyncDone.current = true;
          setTimeout(() => {
            isApplyingCloudUpdateRef.current = false;
          }, 150);
        }

        // 4. Attach real-time cloud listener so smartboard, school PC, and home MacBook stay 100% in sync
        if (cloudSubscriptionRef.current) {
          cloudSubscriptionRef.current();
          cloudSubscriptionRef.current = null;
        }
        cloudSubscriptionRef.current = subscribeToUserDataInCloud(
          user.uid,
          user.email,
          (incomingCloudData) => {
            if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
            isApplyingCloudUpdateRef.current = true;

            if (incomingCloudData.students && Array.isArray(incomingCloudData.students) && incomingCloudData.students.length > 0) {
              setStudents(prev => {
                const merged = mergeStudentLists(prev, incomingCloudData.students, user.email);
                if (JSON.stringify(merged) === JSON.stringify(prev)) return prev;
                saveStudents(merged, user.uid);
                return merged;
              });
            }

            if (incomingCloudData.counters) {
              const cleanedCounters = sanitizeCountersForUser(incomingCloudData.counters, user.email);
              setCountersData(cleanedCounters);
              saveCounters(cleanedCounters);
              try {
                localStorage.setItem(`olcico_class_counters_user_${user.uid}`, JSON.stringify(cleanedCounters));
              } catch {}
            }

            if (incomingCloudData.singleStatsData) {
              setSingleStatsData(prev => {
                const merged = mergeSingleStats(prev, incomingCloudData.singleStatsData);
                try {
                  localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(merged));
                } catch {}
                return merged;
              });
            }

            if (incomingCloudData.statsData) {
              setStatsData(prev => {
                const merged = mergeStatsRecords(prev, incomingCloudData.statsData);
                try {
                  localStorage.setItem('mathGameStats_v1', JSON.stringify(merged));
                } catch {}
                return merged;
              });
            }

            if (incomingCloudData.groupStatsData) {
              setGroupStatsData(prev => {
                const merged = mergeGroupStats(prev, incomingCloudData.groupStatsData);
                try {
                  localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(merged));
                } catch {}
                return merged;
              });
            }

            if (incomingCloudData.homeworkData) {
              const curHw = loadHomeworkData(user.uid, user.email);
              const mergedHw = mergeHomeworkData(curHw, incomingCloudData.homeworkData);
              saveHomeworkData(mergedHw, user.uid, user.email);
            }

            if (incomingCloudData.lastSyncedAt) {
              setLastCloudSyncedAt(incomingCloudData.lastSyncedAt);
            }
            setTimeout(() => {
              isApplyingCloudUpdateRef.current = false;
            }, 150);
          }
        );
      } else {
        // User logged out: switch store to guest and cancel subscription
        if (cloudSubscriptionRef.current) {
          cloudSubscriptionRef.current();
          cloudSubscriptionRef.current = null;
        }
        setActiveStoreUser(null, null);
        setActiveStoreHomeworkUser(null, null);
        setActiveCounterEmail(null);
        isInitialCloudSyncDone.current = false;
        currentLoadedUserRef.current = null;
        const guestStudents = loadStudents(null, null);
        setStudents(guestStudents);
        setCountersData(loadCounters(null));
        setSelectedStudentIds([null, null, null]);
        setLastCloudSyncedAt(null);
      }
    });

    // Unsubscribe real-time listener immediately if Firestore quota/bandwidth limit trips
    const unsubscribeQuotaBreaker = onFirestoreQuotaExceeded(() => {
      if (cloudSubscriptionRef.current) {
        cloudSubscriptionRef.current();
        cloudSubscriptionRef.current = null;
      }
    });

    // Ödev akvaryumu güncellemelerini buluta tasarruflu toplu kaydet (6 sn debounce)
    const handleHwSaved = () => {
      if (getCloudSyncMode() === 'manual') return;
      if (isFirestoreQuotaExceeded()) return;
      if (hwSyncTimeoutRef.current) {
        clearTimeout(hwSyncTimeoutRef.current);
      }
      hwSyncTimeoutRef.current = setTimeout(() => {
        triggerImmediateCloudSync();
      }, 6000);
    };
    window.addEventListener('odev_akvaryumu_saved', handleHwSaved);

    return () => {
      unsubscribe();
      unsubscribeQuotaBreaker();
      if (cloudSubscriptionRef.current) {
        cloudSubscriptionRef.current();
        cloudSubscriptionRef.current = null;
      }
      window.removeEventListener('odev_akvaryumu_saved', handleHwSaved);
      if (hwSyncTimeoutRef.current) clearTimeout(hwSyncTimeoutRef.current);
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    };
  }, []);

  // Otomatik sekme odaklanma kontrolü:
  // Okul akıllı tahtası veya okul bilgisayarında soru çözüldüğünde, evdeki MacBook sekmesi öne geldiğinde
  // veya ekran kilidi açıldığında buluttan en son verileri anında ve sessizce günceller.
  useEffect(() => {
    const handleTabReactivation = () => {
      if (document.visibilityState === 'visible' && auth.currentUser && !isFirestoreQuotaExceeded()) {
        const now = Date.now();
        // En fazla 5 dakikada bir buluttan yenile (kota tasarrufu)
        if (now - lastTabCloudRefreshRef.current < 300000) return;
        lastTabCloudRefreshRef.current = now;
        const u = auth.currentUser;
        void loadClassBehaviorFromCloud(u.uid, u.email, { forceServer: true });
        loadUserDataFromCloud(u.uid, u.email).then(cData => {
          if (!cData) return;
          isApplyingCloudUpdateRef.current = true;
          if (cData.students && Array.isArray(cData.students) && cData.students.length > 0) {
            setStudents(prev => {
              const merged = mergeStudentLists(prev, cData.students, u.email);
              if (JSON.stringify(merged) === JSON.stringify(prev)) return prev;
              saveStudents(merged, u.uid);
              return merged;
            });
          }
          if (cData.counters) {
            const cleaned = sanitizeCountersForUser(cData.counters, u.email);
            setCountersData(cleaned);
            saveCounters(cleaned);
          }
          if (cData.singleStatsData) {
            setSingleStatsData(prev => {
              const merged = mergeSingleStats(prev, cData.singleStatsData);
              try { localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(merged)); } catch {}
              return merged;
            });
          }
          if (cData.statsData) {
            setStatsData(prev => {
              const merged = mergeStatsRecords(prev, cData.statsData);
              try { localStorage.setItem('mathGameStats_v1', JSON.stringify(merged)); } catch {}
              return merged;
            });
          }
          if (cData.groupStatsData) {
            setGroupStatsData(prev => {
              const merged = mergeGroupStats(prev, cData.groupStatsData);
              try { localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(merged)); } catch {}
              return merged;
            });
          }
          if (cData.lastSyncedAt) {
            setLastCloudSyncedAt(cData.lastSyncedAt);
          }
          setTimeout(() => {
            isApplyingCloudUpdateRef.current = false;
          }, 150);
        }).catch(() => {});
      }
    };

    window.addEventListener('visibilitychange', handleTabReactivation);
    window.addEventListener('focus', handleTabReactivation);
    return () => {
      window.removeEventListener('visibilitychange', handleTabReactivation);
      window.removeEventListener('focus', handleTabReactivation);
    };
  }, []);

  // Bulut Senkronizasyon Modu (Akıllı / Tasarruflu veya Manuel)
  const [cloudSyncMode, setCloudSyncModeState] = useState<CloudSyncMode>(() => getCloudSyncMode());
  const handleUpdateSyncMode = (newMode: CloudSyncMode) => {
    setCloudSyncModeState(newMode);
    setCloudSyncMode(newMode);
    setActivityToast(newMode === 'manual' 
      ? 'Manuel Bulut Modu seçildi: Yalnızca "Buluta Yedekle"ye bastığınızda kota kullanılır. 🔒' 
      : 'Akıllı Tasarruf Modu seçildi: Değişiklikler toplu ve kota tasarruflu kaydedilir. ⚡');
    setTimeout(() => setActivityToast(null), 3500);
  };

  // Debounced auto-sync to Cloud (safeguarded against quota & bandwidth exhaustion)
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hwSyncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastImmediateSyncAtRef = useRef<number>(0);
  const latestCloudStateRef = useRef<{
    user: User | null;
    students: Student[];
    counters: ClassCountersData;
    selectedStudentIds: (string | null)[];
  }>({
    user: currentUser,
    students,
    counters: countersData,
    selectedStudentIds,
  });

  latestCloudStateRef.current = {
    user: currentUser,
    students,
    counters: countersData,
    selectedStudentIds,
  };

  const triggerImmediateCloudSync = (
    updatedStudents?: Student[],
    updatedCounters?: ClassCountersData,
    updatedSelectedIds?: (string | null)[],
    immediate: boolean = false
  ) => {
    if (!auth.currentUser) return;
    if (cloudSyncMode === 'manual') return;
    if (isFirestoreQuotaExceeded()) return;
    const targetUid = auth.currentUser.uid;
    const email = auth.currentUser.email;

    const runSync = async () => {
      if (!auth.currentUser || auth.currentUser.uid !== targetUid) return;
      if (isFirestoreQuotaExceeded()) return;
      const latest = latestCloudStateRef.current;
      const sList = updatedStudents || latest.students;
      const cData = updatedCounters || latest.counters;
      const selIds = updatedSelectedIds || latest.selectedStudentIds;
      const hwData = loadHomeworkData(targetUid, email);
      const localStats = loadLocalGameStats();
      try {
        setIsCloudSyncing(true);
        const syncTime = await saveUserDataToCloud(
          targetUid,
          sList,
          cData,
          selIds,
          email,
          hwData,
          immediate,
          {
            singleStats: localStats.singleStats,
            statsData: localStats.statsData,
            groupStats: localStats.groupStats
          }
        );
        setLastCloudSyncedAt(syncTime);
      } catch (err) {
        console.error('Debounced cloud sync error:', err);
      } finally {
        setIsCloudSyncing(false);
      }
    };

    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
      syncTimeoutRef.current = null;
    }

    if (immediate) {
      lastImmediateSyncAtRef.current = Date.now();
      void runSync();
      return;
    }

    syncTimeoutRef.current = setTimeout(() => {
      syncTimeoutRef.current = null;
      void runSync();
    }, 15000);
  };

  // KOTA OPTİMİZASYONU:
  // countersData her soru çözüldüğünde değişir; bu yüzden sürekli buluta yazılmaz!
  // Sadece öğrenciler veya seçili öğrenci değiştiğinde toplu eşitlenir.
  useEffect(() => {
    if (!currentUser) return;
    if (!isInitialCloudSyncDone.current) return;
    if (isApplyingCloudUpdateRef.current) return;
    if (cloudSyncMode === 'manual') return;
    if (isFirestoreQuotaExceeded()) return;
    if (Date.now() - lastImmediateSyncAtRef.current < 1500) return;
    triggerImmediateCloudSync(students, countersData, selectedStudentIds);
  }, [students, selectedStudentIds, currentUser, cloudSyncMode]);

  // Manual Sync Up Handler (Forced upload)
  const handleManualSyncUp = async () => {
    if (!currentUser) {
      setShowGoogleAuthModal(true);
      return;
    }
    if (isFirestoreQuotaExceeded()) {
      setActivityToast('Firebase günlük yazma kotası dolu. Verileriniz bu cihazda güvenle saklanıyor! 💾');
      setTimeout(() => setActivityToast(null), 3500);
      return;
    }
    setIsCloudSyncing(true);
    try {
      const hwData = loadHomeworkData(currentUser.uid, currentUser.email);
      const syncTime = await saveUserDataToCloud(
        currentUser.uid, 
        students, 
        countersData, 
        selectedStudentIds, 
        currentUser.email, 
        hwData, 
        true,
        {
          singleStats: singleStatsData,
          statsData: statsData,
          groupStats: groupStatsData
        }
      );
      setLastCloudSyncedAt(syncTime);
      setActivityToast('Buluta başarıyla yedeklendi! ☁️');
      setTimeout(() => setActivityToast(null), 3000);
    } catch (err: any) {
      console.error('Manual sync up error:', err);
      setActivityToast('Yedekleme sırasında bir hata oluştu.');
      setTimeout(() => setActivityToast(null), 3000);
    } finally {
      setIsCloudSyncing(false);
    }
  };

  // Manual Sync Down Handler (Forced restore)
  const handleManualSyncDown = async () => {
    if (!currentUser) {
      setShowGoogleAuthModal(true);
      return;
    }
    setIsCloudSyncing(true);
    try {
      await clearFirestoreQuotaExceeded();
      const [cloudData] = await Promise.all([
        loadUserDataFromCloud(currentUser.uid, currentUser.email),
        loadClassBehaviorFromCloud(currentUser.uid, currentUser.email, {
          forceServer: true,
          forceReplaceLocal: true,
          clearQuotaLock: true,
        }),
      ]);
      if (cloudData) {
        if (cloudData.students && Array.isArray(cloudData.students) && cloudData.students.length > 0) {
          const mergedStudents = mergeStudentLists(students, cloudData.students, currentUser.email);
          setStudents(mergedStudents);
          saveStudents(mergedStudents, currentUser.uid);
        }
        if (cloudData.homeworkData && Object.keys(cloudData.homeworkData).length > 0) {
          const currentLocal = loadHomeworkData(currentUser.uid, currentUser.email);
          const mergedHw = mergeHomeworkData(currentLocal, cloudData.homeworkData);
          saveHomeworkData(mergedHw, currentUser.uid, currentUser.email);
        }
        if (cloudData.counters) {
          const cleanedCounters = sanitizeCountersForUser(cloudData.counters, currentUser.email);
          setCountersData(cleanedCounters);
          saveCounters(cleanedCounters);
          try {
            localStorage.setItem(`olcico_class_counters_user_${currentUser.uid}`, JSON.stringify(cleanedCounters));
          } catch {}
        }
        if (cloudData.singleStatsData) {
          setSingleStatsData(prev => {
            const merged = mergeSingleStats(prev, cloudData.singleStatsData);
            try {
              localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
        if (cloudData.statsData) {
          setStatsData(prev => {
            const merged = mergeStatsRecords(prev, cloudData.statsData);
            try {
              localStorage.setItem('mathGameStats_v1', JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
        if (cloudData.groupStatsData) {
          setGroupStatsData(prev => {
            const merged = mergeGroupStats(prev, cloudData.groupStatsData);
            try {
              localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
        if (cloudData.selectedStudentIds && Array.isArray(cloudData.selectedStudentIds)) {
          setSelectedStudentIds(cloudData.selectedStudentIds);
        }
        if (cloudData.lastSyncedAt) {
          setLastCloudSyncedAt(cloudData.lastSyncedAt);
        }
        setActivityToast('Buluttan tüm veriler ve soru çözümleri başarıyla güncellendi! 📥');
        setTimeout(() => setActivityToast(null), 3000);
      } else {
        setActivityToast('Bulutta henüz kayıtlı veri bulunamadı.');
        setTimeout(() => setActivityToast(null), 3000);
      }
    } catch (err) {
      console.error('Manual sync down error:', err);
      setActivityToast('Geri yükleme sırasında bir hata oluştu.');
      setTimeout(() => setActivityToast(null), 3000);
    } finally {
      setIsCloudSyncing(false);
    }
  };

  // Manual Student Recovery Handler (Searches cloud, legacy, vault, and backup storage strictly for active user)
  const handleManualRecovery = async () => {
    setIsCloudSyncing(true);
    try {
      let combinedStudents: Student[] = [...students];

      // 1. If user is logged in, fetch from their personal cloud record and merge
      if (currentUser) {
        const cloudData = await loadUserDataFromCloud(currentUser.uid, currentUser.email);
        if (cloudData && Array.isArray(cloudData.students) && cloudData.students.length > 0) {
          const cleanedCloud = sanitizeStudentsForUser(cloudData.students, currentUser.email);
          combinedStudents = mergeStudentLists(combinedStudents, cleanedCloud);
        }
      }

      // 2. Recover from vault & local backup slots strictly for active user/email
      const recoveredLocal = recoverLegacyOrBackupStudents(currentUser?.uid, currentUser?.email);
      if (recoveredLocal && recoveredLocal.length > 0) {
        const cleanedLocal = sanitizeStudentsForUser(recoveredLocal, currentUser?.email);
        combinedStudents = mergeStudentLists(combinedStudents, cleanedLocal);
      }

      // 3. Also check multi-user vault explicitly for this user only
      if (currentUser?.uid) {
        const fromVaultUid = loadFromMultiUserVault(currentUser.uid);
        if (fromVaultUid && fromVaultUid.length > 0) {
          const cleanedVaultUid = sanitizeStudentsForUser(fromVaultUid, currentUser.email);
          combinedStudents = mergeStudentLists(combinedStudents, cleanedVaultUid);
        }
      }
      if (currentUser?.email) {
        const fromVaultEmail = loadFromMultiUserVault(currentUser.email);
        if (fromVaultEmail && fromVaultEmail.length > 0) {
          const cleanedVaultEmail = sanitizeStudentsForUser(fromVaultEmail, currentUser.email);
          combinedStudents = mergeStudentLists(combinedStudents, cleanedVaultEmail);
        }
      }

      combinedStudents = sanitizeStudentsForUser(combinedStudents, currentUser?.email);
      const totalSolved = calculateStudentListTotalSolved(combinedStudents);
      const recoveredHw = recoverAllPossibleHomeworkData(currentUser?.uid, currentUser?.email);

      if (combinedStudents.length > 0 && (!isDefaultSampleList(combinedStudents) || totalSolved > 0)) {
        currentLoadedUserRef.current = currentUser?.uid || null;
        setStudents(combinedStudents);
        saveStudents(combinedStudents, currentUser?.uid);
        if (currentUser?.uid) {
          saveToMultiUserVault(currentUser.uid, combinedStudents, { userId: currentUser.uid, userEmail: currentUser.email || undefined });
          if (currentUser.email) {
            saveToMultiUserVault(currentUser.email, combinedStudents, { userId: currentUser.uid, userEmail: currentUser.email });
          }
          await saveUserDataToCloud(currentUser.uid, combinedStudents, countersData, selectedStudentIds, currentUser.email, recoveredHw, true);
        }
        setActivityToast(`Kayıtlı öğrencileriniz (${combinedStudents.length} öğrenci, ${totalSolved} çözülen soru) ve ödevleriniz başarıyla kurtarıldı ve yedeklendi! 🎉`);
        setTimeout(() => setActivityToast(null), 4000);
        return;
      } else if (currentUser && calculateTotalHomework(recoveredHw) > 0) {
        await saveUserDataToCloud(currentUser.uid, students, countersData, selectedStudentIds, currentUser.email, recoveredHw, true);
        setActivityToast('Ödev akvaryumu verileriniz yedekten başarıyla kurtarıldı! 🐠');
        setTimeout(() => setActivityToast(null), 4000);
        return;
      }

      setActivityToast('Kurtarılacak farklı bir öğrenci kaydı bulunamadı.');
      setTimeout(() => setActivityToast(null), 3000);
    } catch (err) {
      console.error('Manual recovery error:', err);
      setActivityToast('Kurtarma sırasında bir hata oluştu.');
      setTimeout(() => setActivityToast(null), 3000);
    } finally {
      setIsCloudSyncing(false);
    }
  };

  // Auto-persist students state changes to localStorage for active user
  useEffect(() => {
    const targetUid = currentUser?.uid || null;
    // CRITICAL: Do not write stale students if the active user's data is still loading!
    if (currentLoadedUserRef.current !== targetUid) {
      return;
    }
    saveStudents(students, targetUid);
  }, [students, currentUser]);

  // Her sabah saat 10:00'da otomatik bulut & yerel yedekleme sistemi (Ref tabanlı, soru çözümlerinde yeniden başlatılmaz)
  useEffect(() => {
    const stopScheduler = startDailyAutoBackupScheduler(
      () => latestCloudStateRef.current,
      (msg) => {
        setActivityToast(msg);
        setTimeout(() => setActivityToast(null), 4000);
      }
    );
    return () => {
      stopScheduler();
    };
  }, [currentUser?.uid]);

  // Clean up selected student slots only if a student was completely deleted from roster
  useEffect(() => {
    const validIds = new Set(students.map(s => s.id));
    setSelectedStudentIds(prev => {
      let changed = false;
      const updated = prev.map(id => {
        if (id && !validIds.has(id)) {
          changed = true;
          return null;
        }
        return id;
      });
      return changed ? updated : prev;
    });
  }, [students]);

  // Memoized students for current active grade
  const currentGradeStudents = useMemo(() => {
    return students.filter(s => s.grade === activeGradeNumber);
  }, [students, activeGradeNumber]);

  const handleClassClick = (category: GradeCategoryKey) => {
    const updated = recordClassClick(category);
    setCountersData(updated);
  };

  const [statsData, setStatsData] = useState<Record<string, StatRecord>>(() => {
    try {
      return JSON.parse(localStorage.getItem('mathGameStats_v1') || '{}');
    } catch {
      return {};
    }
  });

  const DEFAULT_GROUP_STATS: GroupStatsRecord = {
    grup1: { id: 'grup1', name: '1. GRUP', badge: '🥇', color: 'blue', dogru: 0, yanlis: 0, wins: 0, topicStats: {} },
    grup2: { id: 'grup2', name: '2. GRUP', badge: '🥈', color: 'rose', dogru: 0, yanlis: 0, wins: 0, topicStats: {} },
    grup3: { id: 'grup3', name: '3. GRUP', badge: '🥉', color: 'emerald', dogru: 0, yanlis: 0, wins: 0, topicStats: {} },
  };

  const [groupStatsData, setGroupStatsData] = useState<GroupStatsRecord>(() => {
    try {
      const raw = localStorage.getItem('mathGameGroupStats_v1');
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore
    }
    return DEFAULT_GROUP_STATS;
  });

  const DEFAULT_SINGLE_STATS: SinglePlayerStatsRecord = {
    dogru: 0,
    yanlis: 0,
    wins: 0,
    topicStats: {}
  };

  const topicsByGrade = useMemo(() => ({
    1: {
      ...topics1stGrade,
      ...(halatCekmeTopics['halat_toplama'] ? { halat_toplama: halatCekmeTopics['halat_toplama'] } : {}),
      ...(halatCekmeTopics['halat_cikarma'] ? { halat_cikarma: halatCekmeTopics['halat_cikarma'] } : {}),
    },
    2: {
      ...topics2ndGrade,
      ...(halatCekmeTopics['halat_toplama_g2'] ? { halat_toplama_g2: halatCekmeTopics['halat_toplama_g2'] } : {}),
      ...(halatCekmeTopics['halat_cikarma_g2'] ? { halat_cikarma_g2: halatCekmeTopics['halat_cikarma_g2'] } : {}),
    },
    3: {
      ...topics3rdGrade,
      ...(halatCekmeTopics['halat_toplama_g3'] ? { halat_toplama_g3: halatCekmeTopics['halat_toplama_g3'] } : {}),
    },
    4: {
      ...topics4thGrade,
      ...(halatCekmeTopics['halat_toplama_g4'] ? { halat_toplama_g4: halatCekmeTopics['halat_toplama_g4'] } : {}),
      ...(halatCekmeTopics['halat_carpma_g4'] ? { halat_carpma_g4: halatCekmeTopics['halat_carpma_g4'] } : {}),
      ...(halatCekmeTopics['halat_bolme_g4'] ? { halat_bolme_g4: halatCekmeTopics['halat_bolme_g4'] } : {}),
    },
  }), []);

  const [singleStatsData, setSingleStatsData] = useState<SinglePlayerStatsRecord>(() => {
    try {
      const raw = localStorage.getItem('mathGameSingleStats_v1');
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore
    }
    return DEFAULT_SINGLE_STATS;
  });

  const handleResetGradeStats = (grade: number) => {
    // 1. Get all topic keys for this grade
    const gradeTopicsObj = (topicsByGrade as any)[grade] || {};
    const gradeTopicKeys = new Set([
      ...Object.keys(gradeTopicsObj),
      ...getCurriculumTopicsForGrade(grade).map(t => t.key)
    ]);
    const gradePrefix = `g${grade}_`;
    const gradePrefixAlt = `grade${grade}_`;

    // 2. Reset single player stats for this grade's topics
    try {
      const rawSingle = localStorage.getItem('mathGameSingleStats_v1');
      const currentSingle: SinglePlayerStatsRecord = rawSingle
        ? JSON.parse(rawSingle)
        : { dogru: 0, yanlis: 0, wins: 0, topicStats: {} };
      if (currentSingle.topicStats) {
        Object.keys(currentSingle.topicStats).forEach(key => {
          if (gradeTopicKeys.has(key) || key.startsWith(gradePrefix) || key.startsWith(gradePrefixAlt)) {
            delete currentSingle.topicStats[key];
          }
        });
      }
      let remainingDogru = 0;
      let remainingYanlis = 0;
      if (currentSingle.topicStats) {
        Object.values(currentSingle.topicStats).forEach(st => {
          remainingDogru += st.dogru || 0;
          remainingYanlis += st.yanlis || 0;
        });
      }
      currentSingle.dogru = remainingDogru;
      currentSingle.yanlis = remainingYanlis;
      if (grade === 2 || grade === selectedGrade) {
        currentSingle.wins = 0;
      }
      localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(currentSingle));
      setSingleStatsData({ ...currentSingle });
    } catch (e) {
      console.error('Error resetting grade single stats:', e);
    }

    // 3. Reset statsData for this grade's topics
    try {
      const rawStats = localStorage.getItem('mathGameStats_v1');
      const currentStats: Record<string, StatRecord> = rawStats ? JSON.parse(rawStats) : {};
      Object.keys(currentStats).forEach(key => {
        if (gradeTopicKeys.has(key) || key.startsWith(gradePrefix) || key.startsWith(gradePrefixAlt)) {
          delete currentStats[key];
        }
      });
      localStorage.setItem('mathGameStats_v1', JSON.stringify(currentStats));
      setStatsData({ ...currentStats });
    } catch (e) {
      console.error('Error resetting grade statsData:', e);
    }

    // 4. Reset group stats for this grade's topics
    try {
      const rawGroup = localStorage.getItem('mathGameGroupStats_v1');
      const currentGroup: GroupStatsRecord = rawGroup ? JSON.parse(rawGroup) : { ...DEFAULT_GROUP_STATS };
      Object.keys(currentGroup).forEach(grpKey => {
        const grp = currentGroup[grpKey];
        if (grp && grp.topicStats) {
          Object.keys(grp.topicStats).forEach(key => {
            if (gradeTopicKeys.has(key) || key.startsWith(gradePrefix) || key.startsWith(gradePrefixAlt)) {
              delete grp.topicStats[key];
            }
          });
          let remainingDogru = 0;
          let remainingYanlis = 0;
          Object.values(grp.topicStats).forEach(st => {
            remainingDogru += st.dogru || 0;
            remainingYanlis += st.yanlis || 0;
          });
          grp.dogru = remainingDogru;
          grp.yanlis = remainingYanlis;
        }
      });
      localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(currentGroup));
      setGroupStatsData({ ...currentGroup });
    } catch (e) {
      console.error('Error resetting grade groupStats:', e);
    }

    // 5. Reset students' stats for this grade
    const updatedStudents = resetGradeStudentStats(grade);
    setStudents(updatedStudents);

    // 6. Sync to cloud if user is authenticated (debounced/diffed)
    if (currentUser) {
      triggerImmediateCloudSync(updatedStudents, countersData, selectedStudentIds, false);
    }
  };

  const handleResetTopicStats = (topicKey: string, grade?: number) => {
    // 1. Single player stats for this specific topic
    try {
      const rawSingle = localStorage.getItem('mathGameSingleStats_v1');
      const currentSingle: SinglePlayerStatsRecord = rawSingle
        ? JSON.parse(rawSingle)
        : { dogru: 0, yanlis: 0, wins: 0, topicStats: {} };
      if (currentSingle.topicStats && currentSingle.topicStats[topicKey]) {
        delete currentSingle.topicStats[topicKey];
        let remainingDogru = 0;
        let remainingYanlis = 0;
        Object.values(currentSingle.topicStats).forEach(st => {
          remainingDogru += st.dogru || 0;
          remainingYanlis += st.yanlis || 0;
        });
        currentSingle.dogru = remainingDogru;
        currentSingle.yanlis = remainingYanlis;
        localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(currentSingle));
        setSingleStatsData({ ...currentSingle });
      }
    } catch (e) {
      console.error('Error resetting topic single stats:', e);
    }

    // 2. statsData for this specific topic
    try {
      const rawStats = localStorage.getItem('mathGameStats_v1');
      const currentStats: Record<string, StatRecord> = rawStats ? JSON.parse(rawStats) : {};
      if (currentStats[topicKey]) {
        delete currentStats[topicKey];
        localStorage.setItem('mathGameStats_v1', JSON.stringify(currentStats));
        setStatsData({ ...currentStats });
      }
    } catch (e) {
      console.error('Error resetting topic statsData:', e);
    }

    // 3. groupStatsData for this specific topic
    try {
      const rawGroup = localStorage.getItem('mathGameGroupStats_v1');
      const currentGroup: GroupStatsRecord = rawGroup ? JSON.parse(rawGroup) : { ...DEFAULT_GROUP_STATS };
      let changed = false;
      Object.keys(currentGroup).forEach(grpKey => {
        const grp = currentGroup[grpKey];
        if (grp && grp.topicStats && grp.topicStats[topicKey]) {
          delete grp.topicStats[topicKey];
          let remainingDogru = 0;
          let remainingYanlis = 0;
          Object.values(grp.topicStats).forEach(st => {
            remainingDogru += st.dogru || 0;
            remainingYanlis += st.yanlis || 0;
          });
          grp.dogru = remainingDogru;
          grp.yanlis = remainingYanlis;
          changed = true;
        }
      });
      if (changed) {
        localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(currentGroup));
        setGroupStatsData({ ...currentGroup });
      }
    } catch (e) {
      console.error('Error resetting topic groupStats:', e);
    }

    // 4. Students stats for this specific topic
    const updatedStudents = resetTopicStatsForAllStudents(topicKey, grade);
    setStudents(updatedStudents);

    // 5. Cloud sync if authenticated (debounced/diffed)
    if (currentUser) {
      triggerImmediateCloudSync(updatedStudents, countersData, selectedStudentIds, false);
    }
  };

  const handleResetAllStats = () => {
    const keysToRemove = [
      'mathGameStats_v1',
      'mathGameGroupStats_v1',
      'mathGameSingleStats_v1',
      'mathGameBadges_v1',
      'mathGameBadgeCounts_v1',
      'mathGameTopicWins_v1',
      'openedTopics_v1',
      'mathGameStats',
      'mathGameBadges',
      'mathGameBadgeCounts',
      'mathGameTopicWins',
      'openedTopics'
    ];
    keysToRemove.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.error('Error removing key:', key, e);
      }
    });
    try {
      localStorage.setItem('mathGameStats_v1', '{}');
      localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(DEFAULT_GROUP_STATS));
      localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(DEFAULT_SINGLE_STATS));
      localStorage.setItem('mathGameBadges_v1', '[]');
      localStorage.setItem('mathGameBadgeCounts_v1', '{}');
      localStorage.setItem('mathGameTopicWins_v1', '{}');
      localStorage.setItem('openedTopics_v1', JSON.stringify(['nesne_sayisi']));
    } catch (e) {
      console.error('Error setting empty stats:', e);
    }
    setStatsData({});
    setGroupStatsData(DEFAULT_GROUP_STATS);
    setSingleStatsData(DEFAULT_SINGLE_STATS);
    setUnlockedBadges([]);
    setBadgeCounts({});
    setTopicWinCounts({});
    setOpenedTopics(['nesne_sayisi']);
    setScore(0);
    setStreak(0);
    setLives(3);
    setGameResult(null);
    setFeedbackState('none');
    setNewlyUnlockedBadge(null);

    // Reset all student stats
    const resetStudents = resetAllStudentStats(currentUser?.uid, currentUser?.email);
    setStudents(resetStudents);

    // Reset all category and question counters to zero
    const clearedCounters = resetAllCounters();
    setCountersData(clearedCounters);

    // Cloud sync (debounced/diffed)
    if (currentUser) {
      triggerImmediateCloudSync(resetStudents, clearedCounters, selectedStudentIds, false);
    }
  };

  const handleResetGameStatsFromRoster = (grade?: number | 'ALL') => {
    if (grade === 'ALL' || !grade) {
      handleResetAllStats();
    } else {
      handleResetGradeStats(grade);
    }
  };

  const totalCorrect = Object.values(statsData).reduce<number>((sum, item) => sum + ((item as StatRecord)?.dogru || 0), 0);
  const totalCoins = totalCorrect * 10;

  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('mathGameBadges_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [badgeCounts, setBadgeCounts] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('mathGameBadgeCounts_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<BadgeItem | null>(null);

  const incrementBadgeCount = (badgeId: string, amount = 1) => {
    try {
      const existing: Record<string, number> = JSON.parse(localStorage.getItem('mathGameBadgeCounts_v1') || '{}');
      const updated = {
        ...existing,
        [badgeId]: (existing[badgeId] || 0) + amount
      };
      localStorage.setItem('mathGameBadgeCounts_v1', JSON.stringify(updated));
      setBadgeCounts(updated);
    } catch {
      // Ignore
    }
  };

  const checkAndUnlockBadges = (
    currentStats: Record<string, StatRecord>,
    curStreak: number,
    curScore: number,
    curLives: number,
    isWin?: boolean
  ) => {
    try {
      const existing: string[] = JSON.parse(localStorage.getItem('mathGameBadges_v1') || '[]');
      const newlyUnlocked: string[] = [...existing];
      let lastUnlockedBadge: BadgeItem | null = null;

      BADGES.forEach(badge => {
        if (!newlyUnlocked.includes(badge.id)) {
          const isUnlocked = badge.checkUnlocked(
            currentStats,
            curStreak,
            curScore,
            curLives,
            isWin,
            newlyUnlocked.length
          );
          if (isUnlocked) {
            newlyUnlocked.push(badge.id);
            lastUnlockedBadge = badge;
          }
        }
      });

      if (newlyUnlocked.length > existing.length) {
        localStorage.setItem('mathGameBadges_v1', JSON.stringify(newlyUnlocked));
        setUnlockedBadges(newlyUnlocked);
        if (lastUnlockedBadge) {
          setNewlyUnlockedBadge(lastUnlockedBadge);
          triggerFireworks();
          setTimeout(() => {
            setNewlyUnlockedBadge(null);
          }, 4500);
        }
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    checkAndUnlockBadges(statsData, streak, score, lives);
  }, [statsData]);

  // Record site visit & sync existing historical questions into counters
  useEffect(() => {
    recordSiteVisit();
    const synced = syncHistoricalQuestions(
      statsData,
      Object.keys(topics1stGrade),
      Object.keys(topics3rdGrade),
      Object.keys(topics4thGrade)
    );
    setCountersData(synced);

    // Sync worldwide global visitor count across all PCs
    syncAndRecordGlobalVisit((updatedData) => {
      setCountersData(prev => ({
        ...prev,
        visits: updatedData.visits
      }));
    });
  }, []);

  // Play hata.mp3 audio whenever trytry2.mp4 defeat video screen is shown
  useEffect(() => {
    if (gameState === 'gameover' && gameResult && gameResult.reason !== 'puan') {
      playMp3('/hata.mp3');
    }
  }, [gameState, gameResult]);

  // Sayı Basketi oyunu 3 kişilik modu desteklemez (1 veya 2 kişiliktir)
  useEffect(() => {
    if (showSayiBasketi && playerCountMode === 3) {
      setPlayerCountMode(2);
    }
  }, [showSayiBasketi, playerCountMode]);

  // Countdown Timer for Single Player Activities (10s per question for timed activities, 100s total session for 10 correct answers)
  useEffect(() => {
    if (gameState !== 'playing' || playerCountMode !== 1 || feedbackState !== 'none' || !currentQuestionData) {
      return;
    }

    if (timeIsUp) {
      if (isTimedTopic(currentTopic)) {
        // Özel süreli etkinlikler (soru başına 10 saniye)
        playWrongSound();
        setFeedbackState('wrong');
        kaydetIstatistik(currentTopic, false);
        if (playerCountMode === 1) {
          kaydetSingleIstatistik(currentTopic, false);
          if (selectedStudentIds[0]) {
            setStudents(prev => recordStudentAnswer(selectedStudentIds[0]!, currentTopic, false, prev, currentUser?.uid));
          }
        }
        setStreak(0);

        setLives(prev => {
          const nextLives = prev - 1;
          if (nextLives <= 0) {
            setTimeout(() => {
              setGameResult({ reason: 'can', score, livesLeft: 0 });
              setGameState('gameover');
            }, 800);
          } else {
            setTimeout(() => {
              nextQuestion(currentTopic);
            }, 900);
          }
          return nextLives;
        });
      } else {
        // Standart etkinlikler: 10 doğru için toplam 100 saniye!
        // 100 saniyede 10 doğru yapılmazsa oyun anında biter
        playWrongSound();
        setFeedbackState('wrong');
        kaydetIstatistik(currentTopic, false);
        if (playerCountMode === 1) {
          kaydetSingleIstatistik(currentTopic, false);
          if (selectedStudentIds[0]) {
            setStudents(prev => recordStudentAnswer(selectedStudentIds[0]!, currentTopic, false, prev, currentUser?.uid));
          }
        }
        setStreak(0);
        setTimeout(() => {
          setGameResult({ reason: 'sure', score, livesLeft: lives });
          setGameState('gameover');
        }, 800);
      }
      return;
    }

    // Tek kişilik geri sayım: değer store'da güncellenir, App sadece süre bitince yeniden çizilir.
    const timer = setInterval(() => {
      const next = Math.max(0, questionTimerStore.get() - 1);
      questionTimerStore.set(next);
      // Son 3 saniyede (3, 2, 1) sesli uyarı (sadece tek kişilik modda)
      if (next >= 1 && next <= 3) {
        playCountdownWarningSound(next);
      }
      if (next <= 0) {
        setTimeIsUp(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, currentTopic, feedbackState, timeIsUp, currentQuestionData, score, soundEnabled, playerCountMode, lives]);

  // Multi-Player Independent Countdown Timers (Each player has their own 10-second timer, silent to avoid confusion)
  useEffect(() => {
    if (gameState !== 'playing' || playerCountMode <= 1 || !isTimedTopic(currentTopic) || trackVictoryVideoActive) {
      return;
    }

    const timer = setInterval(() => {
      setPlayers(prevPlayers => {
        if (prevPlayers.length === 0) return prevPlayers;

        const timedOutIndices: number[] = [];
        let hasChanges = false;

        const updated = prevPlayers.map((p, idx) => {
          if (p.lives <= 0 || p.feedbackState !== 'none' || !p.currentQuestionData) {
            return p;
          }

          const currentTime = p.timeLeft ?? 10;
          if (currentTime <= 1) {
            hasChanges = true;
            timedOutIndices.push(idx);
            return {
              ...p,
              timeLeft: 0,
              feedbackState: 'wrong' as const,
              lives: p.lives - 1,
              streak: 0
            };
          } else {
            hasChanges = true;
            return {
              ...p,
              timeLeft: currentTime - 1
            };
          }
        });

        if (timedOutIndices.length > 0) {
          // In 2 and 3 player modes, no sounds are played on timeout or time completion to prevent confusion

          timedOutIndices.forEach(idx => {
            kaydetIstatistik(currentTopic, false);
            kaydetGrupIstatistik(idx, currentTopic, false);
          });

          // Check if game ends due to lives running out
          const alivePlayers = updated.filter(p => p.lives > 0);
          if (alivePlayers.length <= 1) {
            let winnerIdx = 0;
            if (alivePlayers.length === 1) {
              winnerIdx = updated.findIndex(p => p.id === alivePlayers[0].id);
            } else {
              const sorted = [...updated].sort((a, b) => b.score - a.score);
              winnerIdx = updated.findIndex(p => p.id === sorted[0].id);
            }
            if (winnerIdx < 0) winnerIdx = 0;

            // No completion sound on time expiration / timeout
            triggerFireworks();
            setDuelWinnerIndex(winnerIdx);
            kaydetGrupGalibiyet(winnerIdx);
            if (playerCountMode >= 2) {
              setPendingGameResult({
                reason: 'can',
                score: updated[winnerIdx]?.score || 0,
                livesLeft: updated[winnerIdx]?.lives || 0
              });
              setTrackVictoryVideoActive(true);
            } else {
              setGameResult({
                reason: 'can',
                score: updated[winnerIdx]?.score || 0,
                livesLeft: updated[winnerIdx]?.lives || 0
              });
              setGameState('gameover');
            }
            return updated;
          }

          // Advance question after 800ms for players who timed out but still have lives left
          setTimeout(() => {
            setPlayers(latest => {
              const nextState = [...latest];
              timedOutIndices.forEach(idx => {
                if (idx < nextState.length && nextState[idx].lives > 0) {
                  const cp = nextState[idx];
                  const qRes = generateQuestionForPlayer(currentTopic, cp.askedQuestions);
                  nextState[idx] = {
                    ...cp,
                    currentQuestionData: qRes.data,
                    shuffledOptions: qRes.shuffledOptions,
                    selectedOption: null,
                    feedbackState: 'none',
                    askedQuestions: [...cp.askedQuestions, qRes.signature],
                    timeLeft: 10
                  };
                }
              });
              return nextState;
            });
          }, 800);
        }

        return hasChanges ? updated : prevPlayers;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, playerCountMode, currentTopic, soundEnabled]);

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Handle Theme Toggle
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem('mathGameSound', next ? '1' : '0');
  };

  // Sound Synthesizer (Cevap tıklama ve geri bildirim sesleri)
  const playTone = (freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, vol = 0.15) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t0 = ctx.currentTime + delay;
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch {
      // Audio play failed or blocked
    }
  };

  const playCorrectSound = () => {
    playTone(660, 0.12, 'sine', 0, 0.15);
    playTone(880, 0.16, 'sine', 0.09, 0.15);
  };

  const playWrongSound = () => {
    playTone(200, 0.28, 'sawtooth', 0, 0.10);
  };

  const playWinSound = () => {
    [523, 659, 784, 1047].forEach((f, i) => playTone(f, 0.22, 'sine', i * 0.14, 0.16));
  };

  const playDttSound = () => {
    playMp3('/dtt.mp3');
  };

  const playNextLvlSound = () => {
    // next level sesi silindi
  };

  const playFarkliLvlSound = () => {
    playMp3('/farklilvl.mp3');
  };

  const playCountdownWarningSound = (secondsLeft: number) => {
    if (!soundEnabled) return;
    try {
      if (secondsLeft === 3) {
        playTone(587.33, 0.16, 'sine', 0, 0.4);
        playMp3('/tek.mp3');
      } else if (secondsLeft === 2) {
        playTone(659.25, 0.18, 'sine', 0, 0.45);
        playMp3('/tek.mp3');
      } else if (secondsLeft === 1) {
        playTone(784.00, 0.20, 'sine', 0, 0.5);
        playMp3('/tek.mp3');
      }
    } catch {
      // Audio error fallback
    }
  };

  // Topics configuration (1., 2., 3., 4. Sınıf Seviyeleri ve Diğer Oyunlar)
  const topics: Record<string, { title: string; desc: string; generate: () => QuestionData }> = {
    ...halatCekmeTopics,
    ...sureliExtraTopics,
    ...topicsWordGames,
    ...topics4thGrade,
    ...topics3rdGrade,
    ...topics2ndGrade,
    ...topics1stGrade,
    en_yakin_onluk: topics2ndGrade.en_yakin_onluk || {
      title: "En Yakın Onluğa Yuvarlama",
      desc: "Sayıları en yakın onluğa yuvarlama alıştırması yapıyoruz.",
      generate: () => {
        const sayi = Math.floor(Math.random() * 89) + 11;
        const birler = sayi % 10;
        const onlar = Math.floor(sayi / 10);
        const dogruOnluk = birler >= 5 ? (onlar + 1) * 10 : onlar * 10;
        const yanlislar = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].filter(o => o !== dogruOnluk).sort(() => 0.5 - Math.random()).slice(0, 3);
        return {
          question: `${sayi} sayısı hangi onluğa daha yakındır?`,
          correct: dogruOnluk,
          wrong: yanlislar,
          isLong: true
        };
      }
    }
  };

  // Helper to get topic configuration based on active grade
  const getCurrentTopicInfo = (topicKey: string, grade?: number | null) => {
    if (halatCekmeTopics[topicKey]) return halatCekmeTopics[topicKey];
    if (sureliExtraTopics[topicKey]) return sureliExtraTopics[topicKey];
    const effectiveGrade = grade !== undefined && grade !== null ? grade : selectedGrade;
    if (topicsWordGames[topicKey]) return topicsWordGames[topicKey];
    if (effectiveGrade === 1 && topics1stGrade[topicKey]) return topics1stGrade[topicKey];
    if (effectiveGrade === 3 && topics3rdGrade[topicKey]) return topics3rdGrade[topicKey];
    if (effectiveGrade === 4 && topics4thGrade[topicKey]) return topics4thGrade[topicKey];
    if (effectiveGrade === 2 && topics2ndGrade[topicKey]) return topics2ndGrade[topicKey];
    if (topics2ndGrade[topicKey]) return topics2ndGrade[topicKey];
    if (topics1stGrade[topicKey]) return topics1stGrade[topicKey];
    return topics[topicKey] || { title: 'Etkinlik', desc: '', generate: () => ({ question: '', correct: 0, wrong: [] }) };
  };

  const generateUniqueQuestion = (targetTopicKey?: string, gradeOverride?: 1 | 2 | 3 | 4): QuestionData => {
    const topicToUse = targetTopicKey || currentTopic;
    const effectiveGrade = gradeOverride !== undefined ? gradeOverride : selectedGrade;
    const currentGradeTopics = effectiveGrade === 1 
      ? topics1stGrade 
      : effectiveGrade === 3 
      ? topics3rdGrade 
      : effectiveGrade === 4
      ? topics4thGrade
      : topics2ndGrade;
    const topicConfig = halatCekmeTopics[topicToUse] || sureliExtraTopics[topicToUse] || topicsWordGames[topicToUse] || (currentGradeTopics as Record<string, { title: string; desc: string; generate: () => QuestionData }>)[topicToUse] || topics[topicToUse] || topics['nesne_sayisi'] || topics['g4_sayi_okuma_yazma'] || topics['g3_uc_basamakli_okuma_yazma'];
    let data: QuestionData;
    let imza: string;
    let deneme = 0;
    do {
      data = topicConfig.generate();
      imza = data.signature || `${JSON.stringify(data.question)}||${JSON.stringify(data.correct)}`;
      deneme++;
    } while (askedQuestions.includes(imza) && deneme < 40);

    setAskedQuestions(prev => [...prev, imza]);
    return data;
  };

  const generateQuestionForPlayer = (targetTopicKey: string, askedList: string[], gradeOverride?: 1 | 2 | 3 | 4) => {
    const topicToUse = targetTopicKey || currentTopic;
    const effectiveGrade = gradeOverride !== undefined ? gradeOverride : selectedGrade;
    const currentGradeTopics = effectiveGrade === 1 
      ? topics1stGrade 
      : effectiveGrade === 3 
      ? topics3rdGrade 
      : effectiveGrade === 4
      ? topics4thGrade
      : topics2ndGrade;
    const topicConfig = halatCekmeTopics[topicToUse] || sureliExtraTopics[topicToUse] || topicsWordGames[topicToUse] || (currentGradeTopics as Record<string, { title: string; desc: string; generate: () => QuestionData }>)[topicToUse] || topics[topicToUse] || topics['nesne_sayisi'] || topics['g4_sayi_okuma_yazma'] || topics['g3_uc_basamakli_okuma_yazma'];
    let data: QuestionData;
    let imza: string;
    let deneme = 0;
    do {
      data = topicConfig.generate();
      imza = data.signature || `${JSON.stringify(data.question)}||${JSON.stringify(data.correct)}`;
      deneme++;
    } while (askedList.includes(imza) && deneme < 40);

    const rawOptions = ensureFourOptions(data.correct, data.wrong);
    data.wrong = rawOptions.filter(x => x !== data.correct);
    const shuffled = [...rawOptions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return { data, signature: imza, shuffledOptions: shuffled };
  };

  const setQuestionAndPrepareOptions = (data: QuestionData) => {
    const rawOptions = ensureFourOptions(data.correct, data.wrong);
    data.wrong = rawOptions.filter(x => x !== data.correct);
    setCurrentQuestionData(data);
    // Fisher-Yates shuffle to randomly order options ONCE per question
    const shuffled = [...rawOptions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setShuffledOptions(shuffled);
  };

  const nextQuestion = (targetTopicKey?: string) => {
    const activeKey = targetTopicKey || currentTopic;
    setSelectedOption(null);
    setFeedbackState('none');
    // Özel süreli etkinliklerde soru başı 10s yenilenir.
    // Standart etkinliklerde 10 doğru için toplam 100s süresi sorular arasında kesintisiz devam eder.
    if (isTimedTopic(activeKey)) {
      setQuestionTimeLeft(10);
    }
    const data = generateUniqueQuestion(targetTopicKey);
    setQuestionAndPrepareOptions(data);
  };

  // 2. Sınıf Matematik test sorusu açıkken TR ↔ EN değiştirildiğinde aktif soruyu yeni dilde anında yenile
  useEffect(() => {
    const handleLangChanged = () => {
      if (gameState !== 'playing' || selectedGrade !== 2 || selectedSubject !== 'matematik' || !currentTopic) {
        return;
      }
      if (playerCountMode === 1) {
        setSelectedOption(null);
        setFeedbackState('none');
        const fresh = generateQuestionForPlayer(currentTopic, [], 2);
        setCurrentQuestionData(fresh.data);
        setShuffledOptions(fresh.shuffledOptions);
      } else {
        setPlayers(prev =>
          prev.map(p => {
            if (p.lives <= 0) return p;
            const fresh = generateQuestionForPlayer(currentTopic, [], 2);
            return {
              ...p,
              currentQuestionData: fresh.data,
              shuffledOptions: fresh.shuffledOptions,
              selectedOption: null,
              feedbackState: 'none',
            };
          })
        );
      }
    };
    window.addEventListener('app-lang-changed', handleLangChanged);
    return () => window.removeEventListener('app-lang-changed', handleLangChanged);
  }, [gameState, selectedGrade, selectedSubject, currentTopic, playerCountMode]);

  const switchPlayerCountMode = (newMode: 1 | 2 | 3) => {
    if (gameState === 'playing' && isHalatCekmeTopic(currentTopic) && newMode !== 2) {
      return;
    }
    if (showSayiBasketi && newMode === 3) {
      playMp3?.('/hata.mp3');
      return;
    }
    setPlayerCountMode(newMode);
    // 1. Oyuncu seçilmişse koru
    setSelectedStudentIds(prev => [
      prev[0] || null,
      newMode >= 2 ? (prev[1] || null) : null,
      newMode === 3 ? (prev[2] || null) : null
    ]);
    playMp3('/coin.mp3');

    // If currently in playing mode, dynamically adjust active players
    if (gameState === 'playing') {
      const playerConfigs = [
        {
          id: 1,
          name: "1. GRUP",
          avatar: "🥇 1. GRUP",
          colorTheme: {
            bg: "from-blue-950/90 via-indigo-950/90 to-slate-950/90",
            border: "border-blue-400",
            text: "text-blue-200",
            badge: "bg-blue-600 text-white",
            headerBg: "bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-700"
          }
        },
        {
          id: 2,
          name: "2. GRUP",
          avatar: "🥈 2. GRUP",
          colorTheme: {
            bg: "from-rose-950/90 via-red-950/90 to-slate-950/90",
            border: "border-rose-400",
            text: "text-rose-200",
            badge: "bg-rose-600 text-white",
            headerBg: "bg-gradient-to-r from-rose-600 via-red-600 to-amber-700"
          }
        },
        {
          id: 3,
          name: "3. GRUP",
          avatar: "🥉 3. GRUP",
          colorTheme: {
            bg: "from-emerald-950/90 via-teal-950/90 to-slate-950/90",
            border: "border-emerald-400",
            text: "text-emerald-200",
            badge: "bg-emerald-600 text-white",
            headerBg: "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700"
          }
        }
      ];

      const initialPlayers: PlayerData[] = [];
      let cumulativeAsked: string[] = [];
      for (let i = 0; i < newMode; i++) {
        const qRes = generateQuestionForPlayer(currentTopic, cumulativeAsked);
        cumulativeAsked.push(qRes.signature);
        initialPlayers.push({
          ...playerConfigs[i],
          score: 0,
          lives: 3,
          streak: 0,
          currentQuestionData: qRes.data,
          shuffledOptions: qRes.shuffledOptions,
          selectedOption: null,
          feedbackState: 'none',
          askedQuestions: [qRes.signature],
          timeLeft: 10
        });
      }

      setPlayers(initialPlayers);

      if (newMode === 1 && initialPlayers[0]?.currentQuestionData) {
        setCurrentQuestionData(initialPlayers[0].currentQuestionData);
        setShuffledOptions(initialPlayers[0].shuffledOptions);
        setScore(0);
        setLives(3);
        setStreak(0);
        setSelectedOption(null);
        setFeedbackState('none');
        setQuestionTimeLeft(getTopicTimeLimit(currentTopic));
      }
    }
  };

  // 1., 2., 3. ve 4. sınıf: Tek Kişilik & 2 Kişilik Ritmik Balon Patlatma Paneli
  const renderRitmikBalonPanelForGrade = (gradeNo: 1 | 2 | 3 | 4) => {
    const items: { key: string; step: RitmikStep; title: string }[] =
      gradeNo === 1
        ? [
            { key: 'ritmik_balon_2', step: 2, title: "2'şer Ritmik Balon (2-20)" },
            { key: 'ritmik_balon_3', step: 3, title: "3'er Ritmik Balon (3-30)" },
            { key: 'ritmik_balon_5', step: 5, title: "5'er Ritmik Balon (5-50)" },
            { key: 'ritmik_balon_10', step: 10, title: "10'ar Ritmik Balon (10-100)" },
          ]
        : gradeNo === 2
        ? [
            { key: 'ritmik_balon_3', step: 3, title: "3'er Ritmik Balon (3-30)" },
            { key: 'ritmik_balon_4', step: 4, title: "4'er Ritmik Balon (4-40)" },
            { key: 'ritmik_balon_5', step: 5, title: "5'er Ritmik Balon (5-50)" },
            { key: 'ritmik_balon_6', step: 6, title: "6'şar Ritmik Balon (6-60)" },
          ]
        : [
            { key: 'ritmik_balon_6', step: 6, title: "6'şar Ritmik Balon (6-60)" },
            { key: 'ritmik_balon_7', step: 7, title: "7'şer Ritmik Balon (7-70)" },
            { key: 'ritmik_balon_8', step: 8, title: "8'er Ritmik Balon (8-80)" },
            { key: 'ritmik_balon_9', step: 9, title: "9'ar Ritmik Balon (9-90)" },
          ];
    const isSolo = ritmikBalonPlayerMode === 1;
    return (
      <div className="p-2 sm:p-3 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#2c0f24]/90 via-[#3d1338]/85 to-[#2c0f24]/90 border-2 border-pink-500/50 shadow-[0_0_20px_rgba(236,72,153,0.25)] space-y-2 sm:space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 sm:px-2 py-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xl sm:text-2xl">🎈</span>
            <div className="min-w-0">
              <h3 className="font-black text-xs sm:text-sm md:text-base text-pink-100 uppercase tracking-wide truncate">
                {isSolo ? 'Tek Kişilik Ritmik Balon Patlatma' : '2 Kişilik Ritmik Balon Patlatma Düellosu'}
              </h3>
              <p className="text-[10px] sm:text-xs text-pink-200/80 hidden sm:block">
                {isSolo
                  ? 'Balonları sırayla patlat, kendi süreni geliştir! (İpucu gizleme, 3 can, 100s)'
                  : 'Karışık balonları sırayla patlat, ilk bitiren kazanır! (3 hata yapan yanar, 100s)'}
              </p>
            </div>
          </div>

          {/* 1 Kişilik / 2 Kişilik Mod Seçici */}
          <div
            className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/85 border border-pink-400/50 shrink-0"
            role="group"
            aria-label="Ritmik balon oyuncu modu"
          >
            <button
              type="button"
              onClick={() => {
                playMp3('/coin.mp3');
                setRitmikBalonPlayerMode(1);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isSolo
                  ? 'bg-emerald-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <UserIcon size={13} />
              <span>Tek Kişilik</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playMp3('/coin.mp3');
                setRitmikBalonPlayerMode(2);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                !isSolo
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Users size={13} />
              <span>2 Kişilik</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
          {items.map(item => (
            <TopicButtonReferenceStyle
              key={item.key}
              topicKey={item.key}
              title={item.title}
              badgeText={isSolo ? 'TEK KİŞİLİK' : '2 KİŞİLİK DÜELLO'}
              isNew={true}
              onClick={() => {
                playMp3('/op.mp3');
                setRitmikBalonStep(item.step);
                setShowRitmikBalon(true);
                setGameState('welcome');
                const idx = findActivityIndex('ritmik_balon', item.key, gradeNo);
                if (idx !== -1) {
                  setCurrentActivityIndex(idx);
                }
              }}
              categoryTheme="sayilar"
              compact
            />
          ))}
        </div>
      </div>
    );
  };

  const selectTopicAndStart = (topicKey: string, gradeOverride?: 1 | 2 | 3 | 4, skipIndexUpdate?: boolean) => {
    playMp3('/op.mp3');
    if (gradeOverride !== undefined) {
      setSelectedGrade(gradeOverride);
      setLastSelectedGrade(gradeOverride);
    }
    const effectiveGrade = gradeOverride !== undefined ? gradeOverride : (selectedGrade || 1);
    if (!skipIndexUpdate) {
      const foundActivityIdx = findActivityIndex(
        isNewActivityId(topicKey) ? topicKey : topicKey.startsWith('ritmik_balon_') ? 'ritmik_balon' : topicKey === 'geometri_tahtasi' ? 'geoboard' : topicKey === 'cisimler_acilimi' ? 'geometric_nets' : topicKey === 'onluk_birlik' ? 'onluk_birlik' : topicKey === 'sayi_basketi' ? 'sayi_basketi' : isRoundingGameKey(topicKey) ? 'onluk_yuvarlama_oyunu' : 'grade_topic',
        topicKey,
        effectiveGrade
      );
      if (foundActivityIdx !== -1) {
        setCurrentActivityIndex(foundActivityIdx);
      }
    }
    if (topicKey !== currentTopic) {
      playFarkliLvlSound();
    }

    // Reset all special activity modal views
    setShow3DLab(false);
    setShowGeoboard(false);
    setShowGeometricNets(false);
    setShowXOXGame(false);
    setShowAynisiniBul(false);
    setShowOnuBul(false);
    setShowYirmiyiBul(false);
    setShowRitmikBalon(false);
    setShowKuralliCumle(false);
    setShowSozlukSirala(false);
    setShowKelimeSirala(false);
    setShowHeceSayisi(false);
    setShowHeceMakasi(false);
    setShowYazimDedektifi(false);
    setShowGeometrikSekilleriBul(false);
    setShowDedektif5N1K(false);
    setShowOnlukBirlik(false);
    setShowSayiBasketi(false);
    setShowOnlukYuvarlamaOyunu(false);
    setShowNoktalamaAvcisi(false);
    setShowNoktalamaSurukle(false);
    setShowHarfCorbasi(false);
    setShowGeriDonusum(false);
    setShowSaglikliTabak(false);
    setShowGuvenliInternet(false);
    setShowSaglikliBuyume(false);
    setShowTrafikLevhalari(false);
    setActiveNewActivity(null);
    setActiveYerliGame(null);
    setShowIstekIhtiyac(false);
    setShowMevsimGardirobu(false);
    setShowAdresimiBiliyorum(false);
    setShowAblukaGame(false);
    setShowKureGame(false);
    setShowPentago(false);
    setShowQBitz(false);
    setShowDortluSira(false);
    setShowTrafiktenCikis(false);
    setShowHafizaMelodisi(false);
    setShowHanoiKulesi(false);
    setShowFarkliOlaniBul(false);
    setShowSudokuGame(false);
    setShowGorselliSudoku(false);
    setShowSiviTahminAkvaryum(false);
    setShowSiviOlcmeVideoModal(false);
    setShowSaatZaman(false);
    setShowMarketKasasi(false);
    setShowKesirDuvariPizza(false);
    setShowEsSesli(false);
    setShowDengeTerazisi(false);
    setWordGameType(null);

    if (isNewActivityId(topicKey)) {
      setCurrentTopic(topicKey);
      setActiveNewActivity(topicKey);
      setGameState('welcome');
      let idx = findActivityIndex(topicKey, topicKey, effectiveGrade, null, false);
      if (idx === -1) idx = findActivityIndex(topicKey, topicKey, null, null, false);
      if (idx !== -1) setCurrentActivityIndex(idx);
      return;
    }

    if (topicKey.startsWith('ritmik_balon_')) {
      const parsedStep = Number(topicKey.replace('ritmik_balon_', ''));
      const step = (parsedStep >= 2 && parsedStep <= 10 ? parsedStep : 3) as RitmikStep;
      setRitmikBalonStep(step);
      setShowRitmikBalon(true);
      setGameState('welcome');
      return;
    }

    if (topicKey === 'zaman_olcme' || topicKey === 'saat_tam' || topicKey === 'saat_yarim' || topicKey === 'saat_ceyrek_gece' || topicKey === 'saat_ceyrek_kala' || topicKey === 'g3_zaman_olcme' || topicKey === 'saat_zaman') {
      setCurrentTopic('saat_zaman');
      setSaatInitialMode(topicKey === 'saat_tam' ? 'tam' : topicKey === 'saat_yarim' ? 'yarim' : (topicKey === 'saat_ceyrek_gece' || topicKey === 'saat_ceyrek_kala') ? 'ceyrek' : 'hepsi');
      setShowSaatZaman(true);
      return;
    }
    if (topicKey === 'paralarimiz' || topicKey === 'g3_paralarimiz_lira_kurus' || topicKey === 'market_kasasi') {
      setCurrentTopic('market_kasasi');
      setShowMarketKasasi(true);
      return;
    }
    if (topicKey === 'kesirler' || topicKey === 'g3_birim_kesirler' || topicKey === 'g4_birim_kesirler_karsilastirma' || topicKey === 'kesir_duvari_pizza') {
      setCurrentTopic('kesir_duvari_pizza');
      setShowKesirDuvariPizza(true);
      return;
    }
    if (topicKey === 'tartma_olcme' || topicKey === 'g3_tartma_gram_kilogram' || topicKey === 'g4_tartma_ton_miligram' || topicKey === 'denge_terazisi') {
      setCurrentTopic('denge_terazisi');
      setShowDengeTerazisi(true);
      return;
    }
    if (topicKey === 'turkce_es_sesli' || topicKey === 'es_sesli') {
      setCurrentTopic('turkce_es_sesli');
      setShowEsSesli(true);
      return;
    }

    if (topicKey === 'standart_olmayan_sivi_olcme_video') {
      setCurrentTopic('standart_olmayan_sivi_olcme_video');
      setShowSiviOlcmeVideoModal(true);
      return;
    }
    if (topicKey === 'sivi_tahmin_akvaryum') {
      setCurrentTopic('sivi_tahmin_akvaryum');
      setShowSiviTahminAkvaryum(true);
      return;
    }
    if (topicKey === 'onluk_birlik') {
      setCurrentTopic('onluk_birlik');
      setShowOnlukBirlik(true);
      return;
    }
    if (isRoundingGameKey(topicKey)) {
      setOnlukYuvarlamaKey(topicKey);
      setCurrentTopic(getRoundingGameConfig(topicKey).statsTopic);
      setShowOnlukYuvarlamaOyunu(true);
      return;
    }
    if (topicKey === 'sayi_basketi') {
      setCurrentTopic('sayi_basketi');
      if (playerCountMode === 3) {
        setPlayerCountMode(2);
      }
      setShowSayiBasketi(true);
      return;
    }
    if (topicKey === 'geometri_tahtasi') {
      setCurrentTopic('geometri_tahtasi');
      setShowGeoboard(true);
      return;
    }
    if (topicKey === 'cisimler_acilimi') {
      setCurrentTopic('cisimler_acilimi');
      setShowGeometricNets(true);
      return;
    }
    if (topicKey === 'turkce_hece_sayisi' || topicKey === 'hece_sayisi') {
      setCurrentTopic('turkce_hece_sayisi');
      setShowHeceSayisi(true);
      return;
    }
    if (topicKey === 'turkce_sozluk_sirala' || topicKey === 'sozluk_sirala' || topicKey === 'turkce_sozcuk_sirala') {
      setCurrentTopic('turkce_sozluk_sirala');
      setShowSozlukSirala(true);
      return;
    }
    if (topicKey === 'turkce_kelime_sirala' || topicKey === 'kelime_sirala') {
      setCurrentTopic('turkce_kelime_sirala');
      setShowKelimeSirala(true);
      return;
    }
    if (topicKey === 'turkce_zit_anlam' || topicKey === 'zit_anlam') {
      setCurrentTopic('turkce_zit_anlam');
      setWordGameType('zit_anlam');
      return;
    }
    if (topicKey === 'turkce_es_anlam' || topicKey === 'es_anlam') {
      setCurrentTopic('turkce_es_anlam');
      setWordGameType('es_anlam');
      return;
    }
    if (topicKey === 'turkce_kuralli_cumle' || topicKey === 'kuralli_cumle') {
      setCurrentTopic('turkce_kuralli_cumle');
      setShowKuralliCumle(true);
      return;
    }
    setCurrentTopic(topicKey);
    setQuestionTimeLeft(getTopicTimeLimit(topicKey));
    setHasHad3StreakInSession(false);
    setHasFailedAfter3Streak(false);
    setOpenedTopics(prev => {
      if (!prev.includes(topicKey)) {
        const next = [...prev, topicKey];
        localStorage.setItem('openedTopics_v1', JSON.stringify(next));
        return next;
      }
      return prev;
    });
    setScore(0);
    setLives(3);
    setStreak(0);
    setAskedQuestions([]);
    setSelectedOption(null);
    setFeedbackState('none');
    setDuelWinnerIndex(null);
    setTrackVictoryVideoActive(false);
    setPendingGameResult(null);
    setShowPodiumVideoModal(false);

    // Initialize Players based on playerCountMode (or enforce 2 players for Halat Cekme)
    const isHalat = isHalatCekmeTopic(topicKey);
    const targetPlayerCount = isHalat ? 2 : playerCountMode;
    if (isHalat && playerCountMode !== 2) {
      setPlayerCountMode(2);
    }

    const initialPlayers: PlayerData[] = [];
    const playerConfigs = [
      {
        id: 1,
        name: "1. GRUP",
        avatar: "🥇 1. GRUP",
        colorTheme: {
          bg: "from-blue-950/90 via-indigo-950/90 to-slate-950/90",
          border: "border-blue-400",
          text: "text-blue-200",
          badge: "bg-blue-600 text-white",
          headerBg: "bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-700"
        }
      },
      {
        id: 2,
        name: "2. GRUP",
        avatar: "🥈 2. GRUP",
        colorTheme: {
          bg: "from-rose-950/90 via-red-950/90 to-slate-950/90",
          border: "border-rose-400",
          text: "text-rose-200",
          badge: "bg-rose-600 text-white",
          headerBg: "bg-gradient-to-r from-rose-600 via-red-600 to-amber-700"
        }
      },
      {
        id: 3,
        name: "3. GRUP",
        avatar: "🥉 3. GRUP",
        colorTheme: {
          bg: "from-emerald-950/90 via-teal-950/90 to-slate-950/90",
          border: "border-emerald-400",
          text: "text-emerald-200",
          badge: "bg-emerald-600 text-white",
          headerBg: "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700"
        }
      }
    ];

    let cumulativeAsked: string[] = [];
    for (let i = 0; i < targetPlayerCount; i++) {
      const qRes = generateQuestionForPlayer(topicKey, cumulativeAsked, gradeOverride);
      cumulativeAsked.push(qRes.signature);
      initialPlayers.push({
        ...playerConfigs[i],
        score: 0,
        lives: 3,
        streak: 0,
        currentQuestionData: qRes.data,
        shuffledOptions: qRes.shuffledOptions,
        selectedOption: null,
        feedbackState: 'none',
        askedQuestions: [qRes.signature],
        timeLeft: 10
      });
    }

    setPlayers(initialPlayers);

    // Single player setup
    if (targetPlayerCount === 1 && initialPlayers[0]?.currentQuestionData) {
      setCurrentQuestionData(initialPlayers[0].currentQuestionData);
      setShuffledOptions(initialPlayers[0].shuffledOptions);
    }

    // Seçili öğrenci varsa koru, listede yoksa temizle (isim seçildikten sonra oyuna başlandığında sıfırlanmasın)
    setSelectedStudentIds(prev => [
      prev[0] && students.some(s => s.id === prev[0]) ? prev[0] : null,
      prev[1] && students.some(s => s.id === prev[1]) ? prev[1] : null,
      prev[2] && students.some(s => s.id === prev[2]) ? prev[2] : null
    ]);
    setGameState('playing');
  };

  const handleForwardNavigation = () => {
    // 1. If playing, move to next question
    if (gameState === 'playing') {
      if (playerCountMode > 1) {
        setPlayers(prev => prev.map(p => {
          const qRes = generateQuestionForPlayer(currentTopic, p.askedQuestions);
          return {
            ...p,
            currentQuestionData: qRes.data,
            shuffledOptions: qRes.shuffledOptions,
            selectedOption: null,
            feedbackState: 'none',
            askedQuestions: [...p.askedQuestions, qRes.signature],
            timeLeft: 10
          };
        }));
      } else {
        nextQuestion(currentTopic);
      }
      return;
    }

    // 2. If on Grade selection screen
    if (selectedGrade === null) {
      const g = lastSelectedGrade || 1;
      setSelectedGrade(g);
      setLastSelectedGrade(g);
      return;
    }

    // 3. If in Grade screen and no category selected
    if (selectedCategoryId === null) {
      const cat = lastSelectedCategoryId || (selectedGrade === 4 ? 'g4_tema1' : selectedGrade === 3 ? 'g3_tema1' : 'sayilar');
      setSelectedCategoryId(cat);
      setLastSelectedCategoryId(cat);
      return;
    }

    // 4. If in category view and topic modal not open
    if (!showTopicModal && !show3DLab && !showGeoboard && !showGeometricNets && !showKuralliCumle && !showHeceSayisi && !showSozlukSirala && !showGeometrikSekilleriBul && !showOtherGamesModal && !showEnglishGamesModal && !showBilsemHub && activeBilsemActivityId === null && !showXOXGame && !showAynisiniBul && !showOnuBul && !showYirmiyiBul && wordGameType === null) {
      if (selectedCategoryId === 'diger_oyunlar') {
        const firstGame = selectedGrade === 1 
          ? 'halat_toplama_1' 
          : selectedGrade === 2 
          ? 'halat_toplama_2' 
          : selectedGrade === 3 
          ? 'halat_toplama_3' 
          : 'halat_toplama_4';
        selectTopicAndStart(firstGame, (selectedGrade || 2) as 1 | 2 | 3 | 4);
        return;
      }
      setShowTopicModal(true);
      return;
    }

    // 5. If topic modal is open, start game
    if (showTopicModal) {
      setShowTopicModal(false);
      selectTopicAndStart(currentTopic);
      setGameState('playing');
      return;
    }
  };

  // -------------------------------------------------------------
  // ALL ACTIVITIES REGISTRY & INSTANT FORWARD/BACKWARD NAVIGATION
  // (1. Sınıftan 6. İngilizce Oyunlara Kadar Tüm Etkinlikler Sırayla)
  // -------------------------------------------------------------
  const allActivitiesList = ALL_ACTIVITIES_LIST;

  const switchToActivityByIndex = (index: number) => {
    if (index < 0 || index >= ALL_ACTIVITIES_LIST.length) return;
    const entry = ALL_ACTIVITIES_LIST[index];
    if (!entry) return;

    setCurrentActivityIndex(index);
    playFarkliLvlSound();

    setShow3DLab(false);
    setShowGeoboard(false);
    setShowGeometricNets(false);
    setShowXOXGame(false);
    setShowAynisiniBul(false);
    setShowOnuBul(false);
    setShowYirmiyiBul(false);
    setShowRitmikBalon(false);
    setShowCarpimBalon(false);
    setShowKuralliCumle(false);
    setShowSozlukSirala(false);
    setShowKelimeSirala(false);
    setShowHeceMakasi(false);
    setShowYazimDedektifi(false);
    setShowHeceSayisi(false);
    setShowGeometrikSekilleriBul(false);
    setShowDedektif5N1K(false);
    setShowOnlukBirlik(false);
    setShowSayiBasketi(false);
    setShowOnlukYuvarlamaOyunu(false);
    setShowSatirSonuHece(false);
    setShowLessonVideo(false);
    setShowNoktalamaAvcisi(false);
    setShowNoktalamaSurukle(false);
    setShowHarfCorbasi(false);
    setShowGeriDonusum(false);
    setShowSaglikliTabak(false);
    setShowGuvenliInternet(false);
    setShowSaglikliBuyume(false);
    setShowTrafikLevhalari(false);
    setActiveNewActivity(null);
    setActiveYerliGame(null);
    setShowIstekIhtiyac(false);
    setShowMevsimGardirobu(false);
    setShowAdresimiBiliyorum(false);
    setShowAblukaGame(false);
    setShowKureGame(false);
    setShowPentago(false);
    setShowQBitz(false);
    setShowDortluSira(false);
    setShowTrafiktenCikis(false);
    setShowHafizaMelodisi(false);
    setShowHanoiKulesi(false);
    setShowFarkliOlaniBul(false);
    setShowSudokuGame(false);
    setShowGorselliSudoku(false);
    setShowSchoolLifeGame(false);
    setShowSiviTahminAkvaryum(false);
    setShowSiviOlcmeVideoModal(false);
    setShowSaatZaman(false);
    setShowMarketKasasi(false);
    setShowKesirDuvariPizza(false);
    setShowEsSesli(false);
    setShowDengeTerazisi(false);
    setShowKodlamaMutfagi(false);
    setShowOtherGamesModal(false);
    setShowAkilZekaHub(false);
    setShowEnglishGamesModal(false);
    setShowTopicModal(false);
    setShowStatsModal(false);
    setShowPodiumVideoModal(false);
    setTrackVictoryVideoActive(false);
    setWordGameType(null);
    setOpenedFromOtherGamesModal(entry.id.startsWith('other_'));

    if (entry.type === 'grade_topic' && entry.topicKey) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId(getCategoryIdForTopic(entry.topicKey));
      }
      selectTopicAndStart(entry.topicKey, entry.grade, true);
    } else if (entry.type === 'geometric_nets' || entry.topicKey === 'cisimler_acilimi') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId(getCategoryIdForTopic('geometrik_sekil_cisim'));
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowGeometricNets(true);
    } else if (entry.type === 'geoboard' || entry.topicKey === 'geometri_tahtasi') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId(getCategoryIdForTopic('geometrik_sekil_cisim'));
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowGeoboard(true);
    } else if (entry.type === '3d_lab') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShow3DLab(true);
    } else if (entry.type === 'aynisini_bul') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowAynisiniBul(true);
    } else if (entry.type === 'onu_bul') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowOnuBul(true);
    } else if (entry.type === 'yirmiyi_bul') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowYirmiyiBul(true);
    } else if (entry.type === 'ritmik_balon') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId(entry.grade === 3 ? 'g3_tema1' : entry.grade === 4 ? 'g4_tema1' : 'sayilar');
      } else {
        setSelectedGrade(2);
      }
      setRitmikBalonPlayerMode(entry.id === 'other_ritmik_balon_solo' ? 1 : 2);
      {
        const ps = Number(String(entry.topicKey || '').replace('ritmik_balon_', ''));
        setRitmikBalonStep((ps >= 2 && ps <= 10 ? ps : 3) as RitmikStep);
      }
      setGameState('welcome');
      setShowRitmikBalon(true);
    } else if (entry.type === 'carpim_balon') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId('diger_oyunlar');
      } else {
        setSelectedGrade(2);
      }
      {
        const ps = Number(String(entry.topicKey || '').replace('carpim_balon_', ''));
        setCarpimBalonStep((ps >= 2 && ps <= 6 ? ps : 2) as 2 | 3 | 4 | 5 | 6);
      }
      setGameState('welcome');
      setShowCarpimBalon(true);
    } else if (entry.type === 'xox') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowXOXGame(true);
    } else if (entry.type === 'kuralli_cumle' || entry.id.includes('kuralli_cumle')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowKuralliCumle(true);
    } else if (entry.type === 'sozluk_sirala' || entry.id.includes('sozluk_sirala')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowSozlukSirala(true);
    } else if (entry.type === 'kelime_sirala' || entry.id.includes('kelime_sirala')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowKelimeSirala(true);
    } else if (entry.type === 'hece_makasi' || entry.id.includes('hece_makasi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowHeceMakasi(true);
    } else if (entry.type === 'yazim_dedektifi' || entry.id.includes('yazim_dedektifi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowYazimDedektifi(true);
    } else if (entry.type === 'hece_sayisi' || entry.id.includes('hece_sayisi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowHeceSayisi(true);
    } else if (entry.type === 'geometrik_sekilleri_bul' || entry.id.includes('geometrik_sekilleri_bul')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowGeometrikSekilleriBul(true);
    } else if (entry.type === 'onluk_birlik') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId(getCategoryIdForTopic('onluk_birlik'));
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowOnlukBirlik(true);
    } else if (entry.type === 'onluk_yuvarlama_oyunu') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId(entry.grade === 3 ? 'g3_tema1' : entry.grade === 4 ? 'g4_tema1' : 'sayilar');
      } else {
        setSelectedGrade(2);
      }
      setOnlukYuvarlamaKey(entry.topicKey || 'en_yakin_onluk_oyunu');
      setGameState('welcome');
      setShowOnlukYuvarlamaOyunu(true);
    } else if (entry.type === 'sayi_basketi' || entry.topicKey === 'sayi_basketi' || entry.id.includes('sayi_basketi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId('sayilar');
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowSayiBasketi(true);
    } else if (entry.type === 'dedektif_5n1k' || entry.id.includes('dedektif_5n1k')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowDedektif5N1K(true);
    } else if (entry.type === 'lesson_video') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        if (entry.categoryLabel?.includes('Türkçe') || entry.id.includes('turkce')) {
          setSelectedSubject('turkce');
        }
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowLessonVideo(true);
    } else if (entry.type === 'satir_sonu_hece' || entry.id.includes('satir_sonu_hece')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowSatirSonuHece(true);
    } else if (entry.type === 'noktalama_avcisi' || entry.id.includes('noktalama_avcisi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowNoktalamaAvcisi(true);
    } else if (entry.type === 'noktalama_surukle' || entry.id.includes('noktalama_surukle')) {
      setSelectedGrade(2);
      setLastSelectedGrade(2);
      setSelectedSubject('turkce');
      setGameState('welcome');
      setShowNoktalamaSurukle(true);
    } else if (entry.type === 'harf_corbasi' || entry.id.includes('harf_corbasi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowHarfCorbasi(true);
    } else if (entry.type === 'geri_donusum' || entry.id.includes('geri_donusum')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowGeriDonusum(true);
    } else if (
      entry.type === 'yerli_teknoloji_filosu' ||
      entry.type === 'yerli_muhendislik_atolyesi' ||
      entry.type === 'yerli_kimim_ben' ||
      entry.type === 'yerli_savunma_puzzle'
    ) {
      setSelectedGrade(null);
      setGameState('welcome');
      setOpenedFromOtherGamesModal(true);
      setActiveYerliGame(entry.type);
    } else if (entry.type === 'saglikli_tabak' || entry.id.includes('saglikli_tabak')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowSaglikliTabak(true);
    } else if (entry.type === 'istek_ihtiyac' || entry.id.includes('istek_ihtiyac')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowIstekIhtiyac(true);
    } else if (entry.type === 'mevsim_gardirobu' || entry.id.includes('mevsim_gardirobu')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowMevsimGardirobu(true);
    } else if (entry.type === 'abluka' || entry.id.includes('abluka')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowAblukaGame(true);
    } else if (entry.type === 'kure' || entry.id === 'other_kure') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowKureGame(true);
    } else if (entry.type === 'pentago' || entry.id === 'other_pentago') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowPentago(true);
    } else if (entry.type === 'qbitz' || entry.id === 'other_qbitz') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowQBitz(true);
    } else if (entry.type === 'dortlu_sira' || entry.id === 'other_dortlu_sira') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowDortluSira(true);
    } else if (entry.type === 'trafikten_cikis' || entry.id === 'other_trafikten_cikis') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowTrafiktenCikis(true);
    } else if (entry.type === 'hafiza_melodisi' || entry.id === 'other_hafiza_melodisi') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowHafizaMelodisi(true);
    } else if (entry.type === 'hanoi_kulesi' || entry.id === 'other_hanoi_kulesi') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowHanoiKulesi(true);
    } else if (entry.type === 'farkli_olani_bul' || entry.id === 'other_farkli_olani_bul') {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowFarkliOlaniBul(true);
    } else if (entry.type === 'gorselli_sudoku' || entry.id === 'other_gorselli_sudoku' || entry.id.includes('gorselli_sudoku')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowGorselliSudoku(true);
    } else if (entry.type === 'sudoku' || (entry.id.includes('sudoku') && !entry.id.includes('gorselli'))) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowSudokuGame(true);
    } else if (entry.type === 'school_life' || entry.id === 'english_school_life') {
      setSelectedGrade(null);
      setGameState('welcome');
      setShowSchoolLifeGame(true);
    } else if (entry.type === 'sivi_olcme_video' || entry.id.includes('standart_olmayan_sivi_olcme_video')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId('geometri');
      } else {
        setSelectedGrade(2);
      }
      setGameState('welcome');
      setShowSiviOlcmeVideoModal(true);
    } else if (entry.type === 'sivi_tahmin_akvaryum' || entry.id.includes('sivi_tahmin_akvaryum')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
        setSelectedCategoryId(getCategoryIdForTopic('sivi_olcme'));
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowSiviTahminAkvaryum(true);
    } else if (entry.type === 'word_game' && entry.wordGameType) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setWordGameType(entry.wordGameType);
    } else if (entry.type === 'saat_zaman' || entry.id.includes('saat_zaman')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowSaatZaman(true);
    } else if (entry.type === 'market_kasasi' || entry.id.includes('market_kasasi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowMarketKasasi(true);
    } else if (entry.type === 'kesir_duvari_pizza' || entry.id.includes('kesir_duvari_pizza')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowKesirDuvariPizza(true);
    } else if (entry.type === 'es_sesli' || entry.id.includes('es_sesli')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowEsSesli(true);
    } else if (entry.type === 'denge_terazisi' || entry.id.includes('denge_terazisi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowDengeTerazisi(true);
    } else if (entry.type === 'kodlama_mutfagi' || entry.id.includes('kodlama_mutfagi')) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      } else {
        setSelectedGrade(null);
      }
      setGameState('welcome');
      setShowKodlamaMutfagi(true);
    } else if (entry.type === 'guvenli_internet' || entry.id.includes('guvenli_internet')) {
      setSelectedGrade(2);
      setSelectedSubject('hayat_bilgisi');
      setGameState('welcome');
      setShowGuvenliInternet(true);
    } else if (entry.type === 'saglikli_buyume' || entry.id.includes('saglikli_buyume')) {
      setSelectedGrade(2);
      setSelectedSubject('hayat_bilgisi');
      setGameState('welcome');
      setShowSaglikliBuyume(true);
    } else if (entry.type === 'trafik_levhalari' || entry.id.includes('trafik_levhalari')) {
      setSelectedGrade(2);
      setSelectedSubject('hayat_bilgisi');
      setGameState('welcome');
      setShowTrafikLevhalari(true);
    } else if (isNewActivityId(entry.type)) {
      if (entry.grade) {
        setSelectedGrade(entry.grade);
        setLastSelectedGrade(entry.grade);
      }
      if (entry.grade === 2 && entry.categoryLabel.includes('Türkçe')) {
        setSelectedSubject('turkce');
      } else if (entry.grade === 2 && entry.categoryLabel.includes('Hayat Bilgisi')) {
        setSelectedSubject('hayat_bilgisi');
      } else if (entry.grade === 2) {
        setSelectedSubject('matematik');
      }
      setGameState('welcome');
      setCurrentTopic(entry.type);
      setActiveNewActivity(entry.type);
    }

    setActivityToast(`[${index + 1}/${ALL_ACTIVITIES_LIST.length}] ${entry.categoryLabel} ➜ ${entry.title}`);
    setTimeout(() => {
      setActivityToast(null);
    }, 2800);
  };

  /**
   * Aktif oyun veya menü durumuna göre ALL_ACTIVITIES_LIST içerisindeki
   * güncel indeks numarasını anında ve hatasız tespit eder.
   */
  const getCurrentLiveActivityIndex = (): number => {
    // 0. Öncelikli Hızlı Doğrulama: Mevcut kayıtlı indeks zaten aktif etkinlikle uyuşuyorsa
    if (currentActivityIndex >= 0 && currentActivityIndex < ALL_ACTIVITIES_LIST.length) {
      const cur = ALL_ACTIVITIES_LIST[currentActivityIndex];
      if (cur) {
        if (showKuralliCumle && (cur.type === 'kuralli_cumle' || cur.id.includes('kuralli_cumle')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showHeceSayisi && (cur.type === 'hece_sayisi' || cur.id.includes('hece_sayisi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showSozlukSirala && (cur.type === 'sozluk_sirala' || cur.id.includes('sozluk_sirala')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showKelimeSirala && (cur.type === 'kelime_sirala' || cur.id.includes('kelime_sirala')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showHeceMakasi && (cur.type === 'hece_makasi' || cur.id.includes('hece_makasi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showYazimDedektifi && (cur.type === 'yazim_dedektifi' || cur.id.includes('yazim_dedektifi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showOnlukBirlik && (cur.type === 'onluk_birlik' || cur.topicKey === 'onluk_birlik' || cur.id.includes('onluk_birlik'))) return currentActivityIndex;
        if (showOnlukYuvarlamaOyunu && cur.type === 'onluk_yuvarlama_oyunu' && cur.topicKey === onlukYuvarlamaKey) return currentActivityIndex;
        if (showSayiBasketi && (cur.type === 'sayi_basketi' || cur.topicKey === 'sayi_basketi' || cur.id.includes('sayi_basketi'))) return currentActivityIndex;
        if (showDedektif5N1K && (cur.type === 'dedektif_5n1k' || cur.id.includes('dedektif_5n1k')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showLessonVideo && (cur.type === 'lesson_video' || cur.id.includes('video'))) return currentActivityIndex;
        if (showSatirSonuHece && (cur.type === 'satir_sonu_hece' || cur.id.includes('satir_sonu_hece')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showNoktalamaAvcisi && (cur.type === 'noktalama_avcisi' || cur.id.includes('noktalama_avcisi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showNoktalamaSurukle && (cur.type === 'noktalama_surukle' || cur.id.includes('noktalama_surukle'))) return currentActivityIndex;
        if (showHarfCorbasi && (cur.type === 'harf_corbasi' || cur.id.includes('harf_corbasi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showGeriDonusum && (cur.type === 'geri_donusum' || cur.id.includes('geri_donusum')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showSaglikliTabak && (cur.type === 'saglikli_tabak' || cur.id.includes('saglikli_tabak')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showGuvenliInternet && (cur.type === 'guvenli_internet' || cur.id.includes('guvenli_internet'))) return currentActivityIndex;
        if (showSaglikliBuyume && (cur.type === 'saglikli_buyume' || cur.id.includes('saglikli_buyume'))) return currentActivityIndex;
        if (showTrafikLevhalari && (cur.type === 'trafik_levhalari' || cur.id.includes('trafik_levhalari'))) return currentActivityIndex;
        if (activeNewActivity && cur.type === activeNewActivity && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (activeYerliGame && cur.type === activeYerliGame) return currentActivityIndex;
        if (showIstekIhtiyac && (cur.type === 'istek_ihtiyac' || cur.id.includes('istek_ihtiyac')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showMevsimGardirobu && (cur.type === 'mevsim_gardirobu' || cur.id.includes('mevsim_gardirobu')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showAblukaGame && (cur.type === 'abluka' || cur.id.includes('abluka')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showKureGame && (cur.type === 'kure' || cur.id === 'other_kure') && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showPentago && (cur.type === 'pentago' || cur.id === 'other_pentago')) return currentActivityIndex;
        if (showQBitz && (cur.type === 'qbitz' || cur.id === 'other_qbitz')) return currentActivityIndex;
        if (showDortluSira && (cur.type === 'dortlu_sira' || cur.id === 'other_dortlu_sira')) return currentActivityIndex;
        if (showTrafiktenCikis && (cur.type === 'trafikten_cikis' || cur.id === 'other_trafikten_cikis')) return currentActivityIndex;
        if (showHafizaMelodisi && (cur.type === 'hafiza_melodisi' || cur.id === 'other_hafiza_melodisi')) return currentActivityIndex;
        if (showHanoiKulesi && (cur.type === 'hanoi_kulesi' || cur.id === 'other_hanoi_kulesi')) return currentActivityIndex;
        if (showFarkliOlaniBul && (cur.type === 'farkli_olani_bul' || cur.id === 'other_farkli_olani_bul') && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showSudokuGame && (cur.type === 'sudoku' || cur.id.includes('sudoku')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showGorselliSudoku && (cur.type === 'gorselli_sudoku' || cur.id.includes('gorselli_sudoku')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showSchoolLifeGame && (cur.type === 'school_life' || cur.id === 'english_school_life')) return currentActivityIndex;
        if (showSiviTahminAkvaryum && (cur.type === 'sivi_tahmin_akvaryum' || cur.topicKey === 'sivi_tahmin_akvaryum' || cur.id.includes('sivi_tahmin_akvaryum')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showSiviOlcmeVideoModal && (cur.type === 'sivi_olcme_video' || cur.topicKey === 'standart_olmayan_sivi_olcme_video' || cur.id.includes('standart_olmayan_sivi_olcme_video'))) return currentActivityIndex;
        if (showXOXGame && (cur.type === 'xox' || cur.id.includes('xox')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showAynisiniBul && cur.type === 'aynisini_bul' && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showOnuBul && cur.type === 'onu_bul' && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showYirmiyiBul && cur.type === 'yirmiyi_bul' && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showRitmikBalon && cur.type === 'ritmik_balon' && (ritmikBalonPlayerMode === 1 ? cur.id === 'other_ritmik_balon_solo' : cur.id !== 'other_ritmik_balon_solo') && (cur.topicKey === `ritmik_balon_${ritmikBalonStep}` || cur.id.includes(`ritmik_balon_${ritmikBalonStep}`))) return currentActivityIndex;
        if (showCarpimBalon && cur.type === 'carpim_balon' && (cur.topicKey === `carpim_balon_${carpimBalonStep}` || cur.id.includes(`carpim_balon_${carpimBalonStep}`))) return currentActivityIndex;
        if (showGeometrikSekilleriBul && cur.type === 'geometrik_sekilleri_bul' && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showGeoboard && (cur.type === 'geoboard' || cur.topicKey === 'geometri_tahtasi' || cur.id.includes('geometri_tahtasi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showGeometricNets && (cur.type === 'geometric_nets' || cur.topicKey === 'cisimler_acilimi' || cur.id.includes('cisimler_acilimi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (show3DLab && (cur.type === '3d_lab' || cur.id.includes('3d_lab') || cur.id.includes('3dlab')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showSaatZaman && (cur.type === 'saat_zaman' || cur.id.includes('saat') || cur.id.includes('zaman') || cur.topicKey === 'saat_zaman' || cur.topicKey === 'zaman_olcme' || cur.topicKey?.startsWith('saat_') || cur.topicKey === 'g3_zaman_olcme') && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showMarketKasasi && (cur.type === 'market_kasasi' || cur.id.includes('market_kasasi') || cur.id.includes('paralarimiz') || cur.topicKey === 'market_kasasi' || cur.topicKey === 'paralarimiz' || cur.topicKey === 'g3_paralarimiz_lira_kurus') && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showKesirDuvariPizza && (cur.type === 'kesir_duvari_pizza' || cur.id.includes('kesir_duvari_pizza') || cur.id.includes('kesirler') || cur.id.includes('kesir') || cur.topicKey === 'kesirler' || cur.topicKey === 'kesir_duvari_pizza' || cur.topicKey === 'g3_birim_kesirler' || cur.topicKey === 'g4_birim_kesirler_karsilastirma') && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showEsSesli && (cur.type === 'es_sesli' || cur.id.includes('es_sesli') || cur.topicKey === 'turkce_es_sesli' || cur.topicKey === 'es_sesli') && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showDengeTerazisi && (cur.type === 'denge_terazisi' || cur.id.includes('denge_terazisi') || cur.id.includes('tartma') || cur.topicKey === 'tartma_olcme' || cur.topicKey === 'denge_terazisi' || cur.topicKey === 'g3_tartma_gram_kilogram' || cur.topicKey === 'g4_tartma_ton_miligram') && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (showKodlamaMutfagi && (cur.type === 'kodlama_mutfagi' || cur.id.includes('kodlama_mutfagi')) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (wordGameType && cur.type === 'word_game' && cur.wordGameType === wordGameType && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
        if (currentTopic && (gameState === 'playing' || gameState === 'gameover') && (cur.topicKey === currentTopic || cur.id === `g${selectedGrade}_${currentTopic}` || cur.id === currentTopic || cur.id.includes(currentTopic)) && (!cur.grade || cur.grade === selectedGrade)) return currentActivityIndex;
      }
    }

    // 1. Fallback arama (menüden doğrudan açıldığında kesin eşleşme)
    const isOther = openedFromOtherGamesModal || selectedGrade === null;
    if (showSchoolLifeGame) return ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'english_school_life');
    if (wordGameType === 'ingilizce') return ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'other_ingilizce');
    if (wordGameType) {
      const idx = findActivityIndex('word_game', undefined, selectedGrade, wordGameType, isOther);
      if (idx !== -1) return idx;
    }
    if (showSaatZaman) {
      const idx = findActivityIndex('saat_zaman', currentTopic || 'saat_zaman', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showMarketKasasi) {
      const idx = findActivityIndex('market_kasasi', currentTopic || 'market_kasasi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showKesirDuvariPizza) {
      const idx = findActivityIndex('kesir_duvari_pizza', currentTopic || 'kesirler', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showEsSesli) {
      const idx = findActivityIndex('es_sesli', currentTopic || 'es_sesli', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showDengeTerazisi) {
      const idx = findActivityIndex('denge_terazisi', currentTopic || 'tartma_olcme', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showKodlamaMutfagi) {
      const idx = findActivityIndex('kodlama_mutfagi', 'kodlama_mutfagi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showSiviOlcmeVideoModal) {
      const idx = findActivityIndex('sivi_olcme_video', 'standart_olmayan_sivi_olcme_video', selectedGrade || 2, null, false);
      if (idx !== -1) return idx;
    }
    if (showSiviTahminAkvaryum) {
      const idx = findActivityIndex('sivi_tahmin_akvaryum', 'sivi_tahmin_akvaryum', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showLessonVideo) {
      const idx = findActivityIndex('lesson_video', currentTopic || undefined, selectedGrade || 2, null, false);
      if (idx !== -1) return idx;
    }
    if (showGeoboard) {
      const idx = findActivityIndex('geoboard', 'geometri_tahtasi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showGeometricNets) {
      const idx = findActivityIndex('geometric_nets', 'cisimler_acilimi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (show3DLab) {
      const idx = findActivityIndex('3d_lab', undefined, selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showXOXGame) {
      const idx = findActivityIndex('xox', undefined, selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showAynisiniBul) {
      const idx = findActivityIndex('aynisini_bul', undefined, selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showOnuBul) {
      const idx = findActivityIndex('onu_bul', undefined, selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showYirmiyiBul) {
      const idx = findActivityIndex('yirmiyi_bul', undefined, selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showRitmikBalon) {
      if (isOther) {
        const targetId = ritmikBalonPlayerMode === 1 ? 'other_ritmik_balon_solo' : 'other_ritmik_balon';
        const soloIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === targetId);
        if (soloIdx !== -1) return soloIdx;
      }
      const idx = findActivityIndex('ritmik_balon', `ritmik_balon_${ritmikBalonStep}`, selectedGrade || 2, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showCarpimBalon) {
      const idx = findActivityIndex('carpim_balon', `carpim_balon_${carpimBalonStep}`, selectedGrade || 2, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showGeometrikSekilleriBul) {
      const idx = findActivityIndex('geometrik_sekilleri_bul', undefined, selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showOnlukBirlik) {
      const idx = findActivityIndex('onluk_birlik', 'onluk_birlik', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showOnlukYuvarlamaOyunu) {
      const idx = findActivityIndex('onluk_yuvarlama_oyunu', onlukYuvarlamaKey, getRoundingGameConfig(onlukYuvarlamaKey).grade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showSayiBasketi) {
      const idx = findActivityIndex('sayi_basketi', 'sayi_basketi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showKuralliCumle) {
      const idx = findActivityIndex('kuralli_cumle', 'kuralli_cumle', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showHeceSayisi) {
      const idx = findActivityIndex('hece_sayisi', 'hece_sayisi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showSozlukSirala) {
      const idx = findActivityIndex('sozluk_sirala', 'sozluk_sirala', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showKelimeSirala) {
      const idx = findActivityIndex('kelime_sirala', 'kelime_sirala', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showHeceMakasi) {
      const idx = findActivityIndex('hece_makasi', 'hece_makasi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showYazimDedektifi) {
      const idx = findActivityIndex('yazim_dedektifi', 'yazim_dedektifi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showDedektif5N1K) {
      const idx = findActivityIndex('dedektif_5n1k', 'dedektif_5n1k', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showSatirSonuHece) {
      const idx = findActivityIndex('satir_sonu_hece', 'satir_sonu_hece', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showNoktalamaAvcisi) {
      const idx = findActivityIndex('noktalama_avcisi', 'noktalama_avcisi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showNoktalamaSurukle) {
      const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'g2_turkce_noktalama_surukle' || a.type === 'noktalama_surukle');
      if (idx !== -1) return idx;
    }
    if (showHarfCorbasi) {
      const idx = findActivityIndex('harf_corbasi', 'harf_corbasi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showGeriDonusum) {
      const idx = findActivityIndex('geri_donusum', 'geri_donusum', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showSaglikliTabak) {
      const idx = findActivityIndex('saglikli_tabak', 'saglikli_tabak', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showGuvenliInternet) {
      const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'g2_hb_guvenli_internet' || a.type === 'guvenli_internet');
      if (idx !== -1) return idx;
    }
    if (showSaglikliBuyume) {
      const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'g2_hb_saglikli_buyume' || a.type === 'saglikli_buyume');
      if (idx !== -1) return idx;
    }
    if (showTrafikLevhalari) {
      const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'g2_hb_trafik_levhalari' || a.type === 'trafik_levhalari');
      if (idx !== -1) return idx;
    }
    if (activeNewActivity) {
      let idx = findActivityIndex(activeNewActivity, activeNewActivity, selectedGrade, null, false);
      if (idx === -1) idx = findActivityIndex(activeNewActivity, activeNewActivity, null, null, false);
      if (idx !== -1) return idx;
    }
    if (activeYerliGame) {
      const idx = findActivityIndex(activeYerliGame, undefined, null, null, true);
      if (idx !== -1) return idx;
    }
    if (showIstekIhtiyac) {
      const idx = findActivityIndex('istek_ihtiyac', 'istek_ihtiyac', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showMevsimGardirobu) {
      const idx = findActivityIndex('mevsim_gardirobu', 'mevsim_gardirobu', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showAblukaGame) {
      const idx = findActivityIndex('abluka', 'abluka', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showKureGame) {
      const idx = findActivityIndex('kure', 'kure', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showPentago) {
      const idx = findActivityIndex('pentago', 'pentago', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showQBitz) {
      const idx = findActivityIndex('qbitz', 'qbitz', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showDortluSira) {
      const idx = findActivityIndex('dortlu_sira', 'dortlu_sira', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showTrafiktenCikis) {
      const idx = findActivityIndex('trafikten_cikis', 'trafikten_cikis', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showHafizaMelodisi) {
      const idx = findActivityIndex('hafiza_melodisi', 'hafiza_melodisi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showHanoiKulesi) {
      const idx = findActivityIndex('hanoi_kulesi', 'hanoi_kulesi', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showFarkliOlaniBul) {
      const idx = findActivityIndex('farkli_olani_bul', 'farkli_olani_bul', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showSudokuGame) {
      const idx = findActivityIndex('sudoku', 'sudoku', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (showGorselliSudoku) {
      const idx = findActivityIndex('gorselli_sudoku', 'gorselli_sudoku', selectedGrade, null, isOther);
      if (idx !== -1) return idx;
    }
    if (currentTopic && (gameState === 'playing' || gameState === 'gameover')) {
      const idx = findActivityIndex('grade_topic', currentTopic, selectedGrade, null, false);
      if (idx !== -1) return idx;
    }

    if (currentActivityIndex >= 0 && currentActivityIndex < ALL_ACTIVITIES_LIST.length) {
      return currentActivityIndex;
    }

    return 0;
  };

  const getCurrentActivityIndex = (): number => {
    return getCurrentLiveActivityIndex();
  };

  const getCurrentOtherGameIndex = (): number => {
    return OTHER_GAMES_HUB_LIST.findIndex(item => {
      if (item.id === 'other_ritmik_balon_solo' && showRitmikBalon && ritmikBalonPlayerMode === 1) return true;
      if (item.id === 'other_ritmik_balon' && showRitmikBalon && ritmikBalonPlayerMode === 2) return true;
      if (item.id === 'other_carpim_balon' && showCarpimBalon) return true;
      if (item.id === 'other_sozluk_sirala' && showSozlukSirala) return true;
      if (item.id === 'other_kelime_sirala' && showKelimeSirala) return true;
      if (item.id === 'other_hece_makasi' && showHeceMakasi) return true;
      if (item.id === 'other_yazim_dedektifi' && showYazimDedektifi) return true;
      if (item.id === 'other_aynisini_bul' && showAynisiniBul) return true;
      if (item.id === 'other_onu_bul' && showOnuBul) return true;
      if (item.id === 'other_yirmiyi_bul' && showYirmiyiBul) return true;
      if (item.id === 'other_xox' && showXOXGame) return true;
      if (item.id === 'other_zit_anlam' && wordGameType === 'zit_anlam') return true;
      if (item.id === 'other_es_anlam' && wordGameType === 'es_anlam') return true;
      if (item.id === 'other_3d_lab' && show3DLab) return true;
      if (item.id === 'other_geoboard' && showGeoboard) return true;
      if (item.id === 'other_cisimler_acilimi' && showGeometricNets) return true;
      if (item.id === 'other_kuralli_cumle' && showKuralliCumle) return true;
      if (item.id === 'other_geometrik_sekilleri_bul' && showGeometrikSekilleriBul) return true;
      if (item.id === 'other_dedektif_5n1k' && showDedektif5N1K) return true;
      if (item.id === 'other_satir_sonu_hece' && showSatirSonuHece) return true;
      if (item.id === 'other_noktalama_avcisi' && showNoktalamaAvcisi) return true;
      if (item.id === 'other_harf_corbasi' && showHarfCorbasi) return true;
      if (item.id === 'other_geri_donusum' && showGeriDonusum) return true;
      if (activeYerliGame && item.type === activeYerliGame) return true;
      if (item.id === 'other_saglikli_tabak' && showSaglikliTabak) return true;
      if (item.id === 'other_istek_ihtiyac' && showIstekIhtiyac) return true;
      if (item.id === 'other_mevsim_gardirobu' && showMevsimGardirobu) return true;
      if (item.id === 'other_abluka' && showAblukaGame) return true;
      if (item.id === 'other_kure' && showKureGame) return true;
      if (item.id === 'other_pentago' && showPentago) return true;
      if (item.id === 'other_qbitz' && showQBitz) return true;
      if (item.id === 'other_dortlu_sira' && showDortluSira) return true;
      if (item.id === 'other_trafikten_cikis' && showTrafiktenCikis) return true;
      if (item.id === 'other_hafiza_melodisi' && showHafizaMelodisi) return true;
      if (item.id === 'other_hanoi_kulesi' && showHanoiKulesi) return true;
      if (item.id === 'other_farkli_olani_bul' && showFarkliOlaniBul) return true;
      if (item.id === 'other_sudoku' && showSudokuGame) return true;
      if (item.id === 'other_gorselli_sudoku' && showGorselliSudoku) return true;
      if (item.id === 'other_saat_zaman' && showSaatZaman) return true;
      if (item.id === 'other_market_kasasi' && showMarketKasasi) return true;
      if (item.id === 'other_kesir_duvari_pizza' && showKesirDuvariPizza) return true;
      if (item.id === 'other_es_sesli' && showEsSesli) return true;
      if (item.id === 'other_denge_terazisi' && showDengeTerazisi) return true;
      if (item.id === 'other_kodlama_mutfagi' && showKodlamaMutfagi) return true;
      return false;
    });
  };

  const switchToOtherGameByIndex = (idx: number) => {
    const list = OTHER_GAMES_HUB_LIST;
    if (idx < 0 || idx >= list.length) return;
    const entry = list[idx];
    if (!entry) return;

    playFarkliLvlSound();
    setOpenedFromOtherGamesModal(true);
    setShowAkilZekaHub(false);

    setShow3DLab(false);
    setShowGeoboard(false);
    setShowGeometricNets(false);
    setShowXOXGame(false);
    setShowAynisiniBul(false);
    setShowOnuBul(false);
    setShowYirmiyiBul(false);
    setShowRitmikBalon(false);
    setShowCarpimBalon(false);
    setShowKuralliCumle(false);
    setShowSozlukSirala(false);
    setShowKelimeSirala(false);
    setShowHeceMakasi(false);
    setShowYazimDedektifi(false);
    setShowHeceSayisi(false);
    setShowGeometrikSekilleriBul(false);
    setShowDedektif5N1K(false);
    setShowOnlukBirlik(false);
    setShowSayiBasketi(false);
    setShowOnlukYuvarlamaOyunu(false);
    setShowSatirSonuHece(false);
    setShowLessonVideo(false);
    setShowNoktalamaAvcisi(false);
    setShowNoktalamaSurukle(false);
    setShowHarfCorbasi(false);
    setShowGeriDonusum(false);
    setShowSaglikliTabak(false);
    setShowGuvenliInternet(false);
    setShowSaglikliBuyume(false);
    setShowTrafikLevhalari(false);
    setActiveNewActivity(null);
    setActiveYerliGame(null);
    setShowIstekIhtiyac(false);
    setShowMevsimGardirobu(false);
    setShowAdresimiBiliyorum(false);
    setShowAblukaGame(false);
    setShowKureGame(false);
    setShowPentago(false);
    setShowQBitz(false);
    setShowDortluSira(false);
    setShowTrafiktenCikis(false);
    setShowHafizaMelodisi(false);
    setShowHanoiKulesi(false);
    setShowFarkliOlaniBul(false);
    setShowSudokuGame(false);
    setShowGorselliSudoku(false);
    setShowSchoolLifeGame(false);
    setShowSiviTahminAkvaryum(false);
    setShowSiviOlcmeVideoModal(false);
    setShowSaatZaman(false);
    setShowMarketKasasi(false);
    setShowKesirDuvariPizza(false);
    setShowEsSesli(false);
    setShowDengeTerazisi(false);
    setShowKodlamaMutfagi(false);
    setShowOtherGamesModal(false);
    setShowEnglishGamesModal(false);
    setShowTopicModal(false);
    setShowStatsModal(false);
    setShowPodiumVideoModal(false);
    setTrackVictoryVideoActive(false);
    setWordGameType(null);
    setGameState('welcome');

    const allIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === entry.id);
    if (allIdx !== -1) {
      setCurrentActivityIndex(allIdx);
    }

    if (entry.id === 'other_sozluk_sirala') setShowSozlukSirala(true);
    else if (entry.id === 'other_kelime_sirala') setShowKelimeSirala(true);
    else if (entry.id === 'other_hece_makasi') setShowHeceMakasi(true);
    else if (entry.id === 'other_yazim_dedektifi') setShowYazimDedektifi(true);
    else if (entry.id === 'other_aynisini_bul') setShowAynisiniBul(true);
    else if (entry.id === 'other_onu_bul') setShowOnuBul(true);
    else if (entry.id === 'other_yirmiyi_bul') setShowYirmiyiBul(true);
    else if (entry.id === 'other_xox') setShowXOXGame(true);
    else if (entry.id === 'other_zit_anlam') setWordGameType('zit_anlam');
    else if (entry.id === 'other_es_anlam') setWordGameType('es_anlam');
    else if (entry.id === 'other_3d_lab') setShow3DLab(true);
    else if (entry.id === 'other_geoboard') setShowGeoboard(true);
    else if (entry.id === 'other_cisimler_acilimi') setShowGeometricNets(true);
    else if (entry.id === 'other_kuralli_cumle') setShowKuralliCumle(true);
    else if (entry.id === 'other_geometrik_sekilleri_bul') setShowGeometrikSekilleriBul(true);
    else if (entry.id === 'other_dedektif_5n1k') setShowDedektif5N1K(true);
    else if (entry.id === 'other_satir_sonu_hece') setShowSatirSonuHece(true);
    else if (entry.id === 'other_noktalama_avcisi') setShowNoktalamaAvcisi(true);
    else if (entry.id === 'other_harf_corbasi') setShowHarfCorbasi(true);
    else if (entry.id === 'other_geri_donusum') setShowGeriDonusum(true);
    else if (entry.id === 'other_saglikli_tabak') setShowSaglikliTabak(true);
    else if (entry.id === 'other_istek_ihtiyac') setShowIstekIhtiyac(true);
    else if (entry.id === 'other_mevsim_gardirobu') setShowMevsimGardirobu(true);
    else if (entry.id === 'other_guvenli_internet' || entry.type === 'guvenli_internet' || entry.id === 'g2_hb_guvenli_internet') setShowGuvenliInternet(true);
    else if (entry.id === 'other_saglikli_buyume' || entry.type === 'saglikli_buyume' || entry.id === 'g2_hb_saglikli_buyume') setShowSaglikliBuyume(true);
    else if (entry.type === 'trafik_levhalari' || entry.id === 'g2_hb_trafik_levhalari') setShowTrafikLevhalari(true);
    else if (entry.id === 'other_abluka') setShowAblukaGame(true);
    else if (entry.id === 'other_kure') setShowKureGame(true);
    else if (entry.id === 'other_pentago') setShowPentago(true);
    else if (entry.id === 'other_qbitz') setShowQBitz(true);
    else if (entry.id === 'other_dortlu_sira') setShowDortluSira(true);
    else if (entry.id === 'other_trafikten_cikis') setShowTrafiktenCikis(true);
    else if (entry.id === 'other_hafiza_melodisi') setShowHafizaMelodisi(true);
    else if (entry.id === 'other_hanoi_kulesi') setShowHanoiKulesi(true);
    else if (entry.id === 'other_farkli_olani_bul') setShowFarkliOlaniBul(true);
    else if (entry.id === 'other_sudoku') setShowSudokuGame(true);
    else if (entry.id === 'other_gorselli_sudoku') setShowGorselliSudoku(true);
    else if (entry.id === 'other_sivi_tahmin_akvaryum') setShowSiviTahminAkvaryum(true);
    else if (entry.id === 'other_saat_zaman') setShowSaatZaman(true);
    else if (entry.id === 'other_market_kasasi') setShowMarketKasasi(true);
    else if (entry.id === 'other_kesir_duvari_pizza') setShowKesirDuvariPizza(true);
    else if (entry.id === 'other_es_sesli') setShowEsSesli(true);
    else if (entry.id === 'other_denge_terazisi') setShowDengeTerazisi(true);
    else if (entry.id === 'other_kodlama_mutfagi') setShowKodlamaMutfagi(true);
    else if (
      entry.type === 'yerli_teknoloji_filosu' ||
      entry.type === 'yerli_muhendislik_atolyesi' ||
      entry.type === 'yerli_kimim_ben' ||
      entry.type === 'yerli_savunma_puzzle'
    ) {
      setActiveYerliGame(entry.type);
    }
    else if (entry.id === 'other_ritmik_balon_solo') {
      setRitmikBalonPlayerMode(1);
      setRitmikBalonStep(3);
      setShowRitmikBalon(true);
    }
    else if (entry.id === 'other_ritmik_balon' || entry.type === 'ritmik_balon') {
      setRitmikBalonPlayerMode(2);
      setRitmikBalonStep(3);
      setShowRitmikBalon(true);
    }
    else if (entry.id === 'other_carpim_balon' || entry.type === 'carpim_balon') {
      setCarpimBalonStep(2);
      setShowCarpimBalon(true);
    }

    setActivityToast(`[${idx + 1}/${list.length}] Diğer Oyunlar ➜ ${entry.title}`);
    setTimeout(() => {
      setActivityToast(null);
    }, 2800);
  };

  const switchToGradeOtherGame = (idx: number, grade: 1 | 2 | 3 | 4) => {
    const list = getGradeOtherGamesList(grade);
    if (idx < 0 || idx >= list.length) return;
    const entry = list[idx];
    if (!entry) return;

    playFarkliLvlSound();
    setSelectedGrade(grade);
    setLastSelectedGrade(grade);
    setSelectedCategoryId('diger_oyunlar');
    setShowAkilZekaHub(false);
    setOpenedFromAkilZekaHub(false);

    setShow3DLab(false);
    setShowGeoboard(false);
    setShowGeometricNets(false);
    setShowXOXGame(false);
    setShowAynisiniBul(false);
    setShowOnuBul(false);
    setShowYirmiyiBul(false);
    setShowRitmikBalon(false);
    setShowCarpimBalon(false);
    setShowKuralliCumle(false);
    setShowSozlukSirala(false);
    setShowKelimeSirala(false);
    setShowHeceMakasi(false);
    setShowYazimDedektifi(false);
    setShowHeceSayisi(false);
    setShowGeometrikSekilleriBul(false);
    setShowDedektif5N1K(false);
    setShowOnlukBirlik(false);
    setShowSayiBasketi(false);
    setShowOnlukYuvarlamaOyunu(false);
    setShowSatirSonuHece(false);
    setShowLessonVideo(false);
    setShowNoktalamaAvcisi(false);
    setShowNoktalamaSurukle(false);
    setShowHarfCorbasi(false);
    setShowGeriDonusum(false);
    setActiveYerliGame(null);
    setShowSaglikliTabak(false);
    setShowIstekIhtiyac(false);
    setShowMevsimGardirobu(false);
    setShowAdresimiBiliyorum(false);
    setShowAblukaGame(false);
    setShowKureGame(false);
    setShowPentago(false);
    setShowQBitz(false);
    setShowDortluSira(false);
    setShowTrafiktenCikis(false);
    setShowHafizaMelodisi(false);
    setShowHanoiKulesi(false);
    setShowFarkliOlaniBul(false);
    setShowSudokuGame(false);
    setShowGorselliSudoku(false);
    setShowSchoolLifeGame(false);
    setShowSiviTahminAkvaryum(false);
    setShowSiviOlcmeVideoModal(false);
    setShowSaatZaman(false);
    setShowMarketKasasi(false);
    setShowKesirDuvariPizza(false);
    setShowEsSesli(false);
    setShowDengeTerazisi(false);
    setShowKodlamaMutfagi(false);
    setShowOtherGamesModal(false);
    setShowEnglishGamesModal(false);
    setShowTopicModal(false);
    setShowStatsModal(false);
    setShowPodiumVideoModal(false);
    setTrackVictoryVideoActive(false);
    setWordGameType(null);

    if (entry.type === 'aynisini_bul') {
      setGameState('welcome');
      setShowAynisiniBul(true);
    } else if (entry.type === 'onu_bul') {
      setGameState('welcome');
      setShowOnuBul(true);
    } else if (entry.type === 'yirmiyi_bul') {
      setGameState('welcome');
      setShowYirmiyiBul(true);
    } else if (entry.type === 'ritmik_balon') {
      setGameState('welcome');
      {
        const ps = Number(String(entry.topicKey || '').replace('ritmik_balon_', ''));
        setRitmikBalonStep((ps >= 2 && ps <= 10 ? ps : 3) as RitmikStep);
      }
      setShowRitmikBalon(true);
    } else if (entry.type === 'carpim_balon') {
      setGameState('welcome');
      {
        const ps = Number(String(entry.topicKey || '').replace('carpim_balon_', ''));
        setCarpimBalonStep((ps >= 2 && ps <= 6 ? ps : 2) as 2 | 3 | 4 | 5 | 6);
      }
      setShowCarpimBalon(true);
    } else if (entry.type === 'geometrik_sekilleri_bul') {
      setGameState('welcome');
      setShowGeometrikSekilleriBul(true);
    } else if (entry.type === 'kuralli_cumle') {
      setGameState('welcome');
      setShowKuralliCumle(true);
    } else if (entry.type === 'sozluk_sirala') {
      setGameState('welcome');
      setShowSozlukSirala(true);
    } else if (entry.type === 'kelime_sirala') {
      setGameState('welcome');
      setShowKelimeSirala(true);
    } else if (entry.type === 'hece_makasi') {
      setGameState('welcome');
      setShowHeceMakasi(true);
    } else if (entry.type === 'yazim_dedektifi') {
      setGameState('welcome');
      setShowYazimDedektifi(true);
    } else if (entry.type === 'hece_sayisi') {
      setGameState('welcome');
      setShowHeceSayisi(true);
    } else if (entry.type === 'onluk_birlik') {
      setGameState('welcome');
      setShowOnlukBirlik(true);
    } else if (entry.type === 'onluk_yuvarlama_oyunu') {
      setOnlukYuvarlamaKey(entry.topicKey || 'en_yakin_onluk_oyunu');
      setGameState('welcome');
      setShowOnlukYuvarlamaOyunu(true);
    } else if (entry.type === 'sayi_basketi' || entry.topicKey === 'sayi_basketi' || entry.id.includes('sayi_basketi')) {
      setGameState('welcome');
      setShowSayiBasketi(true);
    } else if (entry.type === 'dedektif_5n1k') {
      setGameState('welcome');
      setShowDedektif5N1K(true);
    } else if (entry.type === 'lesson_video') {
      setGameState('welcome');
      setShowLessonVideo(true);
    } else if (entry.type === 'satir_sonu_hece') {
      setGameState('welcome');
      setShowSatirSonuHece(true);
    } else if (entry.type === 'noktalama_avcisi') {
      setGameState('welcome');
      setShowNoktalamaAvcisi(true);
    } else if (entry.type === 'harf_corbasi') {
      setGameState('welcome');
      setShowHarfCorbasi(true);
    } else if (entry.type === 'geri_donusum') {
      setGameState('welcome');
      setShowGeriDonusum(true);
    } else if (entry.type === 'saglikli_tabak') {
      setGameState('welcome');
      setShowSaglikliTabak(true);
    } else if (entry.type === 'istek_ihtiyac') {
      setGameState('welcome');
      setShowIstekIhtiyac(true);
    } else if (entry.type === 'mevsim_gardirobu') {
      setGameState('welcome');
      setShowMevsimGardirobu(true);
    } else if (entry.type === 'guvenli_internet') {
      setGameState('welcome');
      setShowGuvenliInternet(true);
    } else if (entry.type === 'saglikli_buyume') {
      setGameState('welcome');
      setShowSaglikliBuyume(true);
    } else if (entry.type === 'trafik_levhalari') {
      setGameState('welcome');
      setShowTrafikLevhalari(true);
    } else if (entry.type === 'abluka') {
      setGameState('welcome');
      setShowAblukaGame(true);
    } else if (entry.type === 'kure') {
      setGameState('welcome');
      setShowKureGame(true);
    } else if (entry.type === 'pentago') {
      setGameState('welcome');
      setShowPentago(true);
    } else if (entry.type === 'qbitz') {
      setGameState('welcome');
      setShowQBitz(true);
    } else if (entry.type === 'dortlu_sira') {
      setGameState('welcome');
      setShowDortluSira(true);
    } else if (entry.type === 'trafikten_cikis') {
      setGameState('welcome');
      setShowTrafiktenCikis(true);
    } else if (entry.type === 'hafiza_melodisi') {
      setGameState('welcome');
      setShowHafizaMelodisi(true);
    } else if (entry.type === 'hanoi_kulesi') {
      setGameState('welcome');
      setShowHanoiKulesi(true);
    } else if (entry.type === 'farkli_olani_bul') {
      setGameState('welcome');
      setShowFarkliOlaniBul(true);
    } else if (entry.type === 'gorselli_sudoku') {
      setGameState('welcome');
      setShowGorselliSudoku(true);
    } else if (entry.type === 'sudoku') {
      setGameState('welcome');
      setShowSudokuGame(true);
    } else if (entry.type === 'sivi_tahmin_akvaryum') {
      setGameState('welcome');
      setShowSiviTahminAkvaryum(true);
    } else if (entry.type === 'saat_zaman') {
      setGameState('welcome');
      setShowSaatZaman(true);
    } else if (entry.type === 'market_kasasi') {
      setGameState('welcome');
      setShowMarketKasasi(true);
    } else if (entry.type === 'kesir_duvari_pizza') {
      setGameState('welcome');
      setShowKesirDuvariPizza(true);
    } else if (entry.type === 'es_sesli') {
      setGameState('welcome');
      setShowEsSesli(true);
    } else if (entry.type === 'denge_terazisi') {
      setGameState('welcome');
      setShowDengeTerazisi(true);
    } else if (entry.type === 'kodlama_mutfagi') {
      setGameState('welcome');
      setShowKodlamaMutfagi(true);
    } else if (
      entry.type === 'yerli_teknoloji_filosu' ||
      entry.type === 'yerli_muhendislik_atolyesi' ||
      entry.type === 'yerli_kimim_ben' ||
      entry.type === 'yerli_savunma_puzzle'
    ) {
      setGameState('welcome');
      setActiveYerliGame(entry.type);
    } else if (entry.type === 'grade_topic' && entry.topicKey) {
      selectTopicAndStart(entry.topicKey, grade);
    }

    const allIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === entry.id || (a.topicKey === entry.topicKey && a.grade === grade));
    if (allIdx !== -1) {
      setCurrentActivityIndex(allIdx);
    }

    setActivityToast(`[${idx + 1}/${list.length}] ${grade}. Sınıf Diğer Oyunlar ➜ ${entry.title}`);
    setTimeout(() => {
      setActivityToast(null);
    }, 2800);
  };

  // 2. Sınıf Hayat Bilgisi sıralı geçiş listesi (Adresimi Biliyorum registry'de yoksa sona eklenir)
  const HB_ADRESIMI_ID = 'g2_hb_adresimi_biliyorum';
  const G2_HB_ACTIVITIES_WITH_ADRES = (G2_HAYAT_BILGISI_ACTIVITIES as any[]).some(
    (a: any) => a.id === HB_ADRESIMI_ID || a.type === 'adresimi_biliyorum'
  )
    ? G2_HAYAT_BILGISI_ACTIVITIES
    : [
        ...G2_HAYAT_BILGISI_ACTIVITIES,
        { id: HB_ADRESIMI_ID, type: 'adresimi_biliyorum', title: 'Adresimi Biliyorum', grade: 2, topicKey: 'adresimi_biliyorum' } as unknown as (typeof G2_HAYAT_BILGISI_ACTIVITIES)[number]
      ];
  const HB_ADRES_INDEX = G2_HB_ACTIVITIES_WITH_ADRES.findIndex(
    (a: any) => a.id === HB_ADRESIMI_ID || a.type === 'adresimi_biliyorum'
  );

  /**
   * 2. Sınıf Hayat Bilgisi Etkinlikleri Arasında Sıralı Geçiş
   * (Güvenli İnternet Dünyası -> Sağlıklı Büyüme ve Alışkanlıklar -> Sağlıklı Tabak Şefi -> Geri Dönüşüm Kahramanı -> İstek mi, İhtiyaç mı? -> Mevsim Gardırobu)
   */
  const switchToHayatBilgisiActivityByIndex = (hbIndex: number) => {
    if (hbIndex < 0 || hbIndex >= G2_HB_ACTIVITIES_WITH_ADRES.length) return;
    const entry = G2_HB_ACTIVITIES_WITH_ADRES[hbIndex];
    if (!entry) return;

    playFarkliLvlSound();
    setSelectedGrade(2);
    setSelectedSubject('hayat_bilgisi');
    setGameState('welcome');
    setOpenedFromOtherGamesModal(false);
    setShowAkilZekaHub(false);
    setOpenedFromAkilZekaHub(false);

    // Tüm diğer oyunları kapat
    setShow3DLab(false);
    setShowGeoboard(false);
    setShowGeometricNets(false);
    setShowXOXGame(false);
    setShowAynisiniBul(false);
    setShowOnuBul(false);
    setShowYirmiyiBul(false);
    setShowRitmikBalon(false);
    setShowCarpimBalon(false);
    setShowKuralliCumle(false);
    setShowSozlukSirala(false);
    setShowKelimeSirala(false);
    setShowHeceMakasi(false);
    setShowYazimDedektifi(false);
    setShowHeceSayisi(false);
    setShowGeometrikSekilleriBul(false);
    setShowDedektif5N1K(false);
    setShowOnlukBirlik(false);
    setShowSayiBasketi(false);
    setShowOnlukYuvarlamaOyunu(false);
    setShowSatirSonuHece(false);
    setShowLessonVideo(false);
    setShowNoktalamaAvcisi(false);
    setShowNoktalamaSurukle(false);
    setShowHarfCorbasi(false);
    setShowGeriDonusum(false);
    setShowSaglikliTabak(false);
    setShowGuvenliInternet(false);
    setShowSaglikliBuyume(false);
    setShowTrafikLevhalari(false);
    setActiveNewActivity(null);
    setActiveYerliGame(null);
    setShowIstekIhtiyac(false);
    setShowMevsimGardirobu(false);
    setShowAdresimiBiliyorum(false);
    setShowAblukaGame(false);
    setShowKureGame(false);
    setShowPentago(false);
    setShowQBitz(false);
    setShowDortluSira(false);
    setShowTrafiktenCikis(false);
    setShowHafizaMelodisi(false);
    setShowHanoiKulesi(false);
    setShowFarkliOlaniBul(false);
    setShowSudokuGame(false);
    setShowGorselliSudoku(false);
    setShowSchoolLifeGame(false);
    setShowSiviTahminAkvaryum(false);
    setShowSiviOlcmeVideoModal(false);
    setShowSaatZaman(false);
    setShowMarketKasasi(false);
    setShowKesirDuvariPizza(false);
    setShowEsSesli(false);
    setShowDengeTerazisi(false);
    setShowKodlamaMutfagi(false);
    setShowOtherGamesModal(false);
    setShowEnglishGamesModal(false);
    setShowBilsemHub(false);
    setActiveBilsemActivityId(null);
    setShowTopicModal(false);
    setShowStatsModal(false);
    setWordGameType(null);

    // Seçilen Hayat Bilgisi etkinliğini aç
    if (entry.id === 'g2_hb_ailenin_onemi' || entry.type === 'ailenin_onemi') {
      setActiveNewActivity('ailenin_onemi');
    } else if (entry.id === 'g2_hb_nezaket_gorgu_kurallari' || entry.type === 'nezaket_gorgu_kurallari') {
      setActiveNewActivity('nezaket_gorgu_kurallari');
    } else if (entry.id === 'g2_hb_trafik_levhalari' || entry.type === 'trafik_levhalari') {
      setShowTrafikLevhalari(true);
    } else if (entry.id === 'g2_hb_deprem_cantasi' || entry.type === 'deprem_cantasi') {
      setActiveNewActivity('deprem_cantasi');
    } else if (entry.id === 'g2_hb_guvenli_internet' || entry.type === 'guvenli_internet') {
      setShowGuvenliInternet(true);
    } else if (entry.id === 'g2_hb_saglikli_buyume' || entry.type === 'saglikli_buyume') {
      setShowSaglikliBuyume(true);
    } else if (entry.id === 'g2_hb_saglikli_tabak' || entry.type === 'saglikli_tabak') {
      setShowSaglikliTabak(true);
    } else if (entry.id === 'g2_hb_geri_donusum' || entry.type === 'geri_donusum') {
      setShowGeriDonusum(true);
    } else if (entry.id === 'g2_hb_istek_ihtiyac' || entry.type === 'istek_ihtiyac') {
      setShowIstekIhtiyac(true);
    } else if (entry.id === 'g2_hb_mevsim_gardirobu' || entry.type === 'mevsim_gardirobu') {
      setShowMevsimGardirobu(true);
    } else if (entry.id === HB_ADRESIMI_ID || entry.type === 'adresimi_biliyorum') {
      setShowAdresimiBiliyorum(true);
    } else if (entry.id === 'g2_hb_karar_alma_video' || (entry.type === 'lesson_video' && entry.topicKey === 'karar_alma')) {
      const idx = findActivityIndex('lesson_video', 'karar_alma', 2);
      if (idx !== -1) setCurrentActivityIndex(idx);
      setShowLessonVideo(true);
    } else if (entry.id === 'g2_hb_saglikli_aliskanliklar_video' || (entry.type === 'lesson_video' && entry.topicKey === 'saglikli_aliskanliklar')) {
      const idx = findActivityIndex('lesson_video', 'saglikli_aliskanliklar', 2);
      if (idx !== -1) setCurrentActivityIndex(idx);
      setShowLessonVideo(true);
    }

    const allIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === entry.id);
    if (allIdx !== -1) {
      setCurrentActivityIndex(allIdx);
    }

    setActivityToast(`[${hbIndex + 1}/${G2_HB_ACTIVITIES_WITH_ADRES.length}] 2. Sınıf Hayat Bilgisi ➜ ${entry.title}`);
    setTimeout(() => {
      setActivityToast(null);
    }, 2800);
  };

  /**
   * 8. Akıl ve Zeka Oyunları Hub'ındaki 14 oyun arasında kesintisiz, birebir ekran sırasıyla geçiş yapar.
   */
  const getCurrentAkilZekaIndex = (): number => {
    if (showQBitz) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'qbitz');
    if (showPentago) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'pentago');
    if (showDortluSira) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'dortlu_sira');
    if (showTrafiktenCikis) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'trafikten_cikis');
    if (showHafizaMelodisi) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'hafiza_melodisi');
    if (showHanoiKulesi) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'hanoi_kulesi');
    if (showKureGame) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'kure');
    if (showAblukaGame) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'abluka');
    if (showFarkliOlaniBul) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'farkli_olani_bul');
    if (showGorselliSudoku) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'gorselli_sudoku');
    if (showSudokuGame) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'sudoku');
    if (showKodlamaMutfagi) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'kodlama_mutfagi');
    if (showAynisiniBul) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'aynisini_bul');
    if (showXOXGame) return AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'xox');
    return -1;
  };

  const switchToAkilZekaGameByIndex = (azIdx: number) => {
    if (azIdx < 0 || azIdx >= AKIL_ZEKA_GAMES_LIST.length) return;
    const entry = AKIL_ZEKA_GAMES_LIST[azIdx];
    if (!entry) return;

    playFarkliLvlSound();
    setSelectedGrade(null);
    setSelectedCategoryId(null);
    setGameState('welcome');
    setShowAkilZekaHub(false);
    setOpenedFromAkilZekaHub(true);
    setOpenedFromOtherGamesModal(false);

    // Tüm diğer oyunları ve modalları kapat
    setShow3DLab(false);
    setShowGeoboard(false);
    setShowGeometricNets(false);
    setShowXOXGame(false);
    setShowAynisiniBul(false);
    setShowOnuBul(false);
    setShowYirmiyiBul(false);
    setShowRitmikBalon(false);
    setShowCarpimBalon(false);
    setShowKuralliCumle(false);
    setShowSozlukSirala(false);
    setShowKelimeSirala(false);
    setShowHeceMakasi(false);
    setShowYazimDedektifi(false);
    setShowHeceSayisi(false);
    setShowGeometrikSekilleriBul(false);
    setShowDedektif5N1K(false);
    setShowOnlukBirlik(false);
    setShowSayiBasketi(false);
    setShowOnlukYuvarlamaOyunu(false);
    setShowSatirSonuHece(false);
    setShowLessonVideo(false);
    setShowNoktalamaAvcisi(false);
    setShowNoktalamaSurukle(false);
    setShowHarfCorbasi(false);
    setShowGeriDonusum(false);
    setShowSaglikliTabak(false);
    setShowGuvenliInternet(false);
    setShowSaglikliBuyume(false);
    setShowTrafikLevhalari(false);
    setActiveNewActivity(null);
    setActiveYerliGame(null);
    setShowIstekIhtiyac(false);
    setShowMevsimGardirobu(false);
    setShowAdresimiBiliyorum(false);
    setShowAblukaGame(false);
    setShowKureGame(false);
    setShowPentago(false);
    setShowQBitz(false);
    setShowDortluSira(false);
    setShowTrafiktenCikis(false);
    setShowHafizaMelodisi(false);
    setShowHanoiKulesi(false);
    setShowFarkliOlaniBul(false);
    setShowSudokuGame(false);
    setShowGorselliSudoku(false);
    setShowSchoolLifeGame(false);
    setShowSiviTahminAkvaryum(false);
    setShowSiviOlcmeVideoModal(false);
    setShowSaatZaman(false);
    setShowMarketKasasi(false);
    setShowKesirDuvariPizza(false);
    setShowEsSesli(false);
    setShowDengeTerazisi(false);
    setShowKodlamaMutfagi(false);
    setShowOtherGamesModal(false);
    setShowEnglishGamesModal(false);
    setShowBilsemHub(false);
    setActiveBilsemActivityId(null);
    setShowOkumaYazmaHub(false);
    setActiveOkumaYazmaActivityId(null);
    setShowTopicModal(false);
    setShowStatsModal(false);
    setShowPodiumVideoModal(false);
    setTrackVictoryVideoActive(false);
    setWordGameType(null);

    if (entry.type === 'qbitz') setShowQBitz(true);
    else if (entry.type === 'pentago') setShowPentago(true);
    else if (entry.type === 'dortlu_sira') setShowDortluSira(true);
    else if (entry.type === 'trafikten_cikis') setShowTrafiktenCikis(true);
    else if (entry.type === 'hafiza_melodisi') setShowHafizaMelodisi(true);
    else if (entry.type === 'hanoi_kulesi') setShowHanoiKulesi(true);
    else if (entry.type === 'kure') setShowKureGame(true);
    else if (entry.type === 'abluka') setShowAblukaGame(true);
    else if (entry.type === 'farkli_olani_bul') setShowFarkliOlaniBul(true);
    else if (entry.type === 'gorselli_sudoku') setShowGorselliSudoku(true);
    else if (entry.type === 'sudoku') setShowSudokuGame(true);
    else if (entry.type === 'kodlama_mutfagi') setShowKodlamaMutfagi(true);
    else if (entry.type === 'aynisini_bul') setShowAynisiniBul(true);
    else if (entry.type === 'xox') setShowXOXGame(true);

    const allIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === entry.id);
    if (allIdx !== -1) {
      setCurrentActivityIndex(allIdx);
    }

    setActivityToast(`[${azIdx + 1}/${AKIL_ZEKA_GAMES_LIST.length}] Akıl ve Zeka Oyunları ➜ ${entry.title}`);
    setTimeout(() => {
      setActivityToast(null);
    }, 2800);
  };

  /**
   * 1. Sınıftan başlayıp en son 6. İngilizce Oyunlara kadar tüm etkinlikler arasında
   * kesintisiz, sırayla bir önceki etkinliğe geçer.
   * Hayat Bilgisi ve Akıl ve Zeka Oyunları kendi içlerinde eksiksiz sırayla dolaşır.
   */
  const handlePrevActivity = () => {
    if (activeOkumaYazmaActivityId !== null) {
      const idx = OKUMA_YAZMA_ACTIVITIES.findIndex(a => a.id === activeOkumaYazmaActivityId);
      const prevIdx = idx >= 0 ? (idx - 1 + OKUMA_YAZMA_ACTIVITIES.length) % OKUMA_YAZMA_ACTIVITIES.length : 0;
      setActiveOkumaYazmaActivityId(OKUMA_YAZMA_ACTIVITIES[prevIdx].id);
      return;
    }

    if (activeBilsemActivityId !== null) {
      const list = getActivitiesForGrade(bilsemSelectedGrade);
      const idx = list.findIndex(a => a.id === activeBilsemActivityId);
      const prevIdx = idx >= 0 ? (idx - 1 + list.length) % list.length : 0;
      setActiveBilsemActivityId(list[prevIdx].id);
      return;
    }

    // 8. Akıl ve Zeka Oyunları İçindeyken Sıralı Geçiş (Tüm 14 oyun eksiksiz sırayla)
    const curAkilZekaIdx = getCurrentAkilZekaIndex();
    const isInsideAkilZekaContext =
      curAkilZekaIdx !== -1 &&
      (openedFromAkilZekaHub ||
        (selectedGrade === null && !openedFromOtherGamesModal) ||
        showQBitz ||
        showPentago ||
        showDortluSira ||
        showTrafiktenCikis ||
        showHafizaMelodisi ||
        showHanoiKulesi ||
        showKureGame);

    if (isInsideAkilZekaContext) {
      const prevAzIdx = (curAkilZekaIdx - 1 + AKIL_ZEKA_GAMES_LIST.length) % AKIL_ZEKA_GAMES_LIST.length;
      switchToAkilZekaGameByIndex(prevAzIdx);
      return;
    }

    if (showOtherGamesModal && !isInsideAnyGame) {
      switchToOtherGameByIndex(OTHER_GAMES_HUB_LIST.length - 1);
      return;
    }

    // 2. Sınıf Hayat Bilgisi İçindeyken Sıralı Geçiş
    const isInsideHayatBilgisi =
      showTrafikLevhalari ||
      ((activeNewActivity === 'deprem_cantasi' || activeNewActivity === 'ailenin_onemi' || activeNewActivity === 'nezaket_gorgu_kurallari') && selectedGrade === 2 && selectedSubject === 'hayat_bilgisi') ||
      showGuvenliInternet ||
      showSaglikliBuyume ||
      ((showSaglikliTabak || showGeriDonusum || showIstekIhtiyac || showMevsimGardirobu || showAdresimiBiliyorum) && (!openedFromOtherGamesModal || selectedSubject === 'hayat_bilgisi')) ||
      (showLessonVideo && selectedSubject === 'hayat_bilgisi');

    if (isInsideHayatBilgisi) {
      let curHbIdx = 0;
      if (showTrafikLevhalari) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'trafik_levhalari'));
      else if (activeNewActivity === 'ailenin_onemi') curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'ailenin_onemi'));
      else if (activeNewActivity === 'nezaket_gorgu_kurallari') curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'nezaket_gorgu_kurallari'));
      else if (activeNewActivity === 'deprem_cantasi') curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'deprem_cantasi'));
      else if (showGuvenliInternet) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'guvenli_internet'));
      else if (showSaglikliBuyume) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'saglikli_buyume'));
      else if (showSaglikliTabak) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'saglikli_tabak'));
      else if (showGeriDonusum) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'geri_donusum'));
      else if (showIstekIhtiyac) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'istek_ihtiyac'));
      else if (showMevsimGardirobu) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'mevsim_gardirobu'));
      else if (showAdresimiBiliyorum) curHbIdx = HB_ADRES_INDEX >= 0 ? HB_ADRES_INDEX : G2_HB_ACTIVITIES_WITH_ADRES.length - 1;
      else if (showLessonVideo) {
        const act = ALL_ACTIVITIES_LIST[currentActivityIndex];
        if (act?.topicKey === 'saglikli_aliskanliklar' || act?.id?.includes('saglikli_aliskanliklar')) {
          curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.topicKey === 'saglikli_aliskanliklar'));
        } else {
          curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.topicKey === 'karar_alma'));
        }
      }

      const prevHbIdx = (curHbIdx - 1 + G2_HB_ACTIVITIES_WITH_ADRES.length) % G2_HB_ACTIVITIES_WITH_ADRES.length;
      switchToHayatBilgisiActivityByIndex(prevHbIdx);
      return;
    }

    let currentIdx = getCurrentLiveActivityIndex();
    if (currentIdx < 0) {
      currentIdx = currentActivityIndex >= 0 ? currentActivityIndex : 0;
    }
    if (!isInsideAnyGame && currentActivityIndex < 0) {
      switchToActivityByIndex(ALL_ACTIVITIES_LIST.length - 1);
      return;
    }
    const prevIdx = (currentIdx - 1 + ALL_ACTIVITIES_LIST.length) % ALL_ACTIVITIES_LIST.length;
    switchToActivityByIndex(prevIdx);
  };

  /**
   * 1. Sınıftan başlayıp en son 6. İngilizce Oyunlara kadar tüm etkinlikler arasında
   * kesintisiz, sırayla bir sonraki etkinliğe geçer.
   * Hayat Bilgisi ve Akıl ve Zeka Oyunları kendi içlerinde eksiksiz sırayla dolaşır.
   */
  const handleNextActivity = () => {
    if (activeOkumaYazmaActivityId !== null) {
      const idx = OKUMA_YAZMA_ACTIVITIES.findIndex(a => a.id === activeOkumaYazmaActivityId);
      const nextIdx = idx >= 0 ? (idx + 1) % OKUMA_YAZMA_ACTIVITIES.length : 0;
      setActiveOkumaYazmaActivityId(OKUMA_YAZMA_ACTIVITIES[nextIdx].id);
      return;
    }

    if (activeBilsemActivityId !== null) {
      const list = getActivitiesForGrade(bilsemSelectedGrade);
      const idx = list.findIndex(a => a.id === activeBilsemActivityId);
      const nextIdx = idx >= 0 ? (idx + 1) % list.length : 0;
      setActiveBilsemActivityId(list[nextIdx].id);
      return;
    }

    // 8. Akıl ve Zeka Oyunları İçindeyken veya Hub Açıkken Sıralı Geçiş (Tüm 14 oyun eksiksiz sırayla)
    const curAkilZekaIdx = getCurrentAkilZekaIndex();
    const isInsideAkilZekaContext =
      curAkilZekaIdx !== -1 &&
      (openedFromAkilZekaHub ||
        (selectedGrade === null && !openedFromOtherGamesModal) ||
        showQBitz ||
        showPentago ||
        showDortluSira ||
        showTrafiktenCikis ||
        showHafizaMelodisi ||
        showHanoiKulesi ||
        showKureGame);

    if (isInsideAkilZekaContext) {
      const nextAzIdx = (curAkilZekaIdx + 1) % AKIL_ZEKA_GAMES_LIST.length;
      switchToAkilZekaGameByIndex(nextAzIdx);
      return;
    }

    if (showAkilZekaHub && !isInsideAnyGame) {
      switchToAkilZekaGameByIndex(0);
      return;
    }

    if (showOtherGamesModal && !isInsideAnyGame) {
      switchToOtherGameByIndex(0);
      return;
    }

    // 2. Sınıf Hayat Bilgisi İçindeyken Sıralı Geçiş
    const isInsideHayatBilgisi =
      showTrafikLevhalari ||
      ((activeNewActivity === 'deprem_cantasi' || activeNewActivity === 'ailenin_onemi' || activeNewActivity === 'nezaket_gorgu_kurallari') && selectedGrade === 2 && selectedSubject === 'hayat_bilgisi') ||
      showGuvenliInternet ||
      showSaglikliBuyume ||
      ((showSaglikliTabak || showGeriDonusum || showIstekIhtiyac || showMevsimGardirobu || showAdresimiBiliyorum) && (!openedFromOtherGamesModal || selectedSubject === 'hayat_bilgisi')) ||
      (showLessonVideo && selectedSubject === 'hayat_bilgisi');

    if (isInsideHayatBilgisi) {
      let curHbIdx = 0;
      if (showTrafikLevhalari) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'trafik_levhalari'));
      else if (activeNewActivity === 'ailenin_onemi') curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'ailenin_onemi'));
      else if (activeNewActivity === 'nezaket_gorgu_kurallari') curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'nezaket_gorgu_kurallari'));
      else if (activeNewActivity === 'deprem_cantasi') curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'deprem_cantasi'));
      else if (showGuvenliInternet) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'guvenli_internet'));
      else if (showSaglikliBuyume) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'saglikli_buyume'));
      else if (showSaglikliTabak) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'saglikli_tabak'));
      else if (showGeriDonusum) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'geri_donusum'));
      else if (showIstekIhtiyac) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'istek_ihtiyac'));
      else if (showMevsimGardirobu) curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.type === 'mevsim_gardirobu'));
      else if (showAdresimiBiliyorum) curHbIdx = HB_ADRES_INDEX >= 0 ? HB_ADRES_INDEX : G2_HB_ACTIVITIES_WITH_ADRES.length - 1;
      else if (showLessonVideo) {
        const act = ALL_ACTIVITIES_LIST[currentActivityIndex];
        if (act?.topicKey === 'saglikli_aliskanliklar' || act?.id?.includes('saglikli_aliskanliklar')) {
          curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.topicKey === 'saglikli_aliskanliklar'));
        } else {
          curHbIdx = Math.max(0, G2_HB_ACTIVITIES_WITH_ADRES.findIndex(a => a.topicKey === 'karar_alma'));
        }
      }

      const nextHbIdx = (curHbIdx + 1) % G2_HB_ACTIVITIES_WITH_ADRES.length;
      switchToHayatBilgisiActivityByIndex(nextHbIdx);
      return;
    }

    let currentIdx = getCurrentLiveActivityIndex();
    if (currentIdx < 0) {
      currentIdx = currentActivityIndex >= 0 ? currentActivityIndex : 0;
    }
    // Eğer henüz bir etkinlikte değilsek doğrudan 1. Sınıfın ilk etkinliğinden başla
    if (!isInsideAnyGame && (currentActivityIndex < 0 || (currentActivityIndex === 0 && gameState === 'welcome'))) {
      switchToActivityByIndex(0);
      return;
    }
    const nextIdx = (currentIdx + 1) % ALL_ACTIVITIES_LIST.length;
    switchToActivityByIndex(nextIdx);
  };

  const handleGoHome = () => {
    playMp3('/op.mp3');
    setGameState('welcome');
    setSelectedCategoryId(null);
    setLastSelectedCategoryId(null);
    setShowTopicModal(false);
    setShowStatsModal(false);
    setShowClassBehaviorModal(false);
    setClassBehaviorModalGrade(null);
    setShowOdevAkvaryumu(false);
    setShowAndroidAppsModal(false);
    setShow3DLab(false);
    setShowGeoboard(false);
    setShowGeometricNets(false);
    setShowOtherGamesModal(false);
    setShowEnglishGamesModal(false);
    setShowBilsemHub(false);
    setActiveBilsemActivityId(null);
    setShowAkilZekaHub(false);
    setOpenedFromAkilZekaHub(false);
    setShowOkumaYazmaHub(false);
    setActiveOkumaYazmaActivityId(null);
    setOpenedFromOtherGamesModal(false);
    setShowXOXGame(false);
    setShowAynisiniBul(false);
    setShowOnuBul(false);
    setShowYirmiyiBul(false);
    setShowKuralliCumle(false);
    setShowSozlukSirala(false);
    setShowKelimeSirala(false);
    setShowHeceMakasi(false);
    setShowYazimDedektifi(false);
    setShowHeceSayisi(false);
    setShowGeometrikSekilleriBul(false);
    setShowDedektif5N1K(false);
    setShowOnlukBirlik(false);
    setShowSayiBasketi(false);
    setShowOnlukYuvarlamaOyunu(false);
    setShowSatirSonuHece(false);
    setShowLessonVideo(false);
    setShowNoktalamaAvcisi(false);
    setShowNoktalamaSurukle(false);
    setShowHarfCorbasi(false);
    setShowGeriDonusum(false);
    setShowSaglikliTabak(false);
    setShowGuvenliInternet(false);
    setShowSaglikliBuyume(false);
    setShowTrafikLevhalari(false);
    setActiveNewActivity(null);
    setActiveYerliGame(null);
    setShowIstekIhtiyac(false);
    setShowMevsimGardirobu(false);
    setShowAdresimiBiliyorum(false);
    setShowAblukaGame(false);
    setShowKureGame(false);
    setShowPentago(false);
    setShowQBitz(false);
    setShowDortluSira(false);
    setShowTrafiktenCikis(false);
    setShowHafizaMelodisi(false);
    setShowHanoiKulesi(false);
    setShowFarkliOlaniBul(false);
    setShowSudokuGame(false);
    setShowGorselliSudoku(false);
    setShowSchoolLifeGame(false);
    setShowSiviTahminAkvaryum(false);
    setShowSiviOlcmeVideoModal(false);
    setShowSaatZaman(false);
    setShowMarketKasasi(false);
    setShowKesirDuvariPizza(false);
    setShowEsSesli(false);
    setShowDengeTerazisi(false);
    setShowKodlamaMutfagi(false);
    setShowRitmikBalon(false);
    setShowCarpimBalon(false);
    setWordGameType(null);
    setSelectedGrade(null);
  };

  const kaydetGrupIstatistik = (pIndex: number, topicId: string, dogruMu: boolean) => {
    try {
      const groupId = `grup${pIndex + 1}`;
      const raw = localStorage.getItem('mathGameGroupStats_v1');
      let currentGroupStats: GroupStatsRecord = raw ? JSON.parse(raw) : DEFAULT_GROUP_STATS;

      if (!currentGroupStats[groupId]) {
        const names = ['1. GRUP', '2. GRUP', '3. GRUP'];
        const badges = ['🥇', '🥈', '🥉'];
        const colors = ['blue', 'rose', 'emerald'];
        currentGroupStats[groupId] = {
          id: groupId,
          name: names[pIndex] || `${pIndex + 1}. GRUP`,
          badge: badges[pIndex] || '⭐',
          color: colors[pIndex] || 'amber',
          dogru: 0,
          yanlis: 0,
          wins: 0,
          topicStats: {}
        };
      }

      if (!currentGroupStats[groupId].topicStats) {
        currentGroupStats[groupId].topicStats = {};
      }

      if (!currentGroupStats[groupId].topicStats[topicId]) {
        currentGroupStats[groupId].topicStats[topicId] = { dogru: 0, yanlis: 0 };
      }

      if (dogruMu) {
        currentGroupStats[groupId].dogru = (currentGroupStats[groupId].dogru || 0) + 1;
        currentGroupStats[groupId].topicStats[topicId].dogru += 1;
      } else {
        currentGroupStats[groupId].yanlis = (currentGroupStats[groupId].yanlis || 0) + 1;
        currentGroupStats[groupId].topicStats[topicId].yanlis += 1;
      }

      localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(currentGroupStats));
      setGroupStatsData({ ...currentGroupStats });
    } catch (e) {
      console.error('Group stat save error:', e);
    }
  };

  const kaydetGrupGalibiyet = (winnerIdx: number) => {
    try {
      const groupId = `grup${winnerIdx + 1}`;
      const raw = localStorage.getItem('mathGameGroupStats_v1');
      const currentGroupStats: GroupStatsRecord = raw ? JSON.parse(raw) : DEFAULT_GROUP_STATS;

      if (currentGroupStats[groupId]) {
        currentGroupStats[groupId].wins = (currentGroupStats[groupId].wins || 0) + 1;
        localStorage.setItem('mathGameGroupStats_v1', JSON.stringify(currentGroupStats));
        setGroupStatsData({ ...currentGroupStats });
      }
    } catch (e) {
      console.error('Group win save error:', e);
    }
  };

  const kaydetIstatistik = (topicId: string, dogruMu: boolean) => {
    try {
      const stats = JSON.parse(localStorage.getItem('mathGameStats_v1') || '{}') as Record<string, StatRecord>;
      if (!stats[topicId]) stats[topicId] = { dogru: 0, yanlis: 0 };
      
      const oldLevelInfo = getPlayerLevelInfo(stats, badgeCounts, unlockedBadges);

      if (dogruMu) stats[topicId].dogru++;
      else stats[topicId].yanlis++;

      const newLevelInfo = getPlayerLevelInfo(stats, badgeCounts, unlockedBadges);
      if (dogruMu && newLevelInfo.currentLevel > oldLevelInfo.currentLevel) {
        playNextLvlSound();
      }

      localStorage.setItem('mathGameStats_v1', JSON.stringify(stats));
      setStatsData(stats);

      // Update class & category counters
      let gradeKey: GradeCategoryKey = 'grade2';
      if (selectedGrade === 1 || topicId.startsWith('g1_') || (topics1stGrade && (topics1stGrade as any)[topicId])) {
        gradeKey = 'grade1';
      } else if (selectedGrade === 3 || topicId.startsWith('g3_') || (topics3rdGrade && (topics3rdGrade as any)[topicId])) {
        gradeKey = 'grade3';
      } else if (selectedGrade === 4 || topicId.startsWith('g4_') || (topics4thGrade && (topics4thGrade as any)[topicId])) {
        gradeKey = 'grade4';
      } else if (topicId.startsWith('ing_') || wordGameType === 'ingilizce') {
        gradeKey = 'englishGames';
      } else if (['zit_anlam', 'es_anlam', 'xox_matematik', 'other_diger_oyunlar'].includes(topicId) || wordGameType === 'zit_anlam' || wordGameType === 'es_anlam') {
        gradeKey = 'otherGames';
      } else {
        gradeKey = selectedGrade === 1 ? 'grade1' : selectedGrade === 3 ? 'grade3' : selectedGrade === 4 ? 'grade4' : 'grade2';
      }
      const updatedCounters = recordClassQuestionSolved(gradeKey, dogruMu);
      setCountersData(updatedCounters);
    } catch {
      // Ignore
    }
  };

  const kaydetSingleIstatistik = (topicId: string, dogruMu: boolean) => {
    try {
      const raw = localStorage.getItem('mathGameSingleStats_v1');
      const current: SinglePlayerStatsRecord = raw ? JSON.parse(raw) : { dogru: 0, yanlis: 0, wins: 0, topicStats: {} };
      if (!current.topicStats) current.topicStats = {};
      if (!current.topicStats[topicId]) current.topicStats[topicId] = { dogru: 0, yanlis: 0 };

      if (dogruMu) {
        current.dogru = (current.dogru || 0) + 1;
        current.topicStats[topicId].dogru++;
      } else {
        current.yanlis = (current.yanlis || 0) + 1;
        current.topicStats[topicId].yanlis++;
      }

      localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(current));
      setSingleStatsData({ ...current });
    } catch (e) {
      console.error('Error saving single player stats:', e);
    }
  };

  const incrementSingleWin = () => {
    try {
      const raw = localStorage.getItem('mathGameSingleStats_v1');
      const current: SinglePlayerStatsRecord = raw ? JSON.parse(raw) : { dogru: 0, yanlis: 0, wins: 0, topicStats: {} };
      current.wins = (current.wins || 0) + 1;
      localStorage.setItem('mathGameSingleStats_v1', JSON.stringify(current));
      setSingleStatsData({ ...current });
    } catch (e) {
      console.error('Error incrementing single win:', e);
    }
  };

  const handleUniversalActivityAnswer = (
    topicKey: string,
    isCorrect: boolean,
    playerIndex: number = 0,
    categoryKey: GradeCategoryKey = 'otherGames'
  ) => {
    // 1. Update class & category counters
    const updatedCounters = recordClassQuestionSolved(categoryKey, isCorrect);
    setCountersData(updatedCounters);

    // 2. Global statistics
    kaydetIstatistik(topicKey, isCorrect);

    // 3. Single player stats or Group stats
    if (playerCountMode === 1 || (playerIndex === 0 && !selectedStudentIds[1] && !selectedStudentIds[2])) {
      kaydetSingleIstatistik(topicKey, isCorrect);
    }
    if (playerIndex >= 0 && playerIndex < 3) {
      kaydetGrupIstatistik(playerIndex, topicKey, isCorrect);
    }

    // 4. Student individual stats (useEffect([students]) handles debounced cloud sync)
    const studentId = selectedStudentIds[playerIndex] || (playerCountMode === 1 ? selectedStudentIds[0] : null);
    if (studentId) {
      setStudents(prev => recordStudentAnswer(studentId, topicKey, isCorrect, prev, currentUser?.uid));
    } else {
      triggerImmediateCloudSync(undefined, updatedCounters);
    }
  };

  const handleUniversalGameCompleted = (
    winnerPlayerIndex: number | null,
    totalPlayers: number = playerCountMode
  ) => {
    if (winnerPlayerIndex === null || winnerPlayerIndex < 0) return;

    // Record group win
    kaydetGrupGalibiyet(winnerPlayerIndex);

    // Record winner and participants
    const winnerStudentId = selectedStudentIds[winnerPlayerIndex];
    setStudents(prev => {
      let current = [...prev];
      if (winnerStudentId) {
        current = recordStudentGameResult(winnerStudentId, true, current, currentUser?.uid);
      }
      selectedStudentIds.forEach((sId, idx) => {
        if (sId && idx !== winnerPlayerIndex && idx < totalPlayers) {
          current = recordStudentGameResult(sId, false, current, currentUser?.uid);
        }
      });
      return current;
    });
  };

  const handleAnswer = (option: string | number) => {
    if (feedbackState !== 'none' || !currentQuestionData) return;

    setSelectedOption(option);
    const isCorrect = option === currentQuestionData.correct;

    // 1. Update class counters
    const gradeCat: GradeCategoryKey = selectedGrade === 1 ? 'grade1' : selectedGrade === 3 ? 'grade3' : selectedGrade === 4 ? 'grade4' : 'grade2';
    const updatedCounters = recordClassQuestionSolved(gradeCat, isCorrect);
    setCountersData(updatedCounters);

    // 2. Global & Single stats
    kaydetIstatistik(currentTopic, isCorrect);
    if (playerCountMode === 1) {
      kaydetSingleIstatistik(currentTopic, isCorrect);
    }

    // 3. Student individual stats (useEffect([students]) handles debounced cloud sync)
    if (selectedStudentIds[0]) {
      setStudents(prev => recordStudentAnswer(selectedStudentIds[0]!, currentTopic, isCorrect, prev, currentUser?.uid));
    } else {
      triggerImmediateCloudSync(undefined, updatedCounters);
    }

    if (isCorrect) {
      playCorrectSound();
      setFeedbackState('correct');
      setScore(prev => prev + 1);
      
      const newStreak = streak + 1;
      setStreak(newStreak);

      incrementBadgeCount('ilk_dogru');
      if (newStreak % 3 === 0) {
        incrementBadgeCount('seri_3');
      }
      if (newStreak % 5 === 0) {
        incrementBadgeCount('seri_5');
      }
      if (newStreak % 7 === 0) {
        incrementBadgeCount('seri_7');
      }

      if (newStreak === 3) {
        triggerFireworks();
        playParaAndTekSound();
        if (hasFailedAfter3Streak) {
          setHasFailedAfter3Streak(false);
        } else {
          setHasHad3StreakInSession(true);
        }
      } else if (newStreak === 5) {
        triggerFireworks();
        playCoinAndTekSound();
      } else if (newStreak === 7) {
        triggerFireworks();
        playParaAndTekSound();
      }

      const nextScore = score + 1;
      checkAndUnlockBadges(statsData, newStreak, nextScore, lives, nextScore >= 10);

      if (nextScore >= 10) {
        // Level tamamlandığında dtt.mp3 sesini hemen çalıştır
        playDttSound();

        incrementBadgeCount('tam_puan');
        if (lives === 3) {
          incrementBadgeCount('kusursuz');
        }

        if (playerCountMode === 1) {
          incrementSingleWin();
        }

        if (selectedStudentIds[0]) {
          setStudents(prev => recordStudentGameResult(selectedStudentIds[0]!, true, prev, currentUser?.uid));
        }

        // Increment topic win count (repeat success counter)
        const prevWins = topicWinCounts[currentTopic] || 0;
        const newWins = prevWins + 1;
        const updatedTopicWins = { ...topicWinCounts, [currentTopic]: newWins };
        try {
          localStorage.setItem('mathGameTopicWins_v1', JSON.stringify(updatedTopicWins));
        } catch {
          // Ignore
        }
        setTopicWinCounts(updatedTopicWins);

        // Success repeated for the 3rd time (or multiples of 3)
        const isThreeStarWin = newWins >= 3 || newWins % 3 === 0;

        setTimeout(() => {
          playWinSound();
          playDttSound();
          checkAndUnlockBadges(statsData, newStreak, nextScore, lives, true);
          setGameResult({
            reason: 'puan',
            score: nextScore,
            livesLeft: lives,
            streak: newStreak,
            topicWinCount: newWins,
            isThreeStarWin
          });
          setGameState('gameover');
        }, 800);
        return;
      }
    } else {
      playWrongSound();
      setFeedbackState('wrong');
      setLives(prev => prev - 1);
      if (hasHad3StreakInSession) {
        setHasFailedAfter3Streak(true);
      }
      setStreak(0);

      const nextLives = lives - 1;
      if (nextLives <= 0) {
        setTimeout(() => {
          setGameResult({ reason: 'can', score, livesLeft: 0 });
          setGameState('gameover');
        }, 800);
        return;
      }
    }

    setTimeout(() => {
      nextQuestion(currentTopic);
    }, 900);
  };

  const handlePlayerAnswer = (pIndex: number, option: string | number) => {
    if (playerCountMode === 1) {
      handleAnswer(option);
      return;
    }

    if (pIndex >= players.length) return;
    const targetPlayer = players[pIndex];
    if (targetPlayer.feedbackState !== 'none' || !targetPlayer.currentQuestionData || targetPlayer.lives <= 0) return;

    const isCorrect = option === targetPlayer.currentQuestionData.correct;

    // 1. Update class counters
    const gradeCat: GradeCategoryKey = selectedGrade === 1 ? 'grade1' : selectedGrade === 3 ? 'grade3' : selectedGrade === 4 ? 'grade4' : 'grade2';
    const updatedCounters = recordClassQuestionSolved(gradeCat, isCorrect);
    setCountersData(updatedCounters);

    // 2. Global & Group stats
    kaydetIstatistik(currentTopic, isCorrect);
    kaydetGrupIstatistik(pIndex, currentTopic, isCorrect);

    // 3. Student individual stats (useEffect([students]) handles debounced cloud sync)
    if (selectedStudentIds[pIndex]) {
      setStudents(prev => recordStudentAnswer(selectedStudentIds[pIndex]!, currentTopic, isCorrect, prev, currentUser?.uid));
    } else {
      triggerImmediateCloudSync(undefined, updatedCounters);
    }

    if (isCorrect) {
      playCorrectSound();
      const newScore = targetPlayer.score + 1;
      const newStreak = targetPlayer.streak + 1;

      setPlayers(prev => {
        const updated = [...prev];
        if (pIndex < updated.length) {
          updated[pIndex] = {
            ...updated[pIndex],
            score: newScore,
            streak: newStreak,
            selectedOption: option,
            feedbackState: 'correct'
          };
        }
        return updated;
      });

      if (newScore >= 10) {
        playDttSound();
        playWinSound();
        triggerFireworks();
        setDuelWinnerIndex(pIndex);
        kaydetGrupGalibiyet(pIndex);
        if (selectedStudentIds[pIndex]) {
          setStudents(prev => {
            let updated = recordStudentGameResult(selectedStudentIds[pIndex]!, true, prev, currentUser?.uid);
            selectedStudentIds.forEach((sId, sIdx) => {
              if (sId && sIdx !== pIndex && sIdx < playerCountMode) {
                updated = recordStudentGameResult(sId, false, updated, currentUser?.uid);
              }
            });
            return updated;
          });
        }

        if (playerCountMode >= 2) {
          // 2'li veya 3'lü oyunda kazanan grup için parkur üzerinde şampiyonluk videosu oynat:
          // kap.png -> kap.mp4, ejd.png -> ejd.mp4, balta.png -> sog.mp4
          setPendingGameResult({
            reason: 'puan',
            score: newScore,
            livesLeft: targetPlayer.lives,
            streak: newStreak
          });
          setTrackVictoryVideoActive(true);
        } else {
          setTimeout(() => {
            setGameResult({
              reason: 'puan',
              score: newScore,
              livesLeft: targetPlayer.lives,
              streak: newStreak
            });
            setGameState('gameover');
          }, 700);
        }
        return;
      }

      setTimeout(() => {
        setPlayers(prev => {
          if (pIndex >= prev.length) return prev;
          const currentP = prev[pIndex];
          const qRes = generateQuestionForPlayer(currentTopic, currentP.askedQuestions);
          const updated = [...prev];
          updated[pIndex] = {
            ...currentP,
            currentQuestionData: qRes.data,
            shuffledOptions: qRes.shuffledOptions,
            selectedOption: null,
            feedbackState: 'none',
            askedQuestions: [...currentP.askedQuestions, qRes.signature],
            timeLeft: 10
          };
          return updated;
        });
      }, 800);

    } else {
      playWrongSound();
      const newLives = targetPlayer.lives - 1;

      setPlayers(prev => {
        const updated = [...prev];
        if (pIndex < updated.length) {
          updated[pIndex] = {
            ...updated[pIndex],
            lives: newLives,
            streak: 0,
            selectedOption: option,
            feedbackState: 'wrong'
          };
        }
        return updated;
      });

      setTimeout(() => {
        setPlayers(prev => {
          const alivePlayers = prev.filter(p => p.lives > 0);
          if (alivePlayers.length <= 1) {
            let winnerIdx = 0;
            if (alivePlayers.length === 1) {
              winnerIdx = prev.findIndex(p => p.id === alivePlayers[0].id);
            } else {
              const sorted = [...prev].sort((a, b) => b.score - a.score);
              winnerIdx = prev.findIndex(p => p.id === sorted[0].id);
            }
            if (winnerIdx < 0) winnerIdx = 0;

            playDttSound();
            playWinSound();
            triggerFireworks();
            setDuelWinnerIndex(winnerIdx);
            kaydetGrupGalibiyet(winnerIdx);
            if (selectedStudentIds[winnerIdx]) {
              setStudents(prev => {
                let updated = recordStudentGameResult(selectedStudentIds[winnerIdx]!, true, prev, currentUser?.uid);
                selectedStudentIds.forEach((sId, sIdx) => {
                  if (sId && sIdx !== winnerIdx && sIdx < playerCountMode) {
                    updated = recordStudentGameResult(sId, false, updated, currentUser?.uid);
                  }
                });
                return updated;
              });
            }
            if (playerCountMode >= 2) {
              setPendingGameResult({
                reason: 'can',
                score: prev[winnerIdx]?.score || 0,
                livesLeft: prev[winnerIdx]?.lives || 0
              });
              setTrackVictoryVideoActive(true);
            } else {
              setGameResult({
                reason: 'can',
                score: prev[winnerIdx]?.score || 0,
                livesLeft: prev[winnerIdx]?.lives || 0
              });
              setGameState('gameover');
            }
            return prev;
          }

          if (newLives > 0 && pIndex < prev.length) {
            const currentP = prev[pIndex];
            const qRes = generateQuestionForPlayer(currentTopic, currentP.askedQuestions);
            const updated = [...prev];
            updated[pIndex] = {
              ...currentP,
              currentQuestionData: qRes.data,
              shuffledOptions: qRes.shuffledOptions,
              selectedOption: null,
              feedbackState: 'none',
              askedQuestions: [...currentP.askedQuestions, qRes.signature],
              timeLeft: 10
            };
            return updated;
          }
          return prev;
        });
      }, 800);
    }
  };

  const optionsList = shuffledOptions;

  const getCurrentActivityTitle = (): string => {
    if (show3DLab) return '3B Geometri Laboratuvarı';
    if (showGeoboard) return 'Geometri Tahtası';
    if (showGeometricNets) return 'Geometrik Cisimler Açılımı';
    if (showXOXGame) return 'Matematik XOX Oyunu';
    if (showAynisiniBul) return 'Aynısını Bul';
    if (showOnuBul) return "10'u Bul";
    if (showYirmiyiBul) return "20'yi Bul";
    if (showRitmikBalon) {
      const suffix = ritmikBalonStep === 2 || ritmikBalonStep === 7 ? 'şer' : ritmikBalonStep === 6 ? 'şar' : ritmikBalonStep === 9 || ritmikBalonStep === 10 ? 'ar' : 'er';
      return `${ritmikBalonPlayerMode === 1 ? 'Tek Kişilik ' : ''}${ritmikBalonStep}'${suffix} Ritmik Balon (${ritmikBalonStep}-${ritmikBalonStep * 10})`;
    }
    if (showCarpimBalon) return `${carpimBalonStep}'${carpimBalonStep === 6 ? 'lar' : 'ler'} Çarpım Tablosu Balonu`;
    if (showKuralliCumle) return 'Kurallı Cümle Oluştur';
    if (showHeceSayisi) return 'Kelimelerin Hece Sayısı';
    if (showSozlukSirala) return 'Sözlük Sıralama';
    if (showKelimeSirala) return 'Kelime Sıralama';
    if (showHeceMakasi) return 'Hece Makası';
    if (showYazimDedektifi) return 'Yazım Yanlışı Dedektifi';
    if (showGeometrikSekilleriBul) return 'Geometrik Cisimleri Bul';
    if (showOnlukBirlik) return 'Onluk - Birlik';
    if (showOnlukYuvarlamaOyunu) return getRoundingGameConfig(onlukYuvarlamaKey).title;
    if (showSayiBasketi) return 'Sayı Basketi';
    if (showDedektif5N1K) return '5N 1K Dedektifi';
    if (showSatirSonuHece) return 'Satır Sonu Hece Ayırma';
    if (showLessonVideo) {
      const currentAct = ALL_ACTIVITIES_LIST[currentActivityIndex];
      const fallbackVideo =
        (currentAct && currentAct.type === 'lesson_video'
          ? currentAct
          : ALL_ACTIVITIES_LIST.find(a => a.type === 'lesson_video' && a.id === 'g2_turkce_saglikli_aliskanliklar_video') ||
            ALL_ACTIVITIES_LIST.find(a => a.type === 'lesson_video' && a.id === 'g2_turkce_karar_alma_video') ||
            ALL_ACTIVITIES_LIST.find(a => a.type === 'lesson_video')) || null;
      return fallbackVideo?.title || 'Konu Anlatım Videosu';
    }
    if (showNoktalamaAvcisi) return 'Noktalama İşareti Avcısı';
    if (showNoktalamaSurukle) return 'Noktalama İşaretleri (Sürükle Bırak)';
    if (showGuvenliInternet) return 'Güvenli İnternet Dünyası';
    if (showSaglikliBuyume) return 'Sağlıklı Büyüme ve Alışkanlıklar';
    if (showTrafikLevhalari) return 'Trafik İşaret Levhaları (Sürükle-Bırak)';
    if (activeNewActivity) return NEW_ACTIVITIES_META[activeNewActivity].title;
    if (showHarfCorbasi) return 'Harf Çorbası';
    if (showGeriDonusum) return 'Geri Dönüşüm Kahramanı';
    if (activeYerliGame === 'yerli_teknoloji_filosu') return 'Yerli Teknoloji Filosu (Kara - Hava - Deniz)';
    if (activeYerliGame === 'yerli_muhendislik_atolyesi') return 'Yerli Mühendislik Atölyesi';
    if (activeYerliGame === 'yerli_kimim_ben') return 'Kimim Ben? Yerli Araç Tahmini';
    if (activeYerliGame === 'yerli_savunma_puzzle') return 'Yerli Araçlar 3×3 Puzzle';
    if (showSaglikliTabak) return 'Sağlıklı Tabak Şefi';
    if (showIstekIhtiyac) return 'İstek mi, İhtiyaç mı?';
    if (showMevsimGardirobu) return 'Mevsim Gardırobu';
    if (showAdresimiBiliyorum) return 'Adresimi Biliyorum';
    if (showAblukaGame) return 'Abluka Strateji Oyunu';
    if (showKureGame) return 'Küre Zeka Oyunu';
    if (showPentago) return 'Pentago';
    if (showQBitz) return 'Q-Bitz (2 Kişilik)';
    if (showDortluSira) return 'Dörtlü Sıra';
    if (showTrafiktenCikis) return 'Trafikten Çıkış';
    if (showHafizaMelodisi) return 'Hafıza Melodisi';
    if (showHanoiKulesi) return 'Hanoi Kulesi';
    if (showFarkliOlaniBul) return 'Farklı Olanı Bul';
    if (showSudokuGame) return 'Sudoku Zeka Oyunu';
    if (showGorselliSudoku) return 'Görselli Sudoku';
    if (showSchoolLifeGame) return 'School Life';
    if (showSiviOlcmeVideoModal) return 'Standart Olmayan Sıvı Ölçme Araçları';
    if (showSiviTahminAkvaryum) return 'Sıvı Ölçme Tahmini';
    if (showSaatZaman) return 'İnteraktif Saat & Zaman';
    if (showMarketKasasi) return 'Bakkal & Market Kasası';
    if (showKesirDuvariPizza) return 'Pizza & Pasta Kesir Atölyesi';
    if (showEsSesli) return 'Eş Sesli Kelimeler Dedektifi';
    if (showDengeTerazisi) return 'Eşit Kollu Denge Terazisi';
    if (showKodlamaMutfagi) return 'Kodlama & Algoritma Mutfağı';
    if (wordGameType === 'zit_anlam') return 'Zıt Anlamlı Kelimeler';
    if (wordGameType === 'es_anlam') return 'Eş Anlamlı Kelimeler';
    if (wordGameType === 'ingilizce') return 'İngilizce Kelimeler';
    if (gameState === 'playing' || gameState === 'gameover' || showTopicModal) {
      if (currentTopic) {
        if (halatCekmeTopics[currentTopic]?.title) return halatCekmeTopics[currentTopic].title;
        if (sureliExtraTopics[currentTopic]?.title) return sureliExtraTopics[currentTopic].title;
        if (selectedGrade === 1 && topics1stGrade[currentTopic]?.title) return topics1stGrade[currentTopic].title;
        if (selectedGrade === 2 && topics2ndGrade[currentTopic]?.title) return topics2ndGrade[currentTopic].title;
        if (selectedGrade === 3 && topics3rdGrade[currentTopic]?.title) return topics3rdGrade[currentTopic].title;
        if (selectedGrade === 4 && topics4thGrade[currentTopic]?.title) return topics4thGrade[currentTopic].title;
        if (topics1stGrade[currentTopic]?.title) return topics1stGrade[currentTopic].title;
        if (topics2ndGrade[currentTopic]?.title) return topics2ndGrade[currentTopic].title;
        if (topics3rdGrade[currentTopic]?.title) return topics3rdGrade[currentTopic].title;
        if (topics4thGrade[currentTopic]?.title) return topics4thGrade[currentTopic].title;
        return currentTopic;
      }
    }
    if (activeOkumaYazmaActivityId) {
      return `1. Sınıf Okuma Yazma · ${getOkumaYazmaActivityMeta(activeOkumaYazmaActivityId).title}`;
    }
    if (showOkumaYazmaHub) return '1. Sınıf Okuma Yazma Merkezi';
    if (activeBilsemActivityId) {
      return BILSEM_ACTIVITIES.find(a => a.id === activeBilsemActivityId)?.title || 'BİLSEM Etkinliği';
    }
    if (showOtherGamesModal) return 'Diğer Oyunlar Merkezi';
    if (showAkilZekaHub) return '8. Akıl ve Zeka Oyunları';
    if (showEnglishGamesModal) return 'İngilizce Oyunlar Merkezi';
    if (showBilsemHub) return '7. BİLSEM Zeka & Dikkat Merkezi';
    if (selectedCategoryId) {
      const catMap: Record<string, string> = {
        geometri: '1. Nesnelerin Geometrisi',
        sayilar: '2. Sayılar ve Nicelikler',
        islemler: '3. İşlemlerden Cebirsel Düşünmeye',
        olcme: '4. Veri İşleme & Ölçme',
        diger_oyunlar: '5. Diğer Oyunlar',
        g3_tema1: '3. Sınıf Tema 1: Sayılar ve Nicelikler (1)',
        g3_tema2: '3. Sınıf Tema 2: Sayılar ve Nicelikler (2)',
        g3_tema3: '3. Sınıf Tema 3: İşlemlerden Cebirsel Düşünmeye',
        g3_tema4: '3. Sınıf Tema 4: Nesnelerin Geometrisi ve Ölçme',
        g4_tema1: '4. Sınıf Tema 1: Sayılar ve Nicelikler (1)',
        g4_tema2: '4. Sınıf Tema 2: Sayılar ve Nicelikler (2)',
        g4_tema3: '4. Sınıf Tema 3: İşlemlerden Cebirsel Düşünmeye',
        g4_tema4: '4. Sınıf Tema 4: Geometri, Veri ve Olasılık',
        g3_fen_sosyal: '3. Sınıf Fen, Sosyal & Türkçe Atölyesi',
        g4_fen_sosyal: '4. Sınıf Fen, Sosyal & Türkçe Atölyesi',
      };
      return catMap[selectedCategoryId] || selectedCategoryId;
    }
    if (selectedGrade) {
      return `${selectedGrade}. Sınıf Menüsü`;
    }
    return 'Giriş / Karşılama Ekranı';
  };

  const currentActivityTitle = isInsideAnyGame ? getCurrentActivityTitle() : '';

  const isRootHomeScreen = gameState === 'welcome' && selectedGrade === null && !isInsideAnyGame;

  return (
    <AppLanguageProvider isEnScopeActive={true} translationScope={isEnScopeActive ? 'full' : 'titles'}>
    <div 
      onContextMenu={(e) => {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
          return;
        }
        e.preventDefault();
      }}
      className="relative h-[100dvh] bg-gradient-to-br from-sky-100 via-blue-50 to-amber-50/70 dark:from-[#0B132B] dark:via-blue-950 dark:to-slate-950 text-blue-950 dark:text-gray-100 flex flex-col font-sans transition-colors duration-200 overflow-hidden select-none"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ ETKİNLİK VE KARŞILAMA ARKA PLANI (1. SINIFTAKİ GİBİ DAİMA GÖRSELİMİZ GÖRÜNÜR) */}
      {(gameState === 'playing' || gameState === 'gameover' || showTopicModal) ? (
        <ActivityBackground 
          theme="doga" 
          showFloatingElements={gameState !== 'playing'}
        />
      ) : (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <img 
            src="/assets/aistudio/Nes_eli_Go_kyu_zu__Eg_itim_Adalar__0557e8e4.png" 
            alt="Arka Plan Görseli"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-all duration-300"
          />
          {/* Güneşli Sıcak Gökyüzü */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-400/10 via-transparent to-slate-950/30 pointer-events-none" />
        </div>
      )}

      {/* GLOBAL HEADER BAR - CLEAN NEUTRAL DARK SLATE UI */}
      <header ref={appHeaderRef} className="bg-[#09101f] border-b border-slate-700/80 px-1 sm:px-2 py-1 flex flex-col shadow-lg z-[300] relative shrink-0 w-full min-h-[52px] sm:min-h-[60px]">
          {/* ÜST BUTONLAR SATIRI */}
          <div className="w-full flex items-center justify-between min-h-[50px] sm:min-h-[58px]">
          {/* ORTADAKİ TÜM BUTONLAR GRUBU (SOLA TAŞMAYI VE 1. SINIF BUTONUNUN KESİLMESİNİ ÖNLEYEN YAPI) */}
          <div className="flex-1 flex items-center justify-start 2xl:justify-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-0.5 min-w-0 pl-0.5 sm:pl-1">
          {/* SINIF VE OYUN KATEGORİSİ BUTONLARI (1, 2, 3, 4, 5, 6, 7) */}
          <div className="flex items-center gap-0.5 sm:gap-1.5 p-0.5 sm:p-1 bg-[#0f182c] rounded-xl sm:rounded-2xl border border-slate-700/80 shadow-md shrink-0">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((g) => {
              const isSelected = !showClassBehaviorModal && (
                (g === 1 && (showOkumaYazmaHub || activeOkumaYazmaActivityId !== null)) ||
                (g <= 4 && selectedGrade === g && !showOtherGamesModal && !showAkilZekaHub && !openedFromAkilZekaHub && !showEnglishGamesModal && !showBilsemHub && activeBilsemActivityId === null && !showOkumaYazmaHub && activeOkumaYazmaActivityId === null && !openedFromOtherGamesModal && !showXOXGame && !showAynisiniBul && !showOnuBul && !showYirmiyiBul && !showRitmikBalon && !showCarpimBalon && !showOnlukYuvarlamaOyunu && !showKuralliCumle && !showSozlukSirala && !showKelimeSirala && !showHeceMakasi && !showYazimDedektifi && !showHeceSayisi && !showGeometrikSekilleriBul && !showDedektif5N1K && !showNoktalamaAvcisi && !showNoktalamaSurukle && !showHarfCorbasi && !showGeriDonusum && !activeYerliGame && !showSaglikliTabak && !showIstekIhtiyac && !showMevsimGardirobu && !showSchoolLifeGame && !showSiviTahminAkvaryum && !showSaatZaman && !showMarketKasasi && !showKesirDuvariPizza && !showEsSesli && !showDengeTerazisi && !showKodlamaMutfagi && !showKureGame && !showPentago && !showQBitz && !showDortluSira && !showTrafiktenCikis && !showHafizaMelodisi && !showHanoiKulesi && !showFarkliOlaniBul && wordGameType === null) ||
                (g === 5 && !openedFromAkilZekaHub && !showAkilZekaHub && (showOtherGamesModal || openedFromOtherGamesModal || showOnuBul || showYirmiyiBul || (showRitmikBalon && openedFromOtherGamesModal) || (showCarpimBalon && openedFromOtherGamesModal) || (showOnlukYuvarlamaOyunu && openedFromOtherGamesModal) || showKuralliCumle || showSozlukSirala || showKelimeSirala || showHeceMakasi || showYazimDedektifi || showHeceSayisi || showGeometrikSekilleriBul || showDedektif5N1K || showNoktalamaAvcisi || showHarfCorbasi || showGeriDonusum || activeYerliGame !== null || showSaglikliTabak || showIstekIhtiyac || showMevsimGardirobu || showSiviTahminAkvaryum || showSaatZaman || showMarketKasasi || showKesirDuvariPizza || showEsSesli || showDengeTerazisi || (wordGameType !== null && wordGameType !== 'ingilizce'))) ||
                (g === 6 && (showEnglishGamesModal || wordGameType === 'ingilizce' || showSchoolLifeGame)) ||
                (g === 7 && (showBilsemHub || activeBilsemActivityId !== null)) ||
                (g === 8 && (showAkilZekaHub || openedFromAkilZekaHub || showQBitz || showPentago || showDortluSira || showTrafiktenCikis || showHafizaMelodisi || showHanoiKulesi || showKureGame || showAblukaGame || showFarkliOlaniBul || showSudokuGame || showGorselliSudoku || showKodlamaMutfagi || showAynisiniBul || showXOXGame))
              );
              const iconSrc = g === 7 ? '/MENUIKON/grid_icon_27.webp' : g === 8 ? '/assets/aistudio/Ekran_Resmi_2026-11-25_22.43.00_9e54085f.png' : `/icon_${g}.webp`;
              const title = g <= 4 ? `${g}. Sınıf` : g === 5 ? '5. Diğer Oyunlar' : g === 6 ? '6. İngilizce Oyunlar' : g === 7 ? '7. BİLSEM Etkinlikleri' : '8. Akıl ve Zeka Oyunları';
              return (
                <button
                  key={g}
                  onClick={() => {
                    playMp3('/op.mp3');
                    setShowClassBehaviorModal(false);
                    setClassBehaviorModalGrade(null);
                    if (g <= 4) {
                      setSelectedGrade(g as 1 | 2 | 3 | 4);
                      setLastSelectedGrade(g as 1 | 2 | 3 | 4);
                      handleClassClick(g === 1 ? 'grade1' : g === 2 ? 'grade2' : g === 3 ? 'grade3' : 'grade4');
                      setSelectedCategoryId(null);
                      setGameState('welcome');
                      setShow3DLab(false);
                      setShowGeoboard(false);
                      setShowGeometricNets(false);
                      setShowOtherGamesModal(false);
                      setShowEnglishGamesModal(false);
                      setShowBilsemHub(false);
                      setActiveBilsemActivityId(null);
                      setShowOkumaYazmaHub(false);
                      setActiveOkumaYazmaActivityId(null);
                      setOpenedFromOtherGamesModal(false);
                      setShowXOXGame(false);
                      setShowAynisiniBul(false);
                      setShowKuralliCumle(false);
                      setShowSozlukSirala(false);
                      setShowKelimeSirala(false);
                      setShowHeceSayisi(false);
                      setShowGeometrikSekilleriBul(false);
                      setShowDedektif5N1K(false);
                      setShowOnlukBirlik(false);
                      setShowSayiBasketi(false);
                      setShowOnlukYuvarlamaOyunu(false);
                      setShowSatirSonuHece(false);
                      setShowNoktalamaAvcisi(false);
                      setShowNoktalamaSurukle(false);
                      setShowHarfCorbasi(false);
                      setShowGeriDonusum(false);
                      setActiveYerliGame(null);
                      setShowSaglikliTabak(false);
                      setShowIstekIhtiyac(false);
                      setShowMevsimGardirobu(false);
                      setShowAdresimiBiliyorum(false);
                      setShowAblukaGame(false);
                      setShowKureGame(false);
                      setShowPentago(false);
                      setShowQBitz(false);
                      setShowAkilZekaHub(false);
                      setOpenedFromAkilZekaHub(false);
                      setShowDortluSira(false);
                      setShowTrafiktenCikis(false);
                      setShowHafizaMelodisi(false);
                      setShowHanoiKulesi(false);
                      setShowFarkliOlaniBul(false);
                      setShowSudokuGame(false);
                      setShowSchoolLifeGame(false);
                      setShowSiviTahminAkvaryum(false);
                      setShowSiviOlcmeVideoModal(false);
                      setShowSaatZaman(false);
                      setShowMarketKasasi(false);
                      setShowKesirDuvariPizza(false);
                      setShowEsSesli(false);
                      setShowDengeTerazisi(false);
                      setShowKodlamaMutfagi(false);
                      setShowRitmikBalon(false);
                      setShowCarpimBalon(false);
                      setShowLessonVideo(false);
                      setWordGameType(null);
                      setShowStatsModal(false);
                      setShowTopicModal(false);
                    } else if (g === 5) {
                      setSelectedGrade(null);
                      setSelectedCategoryId(null);
                      setGameState('welcome');
                      setShow3DLab(false);
                      setShowGeoboard(false);
                      setShowGeometricNets(false);
                      setShowXOXGame(false);
                      setShowAynisiniBul(false);
                      setShowKuralliCumle(false);
                      setShowSozlukSirala(false);
                      setShowKelimeSirala(false);
                      setShowHeceSayisi(false);
                      setShowGeometrikSekilleriBul(false);
                      setShowDedektif5N1K(false);
                      setShowOnlukBirlik(false);
                      setShowSayiBasketi(false);
                      setShowOnlukYuvarlamaOyunu(false);
                      setShowSatirSonuHece(false);
                      setShowNoktalamaAvcisi(false);
                      setShowNoktalamaSurukle(false);
                      setShowHarfCorbasi(false);
                      setShowGeriDonusum(false);
                      setActiveYerliGame(null);
                      setShowSaglikliTabak(false);
                      setShowIstekIhtiyac(false);
                      setShowMevsimGardirobu(false);
                      setShowAdresimiBiliyorum(false);
                      setShowAblukaGame(false);
                      setShowKureGame(false);
                      setShowPentago(false);
                      setShowQBitz(false);
                      setShowAkilZekaHub(false);
                      setOpenedFromAkilZekaHub(false);
                      setShowDortluSira(false);
                      setShowTrafiktenCikis(false);
                      setShowHafizaMelodisi(false);
                      setShowHanoiKulesi(false);
                      setShowFarkliOlaniBul(false);
                      setShowSudokuGame(false);
                      setShowSchoolLifeGame(false);
                      setShowSiviTahminAkvaryum(false);
                      setShowSiviOlcmeVideoModal(false);
                      setShowSaatZaman(false);
                      setShowMarketKasasi(false);
                      setShowKesirDuvariPizza(false);
                      setShowEsSesli(false);
                      setShowDengeTerazisi(false);
                      setShowKodlamaMutfagi(false);
                      setShowRitmikBalon(false);
                      setShowCarpimBalon(false);
                      setShowLessonVideo(false);
                      setWordGameType(null);
                      setShowStatsModal(false);
                      setShowTopicModal(false);
                      setShowEnglishGamesModal(false);
                      setShowBilsemHub(false);
                      setActiveBilsemActivityId(null);
                      setShowOkumaYazmaHub(false);
                      setActiveOkumaYazmaActivityId(null);
                      setOpenedFromOtherGamesModal(false);
                      setShowOtherGamesModal(true);
                    } else if (g === 6) {
                      setSelectedGrade(null);
                      setSelectedCategoryId(null);
                      setGameState('welcome');
                      setShow3DLab(false);
                      setShowGeoboard(false);
                      setShowGeometricNets(false);
                      setShowXOXGame(false);
                      setShowAynisiniBul(false);
                      setShowKuralliCumle(false);
                      setShowSozlukSirala(false);
                      setShowKelimeSirala(false);
                      setShowHeceSayisi(false);
                      setShowGeometrikSekilleriBul(false);
                      setShowDedektif5N1K(false);
                      setShowOnlukBirlik(false);
                      setShowSayiBasketi(false);
                      setShowOnlukYuvarlamaOyunu(false);
                      setShowSatirSonuHece(false);
                      setShowNoktalamaAvcisi(false);
                      setShowNoktalamaSurukle(false);
                      setShowHarfCorbasi(false);
                      setShowGeriDonusum(false);
                      setActiveYerliGame(null);
                      setShowSaglikliTabak(false);
                      setShowIstekIhtiyac(false);
                      setShowMevsimGardirobu(false);
                      setShowAdresimiBiliyorum(false);
                      setShowAblukaGame(false);
                      setShowKureGame(false);
                      setShowPentago(false);
                      setShowQBitz(false);
                      setShowAkilZekaHub(false);
                      setOpenedFromAkilZekaHub(false);
                      setShowDortluSira(false);
                      setShowTrafiktenCikis(false);
                      setShowHafizaMelodisi(false);
                      setShowHanoiKulesi(false);
                      setShowFarkliOlaniBul(false);
                      setShowSudokuGame(false);
                      setShowSchoolLifeGame(false);
                      setShowSiviTahminAkvaryum(false);
                      setShowSiviOlcmeVideoModal(false);
                      setShowSaatZaman(false);
                      setShowMarketKasasi(false);
                      setShowKesirDuvariPizza(false);
                      setShowEsSesli(false);
                      setShowDengeTerazisi(false);
                      setShowKodlamaMutfagi(false);
                      setShowRitmikBalon(false);
                      setShowCarpimBalon(false);
                      setShowLessonVideo(false);
                      setWordGameType(null);
                      setShowStatsModal(false);
                      setShowTopicModal(false);
                      setShowOtherGamesModal(false);
                      setShowBilsemHub(false);
                      setActiveBilsemActivityId(null);
                      setShowOkumaYazmaHub(false);
                      setActiveOkumaYazmaActivityId(null);
                      setOpenedFromOtherGamesModal(false);
                      setShowEnglishGamesModal(true);
                    } else if (g === 7) {
                      setSelectedGrade(null);
                      setSelectedCategoryId(null);
                      setGameState('welcome');
                      setShow3DLab(false);
                      setShowGeoboard(false);
                      setShowGeometricNets(false);
                      setShowXOXGame(false);
                      setShowAynisiniBul(false);
                      setShowKuralliCumle(false);
                      setShowSozlukSirala(false);
                      setShowKelimeSirala(false);
                      setShowHeceSayisi(false);
                      setShowGeometrikSekilleriBul(false);
                      setShowDedektif5N1K(false);
                      setShowOnlukBirlik(false);
                      setShowSayiBasketi(false);
                      setShowOnlukYuvarlamaOyunu(false);
                      setShowSatirSonuHece(false);
                      setShowNoktalamaAvcisi(false);
                      setShowNoktalamaSurukle(false);
                      setShowHarfCorbasi(false);
                      setShowGeriDonusum(false);
                      setActiveYerliGame(null);
                      setShowSaglikliTabak(false);
                      setShowIstekIhtiyac(false);
                      setShowMevsimGardirobu(false);
                      setShowAdresimiBiliyorum(false);
                      setShowAblukaGame(false);
                      setShowKureGame(false);
                      setShowPentago(false);
                      setShowQBitz(false);
                      setShowAkilZekaHub(false);
                      setOpenedFromAkilZekaHub(false);
                      setShowDortluSira(false);
                      setShowTrafiktenCikis(false);
                      setShowHafizaMelodisi(false);
                      setShowHanoiKulesi(false);
                      setShowFarkliOlaniBul(false);
                      setShowSudokuGame(false);
                      setShowGorselliSudoku(false);
                      setShowSchoolLifeGame(false);
                      setShowSiviTahminAkvaryum(false);
                      setShowSiviOlcmeVideoModal(false);
                      setShowSaatZaman(false);
                      setShowMarketKasasi(false);
                      setShowKesirDuvariPizza(false);
                      setShowEsSesli(false);
                      setShowDengeTerazisi(false);
                      setShowKodlamaMutfagi(false);
                      setShowRitmikBalon(false);
                      setShowCarpimBalon(false);
                      setShowLessonVideo(false);
                      setWordGameType(null);
                      setShowStatsModal(false);
                      setShowTopicModal(false);
                      setShowOtherGamesModal(false);
                      setShowEnglishGamesModal(false);
                      setOpenedFromOtherGamesModal(false);
                      handleClassClick('otherGames');
                      setShowOkumaYazmaHub(false);
                      setActiveOkumaYazmaActivityId(null);
                      setBilsemSelectedGrade(normalizeBilsemGrade(selectedGrade));
                      setActiveBilsemActivityId(null);
                      setShowBilsemHub(true);
                    } else if (g === 8) {
                      setSelectedGrade(null);
                      setSelectedCategoryId(null);
                      setGameState('welcome');
                      setShow3DLab(false);
                      setShowGeoboard(false);
                      setShowGeometricNets(false);
                      setShowXOXGame(false);
                      setShowAynisiniBul(false);
                      setShowKuralliCumle(false);
                      setShowSozlukSirala(false);
                      setShowKelimeSirala(false);
                      setShowHeceSayisi(false);
                      setShowGeometrikSekilleriBul(false);
                      setShowDedektif5N1K(false);
                      setShowOnlukBirlik(false);
                      setShowSayiBasketi(false);
                      setShowOnlukYuvarlamaOyunu(false);
                      setShowSatirSonuHece(false);
                      setShowNoktalamaAvcisi(false);
                      setShowNoktalamaSurukle(false);
                      setShowHarfCorbasi(false);
                      setShowGeriDonusum(false);
                      setActiveYerliGame(null);
                      setShowSaglikliTabak(false);
                      setShowIstekIhtiyac(false);
                      setShowMevsimGardirobu(false);
                      setShowAdresimiBiliyorum(false);
                      setShowAblukaGame(false);
                      setShowKureGame(false);
                      setShowPentago(false);
                      setShowQBitz(false);
                      setShowDortluSira(false);
                      setShowTrafiktenCikis(false);
                      setShowHafizaMelodisi(false);
                      setShowHanoiKulesi(false);
                      setShowFarkliOlaniBul(false);
                      setShowSudokuGame(false);
                      setShowGorselliSudoku(false);
                      setShowSchoolLifeGame(false);
                      setShowSiviTahminAkvaryum(false);
                      setShowSiviOlcmeVideoModal(false);
                      setShowSaatZaman(false);
                      setShowMarketKasasi(false);
                      setShowKesirDuvariPizza(false);
                      setShowEsSesli(false);
                      setShowDengeTerazisi(false);
                      setShowKodlamaMutfagi(false);
                      setShowRitmikBalon(false);
                      setShowCarpimBalon(false);
                      setShowLessonVideo(false);
                      setWordGameType(null);
                      setShowStatsModal(false);
                      setShowTopicModal(false);
                      setShowOtherGamesModal(false);
                      setShowEnglishGamesModal(false);
                      setShowBilsemHub(false);
                      setActiveBilsemActivityId(null);
                      setShowOkumaYazmaHub(false);
                      setActiveOkumaYazmaActivityId(null);
                      setOpenedFromOtherGamesModal(false);
                      setOpenedFromAkilZekaHub(false);
                      setShowAkilZekaHub(true);
                    }
                  }}
                  title={title}
                  className={`relative group w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 sm:w-11 sm:h-11 md:w-12 md:h-12 aspect-square rounded-lg sm:rounded-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)] shrink-0 border-2 ${
                    isSelected
                      ? 'bg-[#1a2842] border-amber-400 ring-2 ring-amber-400/50 scale-105 shadow-[0_0_10px_rgba(245,158,11,0.4)] z-10'
                      : 'bg-[#121c2e] border-slate-700/80 opacity-60 hover:opacity-100 hover:border-slate-500'
                  }`}
                >
                  <img 
                    src={iconSrc} 
                    alt={title} 
                    loading="eager"
                    decoding="async"
                    className={
                      g === 8
                        ? 'w-full h-full object-cover rounded-md sm:rounded-lg bg-white p-0.5 pointer-events-none'
                        : 'w-full h-full object-contain p-0.5 pointer-events-none'
                    }
                  />
                  {isSelected && (
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#f59e0b]" />
                  )}
                </button>
              );
            })}
          </div>

        {/* 1. ANA SAYFA */}
        <button
          onClick={handleGoHome}
          title="Ana Sayfaya Dön"
          className="relative group w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 sm:w-11 sm:h-11 md:w-12 md:h-12 aspect-square transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] shrink-0"
        >
          <img 
            src="/ana.webp" 
            alt="Ana Sayfa" 
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain pointer-events-none" 
          />
        </button>

        {/* 2. GERİ */}
        <button
          onClick={() => {
            playMp3('/op.mp3');

            if (showAndroidAppsModal) {
              setShowAndroidAppsModal(false);
              return;
            }
            if (showClassBehaviorModal) {
              setShowClassBehaviorModal(false);
              setClassBehaviorModalGrade(null);
              return;
            }
            if (showStatsModal) {
              setShowStatsModal(false);
              return;
            }
            if (isInsideAnyGame) {
              handlePrevActivity();
              return;
            }

            // 0.035 If inside Geometrik Cisimleri Bul
            if (showGeometrikSekilleriBul) {
              setShowGeometrikSekilleriBul(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 0.04 If inside Hece Sayısı
            if (showHeceSayisi) {
              setShowHeceSayisi(false);
              return;
            }

            // 0.05 If inside Sözlük Sıralama
            if (showSozlukSirala) {
              setShowSozlukSirala(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 0.055 If inside Kelime Sıralama
            if (showKelimeSirala) {
              setShowKelimeSirala(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 0.056 If inside Hece Makası
            if (showHeceMakasi) {
              setShowHeceMakasi(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 0.057 If inside Yazım Yanlışı Dedektifi
            if (showYazimDedektifi) {
              setShowYazimDedektifi(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 0.2 If inside Kurallı Cümle
            if (showKuralliCumle) {
              setShowKuralliCumle(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 1. If inside Word Game (Zıt Anlam, Eş Anlam, İngilizce)
            if (wordGameType !== null) {
              const isEnglish = wordGameType === 'ingilizce';
              const wasOtherGame = openedFromOtherGamesModal || wordGameType === 'zit_anlam' || wordGameType === 'es_anlam';
              setWordGameType(null);
              if (isEnglish) {
                setShowEnglishGamesModal(true);
              } else if (wasOtherGame) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 2. If inside XOX Game
            if (showXOXGame) {
              setShowXOXGame(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 2.1. If inside Aynısını Bul Game
            if (showAynisiniBul) {
              setShowAynisiniBul(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 2.1. If inside 10'u Bul Game
            if (showOnuBul) {
              setShowOnuBul(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 2.1.5. If inside Onluk - Birlik
            if (showOnlukBirlik) {
              setShowOnlukBirlik(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // If inside En Yakın Onluğa Yuvarlama Oyunu
            if (showOnlukYuvarlamaOyunu) {
              setShowOnlukYuvarlamaOyunu(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // If inside Sayı Basketi
            if (showSayiBasketi) {
              setShowSayiBasketi(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 2.2. If inside 20'yi Bul Game
            if (showYirmiyiBul) {
              setShowYirmiyiBul(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 2.3. If inside Ritmik Balon Patlatma Game
            if (showRitmikBalon) {
              setShowRitmikBalon(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 2.4. If inside Çarpım Tablosu Balon Game
            if (showCarpimBalon) {
              setShowCarpimBalon(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 3. If inside 3D Lab (Checked before showOtherGamesModal)
            if (show3DLab) {
              setShow3DLab(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 4. If inside Geoboard (Checked before showOtherGamesModal)
            if (showGeoboard) {
              setShowGeoboard(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 4.1 If inside Geometric Nets
            if (showGeometricNets) {
              setShowGeometricNets(false);
              if (openedFromOtherGamesModal || selectedGrade === null) {
                setShowOtherGamesModal(true);
              }
              return;
            }

            // 5. If inside Other Games Hub modal itself
            if (showOtherGamesModal) {
              setShowOtherGamesModal(false);
              setOpenedFromOtherGamesModal(false);
              return;
            }

            // 5.1 If inside English Games Hub modal itself
            if (showEnglishGamesModal) {
              setShowEnglishGamesModal(false);
              return;
            }

            // 5.2 If inside BİLSEM Hub modal itself
            if (showBilsemHub) {
              setShowBilsemHub(false);
              return;
            }

            // 5.2.1 If inside Pentago
            if (showPentago) {
              setShowPentago(false);
              if (openedFromAkilZekaHub || selectedGrade === null) {
                setShowAkilZekaHub(true);
              }
              return;
            }

            // 5.2.1b If inside Q-Bitz
            if (showQBitz) {
              setShowQBitz(false);
              if (openedFromAkilZekaHub || selectedGrade === null) {
                setShowAkilZekaHub(true);
              }
              return;
            }

            // 5.2.2 If inside Akıl ve Zeka Oyunları Hub modal itself
            if (showAkilZekaHub) {
              setShowAkilZekaHub(false);
              setOpenedFromAkilZekaHub(false);
              return;
            }

            // 5.3 If inside 1. Sınıf Okuma Yazma Hub modal
            if (showOkumaYazmaHub) {
              setShowOkumaYazmaHub(false);
              return;
            }

            // 6. If class behavior or stats modal is open
            if (showClassBehaviorModal) {
              setShowClassBehaviorModal(false);
              return;
            }

            if (showStatsModal) {
              setShowStatsModal(false);
              return;
            }

            // 7. If topic modal is open
            if (showTopicModal) {
              setShowTopicModal(false);
              return;
            }

            // 8. If inside a category (e.g. 5. Diğer Oyunlar topic list, 1. Geometri, etc.)
            if (selectedCategoryId !== null) {
              setSelectedCategoryId(null);
              return;
            }

            // 10. If inside a grade (1, 2, 3, 4 Sınıf)
            if (selectedGrade !== null) {
              setSelectedGrade(null);
              return;
            }
          }}
          title="Bir önceki menüye dön"
          className="relative group w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 sm:w-11 sm:h-11 md:w-12 md:h-12 aspect-square transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] shrink-0"
        >
          <img 
            src="/geri.webp" 
            alt="Geri" 
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain pointer-events-none" 
          />
        </button>

        {/* 3. İLERİ */}
        <button
          onClick={() => {
            playMp3('/op.mp3');
            if (showClassBehaviorModal) {
              setShowClassBehaviorModal(false);
              setClassBehaviorModalGrade(null);
            }
            handleNextActivity();
          }}
          title="Sonraki Etkinliğe Geç"
          aria-label="Sonraki Etkinlik"
          className="relative group w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 sm:w-11 sm:h-11 md:w-12 md:h-12 aspect-square transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] shrink-0"
        >
          <img 
            src="/ileri.webp" 
            alt="İleri" 
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain pointer-events-none" 
          />
        </button>

        {/* 4. SINIF (İSTATİSTİK BUTONUNUN SOLUNDA) */}
        <button
          onClick={() => {
            playMp3('/op.mp3');
            setShowStatsModal(false);
            setClassBehaviorModalGrade(null);
            setShowClassBehaviorModal(true);
          }}
          className={`relative group h-9 xs:h-10 sm:h-12 px-2.5 sm:px-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-b from-violet-500 via-violet-600 to-indigo-700 hover:from-violet-400 hover:via-violet-500 hover:to-indigo-600 active:scale-95 border border-violet-300/80 shadow-[0_3px_10px_rgba(124,58,237,0.45)] transition-all transform hover:scale-105 flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
            showClassBehaviorModal ? 'ring-2 ring-amber-300 scale-105' : ''
          }`}
          title="Sınıf Yönetimi — 1., 2., 3. ve 4. Sınıf Öğrenci Puanları"
          aria-label="Sınıf"
        >
          <ClassButtonBadgeIcon className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow" />
          <span className="font-black text-xs sm:text-sm text-white tracking-wide whitespace-nowrap">
            Sınıf
          </span>
        </button>

        {/* 5. İSTATİSTİK */}
        <button
          onClick={() => {
            playMp3('/op.mp3');
            setShowClassBehaviorModal(false);
            setClassBehaviorModalGrade(null);
            try {
              setStatsData(JSON.parse(localStorage.getItem('mathGameStats_v1') || '{}'));
              const rawSingle = localStorage.getItem('mathGameSingleStats_v1');
              if (rawSingle) setSingleStatsData(JSON.parse(rawSingle));
              const rawGroup = localStorage.getItem('mathGameGroupStats_v1');
              if (rawGroup) setGroupStatsData(JSON.parse(rawGroup));
            } catch {}
            setStatsInitialViewMode(undefined);
            const lastSavedClass = loadLastSelectedClass(currentUser?.uid);
            setStatsModalGrade(selectedGrade || lastSavedClass?.grade || 2);
            setShowStatsModal(true);
          }}
          className="relative group w-11 h-11 xs:w-13 xs:h-13 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] shrink-0"
          title="İlerleme ve İstatistikler"
        >
          <img 
            src="/ist.webp" 
            alt="İstatistik" 
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain pointer-events-none" 
          />
        </button>

        {/* AYIRICI ÇİZGİ */}
        <div className="h-7 sm:h-10 w-0.5 bg-slate-700/80 rounded-full mx-0.5 shrink-0" />

        {/* 6. 1 OYUNCU (1oy.png) - MAVİ ACCENT */}
        <button
          onClick={() => {
            if (gameState === 'playing' && isHalatCekmeTopic(currentTopic)) return;
            playMp3('/op.mp3');
            switchPlayerCountMode(1);
          }}
          disabled={gameState === 'playing' && isHalatCekmeTopic(currentTopic)}
          className={`relative group w-11 h-11 xs:w-13 xs:h-13 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] shrink-0 rounded-2xl ${
            gameState === 'playing' && isHalatCekmeTopic(currentTopic)
              ? 'opacity-30 cursor-not-allowed'
              : playerCountMode === 1
              ? 'ring-2 ring-blue-400 scale-105 shadow-[0_0_12px_rgba(96,165,250,0.5)] cursor-pointer'
              : 'opacity-60 hover:opacity-100 cursor-pointer'
          }`}
          title={gameState === 'playing' && isHalatCekmeTopic(currentTopic) ? "Halat Çekme oyunu sadece 2 kişiliktir" : "1 Oyuncu Modu"}
        >
          <img 
            src="/1oy.webp" 
            alt="1 Oyuncu" 
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain pointer-events-none" 
          />
          {playerCountMode === 1 && (
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]" />
          )}
        </button>

        {/* 7. 2 OYUNCU KAPIŞMA (2oy.png) - KIRMIZI / PEMBE ACCENT */}
        <button
          onClick={() => {
            playMp3('/op.mp3');
            switchPlayerCountMode(2);
          }}
          className={`relative group w-11 h-11 xs:w-13 xs:h-13 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] shrink-0 rounded-2xl ${
            playerCountMode === 2
              ? 'ring-2 ring-rose-500 scale-105 shadow-[0_0_12px_rgba(244,63,94,0.5)]'
              : 'opacity-60 hover:opacity-100'
          }`}
          title="2 Oyuncu Kapışma Modu"
        >
          <img 
            src="/2oy.webp" 
            alt="2 Oyuncu Kapışma" 
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain pointer-events-none" 
          />
          {playerCountMode === 2 && (
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
          )}
        </button>

        {/* 8. 3 OYUNCU KAPIŞMA (3oy.png) - YEŞİL ACCENT */}
        <button
          onClick={() => {
            if (gameState === 'playing' && isHalatCekmeTopic(currentTopic)) return;
            if (showSayiBasketi) {
              playMp3?.('/hata.mp3');
              return;
            }
            playMp3('/op.mp3');
            switchPlayerCountMode(3);
          }}
          disabled={(gameState === 'playing' && isHalatCekmeTopic(currentTopic)) || showSayiBasketi}
          className={`relative group w-11 h-11 xs:w-13 xs:h-13 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] shrink-0 rounded-2xl ${
            (gameState === 'playing' && isHalatCekmeTopic(currentTopic)) || showSayiBasketi
              ? 'opacity-25 cursor-not-allowed grayscale'
              : playerCountMode === 3
              ? 'ring-2 ring-emerald-500 scale-105 shadow-[0_0_12px_rgba(16,185,129,0.5)] cursor-pointer'
              : 'opacity-60 hover:opacity-100 cursor-pointer'
          }`}
          title={
            gameState === 'playing' && isHalatCekmeTopic(currentTopic)
              ? "Halat Çekme oyunu sadece 2 kişiliktir"
              : showSayiBasketi
              ? "Sayı Basketi oyunu sadece 1 veya 2 kişiliktir (3 kişilik modu yoktur)"
              : "3 Oyuncu Kapışma Modu"
          }
        >
          <img 
            src="/3oy.webp" 
            alt="3 Oyuncu Kapışma" 
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain pointer-events-none" 
          />
          {playerCountMode === 3 && (
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
          )}
        </button>

        {/* AYIRICI ÇİZGİ */}
        <div className="h-7 sm:h-10 w-0.5 bg-slate-700/80 rounded-full mx-0.5 shrink-0" />

        {/* ÇEVRİMDIŞI PDF GÖRÜNTÜLEYİCİ VE EKRAN ÜSTÜ YAZI KALEMİ */}
        <div className="flex items-center gap-1 bg-[#0f182c] p-0.5 sm:p-1 rounded-xl sm:rounded-2xl border border-slate-700/80 shadow-md shrink-0">
          <button
            onClick={() => {
              playMp3('/op.mp3');
              setIsScreenDrawOpen(false);
              if (onOpenPdfEditor) {
                onOpenPdfEditor();
              } else {
                const url = new URL(window.location.href);
                url.searchParams.set('page', 'pdf');
                window.location.href = url.toString();
              }
            }}
            title="PDF Görüntüleyici ve Not Editörü (Tertemiz ayrı ekranda açılır)"
            aria-label="PDF"
            className="relative group h-8 xs:h-9 sm:h-11 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-gradient-to-b from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 active:scale-95 border border-rose-400/70 flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(225,29,72,0.35)] transition-all cursor-pointer shrink-0 text-white font-black text-xs sm:text-sm tracking-wide"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6" />
              <path d="M8 13h8" />
              <path d="M8 17h5" />
            </svg>
            <span>PDF</span>
          </button>

          {/* EKRAN ÜSTÜ YAZI YAZMA KALEMİ (Kapanınca tüm yazılanlar silinir) */}
          <button
            type="button"
            onClick={() => {
              playMp3('/op.mp3');
              setIsScreenDrawOpen((prev) => !prev);
            }}
            aria-pressed={isScreenDrawOpen}
            title={
              isScreenDrawOpen
                ? 'Ekran Kalemini Kapat (Yazılan her şey silinir)'
                : 'Ekran Üstüne Yazı Yaz (Kalem, Silgi, İmleç — Kapanınca yazılanlar silinir)'
            }
            aria-label="Ekran Kalemi"
            className={`relative group h-8 xs:h-9 sm:h-11 px-2.5 sm:px-3 rounded-lg sm:rounded-xl active:scale-95 border flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 text-white font-black text-xs sm:text-sm tracking-wide ${
              isScreenDrawOpen
                ? 'bg-gradient-to-b from-emerald-500 to-teal-600 border-emerald-300 ring-2 ring-emerald-300/70 shadow-[0_0_14px_rgba(16,185,129,0.55)]'
                : 'bg-gradient-to-b from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 border-emerald-400/70 shadow-[0_2px_8px_rgba(16,185,129,0.3)]'
            }`}
          >
            <PenToolIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
            <span className="hidden sm:inline">Kalem</span>
            {isScreenDrawOpen && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]" />
            )}
          </button>
        </div>

        {/* AYIRICI ÇİZGİ */}
        <div className="h-7 sm:h-10 w-0.5 bg-slate-700/80 rounded-full mx-0.5 shrink-0" />

        {/* TAM EKRAN VE SES KONTROLÜ (SES BUTONU TAM EKRANIN SAĞINDA) */}
        <div className="flex items-center gap-1 bg-[#0f182c] p-0.5 sm:p-1 rounded-xl sm:rounded-2xl border border-slate-700/80 shadow-md shrink-0">
          <button
            onClick={() => {
              playMp3('/op.mp3');
              toggleFullscreen();
            }}
            title={isFullscreen ? "Tam Ekrandan Çık" : "Tam Ekran Yap (Akıllı Tahtaya Tam Yay)"}
            aria-label="Tam Ekran"
            className={`relative group w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 aspect-square rounded-lg sm:rounded-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.4)] shrink-0 border cursor-pointer ${
              isFullscreen
                ? 'bg-[#1a2842] border-slate-300 ring-2 ring-slate-400/50 shadow-[0_0_10px_rgba(148,163,184,0.3)]'
                : 'bg-[#121c2e] hover:bg-[#1a2842] border-slate-700/80 opacity-60 hover:opacity-100'
            }`}
          >
            <img 
              src="/FH.webp" 
              alt="Tam Ekran" 
              className="w-full h-full object-contain p-0.5 pointer-events-none drop-shadow" 
            />
            {isFullscreen && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-slate-300 shadow-[0_0_6px_#cbd5e1]" />
            )}
          </button>

          {/* SES AÇMA / KAPAMA (TAM EKRANIN SAĞINDA) */}
          <button
            onClick={() => {
              playMp3('/op.mp3');
              toggleSound();
            }}
            className={`relative group w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 aspect-square rounded-lg sm:rounded-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.4)] shrink-0 border ${
              !soundEnabled
                ? 'bg-[#121c2e] border-red-500/60 opacity-55 grayscale'
                : 'bg-[#121c2e] hover:bg-[#1a2842] border-slate-700/80'
            }`}
            title={soundEnabled ? "Sesi Kapat" : "Sesi Aç"}
            aria-label={soundEnabled ? "Sesi Kapat" : "Sesi Aç"}
          >
            <img 
              src="/ses.webp" 
              alt="Ses" 
              loading="eager"
              decoding="async"
              className="w-full h-full object-contain p-0.5 pointer-events-none" 
            />
            {!soundEnabled && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div className="w-6 sm:w-7 h-1 bg-red-600/90 rotate-45 rounded-full shadow-xs" />
              </div>
            )}
          </button>
        </div>

        {/* DİL SEÇİCİ (TR / EN) - Anasayfa dışında üst çubukta her sınıfta görünür */}
        {!isRootHomeScreen && <HeaderLanguageToggle onPlayClick={() => playMp3('/op.mp3')} />}
      </div>

      {/* GOOGLE GİRİŞ / BULUT EŞİTLEME & HATA GERİ BİLDİRİM BÖLÜMÜ (KOMPAKT İKON, ÜSTÜNE GELİNCE AÇILIR) */}
      <div className="shrink-0 flex flex-col items-end justify-center gap-1 pl-1 sm:pl-1.5 z-30">
        {/* GOOGLE AUTH & CLOUD SYNC ICON BUTTON */}
        <div className="relative w-7 h-[22px] sm:w-8 sm:h-[25px] shrink-0">
          <button
            onClick={() => {
              playMp3('/op.mp3');
              setShowGoogleAuthModal(true);
            }}
            title={currentUser ? `Google Bulut Senkronizasyonu: ${currentUser.displayName || currentUser.email}` : "Google ile Giriş Yap & Öğrenci/İstatistikleri Buluta Yedekle"}
            aria-label="Google Giriş"
            className={`group absolute right-0 top-0 h-full inline-flex items-center justify-center px-1.5 sm:px-2 rounded-md sm:rounded-lg shadow-sm transition-all duration-200 cursor-pointer border z-20 hover:z-40 focus-visible:z-40 ${
              currentUser
                ? 'bg-[#0f241a] hover:bg-[#133224] border-emerald-500/70 hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(16,185,129,0.45)]'
                : 'bg-[#0f182c] hover:bg-[#16233e] border-blue-500/70 hover:border-blue-400 hover:shadow-[0_0_12px_rgba(59,130,246,0.45)]'
            }`}
          >
            {currentUser ? (
              <>
                <div className="relative shrink-0">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'Google'}
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border border-emerald-400/80 object-cover block"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-500/20 border border-emerald-400/80 flex items-center justify-center text-emerald-300 font-bold text-[9px]">
                      {(currentUser.displayName || currentUser.email || 'G')[0].toUpperCase()}
                    </div>
                  )}
                  <span className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ${isCloudSyncing ? 'bg-amber-400 animate-spin' : 'bg-emerald-400 animate-pulse'}`} />
                </div>
                <span className="max-w-0 opacity-0 overflow-hidden group-hover:max-w-[100px] group-hover:opacity-100 group-hover:ml-1.5 group-focus-visible:max-w-[100px] group-focus-visible:opacity-100 group-focus-visible:ml-1.5 transition-all duration-200 text-[10px] sm:text-[11px] font-bold text-emerald-300 group-hover:text-emerald-200 tracking-tight whitespace-nowrap">
                  {currentUser.displayName ? currentUser.displayName.split(' ')[0] : 'Bulut'}
                </span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span className="max-w-0 opacity-0 overflow-hidden group-hover:max-w-[100px] group-hover:opacity-100 group-hover:ml-1.5 group-focus-visible:max-w-[100px] group-focus-visible:opacity-100 group-focus-visible:ml-1.5 transition-all duration-200 text-[10px] sm:text-[11px] font-bold text-blue-300 group-hover:text-blue-200 tracking-tight whitespace-nowrap">
                  Google Giriş
                </span>
              </>
            )}
          </button>
        </div>

        {/* FEEDBACK ENVELOPE ICON BUTTON */}
        <div className="relative w-7 h-[22px] sm:w-8 sm:h-[25px] shrink-0">
          <button
            onClick={() => {
              playMp3('/op.mp3');
              setShowFeedbackModal(true);
            }}
            title="Hata ve Geri Bildirim Gönder (olcaytoh@gmail.com)"
            aria-label="Görüş Bildir"
            className="group absolute right-0 top-0 h-full inline-flex items-center justify-center px-1.5 sm:px-2 bg-[#0f182c] hover:bg-[#16233e] border border-amber-500/70 hover:border-amber-400 rounded-md sm:rounded-lg shadow-sm hover:shadow-[0_0_12px_rgba(245,158,11,0.4)] transition-all duration-200 cursor-pointer z-20 hover:z-40 focus-visible:z-40"
          >
            <Mail size={13} className="text-amber-400 group-hover:text-amber-300 transition-transform group-hover:scale-110 shrink-0" />
            <span className="max-w-0 opacity-0 overflow-hidden group-hover:max-w-[100px] group-hover:opacity-100 group-hover:ml-1.5 group-focus-visible:max-w-[100px] group-focus-visible:opacity-100 group-focus-visible:ml-1.5 transition-all duration-200 text-[10px] sm:text-[11px] font-bold text-amber-300 group-hover:text-amber-200 tracking-tight whitespace-nowrap">
              Görüş Bildir
            </span>
          </button>
        </div>
      </div>
    </div>

    {/* OYUNA GİRİNCE: ÜSTTEKİ BUTONLARIN HEMEN ALTINDA ORTADA ETKİNLİK ADI (BAŞLIK) VE ÇERÇEVESİ */}
    {isInsideAnyGame && currentActivityTitle && (
      <div className="w-full flex items-center justify-center pt-0.5 pb-1 sm:pb-1.5 px-1.5 sm:px-2 shrink-0 animate-fadeIn z-20">
        <div className="flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-5 py-0.5 sm:py-1 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#0d1628] via-[#1a2948] to-[#0d1628] border-2 border-amber-400/90 shadow-[0_0_18px_rgba(245,158,11,0.35)] border-l-4 border-l-amber-400 border-r-4 border-r-amber-400 max-w-full overflow-x-auto no-scrollbar flex-nowrap sm:flex-wrap justify-center">
          <span className="text-amber-400 text-xs sm:text-sm select-none shrink-0">✨</span>
          <div className="flex items-center gap-1 sm:gap-1.5 flex-nowrap sm:flex-wrap justify-center min-w-0">
            <h1 className="font-black text-[11px] sm:text-sm md:text-base lg:text-lg text-white uppercase tracking-wide sm:tracking-wider text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] truncate max-w-[185px] sm:max-w-none sm:whitespace-nowrap">
              {currentActivityTitle}
            </h1>
            {(showOnlukYuvarlamaOyunu || showRitmikBalon || showCarpimBalon || showNoktalamaSurukle || showGuvenliInternet || showSaglikliBuyume || showTrafikLevhalari || activeNewActivity !== null || activeYerliGame !== null || showAdresimiBiliyorum || (currentTopic && (
              currentTopic.includes('yuvarlama') ||
              currentTopic === 'en_yakin_onluk' ||
              currentTopic === 'g4_en_yakin_onluk_yuzluk' ||
              currentTopic === 'g3_en_yakin_onluga_yuvarlama' ||
              currentTopic === 'g3_en_yakin_yuzluge_yuvarlama' ||
              currentTopic === 'g3_en_yakin_onluga_yuvarlama_100'
            ))) && (
              <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                ✨ YENİ
              </span>
            )}
          </div>
          <span className="text-amber-400 text-xs sm:text-sm select-none shrink-0">✨</span>

          {/* Sınıf İçi Tahta Araçları: Rastgele Öğrenci Çarkı (Ritmik Balon & Çarpım Balon hariç, onlarda alt dock mevcut) */}
          {!showRitmikBalon && !showCarpimBalon && (
            <button
              onClick={() => {
                playMp3('/op.mp3');
                setShowStudentWheel(true);
              }}
              className="ml-0.5 sm:ml-2.5 px-1.5 sm:px-2.5 py-0.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:brightness-110 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer border border-white shrink-0"
              title="Sıradaki soruyu yanıtlayacak öğrenciyi seçmek için çarkı çevir"
            >
              <span className="text-xs sm:text-sm">🎡</span>
              <span className="hidden sm:inline whitespace-nowrap">Öğrenci Çarkı</span>
            </button>
          )}

          {/* Ritmik Balon & Çarpım Balon: süre, canlar ve geçiş butonları */}
          {(showRitmikBalon || showCarpimBalon) && (
            <div id="ritmik-status-slot" className="flex items-center gap-1 sm:gap-1.5 ml-1 sm:ml-2 shrink-0 flex-wrap" />
          )}
        </div>
      </div>
    )}
  </header>

      {/* FLOATING ACTIVITY TOAST NOTIFICATION */}
      {activityToast && (
        <div className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 bg-[#0f172a] text-slate-100 font-bold px-4 sm:px-6 py-2 sm:py-2.5 rounded-2xl border border-slate-600 shadow-[0_10px_35px_rgba(0,0,0,0.85)] flex items-center gap-2 text-xs sm:text-sm md:text-base animate-bounce">
          <span className="text-base sm:text-lg">✨</span>
          <span className="tracking-wide text-white drop-shadow-md">{activityToast}</span>
        </div>
      )}

      {/* SCREEN ORIENTATION TOAST BADGE */}
      {showOrientationToast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-[#0f172a] text-slate-100 font-bold px-4 py-2 rounded-full border border-slate-600 shadow-2xl animate-bounce flex items-center gap-2 text-xs sm:text-sm">
          <GlossyScreenRotateIcon isLandscape={isLandscape} size={20} />
          <span>{showOrientationToast}</span>
        </div>
      )}

      {/* MAIN SCREEN ROUTING - GRADE SELECTION (1, 2, 3, 4) OR GRADE-SPECIFIC DASHBOARD */}
      {gameState === 'welcome' && (
        <div className="flex-1 flex flex-col items-center justify-start pt-0 pb-6 px-2 sm:px-4 md:px-6 overflow-y-auto w-full min-h-0">
          {selectedGrade === null ? (
            /* GRADE / CLASS SELECTION SCREEN (1. SINIF, 2. SINIF, 3. SINIF, 4. SINIF) */
            <div className="w-full max-w-[1400px] mx-auto flex flex-col items-center justify-start pb-2">
              {/* 1. ÜST BAŞLIK + SAĞ KÖŞE SON 15 GÜNDE EKLENENLER ÇERÇEVESİ */}
              <div className="w-full grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-2 lg:gap-4 mb-2.5 sm:mb-3.5 px-2 shrink-0 z-20">
                <div className="flex justify-center lg:justify-end lg:pr-1">
                  <HeaderLanguageToggle variant="home" onPlayClick={() => playMp3('/op.mp3')} />
                </div>
                <div className="justify-self-center tymm-gold-bezel p-[4px] sm:p-[5px] rounded-[18px] sm:rounded-[22px] max-w-full">
                  <div className="tymm-brushed-plate relative overflow-hidden flex items-center justify-center gap-2 sm:gap-3.5 px-3.5 sm:px-6 md:px-7 py-2 sm:py-2.5 rounded-[14px] sm:rounded-[17px]">
                    {/* Sol 3D Mezuniyet Kepi & Altın Püskül SVG */}
                    <svg
                      viewBox="0 0 48 44"
                      aria-hidden="true"
                      className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 drop-shadow-[0_4px_5px_rgba(0,0,0,0.8)]"
                    >
                      <defs>
                        <linearGradient id="tymmCapTop" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#64748b" />
                          <stop offset="45%" stopColor="#334155" />
                          <stop offset="100%" stopColor="#0f172a" />
                        </linearGradient>
                        <linearGradient id="tymmCapBase" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#334155" />
                          <stop offset="100%" stopColor="#020617" />
                        </linearGradient>
                        <linearGradient id="tymmTasselGold" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fef08a" />
                          <stop offset="50%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#92400e" />
                        </linearGradient>
                      </defs>
                      {/* Alt başlık gövdesi */}
                      <path
                        d="M13 21.5 L13 30.5 C13 33.8 18 36 24.5 36 C31 36 36 33.8 36 30.5 L36 21.5 Z"
                        fill="url(#tymmCapBase)"
                        stroke="#475569"
                        strokeWidth="0.7"
                      />
                      {/* Üst 3D kep plakası */}
                      <path
                        d="M24.5 6 L44 16.2 L24.5 26.4 L5 16.2 Z"
                        fill="url(#tymmCapTop)"
                        stroke="#94a3b8"
                        strokeOpacity="0.45"
                        strokeWidth="0.9"
                        strokeLinejoin="round"
                      />
                      {/* Merkez düğme ve altın püskül ipi */}
                      <circle cx="24.5" cy="16.2" r="2.1" fill="url(#tymmTasselGold)" />
                      <path
                        d="M24.5 16.2 Q15 17.5 11.2 23.2 L10.2 31.5"
                        fill="none"
                        stroke="url(#tymmTasselGold)"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      {/* Altın püskül ucu */}
                      <path
                        d="M10.2 30.5 L7.4 39.2 Q10.2 40.6 13 39.2 Z"
                        fill="url(#tymmTasselGold)"
                      />
                    </svg>

                    {/* Orta 3D TYMM + İki Tonlu Kabartmalı Başlık */}
                    <h2 className="relative flex items-center justify-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap font-black text-sm sm:text-base md:text-lg lg:text-[21px] uppercase tracking-[0.04em] leading-none text-center">
                      <span className="tymm-pill-3d inline-flex items-center justify-center px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-[10px] sm:rounded-[12px] text-[#1c1917] font-black tracking-[0.06em] [text-shadow:0_1px_0_rgba(255,255,255,0.45),0_-1px_0_rgba(0,0,0,0.4)] shrink-0">
                        TYMM
                      </span>
                      <span className="inline-flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
                        <span className="tymm-text-silver-3d whitespace-nowrap">
                          Uyumlu Sınıf
                        </span>
                        <span className="tymm-text-gold-3d whitespace-nowrap">
                          Etkinlikleri
                        </span>
                      </span>
                    </h2>

                    {/* Sağ 3D Altın 4 Köşeli Yıldızlar SVG */}
                    <svg
                      viewBox="0 0 42 42"
                      aria-hidden="true"
                      className="w-6 h-6 sm:w-8 sm:h-8 shrink-0 drop-shadow-[0_3px_5px_rgba(0,0,0,0.85)]"
                    >
                      <defs>
                        <linearGradient id="tymmStarGold" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fef9c3" />
                          <stop offset="45%" stopColor="#facc15" />
                          <stop offset="100%" stopColor="#b45309" />
                        </linearGradient>
                      </defs>
                      {/* Ana büyük 4 köşeli altın yıldız */}
                      <path
                        d="M27 4 L30 16.5 L41 19.5 L30 22.5 L27 36 L24 22.5 L13 19.5 L24 16.5 Z"
                        fill="url(#tymmStarGold)"
                      />
                      {/* Sol üst küçük altın yıldız */}
                      <path
                        d="M9 5 L10.7 11.3 L17 13 L10.7 14.7 L9 21 L7.3 14.7 L1 13 L7.3 11.3 Z"
                        fill="url(#tymmStarGold)"
                      />
                      {/* Sol alt minik altın yıldız */}
                      <path
                        d="M13 26 L14.2 30.8 L19 32 L14.2 33.2 L13 38 L11.8 33.2 L7 32 L11.8 30.8 Z"
                        fill="url(#tymmStarGold)"
                      />
                    </svg>
                  </div>
                </div>

                {/* SAĞ KÖŞE: SON 15 GÜNDE EKLENEN KONULAR & ETKİNLİKLER */}
                <div className="flex justify-center lg:justify-start lg:pl-1">
                  <RecentTopicsTicker
                    onSelectTopic={(actionId: RecentTopicActionId) => {
                      playMp3('/op.mp3');
                      switch (actionId) {
                        case 'trafik_levhalari':
                          setSelectedGrade(2);
                          setSelectedSubject('hayat_bilgisi');
                          setLastSelectedGrade(2);
                          setOpenedFromOtherGamesModal(false);
                          setShowTrafikLevhalari(true);
                          break;
                        case 'simetri_aynasi':
                        case 'cetvel_iletki':
                        case 'sayi_dogrusu':
                        case 'cetele_grafik':
                        case 'elektrik_devresi':
                        case 'miknatis_madde':
                        case 'es_zit_eslestir':
                        case 'hizli_okuma':
                        case 'deprem_cantasi':
                        case 'ailenin_onemi':
                        case 'nezaket_gorgu_kurallari':
                        case 'eldeli_toplama_gorsel':
                        case 'onluk_bozmali_cikarma_gorsel':
                        case 'turkiye_yonler': {
                          const meta = NEW_ACTIVITIES_META[actionId];
                          const targetGrade = meta.grades[0] || 2;
                          setSelectedGrade(targetGrade);
                          setLastSelectedGrade(targetGrade);
                          if (targetGrade === 2) {
                            if (actionId === 'es_zit_eslestir' || actionId === 'hizli_okuma') setSelectedSubject('turkce');
                            else if (actionId === 'deprem_cantasi' || actionId === 'ailenin_onemi' || actionId === 'nezaket_gorgu_kurallari') setSelectedSubject('hayat_bilgisi');
                            else setSelectedSubject('matematik');
                          }
                          setOpenedFromOtherGamesModal(false);
                          const idx = findActivityIndex(actionId, actionId, targetGrade, null, false);
                          if (idx !== -1) setCurrentActivityIndex(idx);
                          setActiveNewActivity(actionId);
                          break;
                        }
                        case 'farkli_olani_bul':
                          setOpenedFromOtherGamesModal(false);
                          setShowFarkliOlaniBul(true);
                          break;
                        case 'bilsem_hub':
                          setBilsemSelectedGrade(normalizeBilsemGrade(selectedGrade));
                          setActiveBilsemActivityId(null);
                          setShowBilsemHub(true);
                          break;
                        case 'adresimi_biliyorum':
                          setSelectedGrade(2);
                          setSelectedSubject('hayat_bilgisi');
                          setLastSelectedGrade(2);
                          setOpenedFromOtherGamesModal(false);
                          setShowAdresimiBiliyorum(true);
                          break;
                        case 'guvenli_internet':
                          setSelectedGrade(2);
                          setSelectedSubject('hayat_bilgisi');
                          setLastSelectedGrade(2);
                          setOpenedFromOtherGamesModal(false);
                          setShowGuvenliInternet(true);
                          break;
                        case 'saglikli_buyume':
                          setSelectedGrade(2);
                          setSelectedSubject('hayat_bilgisi');
                          setLastSelectedGrade(2);
                          setOpenedFromOtherGamesModal(false);
                          setShowSaglikliBuyume(true);
                          break;
                        case 'okuma_yazma':
                          setSelectedGrade(1);
                          setLastSelectedGrade(1);
                          setActiveOkumaYazmaActivityId(null);
                          setShowOkumaYazmaHub(true);
                          break;
                        case 'noktalama_surukle':
                          setSelectedGrade(2);
                          setSelectedSubject('turkce');
                          setLastSelectedGrade(2);
                          setShowNoktalamaSurukle(true);
                          break;
                        case 'pentago':
                          setOpenedFromOtherGamesModal(false);
                          setOpenedFromAkilZekaHub(true);
                          setShowPentago(true);
                          break;
                        case 'kure':
                          setOpenedFromOtherGamesModal(false);
                          setOpenedFromAkilZekaHub(true);
                          setShowKureGame(true);
                          break;
                        case 'dortlu_sira':
                          setOpenedFromOtherGamesModal(false);
                          setOpenedFromAkilZekaHub(true);
                          setShowDortluSira(true);
                          break;
                        case 'trafikten_cikis':
                          setOpenedFromOtherGamesModal(false);
                          setOpenedFromAkilZekaHub(true);
                          setShowTrafiktenCikis(true);
                          break;
                        case 'hafiza_melodisi':
                          setOpenedFromOtherGamesModal(false);
                          setOpenedFromAkilZekaHub(true);
                          setShowHafizaMelodisi(true);
                          break;
                        case 'hanoi_kulesi':
                          setOpenedFromOtherGamesModal(false);
                          setOpenedFromAkilZekaHub(true);
                          setShowHanoiKulesi(true);
                          break;
                        case 'kodlama_mutfagi':
                          setOpenedFromOtherGamesModal(false);
                          setShowKodlamaMutfagi(true);
                          break;
                        case 'ritmik_balon_solo':
                          setRitmikBalonPlayerMode(1);
                          setRitmikBalonStep(3);
                          setShowRitmikBalon(true);
                          break;
                        case 'ritmik_balon':
                          setRitmikBalonPlayerMode(2);
                          setRitmikBalonStep(3);
                          setShowRitmikBalon(true);
                          break;
                        case 'carpim_balon':
                          setCarpimBalonStep(2);
                          setShowCarpimBalon(true);
                          break;
                        case 'en_yakin_onluk_oyunu':
                          selectTopicAndStart('en_yakin_onluk_oyunu', 2);
                          break;
                        case 'yerli_teknoloji_filosu':
                        case 'yerli_muhendislik_atolyesi':
                        case 'yerli_kimim_ben':
                        case 'yerli_savunma_puzzle': {
                          setOpenedFromOtherGamesModal(true);
                          const idx = OTHER_GAMES_HUB_LIST.findIndex(g => g.type === actionId);
                          if (idx !== -1) {
                            switchToOtherGameByIndex(idx);
                          } else {
                            setActiveYerliGame(actionId);
                          }
                          break;
                        }
                      }
                    }}
                  />
                </div>
              </div>

              {/* 6 GRADE CARDS IN 2X2 + 2 GRID (STANDARDIZED NEUTRAL SLATE CARDS WITH ACCENT BORDERS & DIFFICULTY BADGES) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2.5 md:gap-3 w-full max-w-4xl xl:max-w-5xl mx-auto py-1">
                {/* 1. SINIF ALANI: MATEMATİK VE OKUMA YAZMA (2 BUTON EŞİT GENİŞLİKTE) */}
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-2.5 w-full h-full">
                  {/* 1. SINIF MATEMATİK */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      setSelectedGrade(1);
                      setLastSelectedGrade(1);
                      handleClassClick('grade1');
                    }}
                    className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-blue-400 hover:border-blue-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2 sm:gap-3 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                  >
                    <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                      <img src="/icon_1.webp" alt="1. Sınıf Matematik" className="w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 md:w-18 md:h-18 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                      <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                        <span className="text-amber-400 text-[9px] sm:text-xs">★☆☆☆</span>
                        <span className="hidden sm:inline text-slate-400 text-[10px] sm:text-xs font-medium">Başlangıç</span>
                      </div>
                      <h3 className="font-black text-xs sm:text-base md:text-lg text-slate-100 group-hover:text-sky-300 leading-tight uppercase tracking-wide transition-colors">
                        1. Sınıf Matematik
                      </h3>
                      <p className="text-[9px] sm:text-xs text-slate-400 mt-0.5 truncate leading-tight">
                        Sayılar, İşlemler, Geometri &amp; 3D Lab
                      </p>
                    </div>
                  </button>

                  {/* 1. SINIF OKUMA YAZMA (YENİ!) */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      setSelectedGrade(1);
                      setLastSelectedGrade(1);
                      handleClassClick('grade1');
                      setActiveOkumaYazmaActivityId(null);
                      setShowOkumaYazmaHub(true);
                    }}
                    className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-rose-400 hover:border-rose-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2 sm:gap-3 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                  >
                    <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                      <img src="/icon_1.webp" alt="1. Sınıf Okuma Yazma" className="w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 md:w-18 md:h-18 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform [filter:hue-rotate(135deg)_saturate(1.35)]" />
                      <span className="absolute -bottom-1 -right-1 text-xs sm:text-sm drop-shadow">✏️</span>
                    </div>
                    <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                      <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                        <span className="text-amber-400 text-[9px] sm:text-xs">★☆☆☆</span>
                        <span className="px-1.5 py-0.2 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-[8px] sm:text-[9px] tracking-wider uppercase shadow-sm shrink-0">
                          ✨ YENİ
                        </span>
                      </div>
                      <h3 className="font-black text-xs sm:text-base md:text-lg text-slate-100 group-hover:text-rose-300 leading-tight uppercase tracking-wide transition-colors">
                        Okuma Yazma
                      </h3>
                      <p className="text-[9px] sm:text-xs text-slate-400 mt-0.5 truncate leading-tight">
                        5 Harf Grubu, Hece, Kelime &amp; Oyunlar
                      </p>
                    </div>
                  </button>
                </div>

                {/* 2. SINIF ALANI: MATEMATİK, TÜRKÇE VE HAYAT BİLGİSİ (3 BUTON EŞİT GENİŞLİKTE DAĞITILMIŞ) */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 md:gap-2.5 w-full h-full">
                  {/* 1. BUTON: MATEMATİK */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      setSelectedGrade(2);
                      setSelectedSubject('matematik');
                      setLastSelectedGrade(2);
                      handleClassClick('grade2');
                    }}
                    className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-1.5 xs:p-2 sm:p-2.5 md:p-3 border-2 border-slate-700/80 border-l-4 border-l-orange-400 hover:border-orange-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center gap-1.5 sm:gap-2 md:gap-3 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                  >
                    <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                      <img 
                        src="/icon_2.webp" 
                        alt="Matematik" 
                        className="w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 md:w-13 md:h-13 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform" 
                      />
                    </div>
                    <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-amber-400 text-[8px] xs:text-[9px] sm:text-xs">★★☆☆</span>
                      </div>
                      <h3 className="font-black text-[10px] xs:text-xs sm:text-sm md:text-base lg:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide whitespace-nowrap drop-shadow-sm transition-colors">
                        MATEMATİK
                      </h3>
                      <p className="text-[7.5px] xs:text-[8.5px] sm:text-[9.5px] md:text-xs text-slate-400 mt-0.5 truncate leading-tight">
                        Sayılar, İşlemler, Geometri
                      </p>
                    </div>
                  </button>

                  {/* 2. BUTON: TÜRKÇE */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      setSelectedGrade(2);
                      setSelectedSubject('turkce');
                      setLastSelectedGrade(2);
                      handleClassClick('grade2');
                    }}
                    className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-1.5 xs:p-2 sm:p-2.5 md:p-3 border-2 border-slate-700/80 border-l-4 border-l-rose-400 hover:border-rose-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center gap-1.5 sm:gap-2 md:gap-3 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                  >
                    <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                      <img 
                        src="/icon_2.webp" 
                        alt="Türkçe" 
                        className="w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 md:w-13 md:h-13 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform [filter:hue-rotate(295deg)_saturate(1.3)]" 
                      />
                      <span className="absolute -bottom-1 -right-1 text-[9px] xs:text-[10px] sm:text-xs drop-shadow">📖</span>
                    </div>
                    <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-amber-400 text-[8px] xs:text-[9px] sm:text-xs">★★☆☆</span>
                      </div>
                      <h3 className="font-black text-[10px] xs:text-xs sm:text-sm md:text-base lg:text-lg text-slate-100 group-hover:text-rose-300 leading-tight uppercase tracking-wide whitespace-nowrap drop-shadow-sm transition-colors">
                        TÜRKÇE
                      </h3>
                      <p className="text-[7.5px] xs:text-[8.5px] sm:text-[9.5px] md:text-xs text-slate-400 mt-0.5 truncate leading-tight">
                        Sözcük, Cümle, Hece
                      </p>
                    </div>
                  </button>

                  {/* 3. BUTON: HAYAT BİLGİSİ (YENİ!) */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      setSelectedGrade(2);
                      setSelectedSubject('hayat_bilgisi');
                      setLastSelectedGrade(2);
                      handleClassClick('grade2');
                    }}
                    className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-1.5 xs:p-2 sm:p-2.5 md:p-3 border-2 border-slate-700/80 border-l-4 border-l-emerald-400 hover:border-emerald-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center gap-1.5 sm:gap-2 md:gap-3 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                  >
                    <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                      <img 
                        src="/icon_2.webp" 
                        alt="Hayat Bilgisi" 
                        className="w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 md:w-13 md:h-13 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform [filter:hue-rotate(95deg)_saturate(1.4)]" 
                      />
                      <span className="absolute -bottom-1 -right-1 text-[9px] xs:text-[10px] sm:text-xs drop-shadow">🌱</span>
                    </div>
                    <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                      <div className="flex items-center gap-1 mb-0.5 flex-wrap">
                        <span className="text-amber-400 text-[8px] xs:text-[9px] sm:text-xs">★★☆☆</span>
                        <span className="px-1.5 py-0.2 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[7px] xs:text-[8px] sm:text-[9px] tracking-wider uppercase shadow-sm border border-yellow-200/80 shrink-0">
                          ✨ YENİ
                        </span>
                      </div>
                      <h3 className="font-black text-[10px] xs:text-xs sm:text-sm md:text-base lg:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide whitespace-nowrap drop-shadow-sm transition-colors">
                        HAYAT BİLGİSİ
                      </h3>
                      <p className="text-[7.5px] xs:text-[8.5px] sm:text-[9.5px] md:text-xs text-slate-400 mt-0.5 truncate leading-tight">
                        Okul, Sağlık, Doğa
                      </p>
                    </div>
                  </button>
                </div>

                {/* 3. SINIF */}
                <button
                  onClick={() => {
                    playMp3('/op.mp3');
                    setSelectedGrade(3);
                    setLastSelectedGrade(3);
                    handleClassClick('grade3');
                  }}
                  className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2.5 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-emerald-400 hover:border-emerald-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 md:gap-4 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                >
                  <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                    <img src="/icon_3.webp" alt="3. Sınıf" className="w-14 h-14 sm:w-18 sm:h-18 md:w-20 md:h-20 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                    <div className="text-[10px] sm:text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-0.5">
                      <span className="text-amber-400">★★★☆</span>
                      <span className="text-slate-400 font-medium">Orta Seviye</span>
                    </div>
                    <h3 className="font-black text-sm sm:text-base md:text-lg text-slate-100 leading-tight uppercase tracking-wider">
                      3. Sınıf Matematik
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-normal text-slate-400 mt-0.5 break-words leading-tight">
                      3 Basamaklı Sayılar, Çarpma, Bölme, Kesirler & Problemler
                    </p>
                  </div>
                  <div className="z-10 shrink-0 relative w-[54px] h-[22px] sm:w-[74px] sm:h-[30px] md:w-[90px] md:h-[38px] group-hover:scale-105 transition-all filter drop-shadow-sm flex items-center justify-center">
                    <div className="absolute inset-0 bg-contain bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url('/ply.webp')` }} />
                  </div>
                </button>

                {/* 4. SINIF */}
                <button
                  onClick={() => {
                    playMp3('/op.mp3');
                    setSelectedGrade(4);
                    setLastSelectedGrade(4);
                    handleClassClick('grade4');
                  }}
                  className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2.5 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-purple-400 hover:border-purple-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 md:gap-4 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                >
                  <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                    <img src="/icon_4.webp" alt="4. Sınıf" className="w-14 h-14 sm:w-18 sm:h-18 md:w-20 md:h-20 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                    <div className="text-[10px] sm:text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-0.5">
                      <span className="text-amber-400">★★★★</span>
                      <span className="text-slate-400 font-medium">İleri Seviye</span>
                    </div>
                    <h3 className="font-black text-sm sm:text-base md:text-lg text-slate-100 leading-tight uppercase tracking-wider">
                      4. Sınıf Matematik
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-normal text-slate-400 mt-0.5 break-words leading-tight">
                      4-6 Basamaklı Sayılar, Kesirler, Dört İşlem, Geometri & Olasılık
                    </p>
                  </div>
                  <div className="z-10 shrink-0 relative w-[54px] h-[22px] sm:w-[74px] sm:h-[30px] md:w-[90px] md:h-[38px] group-hover:scale-105 transition-all filter drop-shadow-sm flex items-center justify-center">
                    <div className="absolute inset-0 bg-contain bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url('/ply.webp')` }} />
                  </div>
                </button>

                {/* 5. MADDE: DİĞER OYUNLAR */}
                <button
                  onClick={() => {
                    playMp3('/coin.mp3');
                    handleClassClick('otherGames');
                    setShowOtherGamesModal(true);
                  }}
                  className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2.5 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-fuchsia-400 hover:border-fuchsia-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 md:gap-4 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                >
                  <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                    <img src="/icon_5.webp" alt="5. Diğer Oyunlar" className="w-14 h-14 sm:w-18 sm:h-18 md:w-20 md:h-20 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                    <div className="text-[10px] sm:text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-0.5">
                      <span className="text-fuchsia-300">🎲</span>
                      <span className="text-slate-400 font-medium">Eğitici Ders Oyunları</span>
                    </div>
                    <h3 className="font-black text-sm sm:text-base md:text-lg text-slate-100 leading-tight uppercase tracking-wider">
                      5. Diğer Oyunlar
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-normal text-slate-400 mt-0.5 break-words leading-tight">
                      Sözlük Sıralama, 10&apos;u Bul, Saat, Kesir &amp; Ders Oyunları
                    </p>
                  </div>
                  <div className="z-10 shrink-0 relative w-[54px] h-[22px] sm:w-[74px] sm:h-[30px] md:w-[90px] md:h-[38px] group-hover:scale-105 transition-all filter drop-shadow-sm flex items-center justify-center">
                    <div className="absolute inset-0 bg-contain bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url('/ply.webp')` }} />
                  </div>
                </button>

                {/* 6. MADDE: İNGİLİZCE OYUNLAR */}
                <button
                  onClick={() => {
                    playMp3('/coin.mp3');
                    handleClassClick('englishGames');
                    setShowEnglishGamesModal(true);
                  }}
                  className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2.5 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-teal-400 hover:border-teal-400/60 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 md:gap-4 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                >
                  <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                    <img src="/icon_6.webp" alt="6. İngilizce Oyunlar" className="w-14 h-14 sm:w-18 sm:h-18 md:w-20 md:h-20 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                    <div className="text-[10px] sm:text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-0.5">
                      <span className="text-teal-300">🇬🇧</span>
                      <span className="text-slate-400 font-medium">Yabancı Dil & Kelime</span>
                    </div>
                    <h3 className="font-black text-sm sm:text-base md:text-lg text-slate-100 leading-tight uppercase tracking-wider">
                      6. İngilizce Oyunlar
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-normal text-slate-400 mt-0.5 break-words leading-tight">
                      2., 3. ve 4. Sınıflar İçin Eğlenceli Pratikler
                    </p>
                  </div>
                  <div className="z-10 shrink-0 relative w-[54px] h-[22px] sm:w-[74px] sm:h-[30px] md:w-[90px] md:h-[38px] group-hover:scale-105 transition-all filter drop-shadow-sm flex items-center justify-center">
                    <div className="absolute inset-0 bg-contain bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url('/ply.webp')` }} />
                  </div>
                </button>

                {/* 7. MADDE: BİLSEM (SOL KART - 2'YE BÖLÜNDÜ) */}
                <button
                  type="button"
                  onClick={() => {
                    playMp3('/coin.mp3');
                    handleClassClick('otherGames');
                    setBilsemSelectedGrade(normalizeBilsemGrade(selectedGrade));
                    setActiveBilsemActivityId(null);
                    setShowBilsemHub(true);
                  }}
                  className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2.5 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-amber-400 hover:border-amber-300 shadow-md hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 md:gap-4 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                >
                  <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                    <img
                      src="/MENUIKON/grid_icon_27.webp"
                      alt="7. BİLSEM"
                      className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain filter drop-shadow-md group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                    <div className="text-[10px] sm:text-xs font-semibold text-amber-300 mb-0.5 truncate">
                      1.–3. Sınıf Düzeyleri · Zeka &amp; Görsel Algı
                    </div>
                    <h3 className="font-black text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-200 leading-tight uppercase tracking-wider transition-colors">
                      7. BİLSEM
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-normal text-slate-300 mt-0.5 break-words leading-tight">
                      1.–3. Sınıf Özel BİLSEM Etkinlikleri &amp; Görsel Zeka
                    </p>
                  </div>
                  <div className="z-10 shrink-0 relative w-[54px] h-[22px] sm:w-[74px] sm:h-[30px] md:w-[90px] md:h-[38px] group-hover:scale-105 transition-all filter drop-shadow-sm flex items-center justify-center">
                    <div className="absolute inset-0 bg-contain bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url('/ply.webp')` }} />
                  </div>
                </button>

                {/* 8. MADDE: AKIL VE ZEKA OYUNLARI (SAĞ KART - BİLSEM YANINA BÖLÜNDÜ) */}
                <button
                  type="button"
                  onClick={() => {
                    playMp3('/coin.mp3');
                    handleClassClick('otherGames');
                    setOpenedFromAkilZekaHub(false);
                    setShowAkilZekaHub(true);
                  }}
                  className="group relative w-full bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2.5 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-rose-400 hover:border-violet-400/80 shadow-md hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 md:gap-4 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                >
                  <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                    <img
                      src="/assets/aistudio/Ekran_Resmi_2026-11-25_22.43.00_9e54085f.png"
                      alt="8. Akıl ve Zeka Oyunları"
                      className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl object-cover bg-white p-0.5 border-2 border-white/80 filter drop-shadow-md group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                    <div className="text-[10px] sm:text-xs font-semibold text-rose-300 flex items-center gap-1.5 mb-0.5">
                      <span>🧠</span>
                      <span className="truncate">Strateji, Mantık &amp; Hafıza</span>
                    </div>
                    <h3 className="font-black text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-rose-200 leading-tight uppercase tracking-wider transition-colors">
                      8. Akıl ve Zeka Oyunları
                    </h3>
                    <p className="text-[10px] sm:text-xs md:text-sm font-normal text-slate-300 mt-0.5 break-words leading-tight">
                      Q-Bitz, Pentago, Küre, Abluka, Sudoku, Dörtlü Sıra &amp; Hanoi
                    </p>
                  </div>
                  <div className="z-10 shrink-0 relative w-[54px] h-[22px] sm:w-[74px] sm:h-[30px] md:w-[90px] md:h-[38px] group-hover:scale-105 transition-all filter drop-shadow-sm flex items-center justify-center">
                    <div className="absolute inset-0 bg-contain bg-center bg-no-repeat pointer-events-none" style={{ backgroundImage: `url('/ply.webp')` }} />
                  </div>
                </button>

                {/* ANDROID UYGULAMALARIM (UZUN KART - SAYI OLMADAN) */}
                <div
                  onClick={() => {
                    playMp3('/coin.mp3');
                    setShowAndroidAppsModal(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      playMp3('/coin.mp3');
                      setShowAndroidAppsModal(true);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group relative w-full sm:col-span-2 bg-[#121c2e] hover:bg-[#18263e] active:bg-[#0e1726] text-white rounded-[16px] sm:rounded-[20px] md:rounded-[24px] p-2.5 sm:p-3 md:p-4 border-2 border-slate-700/80 border-l-4 border-l-emerald-400 hover:border-emerald-400/70 shadow-md hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 overflow-hidden cursor-pointer min-h-[64px] sm:min-h-[78px] md:min-h-[86px]"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div className="relative shrink-0 z-10 flex items-center justify-center -my-1">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-green-500 border border-emerald-300/80 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <svg className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 text-slate-950 fill-current drop-shadow" viewBox="0 0 24 24">
                          <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993.0001.5511-.4483.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4482.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5842 8.3542 13.8437 8 12 8s-3.5842.3542-5.1368.9507L4.841 5.4477a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3432-4.1021-2.6889-7.5743-6.1185-9.4396"/>
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1 text-left min-w-0 z-10 py-0.5">
                      <div className="text-[10px] sm:text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-0.5 flex-wrap">
                        <span className="text-emerald-400">🤖</span>
                        <span className="text-emerald-300 font-bold">Google Play Store</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400 font-medium">Telefon & Tablet</span>
                        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">
                          Mobil Uygulamalar
                        </span>
                      </div>
                      <h3 className="font-black text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wider transition-colors flex items-center gap-2">
                        <span>Android Uygulamalarım</span>
                      </h3>
                    </div>
                  </div>

                  {/* 1, 2, 3, 4 UYGULAMA GÖRSEL BUTONLARI */}
                  <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2.5 w-full md:w-auto justify-end pt-1 md:pt-0 border-t md:border-t-0 border-slate-800 flex-wrap sm:flex-nowrap">
                    {/* 1. Uygulama Butonu */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        playMp3('/op.mp3');
                        window.open('https://play.google.com/store/apps/details?id=co.median.android.mbajmzn', '_blank', 'noopener,noreferrer');
                      }}
                      className="group/b1 flex items-center gap-2 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-2xl bg-slate-900/90 hover:bg-emerald-950/80 border border-emerald-500/40 hover:border-emerald-300 shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                      title="1. Uygulama: 2. Sınıf Matematik Oyunu (Google Play'de Aç)"
                    >
                      <img 
                        src="/2snf.webp" 
                        alt="2. Sınıf Matematik Oyunu" 
                        className="w-12 h-12 sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-xl object-cover shadow-sm group-hover/b1:scale-105 transition-transform" 
                      />
                      <div className="text-left hidden xs:block">
                        <div className="text-[9px] sm:text-[10px] font-black text-emerald-400 uppercase tracking-wider">1. Uygulama</div>
                        <div className="text-[11px] sm:text-xs md:text-[13px] font-bold text-slate-100 group-hover/b1:text-emerald-200 leading-tight">2. Sınıf Mat.</div>
                      </div>
                    </div>

                    {/* 2. Uygulama Butonu */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        playMp3('/op.mp3');
                        window.open('https://play.google.com/store/apps/details?id=com.aistudio.kronometre.zqvxkp', '_blank', 'noopener,noreferrer');
                      }}
                      className="group/b2 flex items-center gap-2 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-2xl bg-slate-900/90 hover:bg-amber-950/80 border border-amber-500/40 hover:border-amber-300 shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                      title="2. Uygulama: Kronometre & Zamanlayıcı (Google Play'de Aç)"
                    >
                      <img 
                        src="/kro.webp" 
                        alt="Kronometre & Zamanlayıcı" 
                        className="w-12 h-12 sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-xl object-cover shadow-sm group-hover/b2:scale-105 transition-transform" 
                      />
                      <div className="text-left hidden xs:block">
                        <div className="text-[9px] sm:text-[10px] font-black text-amber-400 uppercase tracking-wider">2. Uygulama</div>
                        <div className="text-[11px] sm:text-xs md:text-[13px] font-bold text-slate-100 group-hover/b2:text-amber-200 leading-tight">Kronometre</div>
                      </div>
                    </div>

                    {/* 3. Uygulama Butonu (1. Sınıf Mat) */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        playMp3('/op.mp3');
                        window.open('https://play.google.com/store/apps/details?id=co.median.android.xlzarpd', '_blank', 'noopener,noreferrer');
                      }}
                      className="group/b3 flex items-center gap-2 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-2xl bg-slate-900/90 hover:bg-green-950/80 border border-green-500/40 hover:border-green-300 shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                      title="3. Uygulama: 1. Sınıf Matematik Oyunu (Google Play'de Aç)"
                    >
                      <img 
                        src="/1sbf.webp?v=3" 
                        alt="1. Sınıf Matematik Oyunu" 
                        className="w-12 h-12 sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-xl object-cover shadow-sm group-hover/b3:scale-105 transition-transform" 
                      />
                      <div className="text-left hidden xs:block">
                        <div className="text-[9px] sm:text-[10px] font-black text-green-400 uppercase tracking-wider">3. Uygulama</div>
                        <div className="text-[11px] sm:text-xs md:text-[13px] font-bold text-slate-100 group-hover/b3:text-green-200 leading-tight">1. Sınıf Mat.</div>
                      </div>
                    </div>

                    {/* 4. Uygulama Butonu (Ekran Takibi) */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        playMp3('/op.mp3');
                        window.open('https://play.google.com/store/apps/details?id=com.olcico.ekransuresi', '_blank', 'noopener,noreferrer');
                      }}
                      className="group/b4 flex items-center gap-2 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-2xl bg-slate-900/90 hover:bg-cyan-950/80 border border-cyan-500/40 hover:border-cyan-300 shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                      title="4. Uygulama: Ekran Takibi (Google Play'de Aç)"
                    >
                      <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-13 md:h-13 rounded-xl bg-slate-950 p-1 flex items-center justify-center border border-cyan-400/40 shadow-sm shrink-0 overflow-hidden">
                        <img 
                          src="/ekranlogo.webp?v=3" 
                          alt="Ekran Takibi" 
                          className="w-full h-full object-contain p-0.5 rounded-lg group-hover/b4:scale-105 transition-transform" 
                        />
                      </div>
                      <div className="text-left hidden xs:block">
                        <div className="text-[9px] sm:text-[10px] font-black text-cyan-400 uppercase tracking-wider">4. Uygulama</div>
                        <div className="text-[11px] sm:text-xs md:text-[13px] font-bold text-slate-100 group-hover/b4:text-cyan-200 leading-tight">Ekran Takibi</div>
                      </div>
                    </div>

                    {/* 5. Uygulama Butonu (Olcico Sudoku) */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        playMp3('/op.mp3');
                        window.open('https://play.google.com/store/apps/details?id=com.olcico.sudoku1', '_blank', 'noopener,noreferrer');
                      }}
                      className="group/b5 flex items-center gap-2 px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-2xl bg-slate-900/90 hover:bg-amber-950/80 border border-amber-500/40 hover:border-amber-300 shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                      title="5. Uygulama: Olcico Sudoku (Google Play'de Aç)"
                    >
                      <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-13 md:h-13 rounded-xl bg-slate-950 p-0.5 flex items-center justify-center border border-amber-400/40 shadow-sm shrink-0 overflow-hidden">
                        <img 
                          src="/olcicosu.png" 
                          alt="Olcico Sudoku" 
                          className="w-full h-full object-cover rounded-lg group-hover/b5:scale-105 transition-transform" 
                        />
                      </div>
                      <div className="text-left hidden xs:block">
                        <div className="text-[9px] sm:text-[10px] font-black text-amber-400 uppercase tracking-wider">5. Uygulama</div>
                        <div className="text-[11px] sm:text-xs md:text-[13px] font-bold text-slate-100 group-hover/b5:text-amber-200 leading-tight">Olcico Sudoku</div>
                      </div>
                    </div>

                    <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs shadow-md border border-emerald-300/40 group-hover:scale-105 transition-transform">
                      <span>Tümü</span>
                      <span className="text-emerald-200">→</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ÖZGÜN EĞİTİM REHBERİ, MÜFREDAT BİLGİLERİ VE SSS (YAYINCI İÇERİĞİ) */}
              <HomeEducationalGuide />
            </div>
          ) : selectedCategoryId === null ? (
            /* CATEGORY CARDS SCREEN */
            <div className="max-w-6xl w-full mx-auto flex flex-col items-center py-0">
              {/* GLOWING HEADER BADGE - 1, 2, 3, 4. SINIF */}
              {[1, 2, 3, 4].includes(selectedGrade) && (
                <div className="w-full relative flex max-[699px]:flex-col max-[699px]:gap-1.5 items-center justify-center mb-0 px-2 shrink-0 z-20">
                  <div className="flex items-center gap-2.5 sm:gap-4 px-6 sm:px-10 py-2 sm:py-2.5 rounded-2xl bg-gradient-to-r from-[#121c2e] via-[#1b2b48] to-[#121c2e] border-2 border-amber-400/90 shadow-[0_0_20px_rgba(245,158,11,0.3)] border-l-4 border-l-amber-400">
                    <span className="text-amber-400 text-lg sm:text-2xl shrink-0">🎓</span>
                    <div className="flex items-center gap-2 sm:gap-3.5">
                      <h2 className="font-black text-xs sm:text-sm md:text-base text-white uppercase tracking-wider drop-shadow-sm">
                        {selectedGrade === 1
                          ? '1. SINIF MATEMATİK'
                          : selectedGrade === 2
                            ? (selectedSubject === 'turkce'
                                ? '2. SINIF TÜRKÇE'
                                : selectedSubject === 'hayat_bilgisi'
                                  ? '2. SINIF HAYAT BİLGİSİ'
                                  : '2. SINIF MATEMATİK')
                            : selectedGrade === 3
                              ? '3. SINIF MATEMATİK'
                              : '4. SINIF MATEMATİK'}
                      </h2>
                      <span className="text-amber-400/60 font-bold">•</span>
                      <span className="text-[10px] sm:text-xs text-amber-300 font-bold uppercase tracking-wide">
                        Tema ve Konunu Seç
                      </span>
                    </div>
                    <span className="text-amber-400 text-lg sm:text-2xl shrink-0">✨</span>
                  </div>

                  {/* 1, 2, 3 ve 4. SINIF: BAŞLIĞI KENARA KAYDIRMAYACAK ŞEKİLDE ARKASI ÇERÇEVELİ ÖDEV KONTROL AKVARYUM BUTONU */}
                  <div className="min-[700px]:absolute min-[700px]:right-3 md:right-6 min-[700px]:top-1/2 min-[700px]:-translate-y-1/2 flex items-center p-1.5 sm:px-2 sm:py-1.5 rounded-2xl bg-[#091526]/95 border-2 border-cyan-400/90 shadow-[0_4px_20px_rgba(0,0,0,0.65),0_0_18px_rgba(34,211,238,0.3)]">
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setShowOdevAkvaryumu(true);
                      }}
                      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 via-sky-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-black text-[11px] sm:text-xs shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-cyan-200/80 active:scale-95 transition-all cursor-pointer group"
                      title={`${selectedGrade}. Sınıf Ödev Kontrol Akvaryumunu Aç`}
                    >
                      <span className="text-sm sm:text-base group-hover:scale-125 transition-transform animate-bounce">🐠</span>
                      <span className="tracking-tight drop-shadow font-extrabold text-[11px] sm:text-xs">Ödev Akvaryumu</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 4. SINIF: 4 MAIN THEME CARDS (2x2 GRID) */}
              {selectedGrade === 4 ? (
                <div className="w-full max-w-6xl mx-auto flex flex-col gap-2 sm:gap-2.5">
                  <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    {/* TEMA 1: SAYILAR VE NİCELİKLER 1 (GÖKYÜZÜ / MAVİ TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g4_tema1');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-sky-400/90 border-l-4 border-l-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_21.webp" alt="Sayılar ve Nicelikler 1" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-sky-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            1. Sayılar ve Nicelikler (1)
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-200/70 mt-0.5 break-words leading-tight">
                          4-6 Basamaklı Sayılar, Çözümleme & Yuvarlama
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-sky-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-sky-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* TEMA 2: SAYILAR VE NİCELİKLER 2 (ZÜMRÜT / YEŞİL TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g4_tema2');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_11.webp" alt="Sayılar ve Nicelikler 2" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          2. Sayılar ve Nicelikler (2)
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Kesirler, Birim Kesirler & Ölçme Birimleri
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* TEMA 3: İŞLEMLERDEN CEBİRSEL DÜŞÜNMEYE (KEHRİBAR / TURUNCU TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g4_tema3');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a] hover:from-[#3b230d] hover:via-[#543112] hover:to-[#3b230d] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-amber-400/90 border-l-4 border-l-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_22.webp" alt="İşlemler ve Cebir" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          3. İşlemlerden Cebirsel Düşünmeye
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-amber-200/70 mt-0.5 break-words leading-tight">
                          Eldeli Toplama, Çarpma, Bölme & Cebir
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-amber-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* TEMA 4: GEOMETRİ, VERİ VE OLASILIK (SAFİR / İNDİGO TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g4_tema4');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d] hover:from-[#251c4f] hover:via-[#35276c] hover:to-[#251c4f] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-indigo-400/90 border-l-4 border-l-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.25)] hover:shadow-[0_0_25px_rgba(129,140,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_39.webp" alt="Geometri, Veri ve Olasılık" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-indigo-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          4. Geometri, Veri ve Olasılık
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-indigo-200/70 mt-0.5 break-words leading-tight">
                          Açılar, Çevre, Alan, Grafikler & Olasılık
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-indigo-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-indigo-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-indigo-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* ROW 3: 5. DİĞER OYUNLAR & 6. FEN, SOSYAL & TÜRKÇE ATÖLYESİ (4. SINIF) */}
                  <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('diger_oyunlar');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c0f24] via-[#411635] to-[#2c0f24] hover:from-[#3a1430] hover:via-[#541c45] hover:to-[#3a1430] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-pink-400/90 border-l-4 border-l-pink-400 shadow-[0_0_20px_rgba(244,114,182,0.25)] hover:shadow-[0_0_25px_rgba(244,114,182,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_32.webp" alt="Diğer Oyunlar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-115 group-hover:rotate-6 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-pink-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          5. Diğer Oyunlar
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-pink-200/70 mt-0.5 break-words leading-tight">
                          2 Kişilik Halat Çekme Düellosu, Süreli Çarpma & Bölme
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-pink-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-pink-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-pink-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g4_fen_sosyal');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2a29] via-[#154542] to-[#0d2a29] hover:from-[#123836] hover:via-[#1c5955] hover:to-[#123836] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-teal-400/90 border-l-4 border-l-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.28)] hover:shadow-[0_0_25px_rgba(45,212,191,0.48)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-black/25 border border-teal-400/40 flex items-center justify-center text-3xl sm:text-4xl">
                        🔬
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-teal-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            6. Fen, Sosyal & Türkçe Atölyesi
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] tracking-wider uppercase border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-teal-200/80 mt-0.5 break-words leading-tight">
                          Elektrik Devresi, Mıknatıs, Türkiye Haritası, Deprem Çantası, Eş/Zıt & Hızlı Okuma
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-teal-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-teal-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-teal-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              ) : selectedGrade === 3 ? (
                <div className="w-full max-w-6xl mx-auto flex flex-col gap-2 sm:gap-2.5">
                  <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    {/* TEMA 1: SAYILAR VE NİCELİKLER 1 (GÖKYÜZÜ / MAVİ TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g3_tema1');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-sky-400/90 border-l-4 border-l-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_21.webp" alt="Sayılar ve Nicelikler 1" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-sky-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            1. Sayılar ve Nicelikler (1)
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-200/70 mt-0.5 break-words leading-tight">
                          1000'e Kadar Sayılar, Çözümleme & Yuvarlama
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-sky-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-sky-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* TEMA 2: SAYILAR VE NİCELİKLER 2 (ZÜMRÜT / YEŞİL TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g3_tema2');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_11.webp" alt="Sayılar ve Nicelikler 2" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          2. Sayılar ve Nicelikler (2)
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Kesirler, Zaman, Ölçme & Paralarımız
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* TEMA 3: İŞLEMLERDEN CEBİRSEL DÜŞÜNMEYE (KEHRİBAR / TURUNCU TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g3_tema3');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a] hover:from-[#3b230d] hover:via-[#543112] hover:to-[#3b230d] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-amber-400/90 border-l-4 border-l-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_22.webp" alt="İşlemler ve Cebir" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          3. İşlemlerden Cebirsel Düşünmeye
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-amber-200/70 mt-0.5 break-words leading-tight">
                          Zihinden İşlem, Çarpma, Bölme & Cebir
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-amber-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* TEMA 4: NESNELERİN GEOMETRİSİ VE ÖLÇME (SAFİR / İNDİGO TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g3_tema4');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d] hover:from-[#251c4f] hover:via-[#35276c] hover:to-[#251c4f] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-indigo-400/90 border-l-4 border-l-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.25)] hover:shadow-[0_0_25px_rgba(129,140,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_39.webp" alt="Geometri ve Ölçme" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-indigo-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          4. Nesnelerin Geometrisi ve Ölçme
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-indigo-200/70 mt-0.5 break-words leading-tight">
                          Cisimler, Açılar & Çevre Hesabı
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-indigo-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-indigo-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-indigo-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* ROW 3: 5. DİĞER OYUNLAR & 6. FEN, SOSYAL & TÜRKÇE ATÖLYESİ (3. SINIF) */}
                  <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('diger_oyunlar');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c0f24] via-[#411635] to-[#2c0f24] hover:from-[#3a1430] hover:via-[#541c45] hover:to-[#3a1430] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-pink-400/90 border-l-4 border-l-pink-400 shadow-[0_0_20px_rgba(244,114,182,0.25)] hover:shadow-[0_0_25px_rgba(244,114,182,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_32.webp" alt="Diğer Oyunlar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-115 group-hover:rotate-6 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-pink-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          5. Diğer Oyunlar
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-pink-200/70 mt-0.5 break-words leading-tight">
                          2 Kişilik Halat Çekme Düellosu, Süreli Çarpma & Bölme
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-pink-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-pink-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-pink-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('g3_fen_sosyal');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2a29] via-[#154542] to-[#0d2a29] hover:from-[#123836] hover:via-[#1c5955] hover:to-[#123836] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-teal-400/90 border-l-4 border-l-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.28)] hover:shadow-[0_0_25px_rgba(45,212,191,0.48)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-black/25 border border-teal-400/40 flex items-center justify-center text-3xl sm:text-4xl">
                        🔬
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-teal-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            6. Fen, Sosyal & Türkçe Atölyesi
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] tracking-wider uppercase border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-teal-200/80 mt-0.5 break-words leading-tight">
                          Elektrik Devresi, Mıknatıs, Türkiye Haritası, Deprem Çantası, Eş/Zıt & Hızlı Okuma
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-teal-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-teal-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-teal-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              ) : selectedGrade === 1 ? (
                /* MAIN CATEGORY CARDS - 1. SINIF (YENİ MODERN VE DENGELİ TASARIM) */
                <div className="w-full max-w-6xl mx-auto flex flex-col gap-2 sm:gap-2.5">
                  {/* ÜST 4 KART: 2x2 IZGARA */}
                  <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    {/* KART 1: GEOMETRİ (ZÜMRÜT / YEŞİL TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('geometri');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_39.webp" alt="Geometri" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          1. Nesnelerin Geometrisi
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Şekiller, Cisimler & Örüntüler
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* KART 2: SAYILAR (GÖKYÜZÜ / MAVİ TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('sayilar');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-sky-400/90 border-l-4 border-l-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_21.webp" alt="Sayılar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-sky-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          2. Sayılar ve Nicelikler
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-200/70 mt-0.5 break-words leading-tight">
                          Ritmik Sayma & Basamak Değeri
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-sky-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-sky-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* KART 3: İŞLEMLER (ALTIN / TURUNCU TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('islemler');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a] hover:from-[#3b230d] hover:via-[#543112] hover:to-[#3b230d] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-amber-400/90 border-l-4 border-l-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_22.webp" alt="İşlemler" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          3. İşlemler ve Cebir
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-amber-200/70 mt-0.5 break-words leading-tight">
                          Toplama, Çıkarma, Çarpma, Bölme
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-amber-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* KART 4: VERİ İŞLEME (SAFİR / İNDİGO TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('olcme');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d] hover:from-[#251c4f] hover:via-[#35276c] hover:to-[#251c4f] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-indigo-400/90 border-l-4 border-l-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.25)] hover:shadow-[0_0_25px_rgba(129,140,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_14.webp" alt="Veri İşleme" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-indigo-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          4. Veri İşleme
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-indigo-200/70 mt-0.5 break-words leading-tight">
                          Sütun Grafikleri & Tablolar
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-indigo-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-indigo-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-indigo-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* ALT SIRA: 5. DİĞER OYUNLAR VE 6. OKUMA YAZMA (2 KART DENGELİ IZGARA) */}
                  <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('diger_oyunlar');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c0f24] via-[#411635] to-[#2c0f24] hover:from-[#3a1430] hover:via-[#541c45] hover:to-[#3a1430] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-pink-400/90 border-l-4 border-l-pink-400 shadow-[0_0_20px_rgba(244,114,182,0.25)] hover:shadow-[0_0_25px_rgba(244,114,182,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_32.webp" alt="Diğer Oyunlar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-115 group-hover:rotate-6 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-pink-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          5. Diğer Oyunlar
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-pink-200/70 mt-0.5 break-words leading-tight">
                          Balon, Hafıza &amp; Zeka Oyunları
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-pink-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-pink-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-pink-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* KART 6: 1. SINIF OKUMA YAZMA */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setActiveOkumaYazmaActivityId(null);
                        setShowOkumaYazmaHub(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#36101b] via-[#511829] to-[#36101b] hover:from-[#451523] hover:via-[#651f34] hover:to-[#451523] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-rose-400/90 border-l-4 border-l-rose-400 shadow-[0_0_20px_rgba(251,113,133,0.25)] hover:shadow-[0_0_25px_rgba(251,113,133,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_25.webp" alt="Okuma Yazma" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-rose-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            6. Okuma Yazma
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-rose-200/80 mt-0.5 break-words leading-tight">
                          5 Harf Grubu, Hece, Kelime, Piramit &amp; Yazı Tahtası
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-rose-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-rose-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-rose-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              ) : selectedGrade === 2 && selectedSubject === 'turkce' ? (
                /* MAIN CATEGORY CARDS - 2. SINIF TÜRKÇE */
                <div className="w-full max-w-6xl mx-auto">
                  {/* 6 TÜRKÇE ETKİNLİĞİ GRID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    {/* CARD 1: NOKTALAMA İŞARETLERİ (KONU ANLATIM VİDEOSU) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('lesson_video', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowLessonVideo(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#35120f] via-[#4f1b16] to-[#35120f] hover:from-[#411611] hover:via-[#62231c] hover:to-[#411611] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-rose-400/90 border-l-4 border-l-rose-400 shadow-[0_0_20px_rgba(251,113,133,0.25)] hover:shadow-[0_0_28px_rgba(251,113,133,0.45)] transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2 sm:gap-3 overflow-hidden"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_25.webp" alt="Noktalama İşaretleri" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-rose-500/30 text-rose-200 border border-rose-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">KONU ANLATIMI</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-rose-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          1. Noktalama İşaretleri
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-rose-200/70 mt-0.5 break-words leading-tight">
                          Nokta, Virgül, Soru İşareti ve Ünlem Konu Anlatım Videosu
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-rose-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-rose-300 tracking-wider uppercase drop-shadow">İZLE</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-rose-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 2: NOKTALAMA İŞARETLERİ (SÜRÜKLE BIRAK) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'g2_turkce_noktalama_surukle');
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowNoktalamaSurukle(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c0b16] via-[#451123] to-[#2c0b16] hover:from-[#3b0e1e] hover:via-[#5a162d] hover:to-[#3b0e1e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-red-400/90 border-l-4 border-l-red-400 shadow-[0_0_20px_rgba(239,68,68,0.25)] hover:shadow-[0_0_25px_rgba(239,68,68,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_25.webp" alt="Noktalama İşaretleri Sürükle Bırak" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                          <span className="bg-red-500/30 text-red-200 border border-red-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">SÜRÜKLE BIRAK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-red-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          2. Noktalama İşaretleri Etkinliği
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-red-200/75 mt-0.5 break-words leading-tight">
                          5 Cümle Alt Alta • Kırmızı Karelere Sürükle Bırak
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-red-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-red-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-red-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 3: SÖZLÜK SIRALAMA PORTALI */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('sozluk_sirala', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowSozlukSirala(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#1c0d28] via-[#2d1440] to-[#1c0d28] hover:from-[#251136] hover:via-[#3a1954] hover:to-[#251136] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-purple-400/90 border-l-4 border-l-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.25)] hover:shadow-[0_0_25px_rgba(168,85,247,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_25.webp" alt="Sözlük Sıralama" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-purple-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          3. Sözlük Sıralama
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-purple-200/70 mt-0.5 break-words leading-tight">
                          Alfabe Portalı (1, 2 & 3 Kişilik Yarış)
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-purple-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-purple-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-purple-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 4: KELİME SIRALAMA (SÖZLÜK SIRASI) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('kelime_sirala', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowKelimeSirala(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#181135] via-[#24174d] to-[#181135] hover:from-[#1f1543] hover:via-[#2e1d62] hover:to-[#1f1543] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-indigo-400/90 border-l-4 border-l-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_25px_rgba(99,102,241,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_26.webp" alt="Kelime Sıralama" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-indigo-500/30 text-indigo-200 border border-indigo-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">YENİ ETKİNLİK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-indigo-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          4. Kelime Sıralama
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-indigo-200/70 mt-0.5 break-words leading-tight">
                          Sözlük Sırasına Göre Dizme (1, 2 & 3 Kişilik)
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-indigo-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-indigo-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-indigo-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 5: ZIT ANLAMLI KELİMELER */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('word_game', undefined, 2, 'zit_anlam');
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setWordGameType('zit_anlam');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c0f1f] via-[#45142f] to-[#2c0f1f] hover:from-[#3a1329] hover:via-[#57193b] hover:to-[#3a1329] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-rose-400/90 border-l-4 border-l-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.25)] hover:shadow-[0_0_25px_rgba(244,63,94,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_27.webp" alt="Zıt Anlam" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-rose-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          5. Zıt Anlamlı Kelimeler
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-rose-200/70 mt-0.5 break-words leading-tight">
                          Karşıt Anlamlar & Çok Oyunculu Düello
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-rose-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-rose-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-rose-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 6: EŞ ANLAMLI KELİMELER */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('word_game', undefined, 2, 'es_anlam');
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setWordGameType('es_anlam');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2a1708] via-[#43230b] to-[#2a1708] hover:from-[#361d0a] hover:via-[#522b0e] hover:to-[#361d0a] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-amber-400/90 border-l-4 border-l-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.25)] hover:shadow-[0_0_25px_rgba(251,191,36,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_21.webp" alt="Eş Anlam" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          6. Eş Anlamlı Kelimeler
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-amber-200/70 mt-0.5 break-words leading-tight">
                          Anlamdaş Kelimeleri Bulma & Yarışma
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-amber-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 7: KURALLI CÜMLE OLUŞTURMA */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('kuralli_cumle', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowKuralliCumle(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-sky-400/90 border-l-4 border-l-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_28.webp" alt="Kurallı Cümle" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-sky-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          7. Kurallı Cümle Oluşturma
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-200/70 mt-0.5 break-words leading-tight">
                          Kelimeleri Kurallı ve Anlamlı Sıraya Dizme
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-sky-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-sky-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 8: KELİMELERİN HECE SAYISINI BELİRLEME */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('hece_sayisi', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowHeceSayisi(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_05.webp" alt="Hece Sayısı" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          8. Kelimelerin Hece Sayısı
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Sözcükleri Hecelerine Ayırma & Sesli Harf Kuralı
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 9: HECE MAKASI (Hecelere Ayırma & Makasla Kesme) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('hece_makasi', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowHeceMakasi(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#07242e] via-[#0d3b4b] to-[#07242e] hover:from-[#0b3341] hover:via-[#124d62] hover:to-[#0b3341] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-cyan-400/90 border-l-4 border-l-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_25px_rgba(6,182,212,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_35.webp" alt="Hece Makası" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-cyan-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          9. Hece Makası
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-cyan-200/70 mt-0.5 break-words leading-tight">
                          Sözcükleri Hecelerine Ayırma & Makasla Kesme
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-cyan-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-cyan-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-cyan-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 10: YAZIM YANLIŞI DEDEKTİFİ */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('yazim_dedektifi', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowYazimDedektifi(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c1d07] via-[#452d0a] to-[#2c1d07] hover:from-[#3a2709] hover:via-[#59390c] hover:to-[#3a2709] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-amber-400/90 border-l-4 border-l-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_21.webp" alt="Yazım Dedektifi" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          10. Yazım Yanlışı Dedektifi
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-amber-200/70 mt-0.5 break-words leading-tight">
                          Hatalı Sözcüğü Yakala & Doğru Yazılışını Çöz
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-amber-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 11: 5N 1K DEDEKTİFİ */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('dedektif_5n1k', undefined, 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowDedektif5N1K(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2a29] via-[#154240] to-[#0d2a29] hover:from-[#113735] hover:via-[#1c5553] hover:to-[#113735] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-teal-400/90 border-l-4 border-l-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.25)] hover:shadow-[0_0_25px_rgba(45,212,191,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_33.webp" alt="5N 1K Dedektifi" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-teal-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          11. 5N 1K Dedektifi
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-teal-200/70 mt-0.5 break-words leading-tight">
                          Kim, Ne, Nerede, Ne Zaman, Nasıl, Niçin Sorularını Çöz
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-teal-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-teal-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-teal-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 12: EŞ & ZIT ANLAMLI SÜRÜKLE-BIRAK */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('es_zit_eslestir', 'es_zit_eslestir', 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setActiveNewActivity('es_zit_eslestir');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c1038] via-[#431854] to-[#2c1038] hover:from-[#381447] hover:via-[#56206b] hover:to-[#381447] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-fuchsia-400/90 border-l-4 border-l-fuchsia-400 shadow-[0_0_20px_rgba(232,121,249,0.28)] transition-all transform hover:-translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-black/25 border border-fuchsia-400/40 flex items-center justify-center text-3xl">
                        🔤
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-fuchsia-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            12. Eş & Zıt Anlamlı Sürükle-Bırak
                          </h3>
                          <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 text-white font-black text-[9px] uppercase">✨ YENİ</span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-fuchsia-200/80 mt-0.5 break-words leading-tight">
                          4 Kelimeyi Karşısındaki Eş veya Zıt Anlamlısına Sürükle
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 border border-fuchsia-400/30">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-fuchsia-300 tracking-wider uppercase">BAŞLA</span>
                        <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg bg-fuchsia-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs">▶</div>
                      </div>
                    </button>

                    {/* CARD 13: HIZLI OKUMA VE GÖZ EGZERSİZİ */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('hizli_okuma', 'hizli_okuma', 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setActiveNewActivity('hizli_okuma');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0b2736] via-[#123d54] to-[#0b2736] hover:from-[#0f3447] hover:via-[#184f6d] hover:to-[#0f3447] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-cyan-400/90 border-l-4 border-l-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.28)] transition-all transform hover:-translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-black/25 border border-cyan-400/40 flex items-center justify-center text-3xl">
                        👀
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-cyan-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            13. Hızlı Okuma ve Göz Egzersizi
                          </h3>
                          <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 text-white font-black text-[9px] uppercase">✨ YENİ</span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-cyan-200/80 mt-0.5 break-words leading-tight">
                          Takistoskop, Kelime Piramidi ve Göz Takip Noktası
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 border border-cyan-400/30">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-cyan-300 tracking-wider uppercase">BAŞLA</span>
                        <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg bg-cyan-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs">▶</div>
                      </div>
                    </button>
                  </div>
                </div>
              ) : selectedGrade === 2 && selectedSubject === 'hayat_bilgisi' ? (
                /* MAIN CATEGORY CARDS - 2. SINIF HAYAT BİLGİSİ */
                <div className="w-full max-w-6xl mx-auto space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    {/* CARD 0: TRAFİK İŞARET LEVHALARI (SÜRÜKLE-BIRAK · 30 SORU) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowTrafikLevhalari(true);
                      }}
                      className="group relative w-full sm:col-span-2 bg-gradient-to-r from-[#0e2242] via-[#153566] to-[#0e2242] hover:from-[#132d57] hover:via-[#1b4482] hover:to-[#132d57] text-white rounded-2xl p-2.5 sm:p-3 border-2 border-amber-400 border-l-4 border-l-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.3)] hover:shadow-[0_0_32px_rgba(251,191,36,0.55)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-4 overflow-hidden cursor-pointer min-h-[72px] sm:min-h-[84px]"
                    >
                      <div className="relative shrink-0 z-10 w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 rounded-2xl bg-[#09152a] border-2 border-sky-400/70 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform">
                        <span className="text-3xl sm:text-4xl" role="img" aria-label="Trafik Levhaları">🚦</span>
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                          <span className="bg-sky-500/35 text-sky-100 border border-sky-400/60 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">SÜRÜKLE-BIRAK</span>
                          <span className="bg-amber-500/35 text-amber-100 border border-amber-400/60 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">30 SORU • 4 FARKLI TARZ</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-white group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          Trafik İşaret Levhaları Atölyesi
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-100/85 mt-0.5 break-words leading-tight">
                          Bilgi, Uyarı, Yasak & Mecburi Yol Levhaları — Eşleştirme, Gruplama, Yol Direği & Kural Tamamlama
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/30 group-hover:bg-black/45 border border-amber-400/50 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 0B: DEPREM ÇANTASI VE AFET GÜVENLİĞİ */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        const idx = findActivityIndex('deprem_cantasi', 'deprem_cantasi', 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setActiveNewActivity('deprem_cantasi');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#3b150c] via-[#592013] to-[#3b150c] hover:from-[#4c1c10] hover:via-[#6e2718] hover:to-[#4c1c10] text-white rounded-2xl p-2.5 sm:p-3 border-2 border-orange-400 border-l-4 border-l-orange-400 shadow-[0_0_20px_rgba(251,146,60,0.3)] transition-all transform hover:-translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[72px] sm:min-h-[84px]"
                    >
                      <div className="relative shrink-0 z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-black/25 border-2 border-orange-400/60 flex items-center justify-center text-3xl sm:text-4xl">
                        🎒
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-white group-hover:text-orange-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          Deprem Çantası ve Afet Güvenliği
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-orange-100/85 mt-0.5 break-words leading-tight">
                          Acil Durum Çantasını Hazırla & Çök–Kapan–Tutun Senaryolarını Çöz
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex flex-col items-end justify-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[10px] sm:text-xs tracking-wider uppercase border border-yellow-200 shadow-[0_0_12px_rgba(244,63,94,0.7)] animate-pulse">
                          ✨ YENİ
                        </span>
                        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/30 border border-orange-400/50">
                          <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-orange-300 tracking-wider uppercase">OYNA</span>
                          <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg bg-orange-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs">▶</div>
                        </div>
                      </div>
                    </button>

                    {/* CARD 0C: AİLENİN ÖNEMİ (YENİ) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setSelectedSubject('hayat_bilgisi');
                        const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'g2_hb_ailenin_onemi');
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setActiveNewActivity('ailenin_onemi');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#4c0519] via-[#881337] to-[#4c0519] hover:from-[#5e0720] hover:via-[#9f1239] hover:to-[#5e0720] text-white rounded-2xl p-2.5 sm:p-3 border-2 border-rose-400 border-l-4 border-l-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all transform hover:-translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[72px] sm:min-h-[84px]"
                    >
                      <div className="relative shrink-0 z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-black/25 border-2 border-rose-300/70 flex items-center justify-center text-3xl sm:text-4xl">
                        ❤️
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="bg-rose-500/35 text-rose-100 border border-rose-300/60 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">
                            BOŞLUK DOLDUR & EŞLEŞTİR
                          </span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-white group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          Ailenin Önemi
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-rose-100/85 mt-0.5 break-words leading-tight">
                          Sürükle-Bırak Boşluk Doldurma & Aile Değerleri Eşleştirme (Her Seferinde Yeni Sorular)
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex flex-col items-end justify-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[10px] sm:text-xs tracking-wider uppercase border border-yellow-200 shadow-[0_0_12px_rgba(244,63,94,0.7)] animate-pulse">
                          ✨ YENİ
                        </span>
                        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/30 border border-rose-300/50">
                          <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-rose-200 tracking-wider uppercase">OYNA</span>
                          <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg bg-rose-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs">▶</div>
                        </div>
                      </div>
                    </button>

                    {/* CARD 0D: NEZAKET VE GÖRGÜ KURALLARI (YENİ) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setSelectedSubject('hayat_bilgisi');
                        const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.id === 'g2_hb_nezaket_gorgu_kurallari');
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setActiveNewActivity('nezaket_gorgu_kurallari');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0c4a6e] hover:from-[#0e5a85] hover:via-[#0284c7] hover:to-[#0e5a85] text-white rounded-2xl p-2.5 sm:p-3 border-2 border-sky-300 border-l-4 border-l-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.3)] transition-all transform hover:-translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[72px] sm:min-h-[84px]"
                    >
                      <div className="relative shrink-0 z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-black/25 border-2 border-sky-300/70 flex items-center justify-center text-3xl sm:text-4xl">
                        🤝
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="bg-sky-500/35 text-sky-100 border border-sky-300/60 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">
                            3 FARKLI ETKİNLİK
                          </span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-white group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          Nezaket ve Görgü Kuralları
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-100/85 mt-0.5 break-words leading-tight">
                          Boşluk Doldurma, Eşleştirme & Nezaket mi Görgü mü Gruplama (Her Seferinde Yeni Sorular)
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex flex-col items-end justify-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[10px] sm:text-xs tracking-wider uppercase border border-yellow-200 shadow-[0_0_12px_rgba(244,63,94,0.7)] animate-pulse">
                          ✨ YENİ
                        </span>
                        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/30 border border-sky-300/50">
                          <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-sky-200 tracking-wider uppercase">OYNA</span>
                          <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs">▶</div>
                        </div>
                      </div>
                    </button>

                    {/* CARD 1: GÜVENLİ İNTERNET DÜNYASI (9. HAFTA PDF) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowGuvenliInternet(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c2a38] via-[#124257] to-[#0c2a38] hover:from-[#0e3547] hover:via-[#17546e] hover:to-[#0e3547] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-cyan-400/90 border-l-4 border-l-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_28px_rgba(34,211,238,0.55)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_35.webp" alt="Güvenli İnternet Dünyası" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                          <span className="bg-cyan-500/30 text-cyan-200 border border-cyan-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">9. HAFTA DERS NOTU</span>
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">1-2-3 KİŞİLİK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-cyan-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          1. Güvenli İnternet Dünyası
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-cyan-200/70 mt-0.5 break-words leading-tight">
                          Kişisel Bilgi Güvenliği, Güvenli İnternet Kuralları & Dedektiflik
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-cyan-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-cyan-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-cyan-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 2: SAĞLIKLI BÜYÜME VE ALIŞKANLIKLAR (8. HAFTA PDF) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowSaglikliBuyume(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2e1b] via-[#15462a] to-[#0d2e1b] hover:from-[#113c23] hover:via-[#1c5a36] hover:to-[#113c23] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_28px_rgba(16,185,129,0.55)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_27.webp" alt="Sağlıklı Büyüme ve Alışkanlıklar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                          <span className="bg-emerald-500/30 text-emerald-200 border border-emerald-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">8. HAFTA DERS NOTU</span>
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">1-2-3 KİŞİLİK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          2. Sağlıklı Büyüme ve Alışkanlıklar
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Sağlık Çantası, Faydalı & Zararlı Besinler, Büyüme İlkeleri
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 3: SAĞLIKLI TABAK ŞEFİ */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowSaglikliTabak(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_27.webp" alt="Sağlıklı Tabak Şefi" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-emerald-500/30 text-emerald-200 border border-emerald-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">SAĞLIKLI HAYAT</span>
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">1-2-3 KİŞİLİK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          3. Sağlıklı Tabak Şefi
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Dengeli Beslenme & Sağlıklı Besin Grupları Tabağı
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 4: GERİ DÖNÜŞÜM KAHRAMANI */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowGeriDonusum(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2a29] via-[#154240] to-[#0d2a29] hover:from-[#113735] hover:via-[#1c5553] hover:to-[#113735] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-teal-400/90 border-l-4 border-l-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.25)] hover:shadow-[0_0_25px_rgba(45,212,191,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_29.webp" alt="Geri Dönüşüm Kahramanı" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-teal-500/30 text-teal-200 border border-teal-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">DOĞADA HAYAT</span>
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">1-2-3 KİŞİLİK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-teal-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          4. Geri Dönüşüm Kahramanı
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-teal-200/70 mt-0.5 break-words leading-tight">
                          Kağıt, Plastik, Cam & Metal Ayrıştırma ve Doğa Bilinci
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-teal-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-teal-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-teal-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 5: İSTEK Mİ, İHTİYAÇ MI? */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowIstekIhtiyac(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2e1c0d] via-[#452a14] to-[#2e1c0d] hover:from-[#3a2311] hover:via-[#57351a] hover:to-[#3a2311] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-amber-400/90 border-l-4 border-l-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_31.webp" alt="İstek mi, İhtiyaç mı?" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">EVİMİZDE HAYAT</span>
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">1-2-3 KİŞİLİK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          5. İstek mi, İhtiyaç mı?
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-amber-200/70 mt-0.5 break-words leading-tight">
                          Bilinçli Tüketici, Harçlık & Kaynaklarımızı Verimli Kullanma
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-amber-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 6: MEVSİM GARDIROBU */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowMevsimGardirobu(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-sky-400/90 border-l-4 border-l-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_33.webp" alt="Mevsim Gardırobu" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-sky-500/30 text-sky-200 border border-sky-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">DOĞADA HAYAT</span>
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">1-2-3 KİŞİLİK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-sky-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          6. Mevsim Gardırobu
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-200/70 mt-0.5 break-words leading-tight">
                          Hava Durumuna ve Mevsim Şartlarına Uygun Giysi Seçimi
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-sky-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-sky-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 7: KARAR ALMA SÜRECİ (DERS ANLATIMI) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('lesson_video', 'karar_alma', 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowLessonVideo(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#1e1338] via-[#2f1b56] to-[#1e1338] hover:from-[#2a1a4f] hover:via-[#3d236e] hover:to-[#2a1a4f] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-violet-400/90 border-l-4 border-l-violet-400 shadow-[0_0_20px_rgba(167,139,250,0.25)] hover:shadow-[0_0_28px_rgba(167,139,250,0.45)] transition-all active:scale-[0.98] cursor-pointer flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_25.webp" alt="Karar Alma Süreci" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-violet-500/30 text-violet-200 border border-violet-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">KONU ANLATIMI</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-violet-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          7. Karar Alma Süreci
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-violet-200/70 mt-0.5 break-words leading-tight">
                          Karar Alma Süreci Konu Anlatımı ve Sunum Videosu
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-violet-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-violet-300 tracking-wider uppercase drop-shadow">İZLE</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-violet-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 8: SAĞLIKLI ALIŞKANLIKLAR (DERS ANLATIMI) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const idx = findActivityIndex('lesson_video', 'saglikli_aliskanliklar', 2);
                        if (idx !== -1) setCurrentActivityIndex(idx);
                        setShowLessonVideo(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_28px_rgba(16,185,129,0.45)] transition-all active:scale-[0.98] cursor-pointer flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_27.webp" alt="Sağlıklı Alışkanlıklar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="bg-emerald-500/30 text-emerald-200 border border-emerald-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">KONU ANLATIMI</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          8. Sağlıklı Alışkanlıklar
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Sağlıklı Alışkanlıklar Konu Anlatımı ve Tanıtım Videosu
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">İZLE</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 9: ADRESİMİ BİLİYORUM (SÜRÜKLE BIRAK) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setOpenedFromOtherGamesModal(false);
                        setShowAdresimiBiliyorum(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#3a1420] via-[#5a1f33] to-[#3a1420] hover:from-[#4a1a2a] hover:via-[#6e2840] hover:to-[#4a1a2a] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-rose-400/90 border-l-4 border-l-rose-400 shadow-[0_0_20px_rgba(251,113,133,0.25)] hover:shadow-[0_0_25px_rgba(251,113,133,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_34.webp" alt="Adresimi Biliyorum" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>
                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                          <span className="bg-rose-500/30 text-rose-200 border border-rose-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">10. HAFTA</span>
                          <span className="bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">SÜRÜKLE BIRAK</span>
                        </div>
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-rose-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          9. Adresimi Biliyorum
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-rose-200/70 mt-0.5 break-words leading-tight">
                          Adres Sıralaması, Ev Adresi ve Güvenlik Kuralları
                        </p>
                      </div>
                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-rose-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-rose-300 tracking-wider uppercase drop-shadow">OYNA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-rose-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              ) : (
                /* MAIN CATEGORY CARDS - 2. SINIF MATEMATİK (TÜM MEVCUT ETKİNLİKLER) */
                <div className="w-full max-w-6xl mx-auto space-y-2.5">
                  <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 w-full">
                    {/* CARD 1: GEOMETRİ (ZÜMRÜT / YEŞİL TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('geometri');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822] hover:from-[#11352e] hover:via-[#1a4a3f] hover:to-[#11352e] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-emerald-400/90 border-l-4 border-l-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_39.webp" alt="Geometri" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-emerald-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          1. Nesnelerin Geometrisi
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-emerald-200/70 mt-0.5 break-words leading-tight">
                          Şekiller, Cisimler & Örüntüler
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-emerald-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-emerald-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 2: SAYILAR (GÖKYÜZÜ / MAVİ TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('sayilar');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f] hover:from-[#103053] hover:via-[#184577] hover:to-[#103053] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-sky-400/90 border-l-4 border-l-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)] hover:shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_21.webp" alt="Sayılar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-sky-300 leading-tight uppercase tracking-wide break-words transition-colors">
                            2. Sayılar ve Nicelikler
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-white font-black text-[9px] sm:text-[10px] tracking-wider uppercase shadow-md animate-pulse border border-yellow-200 shrink-0">
                            ✨ YENİ
                          </span>
                        </div>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-sky-200/70 mt-0.5 break-words leading-tight">
                          Ritmik Sayma & Basamak Değeri
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-sky-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-sky-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 3: İŞLEMLER (KEHRİBAR / TURUNCU TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('islemler');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a] hover:from-[#3b230d] hover:via-[#543112] hover:to-[#3b230d] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-amber-400/90 border-l-4 border-l-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_22.webp" alt="İşlemler" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-amber-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          3. İşlemler ve Cebir
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-amber-200/70 mt-0.5 break-words leading-tight">
                          Toplama, Çıkarma, Çarpma, Bölme
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-amber-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-amber-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 4: VERİ İŞLEME (SAFİR / İNDİGO TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('olcme');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d] hover:from-[#251c4f] hover:via-[#35276c] hover:to-[#251c4f] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-indigo-400/90 border-l-4 border-l-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.25)] hover:shadow-[0_0_25px_rgba(129,140,248,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_14.webp" alt="Veri İşleme" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-3 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-indigo-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          4. Veri İşleme
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-indigo-200/70 mt-0.5 break-words leading-tight">
                          Sütun Grafikleri & Tablolar
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-indigo-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-indigo-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-indigo-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 5: DİĞER OYUNLAR (PEMBE / GÜL TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setSelectedCategoryId('diger_oyunlar');
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#2c0f24] via-[#411635] to-[#2c0f24] hover:from-[#3a1430] hover:via-[#541c45] hover:to-[#3a1430] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-pink-400/90 border-l-4 border-l-pink-400 shadow-[0_0_20px_rgba(244,114,182,0.25)] hover:shadow-[0_0_25px_rgba(244,114,182,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_32.webp" alt="Diğer Oyunlar" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-115 group-hover:rotate-6 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-pink-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          5. Diğer Oyunlar
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-pink-200/70 mt-0.5 break-words leading-tight">
                          Balon, Hafıza & Zeka
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-pink-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-pink-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-pink-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>

                    {/* CARD 6: 3D GEOMETRİ LABI (TURKUAZ / TEAL TEMA) */}
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        const labIdx = findActivityIndex('3d_lab', undefined, 2);
                        if (labIdx !== -1) setCurrentActivityIndex(labIdx);
                        setShow3DLab(true);
                      }}
                      className="group relative w-full bg-gradient-to-r from-[#141b36] via-[#1a254c] to-[#141b36] hover:from-[#1b2344] hover:via-[#222f60] hover:to-[#1b2344] text-white rounded-2xl p-2 sm:p-2.5 md:p-3 border-2 border-teal-400/90 border-l-4 border-l-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.25)] hover:shadow-[0_0_25px_rgba(45,212,191,0.45)] transition-all transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center justify-between gap-2.5 sm:gap-3.5 overflow-hidden cursor-pointer min-h-[64px] xs:min-h-[72px] sm:min-h-[80px] md:min-h-[88px]"
                    >
                      <div className="relative shrink-0 z-10 w-13 h-13 sm:w-16 sm:h-16 md:w-18 md:h-18 -my-1 sm:-my-2 flex items-center justify-center">
                        <img src="/MENUIKON/grid_icon_10.webp" alt="3D Geometri" className="w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-115 group-hover:rotate-6 transition-transform" />
                      </div>

                      <div className="flex-1 text-left min-w-0 z-10 py-0 flex flex-col justify-center">
                        <h3 className="font-black text-xs xs:text-sm sm:text-base md:text-lg text-slate-100 group-hover:text-teal-300 leading-tight uppercase tracking-wide break-words transition-colors">
                          6. 3D Geometri Labı
                        </h3>
                        <p className="text-[10px] xs:text-xs sm:text-xs md:text-sm font-medium text-teal-200/70 mt-0.5 break-words leading-tight">
                          Küp, Silindir, Prizma 3D
                        </p>
                      </div>

                      <div className="z-10 shrink-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-black/25 group-hover:bg-black/40 border border-teal-400/30 shadow-inner group-hover:scale-105 group-hover:translate-x-1 transition-all">
                        <span className="font-black text-[10px] xs:text-xs sm:text-xs md:text-sm text-teal-300 tracking-wider uppercase drop-shadow">BAŞLA</span>
                        <div className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-lg bg-teal-400 text-slate-950 flex items-center justify-center font-black text-[10px] sm:text-xs shadow group-hover:rotate-6 transition-transform">
                          ▶
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* SUB-TOPIC BUTTON CARDS SCREEN FOR SELECTED CATEGORY (3-COLUMN SQUARE CARDS) */
            <div className="max-w-6xl w-full mx-auto flex flex-col items-center py-1 sm:py-2">
              
              {/* GLOWING HEADER BADGE - KATEGORİ VE ETKİNLİK SEÇİMİ */}
              <div className="w-full relative flex max-[699px]:flex-col max-[699px]:gap-1.5 items-center justify-center mb-2.5 sm:mb-3.5 px-2 shrink-0 z-20">
                {(() => {
                  const cat = CATEGORY_MAP.find(c => c.id === selectedCategoryId);
                  if (!cat) return null;
                  
                  const headerThemeStyles: Record<string, { bg: string; border: string; glow: string; text: string; subText: string; accent: string }> = {
                    geometri: {
                      bg: 'bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822]',
                      border: 'border-2 border-emerald-400/90 border-l-4 border-l-emerald-400',
                      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]',
                      text: 'text-white',
                      subText: 'text-emerald-300',
                      accent: 'text-emerald-400',
                    },
                    sayilar: {
                      bg: 'bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f]',
                      border: 'border-2 border-sky-400/90 border-l-4 border-l-sky-400',
                      glow: 'shadow-[0_0_20px_rgba(56,189,248,0.3)]',
                      text: 'text-white',
                      subText: 'text-sky-300',
                      accent: 'text-sky-400',
                    },
                    islemler: {
                      bg: 'bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a]',
                      border: 'border-2 border-amber-400/90 border-l-4 border-l-amber-400',
                      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]',
                      text: 'text-white',
                      subText: 'text-amber-300',
                      accent: 'text-amber-400',
                    },
                    olcme: {
                      bg: 'bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d]',
                      border: 'border-2 border-indigo-400/90 border-l-4 border-l-indigo-400',
                      glow: 'shadow-[0_0_20px_rgba(129,140,248,0.3)]',
                      text: 'text-white',
                      subText: 'text-indigo-300',
                      accent: 'text-indigo-400',
                    },
                    diger_oyunlar: {
                      bg: 'bg-gradient-to-r from-[#2c0f24] via-[#411635] to-[#2c0f24]',
                      border: 'border-2 border-pink-400/90 border-l-4 border-l-pink-400',
                      glow: 'shadow-[0_0_20px_rgba(244,114,182,0.3)]',
                      text: 'text-white',
                      subText: 'text-pink-300',
                      accent: 'text-pink-400',
                    },
                    g3_tema1: {
                      bg: 'bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f]',
                      border: 'border-2 border-sky-400/90 border-l-4 border-l-sky-400',
                      glow: 'shadow-[0_0_20px_rgba(56,189,248,0.3)]',
                      text: 'text-white',
                      subText: 'text-sky-300',
                      accent: 'text-sky-400',
                    },
                    g3_tema2: {
                      bg: 'bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822]',
                      border: 'border-2 border-emerald-400/90 border-l-4 border-l-emerald-400',
                      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]',
                      text: 'text-white',
                      subText: 'text-emerald-300',
                      accent: 'text-emerald-400',
                    },
                    g3_tema3: {
                      bg: 'bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a]',
                      border: 'border-2 border-amber-400/90 border-l-4 border-l-amber-400',
                      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]',
                      text: 'text-white',
                      subText: 'text-amber-300',
                      accent: 'text-amber-400',
                    },
                    g3_tema4: {
                      bg: 'bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d]',
                      border: 'border-2 border-indigo-400/90 border-l-4 border-l-indigo-400',
                      glow: 'shadow-[0_0_20px_rgba(129,140,248,0.3)]',
                      text: 'text-white',
                      subText: 'text-indigo-300',
                      accent: 'text-indigo-400',
                    },
                    g4_tema1: {
                      bg: 'bg-gradient-to-r from-[#0c243f] via-[#12365e] to-[#0c243f]',
                      border: 'border-2 border-sky-400/90 border-l-4 border-l-sky-400',
                      glow: 'shadow-[0_0_20px_rgba(56,189,248,0.3)]',
                      text: 'text-white',
                      subText: 'text-sky-300',
                      accent: 'text-sky-400',
                    },
                    g4_tema2: {
                      bg: 'bg-gradient-to-r from-[#0d2822] via-[#143a31] to-[#0d2822]',
                      border: 'border-2 border-emerald-400/90 border-l-4 border-l-emerald-400',
                      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]',
                      text: 'text-white',
                      subText: 'text-emerald-300',
                      accent: 'text-emerald-400',
                    },
                    g4_tema3: {
                      bg: 'bg-gradient-to-r from-[#2f1c0a] via-[#43270e] to-[#2f1c0a]',
                      border: 'border-2 border-amber-400/90 border-l-4 border-l-amber-400',
                      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]',
                      text: 'text-white',
                      subText: 'text-amber-300',
                      accent: 'text-amber-400',
                    },
                    g4_tema4: {
                      bg: 'bg-gradient-to-r from-[#1d163d] via-[#2a1f56] to-[#1d163d]',
                      border: 'border-2 border-indigo-400/90 border-l-4 border-l-indigo-400',
                      glow: 'shadow-[0_0_20px_rgba(129,140,248,0.3)]',
                      text: 'text-white',
                      subText: 'text-indigo-300',
                      accent: 'text-indigo-400',
                    },
                    g3_fen_sosyal: {
                      bg: 'bg-gradient-to-r from-[#0d2a29] via-[#154542] to-[#0d2a29]',
                      border: 'border-2 border-teal-400/90 border-l-4 border-l-teal-400',
                      glow: 'shadow-[0_0_20px_rgba(45,212,191,0.3)]',
                      text: 'text-white',
                      subText: 'text-teal-300',
                      accent: 'text-teal-400',
                    },
                    g4_fen_sosyal: {
                      bg: 'bg-gradient-to-r from-[#0d2a29] via-[#154542] to-[#0d2a29]',
                      border: 'border-2 border-teal-400/90 border-l-4 border-l-teal-400',
                      glow: 'shadow-[0_0_20px_rgba(45,212,191,0.3)]',
                      text: 'text-white',
                      subText: 'text-teal-300',
                      accent: 'text-teal-400',
                    },
                  };

                  const themeStyle = selectedCategoryId && headerThemeStyles[selectedCategoryId]
                    ? headerThemeStyles[selectedCategoryId]
                    : {
                        bg: 'bg-gradient-to-r from-[#121c2e] via-[#1b2b48] to-[#121c2e]',
                        border: 'border-2 border-amber-400/90 border-l-4 border-l-amber-400',
                        glow: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]',
                        text: 'text-white',
                        subText: 'text-amber-300',
                        accent: 'text-amber-400',
                      };

                  return (
                    <div className={`flex items-center gap-2.5 sm:gap-4 px-6 sm:px-10 py-2 sm:py-2.5 rounded-2xl ${themeStyle.bg} ${themeStyle.border} ${themeStyle.glow}`}>
                      <span className={`${themeStyle.accent} text-lg sm:text-2xl shrink-0`}>🎯</span>
                      <div className="flex items-center gap-2 sm:gap-3.5">
                        <h2 className={`font-black text-xs sm:text-sm md:text-base ${themeStyle.text} uppercase tracking-wider drop-shadow-sm`}>
                          {cat.name}
                        </h2>
                        <span className={`${themeStyle.accent}/60 font-bold`}>•</span>
                        <span className={`text-[10px] sm:text-xs ${themeStyle.subText} font-bold uppercase tracking-wide`}>
                          Etkinliğini Seç ve Başla
                        </span>
                      </div>
                      <span className={`${themeStyle.accent} text-lg sm:text-2xl shrink-0`}>✨</span>
                    </div>
                  );
                })()}

                {/* 1, 2, 3 ve 4. SINIF: BAŞLIĞI KENARA KAYDIRMAYACAK ŞEKİLDE ARKASI ÇERÇEVELİ ÖDEV KONTROL AKVARYUM BUTONU */}
                {[1, 2, 3, 4].includes(selectedGrade) && (
                  <div className="min-[700px]:absolute min-[700px]:right-3 md:right-6 min-[700px]:top-1/2 min-[700px]:-translate-y-1/2 flex items-center p-1.5 sm:px-2 sm:py-1.5 rounded-2xl bg-[#091526]/95 border-2 border-cyan-400/90 shadow-[0_4px_20px_rgba(0,0,0,0.65),0_0_18px_rgba(34,211,238,0.3)]">
                    <button
                      onClick={() => {
                        playMp3('/op.mp3');
                        setShowOdevAkvaryumu(true);
                      }}
                      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 via-sky-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white font-black text-[11px] sm:text-xs shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-cyan-200/80 active:scale-95 transition-all cursor-pointer group"
                      title={`${selectedGrade}. Sınıf Ödev Kontrol Akvaryumunu Aç`}
                    >
                      <span className="text-sm sm:text-base group-hover:scale-125 transition-transform animate-bounce">🐠</span>
                      <span className="tracking-tight drop-shadow font-extrabold text-[11px] sm:text-xs">Ödev Akvaryumu</span>
                    </button>
                  </div>
                )}
              </div>

              {/* SUB-TOPICS RENDERED AS PILL BUTTONS IN A 2-COLUMN GRID (REFERENCE STYLE) */}
              <div className="w-full space-y-3 sm:space-y-4">
                
                {/* 1. NESNELERİN GEOMETRİSİ */}
                {selectedCategoryId === 'geometri' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {(selectedGrade === 1
                      ? ['uzamsal_iliskiler', 'uzamsal_iliskiler_simetri', 'es_nesneler', 'geometrik_sekil_cisim', 'geometri_tahtasi', 'cisimler_acilimi']
                      : ['geometrik_sekil_cisim', 'geometri_tahtasi', 'yuz_ayrit_kose', 'geometrik_oruntu', 'uzamsal_iliskiler_simetri', 'standart_olmayan_sivi_olcme_video', 'sivi_olcme', 'sivi_tahmin_akvaryum', 'tartma_olcme', 'cisimler_acilimi']
                    ).map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          badgeText={key === 'standart_olmayan_sivi_olcme_video' ? 'KONU ANLATIMI' : undefined}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="geometri"
                        />
                      );
                    })}
                    {selectedGrade === 2 && (
                      <TopicButtonReferenceStyle
                        topicKey="simetri_aynasi"
                        title="Simetri Aynası ve Desen Tamamlama"
                        badgeText="YENİ ATÖLYE"
                        isNew={true}
                        onClick={() => selectTopicAndStart('simetri_aynasi')}
                        categoryTheme="geometri"
                      />
                    )}
                  </div>
                )}

                {/* 2. SAYILAR VE NİCELİKLER */}
                {selectedCategoryId === 'sayilar' && (
                  <div className="space-y-3 sm:space-y-4">
                    {/* Standalone topics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {(selectedGrade === 1
                        ? ['nesne_sayisi', 'sira_sayilari', 'cok_az_esit']
                        : ['nesne_sayisi', 'sayi_basketi', 'sayi_basamak_degeri', 'onluk_birlik', 'en_yakin_onluk_oyunu', 'en_yakin_onluk', 'deste_duzine', 'kesirler', 'sayi_karsilastirma', 'sira_sayilari', 'paralarimiz', 'zaman_olcme', 'uzunluk_olcme']
                      ).map(key => {
                        const t = key === 'en_yakin_onluk_oyunu'
                          ? (selectedGrade === 1 ? null : { title: 'En Yakın Onluğa Yuvarlama Oyunu' })
                          : topics[key];
                        if (!t) return null;
                        const isSpan = selectedGrade === 1 && key === 'cok_az_esit';
                        return (
                          <div key={key} className={isSpan ? "sm:col-span-2" : ""}>
                            <TopicButtonReferenceStyle
                              topicKey={key}
                              title={t.title}
                              badgeText={key === 'sayi_basketi' ? '1-2 KİŞİLİK YARIŞ' : key === 'en_yakin_onluk_oyunu' ? 'YENİ OYUN' : key === 'en_yakin_onluk' ? 'YENİ ETKİNLİK' : undefined}
                              isNew={key === 'en_yakin_onluk_oyunu' || key === 'en_yakin_onluk'}
                              onClick={() => selectTopicAndStart(key)}
                              categoryTheme="sayilar"
                            />
                          </div>
                        );
                      })}
                      {selectedGrade === 2 && (
                        <TopicButtonReferenceStyle
                          topicKey="cetvel_iletki"
                          title="Sanal Cetvel ve İletki Atölyesi"
                          badgeText="YENİ ATÖLYE"
                          isNew={true}
                          onClick={() => selectTopicAndStart('cetvel_iletki')}
                          categoryTheme="sayilar"
                        />
                      )}
                    </div>

                    {/* 1. & 2. SINIF RİTMİK BALON PATLATMA (TEK KİŞİLİK & 2 KİŞİLİK DÜELLO) */}
                    {(selectedGrade === 1 || selectedGrade === 2) && renderRitmikBalonPanelForGrade(selectedGrade)}

                    {/* Ritmik Saymalar Group Section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {(selectedGrade === 1
                        ? ['ritmik_ileri_1', 'ritmik_ileri_2', 'ritmik_ileri_5', 'ritmik_ileri_10', 'ritmik_geri_1', 'ritmik_geri_2', 'ritmik_geri_10']
                        : ['ritmik_ileri_2', 'ritmik_ileri_3', 'ritmik_ileri_4', 'ritmik_ileri_5', 'ritmik_ileri_10', 'ritmik_geri_2', 'ritmik_geri_10']
                      ).map(key => {
                        const t = topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            onClick={() => selectTopicAndStart(key)}
                            compact
                            categoryTheme="sayilar"
                          />
                        );
                      })}
                    </div>

                    {/* Saati Okuma Group Section (Sadece 2. Sınıf) */}
                    {selectedGrade === 2 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                        {['saat_tam', 'saat_yarim', 'saat_ceyrek_gece', 'saat_ceyrek_kala'].map(key => {
                          const t = topics[key];
                          if (!t) return null;
                          return (
                            <TopicButtonReferenceStyle
                              key={key}
                              topicKey={key}
                              title={t.title}
                              onClick={() => selectTopicAndStart(key)}
                              compact
                              categoryTheme="sayilar"
                            />
                          );
                        })}
                      </div>
                    )}

                    {/* 1. Sınıf En Alttaki Ek Başlıklar: Sayı & Şekil Örüntüsü, Uzunluk, Tartma, Paralarımız */}
                    {selectedGrade === 1 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                        {['sayi_sekil_oruntusu', 'uzunluk_olcme', 'tartma', 'paralarimiz'].map(key => {
                          const t = topics[key];
                          if (!t) return null;
                          return (
                            <TopicButtonReferenceStyle
                              key={key}
                              topicKey={key}
                              title={t.title}
                              onClick={() => selectTopicAndStart(key)}
                              categoryTheme="sayilar"
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. İŞLEMLERDEN CEBİRSEL DÜŞÜNMEYE */}
                {selectedCategoryId === 'islemler' && (
                  <div className="space-y-3 sm:space-y-4">
                    {/* Toplama İşlemi Group */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {(selectedGrade === 1
                        ? ['toplama_20_ici', 'toplama_onluk', 'verilmeyen_toplanan', 'zihinden_toplama', 'tek_islem_toplama_problemleri', 'iki_islem_toplama_problemleri']
                        : ['toplama_eldesiz_50', 'toplama_eldeli_50', 'eldeli_toplama_gorsel', 'verilmeyen_toplanani_bul', 'zihinden_toplama', 'tek_islem_toplama_problemleri', 'iki_islem_toplama_problemleri']
                      ).map(key => {
                        const t = topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            badgeText={key === 'eldeli_toplama_gorsel' ? '1-2 KİŞİLİK • DOKUNARAK' : undefined}
                            isNew={key === 'eldeli_toplama_gorsel'}
                            onClick={() => selectTopicAndStart(key)}
                            compact
                            categoryTheme="islemler"
                          />
                        );
                      })}
                    </div>

                    {/* Çıkarma İşlemi Group */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {(selectedGrade === 1
                        ? ['cikarma_20_ici', 'cikarma_onluk', 'zihinden_cikarma', 'tek_islem_cikarma_problemleri', 'iki_islem_cikarma_problemleri']
                        : ['cikarma_onluksuz_50', 'cikarma_onluklu_50', 'onluk_bozmali_cikarma_gorsel', 'zihinden_cikarma', 'tek_islem_cikarma_problemleri', 'iki_islem_cikarma_problemleri']
                      ).map(key => {
                        const t = topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            badgeText={key === 'onluk_bozmali_cikarma_gorsel' ? '1-2 KİŞİLİK • DOKUNARAK' : undefined}
                            isNew={key === 'onluk_bozmali_cikarma_gorsel'}
                            onClick={() => selectTopicAndStart(key)}
                            compact
                            categoryTheme="islemler"
                          />
                        );
                      })}
                    </div>

                    {/* Karışık Toplama Çıkarma Problemleri */}
                    <div className="grid grid-cols-1 gap-2 sm:gap-2.5 md:gap-3">
                      {['toplama_cikarma_problemleri'].map(key => {
                        const t = topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            onClick={() => selectTopicAndStart(key)}
                            categoryTheme="islemler"
                          />
                        );
                      })}
                    </div>

                    {/* Çarpma, Bölme ve Diğer İşlemler Cards (2. Sınıf) */}
                    {selectedGrade === 2 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                        {['ardisik_toplama', 'ritmik_carpim', 'esit_paylastirma', 'ardisik_cikarma', 'kalansiz_bolme'].map(key => {
                          const t = topics[key];
                          if (!t) return null;
                          return (
                            <TopicButtonReferenceStyle
                              key={key}
                              topicKey={key}
                              title={t.title}
                              onClick={() => selectTopicAndStart(key)}
                              categoryTheme="islemler"
                            />
                          );
                        })}
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-2 sm:gap-2.5 md:gap-3">
                      <TopicButtonReferenceStyle
                        topicKey="sayi_dogrusu"
                        title="Sayı Doğrusunda Zıplama (Toplama, Çıkarma & Çarpma)"
                        badgeText="YENİ ATÖLYE"
                        isNew={true}
                        onClick={() => selectTopicAndStart('sayi_dogrusu')}
                        categoryTheme="islemler"
                      />
                    </div>
                  </div>
                )}

                {/* 4. VERİ İŞLEME & ÖLÇME */}
                {selectedCategoryId === 'olcme' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {(selectedGrade === 1
                      ? ['veri_grafik']
                      : ['veri_grafik', 'takvim_olcme']
                    ).map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="olcme"
                        />
                      );
                    })}
                    {selectedGrade === 2 && (
                      <TopicButtonReferenceStyle
                        topicKey="cetele_grafik"
                        title="Çetele Tablosu ve Sütun Grafiği"
                        badgeText="YENİ ATÖLYE"
                        isNew={true}
                        onClick={() => selectTopicAndStart('cetele_grafik')}
                        categoryTheme="olcme"
                      />
                    )}
                  </div>
                )}

                {/* 5. DİĞER OYUNLAR (TÜM SINIF SEVİYELERİ İÇİN) */}
                {selectedCategoryId === 'diger_oyunlar' && (
                  <div className="space-y-3 sm:space-y-4">
                    {/* BÖLÜM 1: 🪢 2 KİŞİLİK HALAT ÇEKME DÜELLOSU */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {(selectedGrade === 1
                        ? ['halat_toplama_1', 'halat_cikarma_1']
                        : selectedGrade === 2
                        ? ['halat_toplama_2', 'halat_cikarma_2', 'halat_carpma_2', 'halat_bolme_2']
                        : selectedGrade === 3
                        ? ['halat_toplama_3', 'halat_cikarma_3', 'halat_carpma_3', 'halat_bolme_3']
                        : ['halat_toplama_4', 'halat_cikarma_4', 'halat_carpma_4', 'halat_bolme_4']
                      ).map(key => {
                        const t = topics[key] || halatCekmeTopics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            onClick={() => selectTopicAndStart(key)}
                            categoryTheme="diger_oyunlar"
                          />
                        );
                      })}
                    </div>

                    {/* BÖLÜM 2: ⚡ SÜRELİ MATEMATİK YARIŞLARI (1, 2 VE 3 KİŞİLİK) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {(selectedGrade === 1
                        ? ['sureli_toplama_cikarma', 'sureli_on_tamamlama']
                        : selectedGrade === 2
                        ? ['sureli_toplama_cikarma', 'sureli_carpma_bolme']
                        : selectedGrade === 3
                        ? ['sureli_carpma_3', 'sureli_bolme_3', 'sureli_carpma_bolme', 'sureli_toplama_cikarma']
                        : ['sureli_carpma_4', 'sureli_bolme_4', 'sureli_carpma_bolme', 'sureli_toplama_cikarma']
                      ).map(key => {
                        const t = topics[key] || sureliExtraTopics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            onClick={() => selectTopicAndStart(key)}
                            categoryTheme="diger_oyunlar"
                          />
                        );
                      })}
                    </div>

                    {/* BÖLÜM 3: 🎮 MATEMATİK VE ZEKA OYUNLARI */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {[
                        'balon_patlatma_mat',
                        'matematik_hafiza',
                        'hizli_islem_carki',
                        'sayi_dedektifi',
                        'ritim_labirent',
                        'geometri_eslestirme'
                      ].map(key => {
                        const t = topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            onClick={() => selectTopicAndStart(key)}
                            categoryTheme="diger_oyunlar"
                          />
                        );
                      })}
                      {selectedGrade === 1 && (
                        <TopicButtonReferenceStyle
                          topicKey="hizli_okuma"
                          title="Hızlı Okuma ve Göz Egzersizi"
                          badgeText="YENİ ATÖLYE"
                          isNew={true}
                          onClick={() => selectTopicAndStart('hizli_okuma')}
                          categoryTheme="diger_oyunlar"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* 3. SINIF TEMA 1: SAYILAR VE NİCELİKLER (1) */}
                {selectedCategoryId === 'g3_tema1' && (
                  <div className="space-y-3 sm:space-y-4">
                    {/* Temel Sayı & Yuvarlama Konuları */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {[
                        'g3_uc_basamakli_okuma_yazma',
                        'g3_sayi_cozumleme',
                        'g3_sayi_siralama_karsilastirma',
                        'g3_en_yakin_onluga_yuvarlama_100',
                        'g3_en_yakin_onluga_yuvarlama',
                        'g3_onluk_yuvarlama_oyunu',
                        'g3_en_yakin_yuzluge_yuvarlama',
                        'g3_yuzluk_yuvarlama_oyunu'
                      ].map(key => {
                        const isRoundingGame = isRoundingGameKey(key);
                        const isRoundingTopic = key === 'g3_en_yakin_onluga_yuvarlama' || key === 'g3_en_yakin_yuzluge_yuvarlama' || key === 'g3_en_yakin_onluga_yuvarlama_100';
                        const isNew = isRoundingGame || isRoundingTopic;
                        const t = isRoundingGame ? { title: getRoundingGameConfig(key).title } : topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            badgeText={isRoundingGame ? 'YENİ OYUN' : isRoundingTopic ? 'YENİ ETKİNLİK' : undefined}
                            isNew={isNew}
                            onClick={() => selectTopicAndStart(key)}
                            categoryTheme="sayilar"
                          />
                        );
                      })}
                    </div>

                    {/* 3. SINIF: Ritmik Balon Düellosu (6'şar, 7'şer, 8'er, 9'ar) */}
                    {renderRitmikBalonPanelForGrade(3)}

                    {/* Ritmik Saymalar Alt Başlığı & Konuları */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {[
                        'g3_ritmik_6',
                        'g3_ritmik_7',
                        'g3_ritmik_8',
                        'g3_ritmik_9',
                        'g3_ritmik_10',
                        'g3_ritmik_100'
                      ].map(key => {
                        const t = topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            onClick={() => selectTopicAndStart(key)}
                            compact
                            categoryTheme="sayilar"
                          />
                        );
                      })}
                    </div>

                    {/* Tek-Çift ve Örüntü Konuları */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                      {[
                        'g3_tek_cift_20ye_kadar_islemler',
                        'g3_tek_cift_sayilar',
                        'g3_sayi_sekil_oruntuleri',
                        'g3_nesne_tahmin_karsilastirma'
                      ].map(key => {
                        const t = topics[key];
                        if (!t) return null;
                        return (
                          <TopicButtonReferenceStyle
                            key={key}
                            topicKey={key}
                            title={t.title}
                            onClick={() => selectTopicAndStart(key)}
                            categoryTheme="sayilar"
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. SINIF TEMA 2: SAYILAR VE NİCELİKLER (2) */}
                {selectedCategoryId === 'g3_tema2' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {[
                      'g3_birim_kesirler',
                      'g3_pay_payda_modelleme',
                      'g3_payda_10_100_kesir',
                      'g3_zaman_olcme',
                      'g3_uzunluk_kutle_sivi',
                      'g3_paralarimiz_lira_kurus'
                    ].map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="sayilar"
                        />
                      );
                    })}
                    <TopicButtonReferenceStyle
                      topicKey="sayi_dogrusu"
                      title="Sayı Doğrusunda Zıplama (İşlemler & Kesirler)"
                      badgeText="YENİ ATÖLYE"
                      isNew={true}
                      onClick={() => selectTopicAndStart('sayi_dogrusu')}
                      categoryTheme="sayilar"
                    />
                  </div>
                )}

                {/* 3. SINIF TEMA 3: İŞLEMLERDEN CEBİRSEL DÜŞÜNMEYE */}
                {selectedCategoryId === 'g3_tema3' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {[
                      'g3_zihinden_toplama_cikarma_tahmin',
                      'g3_toplama_cikarma_problemleri',
                      'g3_carpma_bolme_pratik',
                      'g3_verilmeyen_ogeyi_bulma'
                    ].map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="islemler"
                        />
                      );
                    })}
                  </div>
                )}

                {/* 3. SINIF TEMA 4: NESNELERİN GEOMETRİSİ VE ÖLÇME */}
                {selectedCategoryId === 'g3_tema4' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {[
                      'g3_geometrik_cisimler_ozellikleri',
                      'g3_temel_geometri_kavramlari',
                      'g3_cevre_ve_olculebilir_nitelikler',
                      'cisimler_acilimi'
                    ].map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="geometri"
                        />
                      );
                    })}
                    <TopicButtonReferenceStyle
                      topicKey="simetri_aynasi"
                      title="Simetri Aynası ve Desen Tamamlama"
                      badgeText="YENİ ATÖLYE"
                      isNew={true}
                      onClick={() => selectTopicAndStart('simetri_aynasi')}
                      categoryTheme="geometri"
                    />
                    <TopicButtonReferenceStyle
                      topicKey="cetvel_iletki"
                      title="Sanal Cetvel ve İletki Atölyesi"
                      badgeText="YENİ ATÖLYE"
                      isNew={true}
                      onClick={() => selectTopicAndStart('cetvel_iletki')}
                      categoryTheme="geometri"
                    />
                    <TopicButtonReferenceStyle
                      topicKey="cetele_grafik"
                      title="Çetele Tablosu ve Sütun Grafiği"
                      badgeText="YENİ ATÖLYE"
                      isNew={true}
                      onClick={() => selectTopicAndStart('cetele_grafik')}
                      categoryTheme="geometri"
                    />
                  </div>
                )}

                {/* 4. SINIF TEMA 1: SAYILAR VE NİCELİKLER (1) */}
                {selectedCategoryId === 'g4_tema1' && (
                  <div className="space-y-3 sm:space-y-4">
                    {renderRitmikBalonPanelForGrade(4)}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {[
                      'g4_sayi_okuma_yazma',
                      'g4_basamak_ve_cozumleme',
                      'g4_sayi_siralama',
                      'g4_en_yakin_onluk_yuzluk',
                      'g4_onluk_yuvarlama_oyunu',
                      'g4_yuzluk_yuvarlama_oyunu',
                      'g4_ritmik_yuzer_biner',
                      'g4_sayi_sekil_oruntuleri'
                    ].map(key => {
                      const isRoundingGame = isRoundingGameKey(key);
                      const isRoundingTopic = key === 'g4_en_yakin_onluk_yuzluk';
                      const isNew = isRoundingGame || isRoundingTopic;
                      const t = isRoundingGame ? { title: getRoundingGameConfig(key).title } : topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          badgeText={isRoundingGame ? 'YENİ OYUN' : isRoundingTopic ? 'YENİ ETKİNLİK' : undefined}
                          isNew={isNew}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="sayilar"
                        />
                      );
                    })}
                    </div>
                  </div>
                )}

                {/* 4. SINIF TEMA 2: SAYILAR VE NİCELİKLER (2) */}
                {selectedCategoryId === 'g4_tema2' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {[
                      'g4_kesir_cesitleri_modelleme',
                      'g4_birim_kesirler_karsilastirma',
                      'g4_paydalari_esit_kesir_islemleri',
                      'g4_uzunluk_olculeri_donusum',
                      'g4_kutle_olculeri_ton_kg_g'
                    ].map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="sayilar"
                        />
                      );
                    })}
                  </div>
                )}

                {/* 4. SINIF TEMA 3: İŞLEMLERDEN CEBİRSEL DÜŞÜNMEYE */}
                {selectedCategoryId === 'g4_tema3' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {[
                      'g4_dort_islem_toplama_cikarma',
                      'g4_carpma_islemi_3basamakli',
                      'g4_kisa_yoldan_carpma_5',
                      'g4_kisa_yoldan_carpma_50',
                      'g4_kisa_yoldan_carpma_25',
                      'g4_bolme_islemi_4basamakli',
                      'g4_zihinden_carpma_bolme_10_100_1000',
                      'g4_esitlik_ve_verilmeyen_deger'
                    ].map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="islemler"
                        />
                      );
                    })}
                  </div>
                )}

                {/* 4. SINIF TEMA 4: GEOMETRİ, VERİ VE OLASILIK */}
                {selectedCategoryId === 'g4_tema4' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {[
                      'g4_geometrik_cisimler',
                      'g4_cevre_uzunlugu',
                      'g4_alan_tahmini_ve_birim_kare',
                      'g4_dogru_isin_dogru_parcasi_acilar',
                      'g4_simetri_dogrulari',
                      'g4_sutun_grafigi_ve_tablolar',
                      'g4_olaylarin_olasiligi',
                      'cisimler_acilimi'
                    ].map(key => {
                      const t = topics[key];
                      if (!t) return null;
                      return (
                        <TopicButtonReferenceStyle
                          key={key}
                          topicKey={key}
                          title={t.title}
                          onClick={() => selectTopicAndStart(key)}
                          categoryTheme="geometri"
                        />
                      );
                    })}
                    <TopicButtonReferenceStyle
                      topicKey="simetri_aynasi"
                      title="Simetri Aynası ve Desen Tamamlama"
                      badgeText="YENİ ATÖLYE"
                      isNew={true}
                      onClick={() => selectTopicAndStart('simetri_aynasi')}
                      categoryTheme="geometri"
                    />
                    <TopicButtonReferenceStyle
                      topicKey="cetvel_iletki"
                      title="Sanal Cetvel ve İletki Atölyesi"
                      badgeText="YENİ ATÖLYE"
                      isNew={true}
                      onClick={() => selectTopicAndStart('cetvel_iletki')}
                      categoryTheme="geometri"
                    />
                    <TopicButtonReferenceStyle
                      topicKey="cetele_grafik"
                      title="Çetele Tablosu ve Sütun Grafiği"
                      badgeText="YENİ ATÖLYE"
                      isNew={true}
                      onClick={() => selectTopicAndStart('cetele_grafik')}
                      categoryTheme="geometri"
                    />
                  </div>
                )}

                {/* 3. VE 4. SINIF: 6. FEN, SOSYAL & TÜRKÇE ATÖLYESİ */}
                {(selectedCategoryId === 'g3_fen_sosyal' || selectedCategoryId === 'g4_fen_sosyal') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 md:gap-3">
                    {(
                      [
                        { key: 'elektrik_devresi', title: 'Basit Elektrik Devresi Laboratuvarı', badge: 'FEN BİLİMLERİ' },
                        { key: 'miknatis_madde', title: 'Mıknatıs ve Maddenin Halleri Deneyi', badge: 'FEN BİLİMLERİ' },
                        { key: 'turkiye_yonler', title: 'Türkiye Haritası ve Yön Bulma', badge: 'SOSYAL BİLGİLER' },
                        { key: 'deprem_cantasi', title: 'Deprem Çantası ve Afet Güvenliği', badge: 'AFET GÜVENLİĞİ' },
                        { key: 'es_zit_eslestir', title: 'Eş & Zıt Anlamlı Sürükle-Bırak', badge: 'TÜRKÇE' },
                        { key: 'hizli_okuma', title: 'Hızlı Okuma ve Göz Egzersizi', badge: 'TÜRKÇE' },
                      ] as const
                    ).map(item => (
                      <TopicButtonReferenceStyle
                        key={item.key}
                        topicKey={item.key}
                        title={item.title}
                        badgeText={item.badge}
                        isNew={true}
                        onClick={() => selectTopicAndStart(item.key)}
                        categoryTheme="geometri"
                      />
                    ))}
                  </div>
                )}

              </div>

            </div>
          )}
        </div>
      )}

      {/* FULL SCREEN GAME AREA (TEK KİŞİLİK TAM SAYFA ETKİNLİK) */}
      {gameState === 'playing' && playerCountMode === 1 && (() => {
        const assignedStudent = selectedStudentIds[0] ? (students.find(s => s.id === selectedStudentIds[0]) || null) : null;
        const parsedArith1P = parseArithmeticExpression(currentTopic, currentQuestionData?.question);

        if (parsedArith1P) {
          const cleanTheme = getCleanArithmeticTheme(0);
          const qNum1P = Math.min((score || 0) + 1, 10);
          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className="flex-1 w-full max-w-xl lg:max-w-2xl flex flex-col justify-center min-h-0 z-10 shrink pb-1">
                <div className={`flex-1 flex flex-col rounded-2xl sm:rounded-3xl border-[2.5px] ${cleanTheme.panelBorder} ${cleanTheme.panelBg} shadow-[0_10px_28px_rgba(15,23,42,0.16)] overflow-hidden min-h-0 relative h-full`}>
                  {/* Üst Temiz Başlık Çubuğu */}
                  <div className={`shrink-0 bg-white border-b-2 ${cleanTheme.headerBorder} px-3 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-2`}>
                    <button
                      type="button"
                      onClick={() => {
                        setRosterModalGrade(activeGradeNumber);
                        setStatsModalGrade(activeGradeNumber);
                        setShowStudentRosterModal(true);
                      }}
                      className={`flex items-center gap-1.5 sm:gap-2 font-black text-sm sm:text-base ${cleanTheme.headerText} min-w-0 cursor-pointer hover:opacity-80 transition`}
                    >
                      <UserIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                      <span className="truncate">
                        {assignedStudent ? assignedStudent.name : '1. Öğrenci'} · {qNum1P}/10
                      </span>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <QuestionTimerBadge
                        store={questionTimerStore}
                        title={isTimedTopic(currentTopic) ? "Soru Başı Süre: 10s" : "10 Doğru İçin Toplam Kalan Süre (100s)"}
                      />
                      {lives < 3 && (
                        <div className="flex items-center gap-0.5 text-xs">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <span key={i} className={i < lives ? 'text-rose-500' : 'opacity-20 grayscale'}>❤️</span>
                          ))}
                        </div>
                      )}
                      <div className={`px-2.5 sm:px-3 py-0.5 rounded-xl bg-white border-2 ${cleanTheme.scoreBorder} flex flex-col items-center justify-center leading-none min-w-[46px]`}>
                        <span className="text-[8px] sm:text-[9px] font-black text-slate-800 tracking-wider uppercase">PUAN</span>
                        <span className={`text-sm sm:text-base font-black tabular-nums ${cleanTheme.scoreText}`}>{score}</span>
                      </div>
                    </div>
                  </div>

                  {/* Orta: Dev Alt Alta İşlem */}
                  <div className="flex-1 flex items-center justify-center px-3 sm:px-6 py-2 min-h-0 overflow-hidden">
                    <StackedArithmeticDisplay parsed={parsedArith1P} mode={1} />
                  </div>

                  {/* Alt: Sade 2×2 Renkli Cevap Butonları */}
                  <div className={`shrink-0 bg-white border-t ${cleanTheme.divider} p-2 sm:p-3 grid grid-cols-2 gap-2 sm:gap-2.5`}>
                    {optionsList.map((opt, idx) => {
                      const isCorrect = selectedOption !== null && currentQuestionData && opt === currentQuestionData.correct;
                      const isWrong = selectedOption !== null && currentQuestionData && opt === selectedOption && opt !== currentQuestionData.correct;
                      let btnCls = cleanTheme.btnDefault;
                      if (isCorrect) {
                        btnCls = 'bg-[#059669] text-white ring-4 ring-emerald-300 border-transparent';
                      } else if (isWrong) {
                        btnCls = 'bg-[#DC2626] text-white ring-4 ring-rose-300 border-transparent';
                      }
                      const displayOpt = cleanOptionForDisplay(opt, selectedGrade === 4);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAnswer(opt)}
                          disabled={feedbackState !== 'none'}
                          className={`fast-quiz-btn w-full min-h-[54px] sm:min-h-[64px] md:min-h-[72px] rounded-xl sm:rounded-2xl font-black text-2xl sm:text-3xl md:text-4xl tabular-nums transition-transform duration-75 active:scale-[0.98] flex items-center justify-center cursor-pointer ${btnCls}`}
                        >
                          {String(displayOpt ?? opt)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* EN ALTTA TEK SIRA ÖĞRENCİ LİSTESİ (1 KİŞİLİK ALT ALTA İŞLEM MODU) */}
              {students && (currentUser || students.length > 0) && (
                <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5 mt-auto">
                  <StudentAvatarDock
                    students={students}
                    currentGrade={activeGradeNumber}
                    playerCount={1}
                    selectedStudentIds={[selectedStudentIds[0] || null]}
                    onSelectStudentForPlayer={(_pIdx, studentId) => {
                      playMp3?.('/op.mp3');
                      setSelectedStudentIds(prev => [
                        prev[0] === studentId ? null : studentId,
                        prev[1] || null,
                        prev[2] || null
                      ]);
                    }}
                    onOpenRosterModal={(gradeToOpen) => {
                      setRosterModalGrade(gradeToOpen || activeGradeNumber);
                      setShowStudentRosterModal(true);
                    }}
                    playMp3={playMp3}
                  />
                </div>
              )}
            </div>
          );
        }

        return (
          <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
            {/* MERKEZ: SORU ÇERÇEVESİ (ŞIKLARIN GENİŞLİĞİ KADAR, ŞIKLAR ÇERÇEVENİN İÇİNDE) */}
            <div className="flex-1 w-full max-w-xl lg:max-w-2xl flex flex-col justify-center min-h-0 z-10 shrink">
              <div className="flex-1 flex flex-col p-2 sm:p-3 bg-[#0b1328]/85 backdrop-blur-md border-2 border-blue-500/50 shadow-[0_12px_36px_rgba(0,0,0,0.85),0_0_16px_rgba(59,130,246,0.15)] rounded-2xl sm:rounded-3xl w-full justify-between overflow-hidden min-h-0 relative h-full">
                {/* TOP BAR: STANDARDIZED UNIFORM CAPSULES */}
                <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-1 sm:mb-1.5 shrink-0 w-full h-8 sm:h-9">
                  {/* LEFT: GROUP BADGE & TOPIC */}
                  <div className="flex items-center gap-1.5 min-w-0 h-full">
                    {assignedStudent ? (
                      <div 
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br ${assignedStudent.avatarBg || 'from-amber-500 to-yellow-600'} border-2 border-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0`}
                        title={`Aktif Öğrenci: ${assignedStudent.name}`}
                      >
                        {assignedStudent.avatar}
                      </div>
                    ) : (
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#080e1d] border-2 border-blue-400 text-blue-300 font-black text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0">
                        1
                      </div>
                    )}
                    <div className="h-full bg-gradient-to-r from-[#121c2e] via-[#1b2b48] to-[#121c2e] border-2 border-blue-400/80 shadow-[0_0_15px_rgba(59,130,246,0.3)] border-l-4 border-l-blue-400 rounded-xl px-2 sm:px-3 flex items-center justify-between gap-1 sm:gap-1.5 min-w-0">
                      <div className="flex items-center min-w-0">
                        <span className="font-black text-[11px] sm:text-xs text-blue-200 uppercase tracking-wide truncate">
                          {assignedStudent ? assignedStudent.name : '1. GRUP'}
                        </span>
                        <span className="hidden xs:inline sm:inline text-[11px] font-semibold text-slate-400 ml-1.5 truncate max-w-[90px] sm:max-w-[150px]">
                          • {getCurrentTopicInfo(currentTopic, selectedGrade)?.title || 'Etkinlik'}
                        </span>
                      </div>
                      <img 
                        src={getGradeIconForTopic(currentTopic, selectedGrade)} 
                        alt="Sınıf" 
                        className="h-5 w-5 sm:h-6 sm:w-6 object-contain shrink-0 filter drop-shadow-sm ml-1" 
                      />
                    </div>
                  </div>

                  {/* RIGHT: SCORE, TIMER & LIVES */}
                  <div className="flex items-center gap-1.5 shrink-0 h-full">
                    {/* Tek Kişilik Geri Sayım Sayacı (10 doğru için toplam 100s, süreli etkinliklerde soru başı 10s) */}
                    <QuestionTimerBadge
                      store={questionTimerStore}
                      title={isTimedTopic(currentTopic) ? "Soru Başı Süre: 10s" : "10 Doğru İçin Toplam Kalan Süre (100s)"}
                    />

                    <div className="h-full bg-[#0e172a] border border-slate-700/80 rounded-xl px-2 sm:px-2.5 flex items-center gap-1.5 shadow-xs">
                      <span className="bg-[#080e1d] border border-slate-700 text-slate-100 font-black text-xs px-2 py-0.5 rounded-lg shadow-xs tracking-wider">
                        {score} / 10
                      </span>
                      <div className="flex items-center gap-1 px-1">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <span key={i} className={`text-xs sm:text-sm transition-all ${i < lives ? 'text-rose-500 scale-100' : 'text-slate-600 opacity-30 grayscale'}`}>
                            ❤️
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CENTER: SORU ÇERÇEVESİ */}
                <div className="flex-1 flex items-stretch justify-center my-1 sm:my-1.5 min-h-0 w-full overflow-hidden">
                  <div 
                    className={`relative flex-1 rounded-2xl sm:rounded-3xl bg-[#080e1d]/90 border-2 sm:border-3 border-amber-300/90 shadow-[0_12px_40px_rgba(0,0,0,0.9),inset_0_1px_3px_rgba(255,255,255,0.2)] ${currentTopic === 'uzamsal_iliskiler' ? 'p-1.5 sm:p-2' : 'p-2 sm:p-3'} flex flex-col items-center justify-center text-center overflow-hidden min-h-0 w-full`}
                  >
                    <div className="relative z-10 w-full h-full flex items-center justify-center min-h-0 max-h-full overflow-hidden px-1 sm:px-2">
                      <AutoFitQuestionBox
                        questionHTML={currentQuestionData?.questionHTML}
                        questionText={currentQuestionData?.question}
                        mode={1}
                        notebookTheme={false}
                        fontClassOverride={getDynamicQuestionFontClass(
                          currentQuestionData?.question || currentQuestionData?.questionHTML || '',
                          Boolean(currentQuestionData?.questionHTML),
                          1
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* BOTTOM: ŞIKLAR (ÇERÇEVENİN İÇİNDE, 2x2 GRID - TELEFONDA UZUN ŞIKLAR TEK SÜTUN) */}
                {(() => {
                  const hasVeryLongPlainOption = optionsList.some((o) => {
                    const s = String(o ?? '');
                    return !s.includes('<') && s.trim().length > 28;
                  });
                  const uniformOptFontClass = getDynamicOptionFontClass(optionsList, 1, selectedGrade);
                  const singleOptHeightClass = (currentTopic === 'uzamsal_iliskiler_simetri' || currentTopic === 'sira_sayilari'
                    ? 'h-[50px] sm:h-[60px] md:h-[68px] min-h-[50px] sm:min-h-[60px] md:min-h-[68px] py-1 px-1.5 sm:px-2.5'
                    : currentTopic === 'uzamsal_iliskiler'
                    ? 'py-1.5 sm:py-2 px-1.5 sm:px-2.5 min-h-[42px] sm:min-h-[50px]'
                    : hasVeryLongPlainOption
                    ? 'py-1.5 sm:py-2 px-2 sm:px-3 min-h-[34px] sm:min-h-[44px] md:min-h-[50px] sm:max-h-[58px]'
                    : 'py-1.5 sm:py-2 px-1.5 sm:px-3 min-h-[38px] sm:min-h-[44px] md:min-h-[50px] sm:max-h-[58px]');

                  return (
                <div className={`grid ${hasVeryLongPlainOption ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'} gap-1 sm:gap-2 w-full shrink-0 mt-1`}>
                  {optionsList.map((opt, idx) => {
                      const isCorrect = selectedOption !== null && currentQuestionData && opt === currentQuestionData.correct;
                      const isWrong = selectedOption !== null && currentQuestionData && opt === selectedOption && opt !== currentQuestionData.correct;

                      let feedbackClasses = "border-2 border-blue-500/35 bg-gradient-to-b from-[#18263e] via-[#131f33] to-[#0d1626] hover:from-[#1e304f] hover:via-[#17273f] hover:to-[#101c2f] hover:border-blue-400/70 active:from-[#0e1726] active:to-[#090f1a] text-blue-50";
                      if (isCorrect) {
                        feedbackClasses = "ring-4 ring-inset ring-emerald-500/80 border-emerald-400/80 bg-emerald-800 text-white";
                      } else if (isWrong) {
                        feedbackClasses = "ring-4 ring-inset ring-rose-600/80 border-rose-400/80 bg-rose-900 text-white";
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => handleAnswer(opt)}
                          disabled={feedbackState !== 'none'}
                          className={`fast-quiz-btn relative w-full ${singleOptHeightClass} rounded-2xl border-2 transition-colors duration-75 flex items-center justify-center text-center cursor-pointer uppercase tracking-wider overflow-hidden active:scale-98 ${feedbackClasses}`}
                        >
                          {/* Subtle top glare in button */}
                          <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-blue-300/10 to-transparent pointer-events-none rounded-t-2xl" />
                          {(() => {
                            const displayOpt = cleanOptionForDisplay(opt, selectedGrade === 4);
                            return (
                              <AutoFitOptionContent
                                opt={opt}
                                displayOpt={displayOpt}
                                isGrade4={selectedGrade === 4}
                                mode={1}
                                fallbackFontClass={uniformOptFontClass}
                              />
                            );
                          })()}
                        </button>
                      );
                    })}
                </div>
                  );
                })()}
              </div>
            </div>

            {/* EN ALTTA TEK SIRA ÖĞRENCİ LİSTESİ (1 KİŞİLİK MOD) */}
            {students && (currentUser || students.length > 0) && (
              <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5 mt-auto">
                <StudentAvatarDock
                  students={students}
                  currentGrade={activeGradeNumber}
                  playerCount={1}
                  selectedStudentIds={[selectedStudentIds[0] || null]}
                  onSelectStudentForPlayer={(_pIdx, studentId) => {
                    playMp3?.('/op.mp3');
                    setSelectedStudentIds(prev => [
                      prev[0] === studentId ? null : studentId,
                      prev[1] || null,
                      prev[2] || null
                    ]);
                  }}
                  onOpenRosterModal={(gradeToOpen) => {
                    setRosterModalGrade(gradeToOpen || activeGradeNumber);
                    setShowStudentRosterModal(true);
                  }}
                  playMp3={playMp3}
                />
              </div>
            )}
          </div>
        );
      })()}

      {/* MULTI-PLAYER SPLIT SCREEN DÜELLO ALANI (2 VE 3 OYUNCU - ŞEFFAF GLASSMORPHISM) */}
      {gameState === 'playing' && playerCountMode > 1 && (
        <div className={`flex-1 flex flex-col p-1.5 sm:p-2.5 w-full h-full overflow-hidden min-h-0 relative z-10 ${isHalatCekmeTopic(currentTopic) ? 'w-full max-w-full px-2 sm:px-4' : (playerCountMode === 2 ? 'max-w-[clamp(1024px,calc(512px+50vw),1800px)]' : 'max-w-[clamp(1200px,calc(500px+70vw),2200px)] w-full')} mx-auto`}>
          {/* COMMON TOP BAR: STANDARDIZED UNIFORM CAPSULES */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-1.5 shrink-0 h-8 sm:h-9 w-full">
            <span className="h-full px-2.5 sm:px-3 flex items-center bg-[#0e172a] border border-slate-700/80 text-slate-200 font-black text-xs rounded-xl shadow-xs uppercase tracking-wider shrink-0">
              ⚔️ {playerCountMode} OYUNCU DÜELLO
            </span>
            <div className="flex-1 min-w-0 text-center px-1 flex items-center justify-center gap-1.5 h-full">
              <span className="text-xs sm:text-sm font-black text-amber-300 uppercase tracking-widest drop-shadow-sm">
                ⚡ HIZLI VE DİKKATLİ OLAN KAZANIR ⚡
              </span>
            </div>
            <span className="h-full px-2.5 sm:px-3 flex items-center bg-[#0e172a] border border-slate-700/80 text-slate-200 font-black text-xs rounded-xl shadow-xs uppercase tracking-wider shrink-0">
              🎯 HEDEF: 10 PUAN
            </span>
          </div>

          {/* DÜELLO ALANI VE DİKEY BASKETBOL PARKURU YERLEŞİMİ */}
          {(() => {
            const isCleanArithTopic =
              isStackedArithmeticTopic(currentTopic) &&
              players.some((pl) => parseArithmeticExpression(currentTopic, pl.currentQuestionData?.question) !== null);

            const renderPlayerCard = (p: (typeof players)[0], pIdx: number) => {
              const assignedStudent = selectedStudentIds[pIdx] ? (students.find(s => s.id === selectedStudentIds[pIdx]) || null) : null;
              const isWinnerGroup = trackVictoryVideoActive && duelWinnerIndex === pIdx && !isHalatCekmeTopic(currentTopic);
              const isOtherGroup = trackVictoryVideoActive && duelWinnerIndex !== null && duelWinnerIndex !== pIdx;
              const winCfg = getWinnerVideoConfig(duelWinnerIndex);
              const parsedArith = parseArithmeticExpression(currentTopic, p.currentQuestionData?.question);

              // REFERANS GÖRSELDEKİ SADE, AYDINLIK, ALT ALTA 4 İŞLEM KARTI (1: Mavi, 2: Turuncu, 3: Yeşil)
              if (parsedArith && !isWinnerGroup && !isOtherGroup) {
                const cleanTheme = getCleanArithmeticTheme(pIdx);
                const qNum = Math.min((p.score || 0) + 1, 10);
                return (
                  <div
                    key={p.id}
                    className={`relative flex-1 flex flex-col justify-between rounded-2xl sm:rounded-3xl border-[2.5px] ${cleanTheme.panelBorder} ${cleanTheme.panelBg} shadow-[0_6px_18px_rgba(15,23,42,0.1)] overflow-hidden min-h-0 h-full w-full`}
                  >
                    {/* Temiz Üst Başlık Çubuğu */}
                    <div className={`shrink-0 bg-white border-b-2 ${cleanTheme.headerBorder} px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center justify-between gap-1.5`}>
                      <button
                        type="button"
                        onClick={() => {
                          setRosterModalGrade(activeGradeNumber);
                          setStatsModalGrade(activeGradeNumber);
                          setShowStudentRosterModal(true);
                        }}
                        className={`flex items-center gap-1.5 font-black text-xs sm:text-sm md:text-[15px] ${cleanTheme.headerText} min-w-0 cursor-pointer hover:opacity-80 transition`}
                      >
                        <UserIcon className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {assignedStudent ? assignedStudent.name.split(' ')[0] : `${pIdx + 1}. Öğrenci`} · {qNum}/10
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isTimedTopic(currentTopic) && p.lives > 0 && (
                          <span className={`px-1.5 py-0.5 rounded-lg border font-mono font-black text-[11px] tabular-nums ${
                            (p.timeLeft ?? 10) <= 3
                              ? 'bg-rose-100 border-rose-500 text-rose-700'
                              : 'bg-slate-100 border-slate-300 text-slate-700'
                          }`}>
                            {p.timeLeft ?? 10}s
                          </span>
                        )}
                        {p.lives < 3 && (
                          <div className="flex items-center gap-0.5 text-[11px]">
                            {Array.from({ length: 3 }).map((_, i) => (
                              <span key={i} className={i < p.lives ? 'text-rose-500' : 'opacity-20 grayscale'}>❤️</span>
                            ))}
                          </div>
                        )}
                        <div className={`px-2 sm:px-2.5 py-0.5 rounded-xl bg-white border-2 ${cleanTheme.scoreBorder} flex flex-col items-center justify-center leading-none min-w-[42px]`}>
                          <span className="text-[8px] font-black text-slate-900 tracking-wider uppercase">PUAN</span>
                          <span className={`text-sm sm:text-base font-black tabular-nums ${cleanTheme.scoreText}`}>{p.score}</span>
                        </div>
                      </div>
                    </div>

                    {/* Orta: Dev Alt Alta İşlem */}
                    <div className="flex-1 flex items-center justify-center px-2 sm:px-4 py-1.5 min-h-0 overflow-hidden">
                      {p.lives <= 0 ? (
                        <div className="flex flex-col items-center justify-center gap-1 p-2 text-center">
                          <div className="text-3xl">💔</div>
                          <div className="text-xl sm:text-2xl font-black text-rose-600 uppercase">ELENDİ!</div>
                          <div className="text-slate-600 text-xs font-bold">Diğer oyuncular yarışıyor...</div>
                        </div>
                      ) : (
                        <StackedArithmeticDisplay parsed={parsedArith} mode={playerCountMode} />
                      )}
                    </div>

                    {/* Alt: 2×2 Renkli Solid Cevap Butonları */}
                    {p.lives > 0 && (
                      <div className={`shrink-0 bg-white border-t ${cleanTheme.divider} p-1.5 sm:p-2 grid grid-cols-2 gap-1.5 sm:gap-2`}>
                        {p.shuffledOptions.map((opt, oIdx) => {
                          const isCorrect = p.selectedOption !== null && p.currentQuestionData && opt === p.currentQuestionData.correct;
                          const isWrong = p.selectedOption !== null && p.currentQuestionData && opt === p.selectedOption && opt !== p.currentQuestionData.correct;
                          let btnCls = cleanTheme.btnDefault;
                          if (isCorrect) {
                            btnCls = 'bg-[#059669] text-white ring-4 ring-emerald-300 border-transparent';
                          } else if (isWrong) {
                            btnCls = 'bg-[#DC2626] text-white ring-4 ring-rose-300 border-transparent';
                          }
                          const displayOpt = cleanOptionForDisplay(opt, selectedGrade === 4);
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handlePlayerAnswer(pIdx, opt)}
                              disabled={p.feedbackState !== 'none'}
                              className={`fast-quiz-btn w-full ${
                                playerCountMode === 3
                                  ? 'min-h-[46px] sm:min-h-[54px] md:min-h-[60px] text-xl sm:text-2xl md:text-[30px]'
                                  : 'min-h-[52px] sm:min-h-[60px] md:min-h-[68px] text-2xl sm:text-3xl md:text-4xl'
                              } rounded-xl sm:rounded-2xl font-black tabular-nums transition-transform duration-75 active:scale-[0.98] flex items-center justify-center cursor-pointer ${btnCls}`}
                            >
                              {String(displayOpt ?? opt)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const groupTheme = pIdx === 0 
                ? {
                    accentColor: "blue",
                    containerBorder: "border-blue-500/50 shadow-md",
                    headerBorder: "border-slate-700/80",
                    headerAccentBorder: "border-l-4 border-l-blue-400",
                    headerTitleColor: "text-blue-200",
                    avatarBorder: "border-2 border-blue-400",
                    avatarBg: "bg-[#080e1d] text-blue-300",
                    buttonDefault: "bg-gradient-to-b from-[#18263e] via-[#131f33] to-[#0d1626] hover:from-[#1e304f] hover:via-[#17273f] hover:to-[#101c2f] active:from-[#0e1726] active:to-[#090f1a] text-blue-50/95 border-2 border-blue-500/35 hover:border-blue-400/70",
                    buttonGlare: "from-blue-300/10 to-transparent",
                  }
                : pIdx === 1
                ? {
                    accentColor: "rose",
                    containerBorder: "border-rose-500/50 shadow-md",
                    headerBorder: "border-slate-700/80",
                    headerAccentBorder: "border-l-4 border-l-rose-400",
                    headerTitleColor: "text-rose-200",
                    avatarBorder: "border-2 border-rose-400",
                    avatarBg: "bg-[#080e1d] text-rose-300",
                    buttonDefault: "bg-gradient-to-b from-[#2e1925] via-[#24131d] to-[#180b13] hover:from-[#3a2030] hover:via-[#2c1724] hover:to-[#1d0e17] active:from-[#190c14] active:to-[#10070c] text-rose-50/95 border-2 border-rose-500/35 hover:border-rose-400/70",
                    buttonGlare: "from-rose-300/10 to-transparent",
                  }
                : {
                    accentColor: "emerald",
                    containerBorder: "border-emerald-500/50 shadow-md",
                    headerBorder: "border-slate-700/80",
                    headerAccentBorder: "border-l-4 border-l-emerald-400",
                    headerTitleColor: "text-emerald-200",
                    avatarBorder: "border-2 border-emerald-400",
                    avatarBg: "bg-[#080e1d] text-emerald-300",
                    buttonDefault: "bg-gradient-to-b from-[#142821] via-[#0f201a] to-[#091511] hover:from-[#1a332a] hover:via-[#142921] hover:to-[#0c1c16] active:from-[#0a1612] active:to-[#050c0a] text-emerald-50/95 border-2 border-emerald-500/35 hover:border-emerald-400/70",
                    buttonGlare: "from-emerald-300/10 to-transparent",
                  };

              const uniformOptFontClass = getDynamicOptionFontClass(p.shuffledOptions, playerCountMode, selectedGrade);
              const optHeightClasses = (playerCountMode === 3
                ? (currentTopic === 'uzamsal_iliskiler_simetri' || currentTopic === 'sira_sayilari'
                    ? "min-h-[46px] sm:min-h-[52px] md:min-h-[58px] py-1 px-1.5"
                    : "py-1.5 sm:py-2 px-1.5 min-h-[40px] sm:min-h-[46px] md:min-h-[52px]")
                : (currentTopic === 'uzamsal_iliskiler_simetri' || currentTopic === 'sira_sayilari'
                    ? "h-[48px] sm:h-[54px] md:h-[62px] min-h-[48px] sm:min-h-[54px] py-1 px-2"
                    : currentTopic === 'uzamsal_iliskiler'
                    ? "py-1.5 sm:py-2 px-2 min-h-[38px] sm:min-h-[44px]"
                    : "py-1.5 sm:py-2 px-2 min-h-[38px] sm:min-h-[44px] md:min-h-[50px] max-h-[56px]"));

              const isHalat = isHalatCekmeTopic(currentTopic);
              const isSpatialOrSymmetry = currentTopic === 'uzamsal_iliskiler' || currentTopic === 'uzamsal_iliskiler_simetri';
              const cardAlignment = playerCountMode === 2
                ? (isHalat ? 'w-full mx-0' : isSpatialOrSymmetry ? 'mx-auto' : (pIdx === 0 ? 'mr-auto ml-0' : 'ml-auto mr-0'))
                : '';
              const cardMaxWidth = playerCountMode === 2
                ? (isHalat ? 'w-full max-w-none' : isSpatialOrSymmetry ? 'max-w-[500px] lg:max-w-[560px] xl:max-w-[620px]' : 'max-w-[480px] lg:max-w-[520px]')
                : 'max-w-none';
              const optionsMaxWidth = playerCountMode === 2
                ? (isHalat ? 'w-full max-w-none px-1 sm:px-2' : isSpatialOrSymmetry ? 'max-w-[420px] sm:max-w-[480px]' : 'max-w-[440px] sm:max-w-[480px] md:max-w-[520px] lg:max-w-[560px]')
                : (playerCountMode === 3 ? 'w-full max-w-full' : 'max-w-[360px] sm:max-w-[420px]');

              // SORU GRUBU SÜTUNU: NÖTR KOYU ANTRASİT/LACİVERT PANEL & OYUNCU ACCENT KENARLIK
              const containerClasses = isWinnerGroup
                ? `relative flex-1 flex flex-col justify-between p-1.5 sm:p-2.5 rounded-2xl sm:rounded-3xl border-4 border-yellow-400 bg-[#0b1328] shadow-lg ring-4 ring-yellow-400/50 overflow-hidden min-h-0 z-30 scale-[1.02] transition-all w-full ${cardMaxWidth} ${cardAlignment} h-full`
                : isOtherGroup
                ? `relative flex-1 flex flex-col justify-between p-1.5 sm:p-2.5 rounded-2xl sm:rounded-3xl border-2 ${groupTheme.containerBorder} bg-[#0b1328] opacity-75 shadow-md overflow-hidden min-h-0 z-10 transition-all w-full ${cardMaxWidth} ${cardAlignment} h-full`
                : `relative flex-1 flex flex-col justify-between p-1.5 sm:p-2.5 rounded-2xl sm:rounded-3xl border-2 ${groupTheme.containerBorder} bg-[#0b1328] shadow-md overflow-hidden min-h-0 z-10 transition-all w-full ${cardMaxWidth} ${cardAlignment} h-full`;

              return (
                <div
                  key={p.id}
                  className={containerClasses}
                >
                  {/* PLAYER HEADER BAR */}
                  {isWinnerGroup ? (
                    <div className="flex items-center justify-between z-10 shrink-0 w-full mb-1 h-8 sm:h-9">
                      {/* LEFT: GOLD TROPHY */}
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-yellow-400 via-amber-300 to-yellow-600 border-2 border-white shadow-[0_0_15px_rgba(250,204,21,0.9)] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shrink-0">
                        🏆
                      </div>
                      {/* GOLD CHAMPION CAPSULE */}
                      <div className="flex-1 h-full ml-1.5 sm:ml-2 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-2 border-white rounded-xl px-2.5 flex items-center justify-between shadow-lg">
                        <span className="font-black text-xs text-slate-950 uppercase tracking-wide truncate flex items-center gap-1.5">
                          <img src={winCfg.img} alt={winCfg.title} className="w-4 h-4 sm:w-5 sm:h-5 object-contain inline-block" />
                          <span>{pIdx + 1}. GRUP {assignedStudent ? `(${assignedStudent.name}) ` : ''}KAZANDI!</span>
                        </span>
                        <span className="bg-slate-950 text-yellow-300 font-black text-xs px-2 py-0.5 rounded-lg shadow-inner">
                          {p.score} / 10 🎯
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between z-10 shrink-0 w-full mb-1 h-8 sm:h-9">
                      {/* LEFT: CIRCLE BADGE (1), (2), (3) - AVATAR ÇERÇEVESİ */}
                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${groupTheme.avatarBg} ${groupTheme.avatarBorder} font-black text-xs sm:text-sm flex items-center justify-center shrink-0 shadow-xs cursor-pointer hover:scale-105 transition`}
                        title={assignedStudent ? `${assignedStudent.name} (Dokunarak sınıf listesini aç)` : `${pIdx + 1}. Grup (Dokunarak öğrenci seç)`}
                        onClick={() => {
                          setRosterModalGrade(activeGradeNumber);
                          setStatsModalGrade(activeGradeNumber);
                          setShowStudentRosterModal(true);
                        }}
                      >
                        {assignedStudent ? (
                          <span className="text-base sm:text-lg select-none">{assignedStudent.avatar}</span>
                        ) : (
                          pIdx + 1
                        )}
                      </div>

                      {/* CONNECTED SOLID CAPSULE FOR GROUP NAME, INDIVIDUAL TIMER & SCORE */}
                      <div className={`flex-1 h-full ml-1.5 sm:ml-2 bg-[#0e172a] border border-slate-700/80 ${groupTheme.headerAccentBorder} rounded-xl px-2 sm:px-2.5 flex items-center justify-between shadow-xs gap-1 sm:gap-1.5`}>
                        <span className={`font-black text-xs ${groupTheme.headerTitleColor} uppercase tracking-wide truncate flex items-center gap-1`}>
                          <span>{pIdx + 1}. GRUP</span>
                          {assignedStudent && (
                            <span className="text-amber-300 font-bold normal-case text-[10px] sm:text-[11px] truncate max-w-[70px] sm:max-w-[105px]">
                              ({assignedStudent.name.split(' ')[0]})
                            </span>
                          )}
                        </span>

                        {/* INDIVIDUAL PLAYER COUNTDOWN TIMER */}
                        {!isOtherGroup && isTimedTopic(currentTopic) && p.lives > 0 && (
                          <div className={`h-6 sm:h-7 px-1.5 sm:px-2 py-0.5 rounded-lg border font-mono font-black text-xs flex items-center gap-1 shrink-0 transition-all ${
                            (p.timeLeft ?? 10) <= 3
                              ? 'bg-rose-950/90 border-rose-500 text-rose-300 ring-2 ring-rose-500/60'
                              : 'bg-[#080e1d] border-slate-700 text-slate-200'
                          }`}>
                            <span className="text-xs">⏱️</span>
                            <span>{p.timeLeft ?? 10}s</span>
                          </div>
                        )}

                        {/* RIGHT: SCORE & HEARTS */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="bg-[#080e1d] border border-slate-700 text-slate-100 font-black text-xs px-2 py-0.5 rounded-lg shadow-xs tracking-wider">
                            {p.score} / 10
                          </span>
                          <div className="flex items-center gap-1 px-0.5">
                            {Array.from({ length: 3 }).map((_, i) => (
                              <span key={i} className={`text-xs sm:text-sm transition-all ${i < p.lives ? 'text-rose-500 scale-100' : 'text-slate-600 opacity-30 grayscale'}`}>
                                ❤️
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* WINNER GROUP VIDEO IN ITS OWN FRAME */}
                  {isWinnerGroup ? (
                    <div className="relative flex-1 rounded-2xl sm:rounded-3xl bg-black border-2 border-yellow-400/80 shadow-[inset_0_0_25px_rgba(0,0,0,0.9),0_0_25px_rgba(250,204,21,0.5)] overflow-hidden flex flex-col items-center justify-center min-h-0 w-full my-0.5">
                      <video
                        key={winCfg.videoSrc}
                        src={winCfg.videoSrc}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                        onEnded={handleTrackVideoComplete}
                        onError={() => {
                          console.log('Video oynatma hatası, sonuç ekranına geçiliyor');
                          handleTrackVideoComplete();
                        }}
                      />

                      {/* Mascot floating badge on video */}
                      <div className={`absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gradient-to-r ${winCfg.badgeBg} text-white font-black text-[10px] sm:text-xs px-3 py-1 rounded-full border border-white shadow-xl flex items-center gap-1.5 z-20 pointer-events-none drop-shadow-md animate-pulse`}>
                        <img src={winCfg.img} alt="Şampiyon" className="w-4 h-4 object-contain" />
                        <span>{winCfg.title}</span>
                      </div>

                      {/* Fast forward to results button */}
                      <button
                        type="button"
                        onClick={handleTrackVideoComplete}
                        className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-[10px] sm:text-xs px-3.5 py-1 rounded-full border border-white shadow-2xl transition cursor-pointer z-20 flex items-center gap-1"
                      >
                        <span>Sonuçları Gör</span>
                        <span>⏩</span>
                      </button>
                    </div>
                  ) : isOtherGroup ? (
                    /* OTHER GROUPS IN DUEL COMPLETED STATE */
                    <div className="relative flex-1 rounded-2xl sm:rounded-3xl bg-[#060a14] border border-slate-700/70 flex flex-col items-center justify-center text-center p-3 my-0.5 min-h-0 w-full">
                      <div className="text-2xl sm:text-3xl mb-1 filter drop-shadow">🏁</div>
                      <div className="text-xs sm:text-sm font-black text-slate-200 uppercase tracking-wide">
                        YARIŞMA TAMAMLANDI
                      </div>
                      <div className="text-[11px] text-amber-300 font-bold mt-0.5">
                        Final Skoru: {p.score} / 10
                      </div>
                    </div>
                  ) : (
                    /* NORMAL GAME PLAYING VIEW */
                    <>
                      {/* QUESTION SOLID CONTAINER FOR THIS PLAYER */}
                      <div 
                        className={`relative flex-1 rounded-2xl sm:rounded-3xl bg-[#080e1d] border-2 border-amber-300/80 shadow-md ${currentTopic === 'uzamsal_iliskiler' || currentTopic === 'uzamsal_iliskiler_simetri' ? 'p-1 sm:p-1.5' : (playerCountMode === 3 ? 'px-1 py-1 sm:px-1.5 sm:py-1.5 my-0.5' : 'px-2 py-1.5 sm:px-3 sm:py-2.5 my-1')} flex flex-col items-center justify-center text-center z-10 overflow-hidden min-h-0 w-full`}
                      >
                        {p.lives <= 0 ? (
                          <div className="relative z-20 flex flex-col items-center justify-center gap-1 p-2">
                            <div className="text-2xl sm:text-3xl animate-bounce">💔</div>
                            <div className="text-xl xs:text-2xl sm:text-3xl font-black text-rose-500 uppercase tracking-widest [text-shadow:0_3px_6px_#000,0_6px_16px_rgba(0,0,0,0.95)] drop-shadow-[0_4px_12px_rgba(225,29,72,0.95)] animate-pulse">
                              ELENDİ!
                            </div>
                            <div className="text-slate-300 text-[11px] sm:text-xs font-black">
                              Diğer oyuncular yarışıyor...
                            </div>
                          </div>
                        ) : (
                          <div className="relative z-10 w-full h-full flex items-center justify-center min-h-0 max-h-full overflow-hidden px-1 sm:px-2">
                            <AutoFitQuestionBox
                              questionHTML={p.currentQuestionData?.questionHTML}
                              questionText={p.currentQuestionData?.question}
                              mode={playerCountMode}
                              notebookTheme={false}
                              fontClassOverride={getDynamicQuestionFontClass(
                                p.currentQuestionData?.question || p.currentQuestionData?.questionHTML || '',
                                Boolean(p.currentQuestionData?.questionHTML),
                                playerCountMode
                              )}
                            />
                          </div>
                        )}
                      </div>

                      {/* CHOICE BUTTONS GRID FOR THIS PLAYER */}
                      {p.lives > 0 && (
                        <div className={`grid grid-cols-2 gap-1.5 sm:gap-2 w-full ${optionsMaxWidth} mx-auto shrink-0 z-10`}>
                          {p.shuffledOptions.map((opt, oIdx) => {
                            const isCorrect = p.selectedOption !== null && p.currentQuestionData && opt === p.currentQuestionData.correct;
                            const isWrong = p.selectedOption !== null && p.currentQuestionData && opt === p.selectedOption && opt !== p.currentQuestionData.correct;

                            let btnClass = groupTheme.buttonDefault;
                            if (isCorrect) {
                              btnClass = "ring-4 ring-inset ring-emerald-500/80 border-emerald-400/80 bg-emerald-800 text-white";
                            } else if (isWrong) {
                              btnClass = "ring-4 ring-inset ring-rose-600/80 border-rose-400/80 bg-rose-900 text-white";
                            }

                            return (
                              <button
                                key={oIdx}
                                onClick={() => handlePlayerAnswer(pIdx, opt)}
                                disabled={p.feedbackState !== 'none'}
                                className={`fast-quiz-btn relative w-full ${optHeightClasses} rounded-xl sm:rounded-2xl border-2 transition-colors duration-75 flex items-center justify-center text-center cursor-pointer uppercase tracking-wide overflow-hidden active:scale-98 ${btnClass}`}
                              >
                                {/* Inner top glare */}
                                <div className={`absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b ${groupTheme.buttonGlare} pointer-events-none rounded-t-xl sm:rounded-t-2xl`} />
                                {(() => {
                                  const displayOpt = cleanOptionForDisplay(opt, selectedGrade === 4);
                                  return (
                                    <AutoFitOptionContent
                                      opt={opt}
                                      displayOpt={displayOpt}
                                      isGrade4={selectedGrade === 4}
                                      mode={playerCountMode}
                                      fallbackFontClass={uniformOptFontClass}
                                    />
                                  );
                                })()}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            };

            return playerCountMode === 2 ? (
              /* 2 OYUNCU MODU */
              <div className={`flex-1 flex flex-row items-stretch ${isHalatCekmeTopic(currentTopic) ? 'justify-between gap-1.5 sm:gap-2.5 md:gap-3 px-0.5' : (currentTopic === 'uzamsal_iliskiler' || currentTopic === 'uzamsal_iliskiler_simetri') ? 'justify-center gap-3 sm:gap-6' : 'justify-between gap-2 sm:gap-3.5'} w-full min-h-0 overflow-hidden`}>
                {/* 1. GRUP */}
                <div className="flex-1 flex items-center justify-center h-full min-h-0 min-w-0">
                  {renderPlayerCard(players[0], 0)}
                </div>

                {/* ORTA PARKUR (Halat çekmede gösterilir; sade 4 işlemde referans görseldeki gibi paneller tam genişlik açılır) */}
                {(isHalatCekmeTopic(currentTopic) || !isCleanArithTopic) && (
                  <div className="h-full flex items-center justify-center shrink-0 px-0.5 sm:px-1">
                    {isHalatCekmeTopic(currentTopic) ? (
                      <TugOfWarTrack
                        players={players}
                        targetScore={10}
                        duelWinnerIndex={duelWinnerIndex}
                        soundEnabled={soundEnabled}
                        onVideoComplete={handleTrackVideoComplete}
                      />
                    ) : (
                      <BasketballRaceTrack
                        players={players}
                        playerCountMode={2}
                        targetScore={10}
                        orientation="vertical"
                        soundEnabled={soundEnabled}
                      />
                    )}
                  </div>
                )}

                {/* 2. GRUP */}
                <div className={`flex-1 flex items-center ${isCleanArithTopic || isHalatCekmeTopic(currentTopic) || currentTopic === 'uzamsal_iliskiler' ? 'justify-center' : 'justify-end'} h-full min-h-0 min-w-0`}>
                  {renderPlayerCard(players[1], 1)}
                </div>
              </div>
            ) : (
              /* 3 OYUNCU MODU: 4 işlemde referans görseldeki gibi 3 sade panel tam genişlik; diğerlerinde parkurlu */
              <div className="flex-1 flex flex-row items-stretch min-h-0 h-full w-full gap-2 sm:gap-2.5 md:gap-3 overflow-hidden">
                {/* 1. GRUP İSTASYONU */}
                <div className="flex-1 flex flex-row items-stretch h-full min-h-0 min-w-0 gap-2 sm:gap-2.5 md:gap-3">
                  {!isCleanArithTopic && (
                    <div className="h-full flex items-center justify-center shrink-0">
                      <SingleBasketballTrack 
                        playerIndex={0} 
                        score={players[0]?.score || 0} 
                        targetScore={10} 
                        isWinner={duelWinnerIndex === 0} 
                      />
                    </div>
                  )}
                  <div className="flex-1 h-full min-h-0 min-w-0">
                    {renderPlayerCard(players[0], 0)}
                  </div>
                </div>

                {/* 2. GRUP İSTASYONU */}
                <div className="flex-1 flex flex-row items-stretch h-full min-h-0 min-w-0 gap-2 sm:gap-2.5 md:gap-3">
                  {!isCleanArithTopic && (
                    <div className="h-full flex items-center justify-center shrink-0">
                      <SingleBasketballTrack 
                        playerIndex={1} 
                        score={players[1]?.score || 0} 
                        targetScore={10} 
                        isWinner={duelWinnerIndex === 1} 
                      />
                    </div>
                  )}
                  <div className="flex-1 h-full min-h-0 min-w-0">
                    {renderPlayerCard(players[1], 1)}
                  </div>
                </div>

                {/* 3. GRUP İSTASYONU */}
                <div className="flex-1 flex flex-row items-stretch h-full min-h-0 min-w-0 gap-2 sm:gap-2.5 md:gap-3">
                  {!isCleanArithTopic && (
                    <div className="h-full flex items-center justify-center shrink-0">
                      <SingleBasketballTrack 
                        playerIndex={2} 
                        score={players[2]?.score || 0} 
                        targetScore={10} 
                        isWinner={duelWinnerIndex === 2} 
                      />
                    </div>
                  )}
                  <div className="flex-1 h-full min-h-0 min-w-0">
                    {renderPlayerCard(players[2], 2)}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* EN ALTTA TEK SIRA ÖĞRENCİ LİSTESİ (2 VE 3 KİŞİLİK MODLAR İÇİN) */}
          {(currentUser || students.length > 0) && (
          <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5 mt-auto">
            <StudentAvatarDock
              students={students}
              currentGrade={activeGradeNumber}
              playerCount={playerCountMode}
              selectedStudentIds={selectedStudentIds}
              onSelectStudentForPlayer={(pIdx, studentId) => {
                setSelectedStudentIds(prev => {
                  const updated = [...prev];
                  updated[pIdx] = studentId;
                  return updated;
                });
              }}
              onOpenRosterModal={(gradeToOpen) => {
                setRosterModalGrade(gradeToOpen || activeGradeNumber);
                setShowStudentRosterModal(true);
              }}
              playMp3={playMp3}
            />
          </div>
          )}
        </div>
      )}


      {/* WEB REKLAM ALANI (GOOGLE ADSENSE — YALNIZCA ZENGİN İÇERİKLİ ANA SAYFADA, OYUN VE MENÜLERDE GİZLİ) */}
      {isRootHomeScreen && (
        <AdSenseBanner />
      )}

      {/* GLOBAL FOOTER WITH COPYRIGHT, KURUMSAL BAĞLANTILAR & DISCREET SAYAÇ BUTTON (SADECE OYUN OYNANMIYORKEN GÖSTERİLİR) */}
      {gameState !== 'playing' && (
        <footer className="mt-auto z-30 shrink-0 bg-slate-950 dark:bg-[#070D1E] border-t-2 border-yellow-400/90 dark:border-yellow-500/80 py-2.5 px-3 sm:px-5 flex flex-col md:flex-row items-center justify-between gap-2.5 shadow-xl w-full">
          <p className="text-yellow-400 dark:text-yellow-300 font-bold text-xs sm:text-sm tracking-wide text-center md:text-left drop-shadow-sm whitespace-nowrap shrink-0">
            © 2026 OLCİCO Tüm hakları saklıdır.
          </p>

          <nav
            aria-label="Site Bilgi ve Yasal Sayfalar"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] sm:text-xs font-semibold text-slate-300"
          >
            <a
              href="/egitim-rehberi"
              onClick={createSpaLinkHandler('/egitim-rehberi')}
              className="hover:text-yellow-300 transition-colors whitespace-nowrap"
            >
              Eğitim Rehberi
            </a>
            <a
              href="/hakkimizda"
              onClick={createSpaLinkHandler('/hakkimizda')}
              className="hover:text-yellow-300 transition-colors whitespace-nowrap"
            >
              Hakkımızda
            </a>
            <a
              href="/gizlilik-politikasi"
              onClick={createSpaLinkHandler('/gizlilik-politikasi')}
              className="hover:text-yellow-300 transition-colors whitespace-nowrap"
            >
              Gizlilik Politikası
            </a>
            <a
              href="/hizmet-sartlari"
              onClick={createSpaLinkHandler('/hizmet-sartlari')}
              className="hover:text-yellow-300 transition-colors whitespace-nowrap"
            >
              Hizmet Şartları
            </a>
            <a
              href="/iletisim"
              onClick={createSpaLinkHandler('/iletisim')}
              className="hover:text-yellow-300 transition-colors whitespace-nowrap"
            >
              İletişim
            </a>
          </nav>

          <button
            onClick={async () => {
              playMp3('/op.mp3');
              setCountersData(loadCounters());
              setShowCountersModal(true);
              const freshTotal = await refreshWorldwideVisitorCount();
              if (freshTotal) {
                setCountersData(loadCounters());
              }
            }}
            className="group px-2 py-1 rounded-lg bg-slate-900/60 hover:bg-slate-800 text-slate-500 hover:text-amber-400 border border-slate-800/80 hover:border-amber-400/30 transition-all cursor-pointer flex items-center gap-1.5 opacity-70 hover:opacity-100 shrink-0 shadow-sm"
            title="Dünya Geneli Canlı Ziyaretçi & Sınıf Sayaç Paneli"
            aria-label="Sayaç Paneli"
          >
            <Globe size={13} className="text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span className="text-[10px] font-mono font-bold tracking-tight text-slate-300 group-hover:text-amber-300 tabular-nums">
              {countersData.visits.total.toLocaleString('tr-TR')}
            </span>
          </button>
        </footer>
      )}

      {/* GAME OVER / VICTORY OVERLAY */}
      {gameState === 'gameover' && gameResult && (
        <div 
          className="fixed inset-0 h-[100dvh] w-full z-50 flex flex-col items-center justify-center text-white text-center overflow-hidden select-none px-2 sm:px-4 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('/assets/aistudio/Nes_eli_Go_kyu_zu__Eg_itim_Adalar__0557e8e4.png')` }}
        >
          {/* INNER CONTAINER - PERFECTLY POSITIONED INSIDE THE CREAM PARCHMENT AREA */}
          <div className="relative z-10 w-full max-w-3xl flex flex-col items-center justify-center my-auto">
            {/* MULTI-PLAYER AWARD SECTION (CENTERED IN CREAM AREA OVER DERE3.JPEG) */}
            {playerCountMode >= 2 ? (
              <GameCelebrationStage
                isVictory={true}
                celebrationKey={`mp-${currentTopic}-${duelWinnerIndex}-${players.map(p => p.score).join('-')}`}
                className="max-w-[560px] sm:max-w-[660px] md:max-w-[720px] justify-center select-none px-2 py-1"
              >
                {/* 1. TOP HEADER SECTION: BANNER & WINNER ANNOUNCEMENT (INSIDE CREAM REGION) */}
                <div className="relative z-10 flex flex-col items-center shrink-0 w-full mb-1 sm:mb-2">
                  <div className="relative w-full max-w-[360px] xs:max-w-[440px] sm:max-w-[520px] rounded-2xl bg-gradient-to-r from-[#121c2e] via-[#1b2b48] to-[#121c2e] border-2 border-amber-400/90 shadow-[0_0_20px_rgba(245,158,11,0.35)] border-l-4 border-l-amber-400 flex items-center justify-center px-4 py-2">
                    {/* CHAMPION BANNER BACKGROUND SHIMMER */}
                    <div 
                      className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-yellow-400/20 to-amber-500/10 pointer-events-none rounded-2xl"
                    />
                    <div className="relative z-10 flex flex-col items-center justify-center">
                      <h2 className="text-[13px] xs:text-[15px] sm:text-lg md:text-xl font-black text-amber-200 uppercase tracking-wider drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] leading-tight">
                        🏆 {playerCountMode === 3 ? '3 OYUNCU KAPIŞMA ŞAMPİYONU' : '2 OYUNCU KAPIŞMA ŞAMPİYONU'}
                      </h2>
                      <p className="text-[11px] xs:text-[12.5px] sm:text-sm md:text-base font-black text-yellow-300 uppercase tracking-wide drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] leading-tight mt-0.5">
                        {playerCountMode === 3 ? (
                          duelWinnerIndex === 0
                            ? '1. GRUP (KAPLUMBAĞA) KAZANDI! 🥇'
                            : duelWinnerIndex === 1
                            ? '2. GRUP (EJDERHA) KAZANDI! 🥇'
                            : '3. GRUP (SAVAŞÇI) KAZANDI! 🥇'
                        ) : (
                          duelWinnerIndex === 0
                            ? '1. GRUP (KAPLUMBAĞA) KAZANDI! 🥇'
                            : '2. GRUP (EJDERHA) KAZANDI! 🥇'
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. MIDDLE SECTION: 3-IMAGE PODIUM CEREMONY (CENTERED) */}
                <div className="relative z-10 w-full flex items-end justify-center py-1">
                  <div className="w-full flex items-end justify-center gap-2 xs:gap-3 sm:gap-5 px-1">
                    {(() => {
                      const groupCount = playerCountMode === 2 ? 2 : 3;
                      const activeIndices = groupCount === 2 ? [0, 1] : [0, 1, 2];
                      const rankedGroupIndices = [...activeIndices].sort((a, b) => {
                        if (a === duelWinnerIndex) return -1;
                        if (b === duelWinnerIndex) return 1;
                        const scoreA = players[a]?.score || 0;
                        const scoreB = players[b]?.score || 0;
                        if (scoreB !== scoreA) return scoreB - scoreA;
                        return a - b;
                      });
                      const groupRanks: Record<number, number> = {};
                      rankedGroupIndices.forEach((gIdx, rankIdx) => {
                        groupRanks[gIdx] = rankIdx + 1;
                      });

                      const groupDefs = [
                        { pIdx: 0, name: "1. GRUP", img: "/kap.webp", label: "KAPLUMBAĞA", headerColor: "bg-blue-600 border-blue-300" },
                        { pIdx: 1, name: "2. GRUP", img: "/ejd.webp", label: "EJDERHA", headerColor: "bg-rose-600 border-rose-300" },
                        { pIdx: 2, name: "3. GRUP", img: "/balta.webp", label: "SAVAŞÇI", headerColor: "bg-emerald-600 border-emerald-300" }
                      ].slice(0, groupCount);

                      return groupDefs.map((group) => {
                        const p = players[group.pIdx] || { score: 0 };
                        const rank = groupRanks[group.pIdx] || 1;
                        const isWinner = rank === 1;
                        return (
                          <div
                            key={group.pIdx}
                            className={`flex-1 max-w-[85px] xs:max-w-[105px] sm:max-w-[130px] flex flex-col items-center justify-end transition-all duration-500 ${
                              isWinner ? '-translate-y-1.5 sm:-translate-y-2.5 z-20' : 'translate-y-0 z-10 opacity-95'
                            }`}
                          >
                            {/* SCORE BADGE DIRECTLY ABOVE IMAGE */}
                            <div className="mb-0.5 flex flex-col items-center shrink-0">
                              {isWinner && (
                                <span className="text-xs xs:text-sm sm:text-lg filter drop-shadow-md mb-0.5">👑</span>
                              )}
                              <div
                                className={`px-1.5 xs:px-2 sm:px-2.5 py-0.5 rounded-full font-black text-[7.5px] xs:text-[8.5px] sm:text-[11px] tracking-wider shadow-lg border uppercase whitespace-nowrap ${
                                  isWinner
                                    ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 border-white ring-2 ring-yellow-300/80 drop-shadow-[0_2px_8px_rgba(251,191,36,0.9)]'
                                    : 'bg-slate-900/90 text-amber-300 border-amber-400/50 shadow-md'
                                }`}
                              >
                                {p.score} PUAN
                              </div>
                            </div>

                            {/* CHARACTER IMAGE */}
                            <div className={`relative flex items-center justify-center ${isWinner ? 'scale-105 sm:scale-115' : 'scale-90 sm:scale-95'} transition-transform`}>
                              {isWinner && (
                                <div className="absolute inset-0 bg-yellow-400/20 rounded-full pointer-events-none" />
                              )}
                              <img
                                src={group.img}
                                alt={group.name}
                                className={`w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain filter select-none pointer-events-none transition-all ${
                                  isWinner
                                    ? 'drop-shadow-[0_0_16px_rgba(251,191,36,0.95)] brightness-110'
                                    : 'drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]'
                                }`}
                              />
                            </div>

                            {/* GROUP NAME BADGE */}
                            <div
                              className={`mt-0.5 px-1.5 xs:px-2 py-0.5 rounded text-[7.5px] xs:text-[8.5px] sm:text-[11px] font-black uppercase text-white tracking-wider shadow-md border whitespace-nowrap ${
                                isWinner ? 'bg-amber-500 border-yellow-200 text-slate-950 shadow-yellow-500/50' : `${group.headerColor} text-white`
                              }`}
                            >
                              {isWinner ? `🥇 ${group.name}` : rank === 2 ? `🥈 ${group.name}` : `🥉 ${group.name}`}
                            </div>

                            {/* PODIUM PEDESTAL / KÜRSÜ STAND */}
                            <div
                              className={`w-full mt-0.5 rounded-t-lg flex flex-col items-center justify-center border-t-2 border-x-2 shadow-2xl ${
                                isWinner
                                  ? 'h-6 xs:h-7 sm:h-9 bg-gradient-to-b from-amber-400 via-yellow-400 to-amber-600 border-yellow-200 text-slate-950 font-black'
                                  : 'h-3.5 xs:h-4 sm:h-6 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-950 border-slate-500 text-slate-300 font-bold'
                              }`}
                            >
                              <span className={`text-[7.5px] xs:text-[8.5px] sm:text-[11px] font-black drop-shadow-sm ${isWinner ? 'text-slate-950' : 'text-slate-300'}`}>
                                {isWinner ? '1. ŞAMPİYON' : `${rank}. SIRA`}
                              </span>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>

                {/* MULTIPLAYER ACHIEVEMENT BADGES (ONE-SHOT MOTION) */}
                {(() => {
                  const activeScores = players
                    .slice(0, playerCountMode === 2 ? 2 : 3)
                    .map(p => p?.score || 0)
                    .sort((a, b) => b - a);
                  const mpBadges = evaluateGameResultBadges({
                    isMultiplayer: true,
                    score: activeScores[0] || 0,
                    winnerScore: activeScores[0] || 0,
                    runnerUpScore: activeScores[1] || 0,
                  });
                  return (
                    <GameVictoryBadges
                      badges={mpBadges}
                      celebrationKey={`mp-badges-${currentTopic}-${duelWinnerIndex}-${activeScores.join('-')}`}
                      compact
                    />
                  );
                })()}

                {/* 3. ACTION BUTTONS (INSIDE CREAM REGION, DIRECTLY UNDER PODIUM STANDS) */}
                <div className="relative z-50 shrink-0 flex items-center justify-center gap-3 sm:gap-5 w-full max-w-sm mt-2.5 sm:mt-3.5">
                  {/* PREV ACTIVITY ICON BUTTON (geri.png) */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      handlePrevActivity();
                    }}
                    title="Önceki Etkinliğe Geç (Sırayla)"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/geri.webp" 
                      alt="Önceki Etkinlik" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>

                  {/* REPLAY ICON BUTTON (tekrar.png) */}
                  <button
                    onClick={() => selectTopicAndStart(currentTopic)}
                    title="Yeniden Oyna"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/tekrar.webp" 
                      alt="Yeniden Oyna" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>

                  {/* REPLAY VICTORY VIDEO BUTTON (IF ANY GROUP WON IN MULTIPLAYER) */}
                  {duelWinnerIndex !== null && (
                    <button
                      onClick={() => setShowPodiumVideoModal(true)}
                      title="Şampiyonluk Videosunu İzle"
                      className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0 bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-600 hover:brightness-110 rounded-2xl border-2 border-yellow-200 shadow-xl"
                    >
                      <span className="text-xl sm:text-2xl filter drop-shadow">🎬</span>
                    </button>
                  )}

                  {/* MENU ICON BUTTON (menu.png) */}
                  <button
                    onClick={() => {
                      setGameState('welcome');
                      setSelectedCategoryId(getCategoryIdForTopic(currentTopic));
                    }}
                    title="Konu Menüsüne Dön"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/menu.webp" 
                      alt="Konu Menüsü" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>

                  {/* NEXT ACTIVITY ICON BUTTON (ileri.png) */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      handleNextActivity();
                    }}
                    title="Sonraki Etkinliğe Geç (Sırayla)"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/ileri.webp" 
                      alt="Sonraki Etkinlik" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>
                </div>
              </GameCelebrationStage>
            ) : (
              /* SINGLE PLAYER WIN / LOSS SECTION */
              <GameCelebrationStage
                isVictory={gameResult.reason === 'puan'}
                celebrationKey={`sp-${currentTopic}-${gameResult.reason}-${gameResult.score}-${gameResult.livesLeft}`}
                className="max-w-lg justify-center select-none px-2 py-1"
              >
                {/* 1. TOP HEADER SECTION */}
                <div className="relative flex flex-col items-center shrink-0 w-full z-10 mb-1">
                  {gameResult.reason === 'puan' ? (
                    <div className="flex flex-col items-center w-full">
                      <GlossyCompleteCard
                        title={gameResult.livesLeft === 3 ? "MÜKEMMEL BAŞARI!" : "TEBRİKLER!"}
                        subtitle={gameResult.livesLeft === 3 ? "🔥 Can Kaybetmeden Tamamladın!" : "10 Puana Ulaşarak Zafer Kazandın!"}
                        starsCount={gameResult.livesLeft === 3 ? 3 : gameResult.livesLeft >= 2 ? 2 : 1}
                      />
                      <div className="relative flex flex-col items-center w-full mt-0.5">
                        <GoldCoinDisplayCard sessionCoins={gameResult.score * 10} totalCoins={totalCoins} compact={true} />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center w-full max-w-sm">
                      {/* STANDARDIZED FRAME FOR GAME OVER HEADER */}
                      <div className="relative w-full rounded-2xl bg-gradient-to-r from-[#121c2e] via-[#1b2b48] to-[#121c2e] border-2 border-rose-500/80 shadow-[0_0_20px_rgba(244,63,94,0.3)] border-l-4 border-l-rose-500 flex items-center justify-center px-4 py-2">
                        <div className="relative z-10 flex items-center justify-center gap-1.5">
                          <span className="text-base sm:text-lg drop-shadow-md">
                            {gameResult.reason === 'sure' ? '⏱️' : '💔🎒'}
                          </span>
                          <h2 className="text-[11px] sm:text-xs md:text-sm font-black text-rose-200 uppercase tracking-wide drop-shadow-md">
                            {gameResult.reason === 'sure' ? 'Süre Doldu! (100 Saniye)' : 'Üzgünüm, Canların Bitti!'}
                          </h2>
                        </div>
                      </div>
                      <div className="mt-1">
                        <GoldCoinDisplayCard sessionCoins={gameResult.score * 10} totalCoins={totalCoins} compact={true} />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. MIDDLE SECTION: VISUAL OR CUSTOM VIDEO */}
                <div className="relative w-full my-auto flex items-center justify-center overflow-visible pointer-events-none z-30 py-1 sm:py-2">
                  {gameResult.reason === 'puan' ? (
                    customWinVideo ? (
                      <div className="h-28 sm:h-36 aspect-[9/16] flex items-center justify-center relative">
                        <ChromaKeyVideo
                          key={customWinVideo}
                          src={customWinVideo}
                          autoPlay={true}
                          loop={true}
                          muted={true}
                          enableChromaKey={true}
                          showControls={false}
                          className="w-full h-full object-contain scale-110 sm:scale-120 relative z-30 pointer-events-none"
                        />
                      </div>
                    ) : (
                      <GameTrophyMotion
                        emoji="🏆"
                        label="Tebrikler!"
                        isVictory={true}
                        celebrationKey={`sp-win-${currentTopic}-${gameResult.score}`}
                      />
                    )
                  ) : (
                    <GameTrophyMotion
                      emoji={gameResult.reason === 'sure' ? '⌛' : '💪'}
                      label={gameResult.reason === 'sure' ? '100 Saniyede 10 Doğruya Ulaşılamadı!' : 'Harika Bir Denemeydi!'}
                      isVictory={false}
                      celebrationKey={`sp-end-${currentTopic}-${gameResult.reason}-${gameResult.score}`}
                    />
                  )}
                </div>

                {/* SINGLE PLAYER ACHIEVEMENT BADGES (ONE-SHOT MOTION) */}
                <GameVictoryBadges
                  badges={evaluateGameResultBadges({
                    isMultiplayer: false,
                    reason: gameResult.reason,
                    score: gameResult.score,
                    livesLeft: gameResult.livesLeft,
                    streak,
                  })}
                  celebrationKey={`sp-badges-${currentTopic}-${gameResult.reason}-${gameResult.score}-${gameResult.livesLeft}`}
                />

                {/* 3. ACTION BUTTONS (INSIDE CREAM REGION) */}
                <div className="relative z-50 shrink-0 flex items-center justify-center gap-3 sm:gap-5 w-full max-w-sm mt-2">
                  {/* PREV ACTIVITY ICON BUTTON (geri.png) */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      handlePrevActivity();
                    }}
                    title="Önceki Etkinliğe Geç (Sırayla)"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/geri.webp" 
                      alt="Önceki Etkinlik" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>

                  {/* REPLAY ICON BUTTON (tekrar.png) */}
                  <button
                    onClick={() => selectTopicAndStart(currentTopic)}
                    title="Yeniden Oyna"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/tekrar.webp" 
                      alt="Yeniden Oyna" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>

                  {/* MENU ICON BUTTON (menu.png) */}
                  <button
                    onClick={() => {
                      setGameState('welcome');
                      setSelectedCategoryId(getCategoryIdForTopic(currentTopic));
                    }}
                    title="Konu Menüsüne Dön"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/menu.webp" 
                      alt="Konu Menüsü" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>

                  {/* NEXT ACTIVITY ICON BUTTON (ileri.png) */}
                  <button
                    onClick={() => {
                      playMp3('/op.mp3');
                      handleNextActivity();
                    }}
                    title="Sonraki Etkinliğe Geç (Sırayla)"
                    className="group relative w-12 h-12 xs:w-14 xs:h-14 sm:w-16 sm:h-16 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] shrink-0"
                  >
                    <img 
                      src="/ileri.webp" 
                      alt="Sonraki Etkinlik" 
                      className="w-full h-full object-contain pointer-events-none" 
                    />
                  </button>
                </div>
              </GameCelebrationStage>
            )}
          </div>
        </div>
      )}

      {/* NEWLY UNLOCKED BADGE / TROPHY TOAST NOTIFICATION */}
      {newlyUnlockedBadge && (
        <BadgeUnlockToastMotion toastKey={`toast-${newlyUnlockedBadge.title}`}>
          <div className={`p-4 rounded-3xl bg-gradient-to-r ${newlyUnlockedBadge.badgeColor} border-4 ${newlyUnlockedBadge.borderColor} shadow-[0_12px_30px_rgba(0,0,0,0.6)] text-white flex items-center gap-3.5`}>
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl shrink-0 shadow-inner overflow-hidden p-1">
              {newlyUnlockedBadge.imageSrc ? (
                <img src={newlyUnlockedBadge.imageSrc} alt={newlyUnlockedBadge.title} className="w-full h-full object-contain drop-shadow-md" />
              ) : (
                newlyUnlockedBadge.icon
              )}
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-yellow-200 drop-shadow-xs flex items-center gap-1">
                <Sparkles size={14} /> YENİ ROZET/KUPA KAZANILDIN!
              </div>
              <div className="text-lg font-black drop-shadow-md leading-tight">{newlyUnlockedBadge.title}</div>
              <div className="text-xs opacity-90 line-clamp-1">{newlyUnlockedBadge.desc}</div>
            </div>
          </div>
        </BadgeUnlockToastMotion>
      )}

      {/* STATS & TROPHY ROOM MODAL */}
      {showStatsModal && (() => {
        const playerLevel = getPlayerLevelInfo(statsData, badgeCounts, unlockedBadges);

        return (
          <ModernStatsView
            statsData={statsData}
            groupStatsData={groupStatsData}
            singleStatsData={singleStatsData}
            topics={topics}
            topicsByGrade={topicsByGrade}
            topic3DIcons={TOPIC_3D_ICONS}
            activeGrade={statsModalGrade || selectedGrade || 2}
            openedTopics={openedTopics}
            unlockedBadges={unlockedBadges}
            badgeCounts={badgeCounts}
            playerLevel={playerLevel}
            streak={streak}
            onSelectTopic={(key) => selectTopicAndStart(key)}
            onResetStats={handleResetAllStats}
            onResetGradeStats={handleResetGradeStats}
            onResetTopicStats={handleResetTopicStats}
            confirmReset={confirmReset}
            setConfirmReset={setConfirmReset}
            students={students}
            onOpenRosterModal={(grade) => {
              const targetGrade = typeof grade === 'number' && [1, 2, 3, 4].includes(grade)
                ? grade
                : (statsModalGrade || selectedGrade || 2);
              setStatsModalGrade(targetGrade);
              setRosterModalGrade(targetGrade);
              setShowStatsModal(false);
              setShowStudentRosterModal(true);
            }}
            onClose={() => {
              setShowStatsModal(false);
              setStatsModalGrade(null);
              setStatsInitialViewMode(undefined);
            }}
            currentUser={currentUser}
            onOpenCloudSync={() => setShowGoogleAuthModal(true)}
            onOpenOdevAkvaryumu={() => {
              setShowStatsModal(false);
              setShowOdevAkvaryumu(true);
            }}
            onManualSyncDown={handleManualSyncDown}
            lastCloudSyncedAt={lastCloudSyncedAt}
            isCloudSyncing={isCloudSyncing}
            initialViewMode={statsInitialViewMode}
            onOpenClassBehavior={(grade) => {
              setShowStatsModal(false);
              setClassBehaviorModalGrade(grade);
              setShowClassBehaviorModal(true);
            }}
          />
        );
      })()}

      {/* SINIF YÖNETİMİ VE DAVRANIŞ PUANLAMA EKRANI (1., 2., 3., 4. SINIF) */}
      {showClassBehaviorModal && (
        <ClassBehaviorModal
          isOpen={showClassBehaviorModal}
          onClose={() => {
            setShowClassBehaviorModal(false);
            setClassBehaviorModalGrade(null);
          }}
          initialGrade={classBehaviorModalGrade}
          students={students}
          onStudentsUpdated={(updated) => {
            setStudents(updated);
            saveStudents(updated, currentUser?.uid);
            if (currentUser?.uid) {
              triggerImmediateCloudSync(updated, countersData, selectedStudentIds, false);
            }
          }}
          currentUser={currentUser}
          playMp3={playMp3}
          onOpenStatsWithClassPoints={(grade) => {
            setShowClassBehaviorModal(false);
            setStatsModalGrade(grade);
            setStatsInitialViewMode('sinif_puanlari');
            setShowStatsModal(true);
          }}
        />
      )}

      {/* ÖĞRENCİ LİSTESİ VE İSTATİSTİKLERİ MODAL (DIŞARIDAN LİSTE EKLEME & AVATAR DEĞİŞTİRME) */}
      <StudentRosterModal
        isOpen={showStudentRosterModal}
        onClose={() => {
          setShowStudentRosterModal(false);
          setRosterModalGrade(null);
        }}
        onBackToStats={(grade) => {
          const targetGrade = typeof grade === 'number' && [1, 2, 3, 4].includes(grade)
            ? grade
            : (rosterModalGrade || statsModalGrade || selectedGrade || 2);
          setStatsModalGrade(targetGrade);
          setRosterModalGrade(targetGrade);
          setShowStudentRosterModal(false);
          setShowStatsModal(true);
        }}
        students={students}
        onStudentsUpdated={(updated) => {
          setStudents(updated);
          saveStudents(updated, currentUser?.uid);
          if (currentUser?.uid) {
            triggerImmediateCloudSync(updated, countersData, selectedStudentIds, false);
          }
        }}
        currentGrade={rosterModalGrade || statsModalGrade || activeGradeNumber}
        playMp3={playMp3}
        currentUser={currentUser}
        onOpenCloudSync={() => setShowGoogleAuthModal(true)}
        onRecoverStudents={handleManualRecovery}
        onResetGameStats={handleResetGameStatsFromRoster}
      />

      {/* SINIF & ZİYARETÇİ SAYAÇLARI MODAL (YÖNETİCİ & ÖĞRETMEN) */}
      <ClassCountersModal
        isOpen={showCountersModal}
        onClose={() => setShowCountersModal(false)}
        countersData={countersData}
        onCountersUpdated={(newData) => setCountersData(newData)}
        onResetStats={() => {
          setStatsData({});
          setGroupStatsData(DEFAULT_GROUP_STATS);
          try {
            localStorage.removeItem('mathGameStats_v1');
            localStorage.removeItem('mathGameGroupStats_v1');
            localStorage.removeItem('mathGameStats');
          } catch {}
        }}
        playMp3={playMp3}
        currentUser={currentUser}
        onOpenCloudSync={() => setShowGoogleAuthModal(true)}
      />

      {/* GOOGLE GİRİŞ VE BULUT SENKRONİZASYONU MODALI */}
      <GoogleAuthSyncModal
        isOpen={showGoogleAuthModal}
        onClose={() => setShowGoogleAuthModal(false)}
        currentUser={currentUser}
        onSignIn={async () => {
          await signInWithGoogle();
        }}
        onSignOut={async () => {
          await signOutUser();
          setCurrentUser(null);
          setActiveStoreUser(null, null);
          setActiveStoreHomeworkUser(null, null);
          setActiveCounterEmail(null);
          const guestStudents = loadStudents(null, null);
          setStudents(guestStudents);
          setSelectedStudentIds([null, null, null]);
          setLastCloudSyncedAt(null);
        }}
        students={students}
        countersData={countersData}
        lastSyncedAt={lastCloudSyncedAt}
        isSyncing={isCloudSyncing}
        onManualSyncUp={handleManualSyncUp}
        onManualSyncDown={handleManualSyncDown}
        onRecoverStudents={handleManualRecovery}
        playMp3={playMp3}
        syncMode={cloudSyncMode}
        onSyncModeChange={handleUpdateSyncMode}
        onStudentsUpdated={(updated) => setStudents(updated)}
        onCountersUpdated={(updated) => setCountersData(updated)}
        selectedStudentIds={selectedStudentIds}
      />

      {/* 3D GEOMETRY INTERACTIVE LAB MODAL */}
      {show3DLab && (
        <Geometry3DLab
          onClose={() => {
            setShow3DLab(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          onQuestionAnswered={(isCorrect) => {
            handleUniversalActivityAnswer('other_3d_lab', isCorrect, 0, 'otherGames');
          }}
          playMp3={playMp3}
          students={students}
          currentGrade={activeGradeNumber}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || activeGradeNumber);
            setShowStudentRosterModal(true);
          }}
        />
      )}

      {/* GEOBOARD ACTIVITY MODAL */}
      {showGeoboard && (
        <GeoboardActivity
          grade={selectedGrade === 1 ? 1 : 2}
          onClose={() => {
            setShowGeoboard(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          playMp3={playMp3}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || activeGradeNumber);
            setShowStudentRosterModal(true);
          }}
        />
      )}

      {/* GEOMETRIC NETS (AÇILIM) ACTIVITY MODAL */}
      {showGeometricNets && (
        <GeometricNetsActivity
          onClose={() => {
            setShowGeometricNets(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          onQuestionAnswered={(isCorrect) => {
            handleUniversalActivityAnswer('cisimler_acilimi', isCorrect, 0, 'otherGames');
          }}
          playMp3={playMp3}
          students={students}
          currentGrade={activeGradeNumber}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || activeGradeNumber);
            setShowStudentRosterModal(true);
          }}
        />
      )}

      {/* DİĞER OYUNLAR ANA SEÇİM HUB MODAL */}
      {showOtherGamesModal && !showXOXGame && !showAynisiniBul && !showOnuBul && !showYirmiyiBul && !showRitmikBalon && !showCarpimBalon && !showKuralliCumle && !showSozlukSirala && !showKelimeSirala && !showHeceMakasi && !showYazimDedektifi && !showGeometrikSekilleriBul && !showDedektif5N1K && !showSatirSonuHece && !showNoktalamaAvcisi && !showHarfCorbasi && !showGeriDonusum && !activeYerliGame && !showSaglikliTabak && !showIstekIhtiyac && !showMevsimGardirobu && !showAdresimiBiliyorum && !showAblukaGame && !showKureGame && !showPentago && !showQBitz && !showDortluSira && !showTrafiktenCikis && !showHafizaMelodisi && !showHanoiKulesi && !showFarkliOlaniBul && !showSudokuGame && !showGorselliSudoku && !showSchoolLifeGame && !showSiviTahminAkvaryum && !showSaatZaman && !showMarketKasasi && !showKesirDuvariPizza && !showEsSesli && !showDengeTerazisi && !showKodlamaMutfagi && !wordGameType && !show3DLab && !showGeoboard && !showGeometricNets && (
        <OtherGamesHub
          onClose={() => {
            setShowOtherGamesModal(false);
            setOpenedFromOtherGamesModal(false);
          }}
          onGoHome={handleGoHome}
          onOpenSozlukSirala={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_sozluk_sirala'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenKelimeSirala={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_kelime_sirala'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenHeceMakasi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_hece_makasi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenYazimDedektifi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_yazim_dedektifi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenAynisiniBul={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_aynisini_bul'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenOnuBul={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_onu_bul'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenYirmiyiBul={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_yirmiyi_bul'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenXOX={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_xox'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenZitAnlam={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_zit_anlam'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenEsAnlam={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_es_anlam'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpen3DLab={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_3d_lab'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenGeoboard={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_geoboard'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenGeometricNets={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_cisimler_acilimi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenKuralliCumle={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_kuralli_cumle'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenGeometrikSekilleriBul={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_geometrik_sekilleri_bul'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenDedektif5N1K={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_dedektif_5n1k'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenSatirSonuHece={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_satir_sonu_hece'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenNoktalamaAvcisi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_noktalama_avcisi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenHarfCorbasi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_harf_corbasi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenGeriDonusum={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_geri_donusum'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenSaglikliTabak={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_saglikli_tabak'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenIstekIhtiyac={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_istek_ihtiyac'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenMevsimGardirobu={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_mevsim_gardirobu'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenAbluka={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_abluka'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenKure={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_kure'); if (i !== -1) switchToOtherGameByIndex(i); else setShowKureGame(true); }}
          onOpenDortluSira={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_dortlu_sira'); if (i !== -1) switchToOtherGameByIndex(i); else setShowDortluSira(true); }}
          onOpenTrafiktenCikis={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_trafikten_cikis'); if (i !== -1) switchToOtherGameByIndex(i); else setShowTrafiktenCikis(true); }}
          onOpenHafizaMelodisi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_hafiza_melodisi'); if (i !== -1) switchToOtherGameByIndex(i); else setShowHafizaMelodisi(true); }}
          onOpenHanoiKulesi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_hanoi_kulesi'); if (i !== -1) switchToOtherGameByIndex(i); else setShowHanoiKulesi(true); }}
          onOpenFarkliOlaniBul={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_farkli_olani_bul'); if (i !== -1) switchToOtherGameByIndex(i); else setShowFarkliOlaniBul(true); }}
          onOpenGorselliSudoku={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_gorselli_sudoku'); if (i !== -1) switchToOtherGameByIndex(i); else setShowGorselliSudoku(true); }}
          onOpenSudoku={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_sudoku'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenSiviTahminAkvaryum={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_sivi_tahmin_akvaryum'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenSaatZaman={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_saat_zaman'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenMarketKasasi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_market_kasasi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenKesirDuvariPizza={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_kesir_duvari_pizza'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenEsSesli={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_es_sesli'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenDengeTerazisi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_denge_terazisi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenKodlamaMutfagi={() => { const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.id === 'other_kodlama_mutfagi'); if (i !== -1) switchToOtherGameByIndex(i); }}
          onOpenRitmikBalon={(step, mode) => {
            setRitmikBalonPlayerMode(mode ?? 2);
            setRitmikBalonStep(step || 3);
            setShowRitmikBalon(true);
            setShowOtherGamesModal(false);
            setOpenedFromOtherGamesModal(true);
          }}
          onOpenCarpimBalon={(step) => {
            setCarpimBalonStep(step || 2);
            setShowCarpimBalon(true);
            setShowOtherGamesModal(false);
            setOpenedFromOtherGamesModal(true);
          }}
          onOpenYerliGame={(gameId) => {
            const i = OTHER_GAMES_HUB_LIST.findIndex(g => g.type === gameId);
            if (i !== -1) {
              switchToOtherGameByIndex(i);
            } else {
              setOpenedFromOtherGamesModal(true);
              setShowOtherGamesModal(false);
              setActiveYerliGame(gameId);
            }
          }}
          playMp3={playMp3}
        />
      )}

      {/* KURALLI CÜMLE OLUŞTUR ETKİNLİĞİ */}
      {showKuralliCumle && (
        <KuralliCumleActivity
          onClose={() => {
            setShowKuralliCumle(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          initialGrade={selectedGrade || 1}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 1);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('turkce_kuralli_cumle', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* KELİMELERİN HECE SAYISINI BELİRLEME ETKİNLİĞİ */}
      {showHeceSayisi && (
        <HeceSayisiActivity
          onClose={() => {
            setShowHeceSayisi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          soundEnabled={soundEnabled}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('turkce_hece_sayisi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* SÖZLÜK SIRALAMA OYUNU (ALFABE PORTALI - 1, 2 & 3 KİŞİLİK) */}
      {showSozlukSirala && (
        <SozlukSiralaGame
          onClose={() => {
            setShowSozlukSirala(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          initialGradeGroup={selectedGrade && selectedGrade >= 3 ? '3-4' : '1-2'}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('turkce_sozluk_sirala', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* KELİME SIRALAMA OYUNU (SÖZLÜK SIRASI - 1, 2 & 3 KİŞİLİK) */}
      {showKelimeSirala && (
        <KelimeSiralaGame
          onClose={() => {
            setShowKelimeSirala(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          initialGradeGroup={selectedGrade && selectedGrade >= 3 ? '3-4' : '1-2'}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('turkce_kelime_sirala', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* HECE MAKASI OYUNU (Hecelere Ayırma & Kesme - 1, 2 & 3 KİŞİLİK) */}
      {showHeceMakasi && (
        <HeceMakasiGame
          onClose={() => {
            setShowHeceMakasi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          initialGradeGroup="1-2"
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('turkce_hece_makasi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* YAZIM YANLIŞI DEDEKTİFİ (1, 2 & 3 KİŞİLİK) */}
      {showYazimDedektifi && (
        <YazimDedektifiGame
          onClose={() => {
            setShowYazimDedektifi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('turkce_yazim_dedektifi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* GEOMETRİK CİSİMLERİ BUL (GÜNLÜK HAYATTAN ÖRNEKLER - 1, 2, 3 KİŞİLİK) */}
      {showGeometrikSekilleriBul && (
        <GeometrikSekilleriBulActivity
          onClose={() => {
            setShowGeometrikSekilleriBul(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          soundEnabled={soundEnabled}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('geometrik_sekilleri_bul', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* 5N 1K DEDEKTİFİ (1, 2, 3 KİŞİLİK) */}
      {showDedektif5N1K && (
        <Dedektif5N1KGame
          onClose={() => {
            setShowDedektif5N1K(false);
            setShowOnlukBirlik(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('dedektif_5n1k', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* ONLUK - BİRLİK (SÜRÜKLE BIRAK) */}
      {showOnlukBirlik && (
        <OnlukBirlikGame
          onClose={() => {
            setShowOnlukBirlik(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('onluk_birlik', isCorrect, pIdx, 'grade2');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* SAYI BASKETİ (İKİLİ YARIŞ / 2. SINIF SAYILAR VE NİCELİKLER) */}
      {showOnlukYuvarlamaOyunu && (
        <EnYakinOnlugaYuvarlamaGame
          onClose={() => {
            setShowOnlukYuvarlamaOyunu(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          soundEnabled={soundEnabled}
          topicKey={onlukYuvarlamaKey}
          grade={selectedGrade || getRoundingGameConfig(onlukYuvarlamaKey).grade}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(g) => {
            setRosterModalGrade(g || selectedGrade || getRoundingGameConfig(onlukYuvarlamaKey).grade);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            const rc = getRoundingGameConfig(onlukYuvarlamaKey);
            handleUniversalActivityAnswer(rc.statsTopic, isCorrect, pIdx, rc.categoryKey);
          }}
          playerCountMode={playerCountMode}
        />
      )}

      {showSayiBasketi && (
        <SayiBasketiGame
          onClose={() => {
            setShowSayiBasketi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          soundEnabled={soundEnabled}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          grade={selectedGrade || 2}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('sayi_basketi', isCorrect, pIdx, 'grade2');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* KONU ANLATIM VİDEOSU (2. SINIF TÜRKÇE - NOKTALAMA İŞARETLERİ, KARAR ALMA SÜRECİ & SAĞLIKLI ALIŞKANLIKLAR) */}
      {showLessonVideo && (() => {
        const cur = ALL_ACTIVITIES_LIST[currentActivityIndex];
        const lv =
          (cur && cur.type === 'lesson_video'
            ? cur
            : ALL_ACTIVITIES_LIST.find(a => a.type === 'lesson_video' && a.id === 'g2_turkce_saglikli_aliskanliklar_video') ||
              ALL_ACTIVITIES_LIST.find(a => a.type === 'lesson_video' && a.id === 'g2_turkce_karar_alma_video') ||
              ALL_ACTIVITIES_LIST.find(a => a.type === 'lesson_video')) || null;
        if (!lv || !lv.videoSrc) return null;
        return (
          <LessonVideoPlayer
            title={lv.title}
            videoSrc={lv.videoSrc}
            soundEnabled={soundEnabled}
            onClose={() => setShowLessonVideo(false)}
            onGoHome={handleGoHome}
            onPrevActivity={handlePrevActivity}
            onNextActivity={handleNextActivity}
            playMp3={playMp3}
            students={students}
            currentGrade={activeGradeNumber}
            selectedStudentIds={selectedStudentIds}
            onSelectStudentForPlayer={(pIdx, id) => {
              setSelectedStudentIds(prev => {
                const updated = [...prev];
                updated[pIdx] = id;
                return updated;
              });
              if (id) playMp3?.('/ding.mp3');
            }}
            onOpenRosterModal={(grade) => {
              setRosterModalGrade(grade || activeGradeNumber);
              setShowStudentRosterModal(true);
            }}
          />
        );
      })()}

      {/* SATIR SONU HECE AYIRMA (1, 2, 3 KİŞİLİK) */}
      {showSatirSonuHece && (
        <SatirSonuHeceGame
          onClose={() => {
            setShowSatirSonuHece(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('satir_sonu_hece', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* NOKTALAMA İŞARETİ AVCISI (1, 2, 3 KİŞİLİK) */}
      {showNoktalamaAvcisi && (
        <NoktalamaAvcisiGame
          onClose={() => {
            setShowNoktalamaAvcisi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('noktalama_avcisi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* NOKTALAMA İŞARETLERİ SÜRÜKLE BIRAK (2. SINIF TÜRKÇE) */}
      {showNoktalamaSurukle && (
        <NoktalamaSurukleBirakGame
          onClose={() => setShowNoktalamaSurukle(false)}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('noktalama_surukle', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* HARF ÇORBASI / ANAGRAM (1, 2, 3 KİŞİLİK) */}
      {showHarfCorbasi && (
        <HarfCorbasiGame
          onClose={() => {
            setShowHarfCorbasi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('harf_corbasi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* GERİ DÖNÜŞÜM KAHRAMANI (DOĞADA HAYAT - 1, 2, 3 KİŞİLİK) */}
      {showGeriDonusum && (
        <GeriDonusumGame
          onClose={() => {
            setShowGeriDonusum(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('geri_donusum', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* YERLİ MALI HAFTASI & MİLLİ SAVUNMA / TEKNOLOJİ OYUNLARI (5 OYUN, 1-3 KİŞİLİK) */}
      {activeYerliGame && (
        <YerliSavunmaGames
          activeGame={activeYerliGame}
          initialGrade={selectedGrade || 2}
          onClose={() => {
            setActiveYerliGame(null);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer(activeYerliGame, isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* 10 YENİ İLKOKUL İNTERAKTİF ETKİNLİK ATÖLYESİ */}
      {activeNewActivity && (
        <NewActivityRenderer
          activeId={activeNewActivity}
          grade={selectedGrade || NEW_ACTIVITIES_META[activeNewActivity].grades[0] || 2}
          onClose={() => {
            setActiveNewActivity(null);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRoster={() => {
            setRosterModalGrade(selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onAnswerRecorded={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer(activeNewActivity, isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* TRAFİK İŞARET LEVHALARI (2. SINIF HAYAT BİLGİSİ — 30 SORU SÜRÜKLE-BIRAK) */}
      {showTrafikLevhalari && (
        <TrafikLevhalariGame
          onClose={() => {
            setShowTrafikLevhalari(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRoster={() => {
            setRosterModalGrade(selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onAnswerRecorded={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('trafik_levhalari', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* GÜVENLİ İNTERNET DÜNYASI (9. HAFTA PDF - 1, 2, 3 KİŞİLİK) */}
      {showGuvenliInternet && (
        <GuvenliInternetGame
          onClose={() => {
            setShowGuvenliInternet(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('guvenli_internet', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* SAĞLIKLI BÜYÜME VE ALIŞKANLIKLAR (8. HAFTA PDF - 1, 2, 3 KİŞİLİK) */}
      {showSaglikliBuyume && (
        <SaglikliBuyumeGame
          onClose={() => {
            setShowSaglikliBuyume(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('saglikli_buyume', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* SAĞLIKLI TABAK ŞEFİ (1, 2, 3 KİŞİLİK) */}
      {showSaglikliTabak && (
        <SaglikliTabakGame
          onClose={() => {
            setShowSaglikliTabak(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('saglikli_tabak', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* İSTEK Mİ, İHTİYAÇ MI? (1, 2, 3 KİŞİLİK) */}
      {showIstekIhtiyac && (
        <IstekIhtiyacGame
          onClose={() => {
            setShowIstekIhtiyac(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('istek_ihtiyac', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* MEVSİM GARDIROBU (1, 2, 3 KİŞİLİK) */}
      {showMevsimGardirobu && (
        <MevsimGardirobuGame
          onClose={() => {
            setShowMevsimGardirobu(false);
            setShowAdresimiBiliyorum(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('mevsim_gardirobu', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* ADRESİMİ BİLİYORUM (SÜRÜKLE BIRAK - 2. SINIF HAYAT BİLGİSİ) */}
      {showAdresimiBiliyorum && (
        <AdresimiBiliyorumGame
          onClose={() => {
            setShowAdresimiBiliyorum(false);
            setShowAdresimiBiliyorum(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) playMp3?.('/ding.mp3');
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('adresimi_biliyorum', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* ABLUKA ZEKA VE STRATEJİ OYUNU (1 VE 2 KİŞİLİK / AKILLI TAHTA) */}
      {showAblukaGame && (
        <AblukaGame
          onClose={() => {
            setShowAblukaGame(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* PENTAGO (5'Lİ SIRA & DÖNEN BLOKLAR) */}
      {showPentago && (
        <PentagoGame
          onClose={() => {
            setShowPentago(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          currentGrade={selectedGrade || 2}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* Q-BITZ (2 KİŞİLİK GÖRSEL KÜP & DESEN YARIŞI) */}
      {showQBitz && (
        <QBitzGame
          onClose={() => {
            setShowQBitz(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* DÖRTLÜ SIRA (CONNECT 4) */}
      {showDortluSira && (
        <DortluSiraGame
          onClose={() => {
            setShowDortluSira(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          currentGrade={selectedGrade || 2}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* TRAFİKTEN ÇIKIŞ (RUSH HOUR / AKILLI OTOPARK) */}
      {showTrafiktenCikis && (
        <TrafiktenCikisGame
          onClose={() => {
            setShowTrafiktenCikis(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          currentGrade={selectedGrade || 2}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* HAFIZA MELODİSİ (SIMON SAYS) */}
      {showHafizaMelodisi && (
        <HafizaMelodisiGame
          onClose={() => {
            setShowHafizaMelodisi(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          currentGrade={selectedGrade || 2}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* HANOİ KULESİ (TOWER OF HANOI) */}
      {showHanoiKulesi && (
        <HanoiKulesiGame
          onClose={() => {
            setShowHanoiKulesi(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          currentGrade={selectedGrade || 2}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* KÜRE ZEKA VE STRATEJİ OYUNU (TAZOF 7x7 / 1 VE 2 KİŞİLİK) */}
      {showKureGame && (
        <KureGame
          onClose={() => {
            setShowKureGame(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* FARKLI OLANI BUL - GÖRSEL DİKKAT OYUNLARI (7 KATEGORİ / 140 SEVİYE / TEK KİŞİ & DÜELLO) */}
      {showFarkliOlaniBul && (
        <FarkliOlaniBulGame
          onClose={() => {
            setShowFarkliOlaniBul(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* SUDOKU ZEKA OYUNU (4x4 & 6x6 / 1 VE 2 KİŞİLİK YARIŞMA / 100S GERİ SAYIM) */}
      {showSudokuGame && (
        <SudokuGame
          onClose={() => {
            setShowSudokuGame(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          currentGrade={selectedGrade || 2}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('sudoku', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* 2 KİŞİLİK GÖRSELLİ SUDOKU ZEKA OYUNU (4x4 & 6x6 / YAN YANA / ŞEKİLLİ DÜELLO) */}
      {showGorselliSudoku && (
        <GorselliSudokuGame
          onClose={() => {
            setShowGorselliSudoku(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          currentGrade={selectedGrade || 2}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('gorselli_sudoku', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* AYNISINI BUL OYUNU MODAL (2 KİŞİLİK DÜELLO) */}
      {showAynisiniBul && (
        <AynisiniBulGame
          onClose={() => {
            setShowAynisiniBul(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('aynisini_bul', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* 10'U BUL OYUNU MODAL (2 KİŞİLİK MATEMATİK DÜELLOSU) */}
      {showOnuBul && (
        <OnuBulGame
          onClose={() => {
            setShowOnuBul(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 1);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('onu_bul', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* 20'Yİ BUL OYUNU MODAL (2 KİŞİLİK MATEMATİK DÜELLOSU) */}
      {showYirmiyiBul && (
        <YirmiyiBulGame
          onClose={() => {
            setShowYirmiyiBul(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('yirmiyi_bul', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* RİTMİK BALON PATLATMA (TEK KİŞİLİK & 2 KİŞİLİK DÜELLO) */}
      {showRitmikBalon && (
        <RitmikBalonPatlatmaGame
          initialStep={ritmikBalonStep}
          initialPlayerMode={ritmikBalonPlayerMode}
          gradeContext={((selectedGrade && selectedGrade >= 1 && selectedGrade <= 4) ? selectedGrade : 2) as 1 | 2 | 3 | 4}
          onPlayerModeChange={setRitmikBalonPlayerMode}
          onStepChange={(step) => {
            setRitmikBalonStep(step);
            const idx = findActivityIndex('ritmik_balon', `ritmik_balon_${step}`, selectedGrade || 2);
            if (idx !== -1) {
              setCurrentActivityIndex(idx);
            }
          }}
          onClose={() => {
            setShowRitmikBalon(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer(`ritmik_balon_${ritmikBalonStep}`, isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* 2 KİŞİLİK ÇARPIM TABLOSU BALON PATLATMA DÜELLOSU (2'den 6'ya) */}
      {showCarpimBalon && (
        <CarpimTablosuBalonGame
          initialStep={carpimBalonStep}
          onStepChange={(step) => {
            setCarpimBalonStep(step);
            const idx = findActivityIndex('carpim_balon', `carpim_balon_${step}`, selectedGrade || 2);
            if (idx !== -1) {
              setCurrentActivityIndex(idx);
            }
          }}
          onClose={() => {
            setShowCarpimBalon(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer(`carpim_balon_${carpimBalonStep}`, isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* İNGİLİZCE OYUNLAR ANA SEÇİM HUB MODAL */}
      {showEnglishGamesModal && !wordGameType && !showSchoolLifeGame && (
        <EnglishGamesHub
          onClose={() => {
            setShowEnglishGamesModal(false);
          }}
          onOpenWordGame={() => {
            const wIdx = findActivityIndex('word_game', undefined, undefined, 'ingilizce');
            if (wIdx !== -1) setCurrentActivityIndex(wIdx);
            setWordGameType('ingilizce');
          }}
          onOpenSchoolLife={() => {
            const sIdx = findActivityIndex('school_life');
            if (sIdx !== -1) setCurrentActivityIndex(sIdx);
            setShowSchoolLifeGame(true);
          }}
          playMp3={playMp3}
        />
      )}

      {/* 7. TEMA: BİLSEM ETKİNLİKLERİ HUB MODAL */}
      {showBilsemHub && !activeBilsemActivityId && (
        <BilsemHub
          onClose={() => setShowBilsemHub(false)}
          onGoHome={handleGoHome}
          selectedGrade={bilsemSelectedGrade}
          onSelectGrade={(g) => setBilsemSelectedGrade(g)}
          difficultyMode={bilsemDifficultyMode}
          onSelectDifficultyMode={(m) => setBilsemDifficultyMode(m)}
          onSelectActivity={(id, grade) => {
            setBilsemSelectedGrade(grade);
            setActiveBilsemActivityId(id);
          }}
          completedIds={completedBilsemIds}
          playMp3={playMp3}
        />
      )}

      {/* 8. TEMA: AKIL VE ZEKA OYUNLARI HUB MODAL */}
      {showAkilZekaHub && !showQBitz && !showPentago && !showDortluSira && !showTrafiktenCikis && !showHafizaMelodisi && !showHanoiKulesi && !showKureGame && !showAblukaGame && !showFarkliOlaniBul && !showSudokuGame && !showGorselliSudoku && !showKodlamaMutfagi && !showAynisiniBul && !showXOXGame && (
        <AkilZekaHub
          onClose={() => {
            setShowAkilZekaHub(false);
            setOpenedFromAkilZekaHub(false);
          }}
          onGoHome={handleGoHome}
          onOpenQBitz={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'qbitz'))}
          onOpenPentago={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'pentago'))}
          onOpenDortluSira={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'dortlu_sira'))}
          onOpenTrafiktenCikis={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'trafikten_cikis'))}
          onOpenHafizaMelodisi={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'hafiza_melodisi'))}
          onOpenHanoiKulesi={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'hanoi_kulesi'))}
          onOpenKure={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'kure'))}
          onOpenAbluka={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'abluka'))}
          onOpenFarkliOlaniBul={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'farkli_olani_bul'))}
          onOpenGorselliSudoku={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'gorselli_sudoku'))}
          onOpenSudoku={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'sudoku'))}
          onOpenKodlamaMutfagi={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'kodlama_mutfagi'))}
          onOpenAynisiniBul={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'aynisini_bul'))}
          onOpenXOX={() => switchToAkilZekaGameByIndex(AKIL_ZEKA_GAMES_LIST.findIndex(g => g.type === 'xox'))}
          playMp3={playMp3}
        />
      )}

      {/* BİLSEM İNTERAKTİF ETKİNLİK MODALI (SINIF SINIF AYRILMIŞ ETKİNLER) */}
      {activeBilsemActivityId && (
        <BilsemGameModal
          key={`${bilsemSelectedGrade}-${activeBilsemActivityId}`}
          activityId={activeBilsemActivityId}
          bilsemGrade={bilsemSelectedGrade}
          difficultyMode={bilsemDifficultyMode}
          onChangeDifficultyMode={(m) => setBilsemDifficultyMode(m)}
          onClose={() => {
            setActiveBilsemActivityId(null);
            setShowBilsemHub(true);
          }}
          onGoHome={handleGoHome}
          onSwitchActivity={(nextId) => {
            setActiveBilsemActivityId(nextId);
          }}
          onCompleted={(doneId, doneGrade) => {
            const key = `${doneGrade}:${doneId}`;
            setCompletedBilsemIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
          }}
          playMp3={playMp3}
          students={students}
          currentGrade={bilsemSelectedGrade}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || bilsemSelectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer(`bilsem_${activeBilsemActivityId}`, isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* 1. SINIF OKUMA YAZMA HUB MODAL (5 HARF GRUBU & 8 İNTERAKTİF ETKİNLİK) */}
      {showOkumaYazmaHub && !activeOkumaYazmaActivityId && (
        <OkumaYazmaHub
          onClose={() => setShowOkumaYazmaHub(false)}
          onGoHome={handleGoHome}
          selectedGroupId={okumaYazmaGroupId}
          onSelectGroup={(gId) => setOkumaYazmaGroupId(gId)}
          focusLetter={okumaYazmaFocusLetter}
          onSelectFocusLetter={(letter) => setOkumaYazmaFocusLetter(letter)}
          onSelectActivity={(actId, gId, letter) => {
            setOkumaYazmaGroupId(gId);
            setOkumaYazmaFocusLetter(letter);
            setActiveOkumaYazmaActivityId(actId);
          }}
          completedIds={completedOkumaYazmaIds}
          playMp3={playMp3}
        />
      )}

      {/* 1. SINIF OKUMA YAZMA İNTERAKTİF ETKİNLİK MODALI */}
      {activeOkumaYazmaActivityId && (
        <OkumaYazmaGameModal
          key={`${okumaYazmaGroupId}-${okumaYazmaFocusLetter || 'all'}-${activeOkumaYazmaActivityId}`}
          activityId={activeOkumaYazmaActivityId}
          groupId={okumaYazmaGroupId}
          focusLetter={okumaYazmaFocusLetter}
          onChangeGroup={(gId) => setOkumaYazmaGroupId(gId)}
          onChangeFocusLetter={(letter) => setOkumaYazmaFocusLetter(letter)}
          onSwitchActivity={(nextId) => setActiveOkumaYazmaActivityId(nextId)}
          onClose={() => {
            setActiveOkumaYazmaActivityId(null);
            setShowOkumaYazmaHub(true);
          }}
          onGoHome={handleGoHome}
          onCompleted={(doneActId, doneGroupId) => {
            const key = `${doneGroupId}:${doneActId}`;
            setCompletedOkumaYazmaIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
          }}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || 1);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer(`okuma_yazma_${activeOkumaYazmaActivityId}`, isCorrect, pIdx, 'grade1');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* SCHOOL LIFE OYUNU MODAL (İNGİLİZCE) */}
      {showSchoolLifeGame && (
        <SchoolLifeGame
          onClose={() => {
            setShowSchoolLifeGame(false);
            setShowEnglishGamesModal(true);
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('school_life', isCorrect, pIdx, 'englishGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
        />
      )}

      {/* STANDART OLMAYAN SIVI ÖLÇME ARAÇLARI - KONU ANLATIMI VİDEO MODAL */}
      {showSiviOlcmeVideoModal && (
        <StandartOlmayanSiviOlcmeVideoModal
          onClose={() => {
            setShowSiviOlcmeVideoModal(false);
          }}
          onStartSiviOlcme={() => {
            setShowSiviOlcmeVideoModal(false);
            selectTopicAndStart('sivi_olcme', 2);
          }}
          onStartSiviTahmin={() => {
            setShowSiviOlcmeVideoModal(false);
            selectTopicAndStart('sivi_tahmin_akvaryum', 2);
          }}
          playMp3={playMp3}
          soundEnabled={soundEnabled}
          students={students}
          currentGrade={activeGradeNumber}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || activeGradeNumber);
            setShowStudentRosterModal(true);
          }}
        />
      )}

      {/* SIVI MİKTARI TAHMİN OYUNU (Akvaryum, Kova & Sürahi - 2 Kişilik Düello) */}
      {showSiviTahminAkvaryum && (
        <SiviMiktariTahminGame
          onClose={() => {
            setShowSiviTahminAkvaryum(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('sivi_tahmin_akvaryum', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* XOX GAME MODAL */}
      {showXOXGame && (
        <XOXGame
          onClose={() => {
            setShowXOXGame(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) playMp3?.('/ding.mp3');
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('xox_matematik', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* ZIT ANLAM, EŞ ANLAM & İNGİLİZCE KELİME OYUNU MODAL */}
      {wordGameType !== null && (
        <WordGameModal
          gameType={wordGameType}
          onClose={() => {
            const isEnglish = wordGameType === 'ingilizce';
            const wasOtherGame = openedFromOtherGamesModal || wordGameType === 'zit_anlam' || wordGameType === 'es_anlam';
            setWordGameType(null);
            if (isEnglish) {
              setShowEnglishGamesModal(true);
            } else if (wasOtherGame) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={() => {
            setWordGameType(null);
            setShowEnglishGamesModal(false);
            setShowOtherGamesModal(false);
            setOpenedFromOtherGamesModal(false);
            setSelectedGrade(null);
            setSelectedCategoryId(null);
            setGameState('welcome');
          }}
          playMp3={playMp3}
          playerCountMode={playerCountMode}
          onSwitchPlayerCountMode={switchPlayerCountMode}
          soundEnabled={soundEnabled}
          students={students}
          selectedStudentId={selectedStudentIds[0] || null}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
            if (id) {
              playMp3?.('/ding.mp3');
            }
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, gType, pIdx = 0) => {
            const cat: GradeCategoryKey = gType === 'ingilizce' ? 'englishGames' : 'otherGames';
            const topicKey = gType === 'zit_anlam' ? 'turkce_zit_anlam' : gType === 'es_anlam' ? 'turkce_es_anlam' : 'ingilizce';
            handleUniversalActivityAnswer(topicKey, isCorrect, pIdx, cat);
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* İNTERAKTİF SAAT & ZAMAN ÖLÇME MODAL */}
      {showSaatZaman && (
        <SaatZamanActivity
          onClose={() => {
            setShowSaatZaman(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          initialMode={saatInitialMode}
          grade={(selectedGrade as 1 | 2 | 3 | 4) || 2}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('saat_zaman', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* BAKKAL & MARKET KASASI (PARALARIMIZ & PARA ÜSTÜ) MODAL */}
      {showMarketKasasi && (
        <MarketKasasiGame
          onClose={() => {
            setShowMarketKasasi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          grade={(selectedGrade as 1 | 2 | 3 | 4) || 2}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('market_kasasi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* KESİR DUVARI & PİZZA DİLİMLEME ATÖLYESİ MODAL */}
      {showKesirDuvariPizza && (
        <KesirDuvariPizzaGame
          onClose={() => {
            setShowKesirDuvariPizza(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          grade={(selectedGrade as 1 | 2 | 3 | 4) || 2}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('kesir_duvari_pizza', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* EŞ SESLİ (SESTEŞ) KELİMELER DEDEKTİFİ MODAL */}
      {showEsSesli && (
        <EsSesliKelimelerGame
          onClose={() => {
            setShowEsSesli(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          grade={(selectedGrade as 1 | 2 | 3 | 4) || 2}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('es_sesli_kelimeler', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* EŞİT KOLLU DENGE TERAZİSİ MODAL */}
      {showDengeTerazisi && (
        <DengeTerazisiGame
          onClose={() => {
            setShowDengeTerazisi(false);
            if (openedFromOtherGamesModal || selectedGrade === null) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          grade={(selectedGrade as 1 | 2 | 3 | 4) || 2}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('denge_terazisi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* KODLAMA & ALGORİTMA MUTFAĞI MODAL */}
      {showKodlamaMutfagi && (
        <KodlamaAlgoritmaMutfagiGame
          onClose={() => {
            setShowKodlamaMutfagi(false);
            if (openedFromAkilZekaHub || selectedGrade === null) {
              setShowAkilZekaHub(true);
            } else if (openedFromOtherGamesModal) {
              setShowOtherGamesModal(true);
            }
          }}
          onGoHome={handleGoHome}
          onPrevActivity={handlePrevActivity}
          onNextActivity={handleNextActivity}
          playMp3={playMp3}
          students={students}
          selectedStudentId={selectedStudentIds[0]}
          selectedStudentIds={selectedStudentIds}
          onSelectStudent={(id) => {
            setSelectedStudentIds(prev => [
              prev[0] === id ? null : id,
              prev[1] || null,
              prev[2] || null
            ]);
          }}
          onSelectStudentForPlayer={(pIdx, id) => {
            setSelectedStudentIds(prev => {
              const updated = [...prev];
              updated[pIdx] = id;
              return updated;
            });
          }}
          onOpenRosterModal={(grade) => {
            setRosterModalGrade(grade || selectedGrade || 2);
            setShowStudentRosterModal(true);
          }}
          onQuestionAnswered={(isCorrect, pIdx = 0) => {
            handleUniversalActivityAnswer('kodlama_mutfagi', isCorrect, pIdx, 'otherGames');
          }}
          onGameCompleted={(winnerIdx, pCount) => {
            handleUniversalGameCompleted(winnerIdx, pCount);
          }}
        />
      )}

      {/* SINIF İÇİ TAHTA ARAÇLARI: RASTGELE ÖĞRENCİ ÇARKI */}
      <RandomStudentWheelModal
        isOpen={showStudentWheel}
        onClose={() => setShowStudentWheel(false)}
        students={students}
        currentGrade={selectedGrade}
        isOtherGames={Boolean(
          showOtherGamesModal ||
          openedFromOtherGamesModal ||
          selectedGrade === 5 ||
          !selectedGrade
        )}
        playMp3={playMp3}
        onSelectStudent={(studentId, studentName) => {
          setSelectedStudentIds(prev => [studentId, prev[1] || null, prev[2] || null]);
          setActivityToast(`🎯 Seçilen Öğrenci: ${studentName}`);
          setTimeout(() => setActivityToast(null), 3000);
        }}
      />

      {/* REPLAY CHAMPIONSHIP VIDEO MODAL */}
      {showPodiumVideoModal && duelWinnerIndex !== null && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 select-none"
          onClick={() => setShowPodiumVideoModal(false)}
        >
          <div 
            className="relative flex flex-col items-center justify-center h-full max-h-[90vh] w-auto animate-in zoom-in-95 duration-200"
            style={{ aspectRatio: '720 / 1280' }}
            onClick={e => e.stopPropagation()}
          >
            {(() => {
              const winCfg = getWinnerVideoConfig(duelWinnerIndex);
              return (
                <div className={`relative w-full h-full rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.9)] border-2 ${winCfg.borderColor} bg-black flex items-center justify-center`}>
                  <video
                    src={winCfg.videoSrc}
                    autoPlay
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute top-3 left-3 bg-gradient-to-r ${winCfg.badgeBg} text-white px-3 py-1 rounded-full text-xs font-black shadow-lg flex items-center gap-1.5 pointer-events-none border border-white/60`}>
                    <img src={winCfg.img} alt="" className="w-4 h-4 object-contain" />
                    <span>{winCfg.title}</span>
                  </div>
                  <button
                    onClick={() => setShowPodiumVideoModal(false)}
                    className="absolute top-3 right-3 bg-black/70 hover:bg-black text-white px-3 py-1 rounded-full text-xs font-bold border border-white/40 shadow-lg cursor-pointer z-30 flex items-center gap-1"
                  >
                    ✕ Kapat
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
      <SchoolSettingsModal
        isOpen={showSchoolSettingsModal}
        onClose={() => setShowSchoolSettingsModal(false)}
        students={students}
        onStudentsUpdated={setStudents}
      />

      {/* FEEDBACK & ERROR REPORT MODAL */}
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        currentGrade={selectedGrade}
        currentTopicTitle={getCurrentActivityTitle()}
        playerCount={isHalatCekmeTopic(currentTopic) ? 2 : playerCountMode}
        playMp3={playMp3}
      />

      {/* ÖDEV KONTROL AKVARYUMU (1, 2, 3 ve 4. SINIFLAR) */}
      <OdevAkvaryumuModal
        isOpen={showOdevAkvaryumu}
        onClose={() => setShowOdevAkvaryumu(false)}
        students={students}
        initialGrade={selectedGrade || 4}
        playMp3={playMp3}
        currentUser={currentUser}
        onTriggerCloudSync={() => triggerImmediateCloudSync(students, countersData, selectedStudentIds)}
      />

      {/* ANDROID UYGULAMALARIM MODAL */}
      <AndroidAppsModal
        isOpen={showAndroidAppsModal}
        onClose={() => setShowAndroidAppsModal(false)}
        playMp3={playMp3}
      />

      {/* EKRAN ÜSTÜ YAZI YAZMA KALEMİ KATMANI (Kapandığında yazılan her şey silinir) */}
      <ScreenDrawOverlay
        isOpen={isScreenDrawOpen}
        onClose={() => setIsScreenDrawOpen(false)}
      />
    </div>
    </AppLanguageProvider>
  );
}