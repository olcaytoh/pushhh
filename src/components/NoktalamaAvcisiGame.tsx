import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, CheckCircle2, RotateCcw, Volume2, Home, ChevronLeft, ChevronRight,
  AlertCircle, HelpCircle
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { AutoFitOptionContent } from './AutoFitOptionContent';
import { ActivityQuestionFrame, QuestionBadge } from './ActivityQuestionFrame';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';

export interface NoktalamaQuestion {
  id: string;
  before: string;
  after: string;
  correctMark: '.' | ',' | '?' | '!' | "'";
  markName: string;
  explanation: string;
}

export const NOKTALAMA_QUESTIONS: NoktalamaQuestion[] = [
  {
    id: 'nok-1',
    before: 'Yarın bizimle parka gelecek misin',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru bildiren cümlelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-2',
    before: 'Eyvah, süt yere döküldü',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Korku, heyecan, şaşkınlık bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-3',
    before: 'Pazardan elma',
    after: 'armut ve muz aldık.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Eş görevli kelimeleri birbirinden ayırmak için aralarına virgül konur.'
  },
  {
    id: 'nok-4',
    before: 'Güneş her sabah doğudan doğar',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Tamamlanmış kurallı cümlelerin sonuna nokta konur.'
  },
  {
    id: 'nok-5',
    before: 'Mustafa Kemal Atatürk 1881 yılında Selanik',
    after: 'te doğdu.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Özel isimlere getirilen ekleri ayırmak için kesme işareti kullanılır.'
  },
  {
    id: 'nok-6',
    before: 'Ankara',
    after: 'nın başkentimiz olduğunu öğrendik.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Özel adlara getirilen çekim eklerini ayırmak için kesme işareti konur.'
  },
  {
    id: 'nok-7',
    before: 'Yaşasın, okullar açıldı',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Büyük sevinç ve coşku bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-8',
    before: 'Kardeşim sabah sütünü içti',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Anlamca bitmiş cümlenin sonuna nokta konur.'
  },
  {
    id: 'nok-9',
    before: 'Kaçıncı sınıfa gidiyorsun',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru anlamı taşıyan cümlenin sonuna soru işareti gelir.'
  },
  {
    id: 'nok-10',
    before: 'Piknikte top oynadık',
    after: 'ip atladık ve şarkılar söyledik.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Birbiri ardınca sıralanan cümleleri veya sözcükleri ayırmak için virgül konur.'
  },
  {
    id: 'nok-11',
    before: 'Ahmet',
    after: 'in kedisi pamuk gibi bembeyazdır.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Kişi isimlerine getirilen ekleri ayırmak için kesme işareti kullanılır.'
  },
  {
    id: 'nok-12',
    before: 'İmdat, yangın var',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Tehlike, korku ve acil durum bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-13',
    before: 'Ödevlerini bitirdin mi',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Cevap bekleyen soru cümlelerinin sonuna soru işareti konur.'
  },
  {
    id: 'nok-14',
    before: 'Çantamda defter',
    after: 'kalem ve silgi var.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Birbiri ardına sıralanan benzer kelimeleri ayırmak için virgül kullanılır.'
  },
  {
    id: 'nok-15',
    before: 'Okulumuzu ve öğretmenimizi çok seviyoruz',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Tamamlanan duyguların ve düşüncelerin sonuna nokta konur.'
  },
  {
    id: 'nok-16',
    before: 'Pazardan domates',
    after: 'biber ve patlıcan aldık.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Eş görevli kelimeleri birbirinden ayırmak için aralarına virgül konur.'
  },
  {
    id: 'nok-17',
    before: 'Cumhuriyet 29 Ekim 1923',
    after: 'te ilan edildi.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Belirli bir tarihe gelen ekler kesme işaretiyle ayrılır.'
  },
  {
    id: 'nok-18',
    before: 'Dur, karşıdan araba geliyor',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Tehlike ve acil uyarı bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-19',
    before: 'Bu güzel resmi sen mi yaptın',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru anlamı taşıyan cümlenin sonuna soru işareti konur.'
  },
  {
    id: 'nok-20',
    before: 'Kitap okumak hayal gücünü ve aklı geliştirir',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Tamamlanmış düşünce ve kurallı cümlelerin sonuna nokta konur.'
  },
  {
    id: 'nok-21',
    before: 'Kedi Tekir',
    after: 'in mamasını verdin mi?',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Hayvanlara verilen özel adlara gelen ekler kesme işaretiyle ayrılır.'
  },
  {
    id: 'nok-22',
    before: 'Vah vah, zavallı kuşun kanadı incinmiş',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Acıma ve üzüntü bildiren duygulu cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-23',
    before: 'Kütüphaneden hangi kitabı ödünç aldın',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru bildiren cümlelerin sonuna soru işareti gelir.'
  },
  {
    id: 'nok-24',
    before: 'Sabah erkenden uyandım',
    after: 'elimi yüzümü yıkayıp kahvaltı yaptım.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Birbiri ardına sıralanan cümleleri ayırmak için aralarına virgül konur.'
  },
  {
    id: 'nok-25',
    before: 'İzmir',
    after: 'in saat kulesi çok meşhurdur.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Şehir ve yer adlarına gelen çekim ekleri kesme işaretiyle ayrılır.'
  },
  {
    id: 'nok-26',
    before: 'Aman Allah\'ım, ne kadar görkemli bir gökkuşağı',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Hayranlık, coşku ve şaşkınlık bildiren cümlelerin sonuna ünlem konur.'
  },
  {
    id: 'nok-27',
    before: 'Teneffüs zili çaldı mı',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Cevap bekleyen soru cümlelerinin sonuna soru işareti konur.'
  },
  {
    id: 'nok-28',
    before: 'Yaz tatilinde dedemin köyüne gittik',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Yargısı tamamlanan ve biten cümlelerin sonuna nokta konur.'
  },
  {
    id: 'nok-29',
    before: 'Sevgili Anneciğim',
    after: 'seni dünyalar kadar seviyorum.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Mektuplarda ve hitap sözcüklerinden sonra virgül kullanılır.'
  },
  {
    id: 'nok-30',
    before: 'TBMM',
    after: 'nin açılışını 23 Nisan\'da coşkuyla kutladık.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Büyük harfle yapılan kısaltmalara getirilen ekleri ayırmak için kesme işareti konur.'
  },
  {
    id: 'nok-31',
    before: 'Dikkat et, yerler çok kaygan',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Uyarı ve ikaz bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-32',
    before: 'Okul servisiniz sabah saat kaçta geliyor',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru anlamı taşıyan ifadelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-33',
    before: 'Bahar gelince papatyalar',
    after: 'güller ve laleler açtı.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Birbiri ardına sıralanan benzer kelimeleri ayırmak için virgül kullanılır.'
  },
  {
    id: 'nok-34',
    before: 'Trafik kurallarına uymak hayat kurtarır',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Hüküm bildiren tamamlanmış cümlelerin sonuna nokta konur.'
  },
  {
    id: 'nok-35',
    before: 'Van Gölü',
    after: 'nün suyu sodalı ve mavidir.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Coğrafi özel isimlere getirilen ekler kesme işareti ile ayrılır.'
  },
  {
    id: 'nok-36',
    before: 'Of, bu sıcakta yürümek çok yorucu',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Bıkkınlık ve yakınma duygularını belirten cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-37',
    before: 'Akşam yemeğinde ne yiyeceğiz',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru cümlelerinin sonuna soru işareti konur.'
  },
  {
    id: 'nok-38',
    before: 'Doktora gittik',
    after: 'ilaçlarımızı aldık ve evimize döndük.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Birbiri ardınca gelen sıralı cümleleri ayırmak için virgül konur.'
  },
  {
    id: 'nok-39',
    before: 'Ali',
    after: 'nin suluğu masanın üzerinde kalmış.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Kişi adlarına gelen çekim eklerini ayırmak için kesme işareti kullanılır.'
  },
  {
    id: 'nok-40',
    before: 'Yaşasın, satranç turnuvasında madalya kazandım',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Büyük sevinç ve coşku bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-41',
    before: 'Kırmızı Başlıklı Kız masalını dinledin mi',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru eki (-mi) içeren cümlelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-42',
    before: 'Çantamda cetvel',
    after: 'pergel ve boya kalemleri var.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Eş görevli kelimeleri birbirinden ayırmak için aralarına virgül konur.'
  },
  {
    id: 'nok-43',
    before: 'Düzenli spor yapmak kemiklerimizi güçlendirir',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Tamamlanmış cümlenin sonuna nokta konur.'
  },
  {
    id: 'nok-44',
    before: 'Trabzon',
    after: 'un yaylaları yemyeşildir.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Şehir adlarına gelen ekler kesme işaretiyle ayrılır.'
  },
  {
    id: 'nok-45',
    before: 'Ormanlar dünyamızın can damarıdır',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Bitmiş kurallı cümlelerin sonuna nokta konur.'
  },
  {
    id: 'nok-46',
    before: 'Bu akşam gökyüzünde parlayan kutup yıldızını gördün mü',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru anlamı taşıyan cümlelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-47',
    before: 'Dikkat et, yerler yeni silindiği için çok kaygan',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Uyarı ve ikaz bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-48',
    before: 'Manavdan kiraz',
    after: 'çilek ve şeftali aldık.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Birbiri ardınca sıralanan eş görevli kelimeler arasına virgül konur.'
  },
  {
    id: 'nok-49',
    before: 'Cumhuriyet 29 Ekim 1923',
    after: 'te ilan edildi.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Sayılara ve tarihlere getirilen ekleri ayırmak için kesme işareti konur.'
  },
  {
    id: 'nok-50',
    before: 'Her akşam uyumadan önce yirmi sayfa kitap okurum',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Yargı bildiren tamamlanmış cümlelerin sonuna nokta konur.'
  },
  {
    id: 'nok-51',
    before: 'Hangi müzik aletini çalmayı öğrenmek istersin',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru bildiren cümlelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-52',
    before: 'Vah vah, minik serçenin kanadı incinmiş',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Acıma ve üzüntü duygularını anlatan cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-53',
    before: 'Sabah erkenden uyandı',
    after: 'elini yüzünü yıkadı ve neşeyle kahvaltı yaptı.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Sıralı cümleleri birbirinden ayırmak için aralarına virgül konur.'
  },
  {
    id: 'nok-54',
    before: 'Ayşe',
    after: 'nin çizdiği resim yarışmada birinci seçildi.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Kişi adlarına gelen çekim eklerini ayırmak için kesme işareti kullanılır.'
  },
  {
    id: 'nok-55',
    before: 'Sonbahar mevsiminde ağaçların yaprakları sararır ve dökülür',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Tamamlanmış kurallı cümlelerin sonuna nokta konur.'
  },
  {
    id: 'nok-56',
    before: 'Yarın okul kütüphanesine birlikte gidelim mi',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru eki (-mi) içeren cümlelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-57',
    before: 'İmdat, yavru kedi ağacın tepesinde mahsur kaldı',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Korku ve yardım çağrısı bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-58',
    before: 'Evet',
    after: 'ben de sizinle satranç turnuvasına katılmak istiyorum.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Kabul veya ret bildiren sözcüklerden sonra virgül konur.'
  },
  {
    id: 'nok-59',
    before: 'Pamukkale Travertenleri Denizli',
    after: 'dedir.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Şehir ve yer adlarına getirilen ekler kesme işaretiyle ayrılır.'
  },
  {
    id: 'nok-60',
    before: 'Geri dönüşüm sayesinde hem doğayı koruruz hem enerji tasarrufu sağlarız',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Tamamlanmış cümlenin sonuna nokta konur.'
  },
  {
    id: 'nok-61',
    before: 'Saat kaçta futbol sahasında buluşacağız',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru anlamı taşıyan cümlelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-62',
    before: 'Harika, fen deneyini başarıyla tamamladık',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Coşku ve sevinç belirten ifadelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-63',
    before: 'Resim yapmayı',
    after: 'şiir okumayı ve müzik dinlemeyi çok seviyorum.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Eş görevli kelime öbeklerini ayırmak için aralarına virgül konur.'
  },
  {
    id: 'nok-64',
    before: 'Ağrı Dağı',
    after: 'nın zirvesi yıl boyunca karla kaplıdır.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Coğrafi özel isimlere getirilen ekler kesme işaretiyle ayrılır.'
  },
  {
    id: 'nok-65',
    before: 'Arılar çiçeklerden nektar toplayarak kovanlarında şifalı bal üretir',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Hüküm bildiren kurallı cümlenin sonuna nokta konur.'
  },
  {
    id: 'nok-66',
    before: 'Fen bilimleri dersinde hangi konuyu işlediniz',
    after: '',
    correctMark: '?',
    markName: 'Soru İşareti (?)',
    explanation: 'Soru bildiren cümlelerin sonuna soru işareti konur.'
  },
  {
    id: 'nok-67',
    before: 'Aman Tanrım, ne kadar görkemli bir şelale',
    after: '',
    correctMark: '!',
    markName: 'Ünlem İşareti (!)',
    explanation: 'Hayranlık ve şaşkınlık bildiren cümlelerin sonuna ünlem işareti konur.'
  },
  {
    id: 'nok-68',
    before: 'Küçük çocuk',
    after: 'heyecanla koşarak annesine sarıldı.',
    correctMark: ',',
    markName: 'Virgül (,)',
    explanation: 'Cümledeki özneyi belirginleştirmek için özneden sonra virgül konabilir.'
  },
  {
    id: 'nok-69',
    before: 'Mehmet Akif Ersoy İstiklal Marşı',
    after: 'mızın büyük şairidir.',
    correctMark: "'",
    markName: 'Kesme İşareti (\')',
    explanation: 'Özel isimlere gelen ekler kesme işaretiyle ayrılır.'
  },
  {
    id: 'nok-70',
    before: 'Spor yapmak vücudumuzu hem zinde tutar hem kaslarımızı güçlendirir',
    after: '',
    correctMark: '.',
    markName: 'Nokta (.)',
    explanation: 'Tamamlanmış cümlenin sonuna nokta konur.'
  }
];

export const getRandomNoktalamaQuestions = (count: number = 8): NoktalamaQuestion[] => {
  const shuffled = [...NOKTALAMA_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

interface NoktalamaAvcisiGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  playerCountMode?: 1 | 2 | 3;
  onSwitchPlayerCountMode?: (mode: 1 | 2 | 3) => void;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

type PlayerMode = 1 | 2 | 3;

interface PlayerState {
  id: number;
  name: string;
  colorName: 'rose' | 'blue' | 'emerald';
  score: number;
  questionIndex: number;
  selectedMark: string | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
}

/** Noktalama kutucuğunun duruma göre rengi (tüm modlarda aynı) */
const markBoxClass = (showFeedback: boolean, isCorrect: boolean) =>
  showFeedback
    ? isCorrect
      ? 'bg-[#00B84B] text-white border-emerald-300 ring-4 ring-emerald-400/60'
      : 'bg-[#E11D48] text-white border-rose-300 ring-4 ring-rose-400/60'
    : 'bg-[#FDE047] text-[#14213D] border-[#D97706]';

/** Soru kutusu içeriği: rozet + noktalaması eksik cümle (kutuya göre otomatik ölçeklenir) */
const NoktalamaQuestionContent: React.FC<{
  before: string;
  after: string;
  mark: string | null | undefined;
  showFeedback: boolean;
  isCorrect: boolean;
}> = ({ before, after, mark, showFeedback, isCorrect }) => (
  <>
    <QuestionBadge>🎯 Sarı kutucuğa hangi noktalama işareti gelmeli?</QuestionBadge>
    <div className="flex flex-wrap items-center justify-center gap-[0.3em] text-[0.7em] leading-relaxed [text-shadow:none]">
      <span className="text-[#14213D] font-black">{before}</span>
      <span
        className={`inline-flex items-center justify-center min-w-[1.15em] h-[1.3em] px-[0.25em] rounded-[0.3em] font-black border-2 shadow-sm transition-all [text-shadow:none] ${markBoxClass(showFeedback, isCorrect)}`}
      >
        {mark || '\u00A0'}
      </span>
      <span className="text-[#14213D] font-black">{after}</span>
    </div>
  </>
);

export const NoktalamaAvcisiGame: React.FC<NoktalamaAvcisiGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  playerCountMode = 1,
  onSwitchPlayerCountMode,
  students,
  selectedStudentId,
  selectedStudentIds,
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted
}) => {
  const [playerMode, setPlayerMode] = useState<PlayerMode>(playerCountMode || 1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [roundWinner, setRoundWinner] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState<boolean>(false);

  const [questions, setQuestions] = useState<NoktalamaQuestion[]>(() => getRandomNoktalamaQuestions(8));

  const availableMarks: { symbol: '.' | ',' | '?' | '!' | "'"; label: string; color: string }[] = [
    { symbol: '.', label: 'Nokta', color: 'bg-emerald-500 hover:bg-emerald-400' },
    { symbol: ',', label: 'Virgül', color: 'bg-amber-500 hover:bg-amber-400' },
    { symbol: '?', label: 'Soru', color: 'bg-sky-500 hover:bg-sky-400' },
    { symbol: '!', label: 'Ünlem', color: 'bg-rose-500 hover:bg-rose-400' },
    { symbol: "'", label: 'Kesme', color: 'bg-purple-500 hover:bg-purple-400' }
  ];

  useEffect(() => {
    if (playerCountMode) {
      setPlayerMode(playerCountMode);
    }
  }, [playerCountMode]);

  const triggerSound = useCallback((src: string) => {
    if (soundEnabled && playMp3) {
      try {
        playMp3(src);
      } catch (err) {
        console.error(err);
      }
    }
  }, [soundEnabled, playMp3]);

  // Student selection state
  const [internalSelectedIds, setInternalSelectedIds] = useState<(string | null)[]>([
    selectedStudentIds?.[0] || selectedStudentId || null,
    selectedStudentIds?.[1] || null,
    selectedStudentIds?.[2] || null
  ]);

  useEffect(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      setInternalSelectedIds([
        selectedStudentIds[0] || null,
        selectedStudentIds[1] || null,
        selectedStudentIds[2] || null
      ]);
    } else if (selectedStudentId !== undefined) {
      setInternalSelectedIds(prev => [selectedStudentId, prev[1] || null, prev[2] || null]);
    }
  }, [selectedStudentIds, selectedStudentId]);

  const effectiveSelectedStudentIds = useMemo(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      return selectedStudentIds;
    }
    return internalSelectedIds;
  }, [selectedStudentIds, internalSelectedIds]);

  const handleSelectStudentForPlayer = (pIdx: number, studentId: string | null) => {
    setInternalSelectedIds(prev => {
      const updated = [...prev];
      updated[pIdx] = studentId;
      return updated;
    });
    if (onSelectStudentForPlayer) {
      onSelectStudentForPlayer(pIdx, studentId);
    } else if (pIdx === 0 && onSelectStudent) {
      onSelectStudent(studentId);
    }
    triggerSound('/op.mp3');
  };

  const createInitialPlayers = useCallback((count: number): PlayerState[] => {
    const list: PlayerState[] = [];
    const colors: ('rose' | 'blue' | 'emerald')[] = ['rose', 'blue', 'emerald'];
    const names = ['1. Avcı', '2. Avcı', '3. Avcı'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Noktalama Avcısı' : names[i],
        colorName: colors[i],
        score: 0,
        questionIndex: 0,
        selectedMark: null,
        isCorrect: null,
        showFeedback: false
      });
    }
    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createInitialPlayers(playerMode));
  const [singleTimeLeft, setSingleTimeLeft] = useState<number>(100);

  useEffect(() => {
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    setSingleTimeLeft(100);
  }, [playerMode, createInitialPlayers]);

  // 100-Saniye Tek Kişilik Geri Sayım Sayacı
  useEffect(() => {
    if (playerMode !== 1 || gameOver) return;
    const p = players[0];
    if (!p || p.showFeedback) return;

    if (singleTimeLeft <= 0) {
      triggerSound('/hata.mp3');
      setGameOver(true);
      setRoundWinner(0);
      triggerSound('/para.mp3');
      return;
    }

    if (singleTimeLeft <= 3 && singleTimeLeft >= 1 && playMp3) {
      playMp3('/tek.mp3');
    }

    const timer = setInterval(() => {
      setSingleTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [playerMode, gameOver, players, singleTimeLeft, playMp3, triggerSound]);

  const handleSwitchMode = (mode: PlayerMode) => {
    setPlayerMode(mode);
    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(mode);
    }
    triggerSound('/op.mp3');
  };

  const handleMarkClick = (playerIndex: number, mark: string) => {
    const p = players[playerIndex];
    if (p.showFeedback || gameOver) return;

    const currentQ = questions[p.questionIndex % questions.length];
    const isCorrect = mark === currentQ.correctMark;

    if (isCorrect) {
      triggerSound('/coin.mp3');
      if (onQuestionAnswered) onQuestionAnswered(true, playerIndex);
    } else {
      triggerSound('/hata.mp3');
      if (onQuestionAnswered) onQuestionAnswered(false, playerIndex);
    }

    setPlayers(prev => {
      const next = [...prev];
      const target = { ...next[playerIndex] };
      target.selectedMark = mark;
      target.isCorrect = isCorrect;
      target.showFeedback = true;
      if (isCorrect) {
        target.score += 10;
      }
      next[playerIndex] = target;
      return next;
    });

    setTimeout(() => {
      setPlayers(prev => {
        const next = [...prev];
        const target = { ...next[playerIndex] };
        const nextIdx = target.questionIndex + 1;

        if (nextIdx >= 5) {
          setGameOver(true);
          setRoundWinner(playerIndex);
          triggerSound('/para.mp3');
          onGameCompleted?.(playerIndex, playerMode);
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } else {
          target.questionIndex = nextIdx;
          target.selectedMark = null;
          target.isCorrect = null;
          target.showFeedback = false;
        }
        next[playerIndex] = target;
        return next;
      });
    }, 1200);
  };

  const handleResetGame = () => {
    setQuestions(getRandomNoktalamaQuestions(8));
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    setSingleTimeLeft(100);
    triggerSound('/op.mp3');
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-sky-100 text-[#14213D]"
    >
      <ActivityBackground theme="doga" />

      {/* Main Game Area */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">

        {playerMode === 1 && players[0] ? (() => {
          const sPlayer = players[0];
          const currentQ = questions[sPlayer.questionIndex % questions.length];
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const theme = getCleanArithmeticTheme(0);
          return (
          <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
            <div className="flex-1 w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl flex flex-col justify-center min-h-0 z-10 shrink">
              <div className={`flex-1 flex flex-col ${theme.cardBg} border-[2.5px] ${theme.cardBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl w-full justify-between overflow-hidden min-h-0 relative h-full`}>

                {/* FLUSH WHITE HEADER BAR */}
                <div className={`bg-white border-b-2 ${theme.headerBorder} px-3 sm:px-4 py-2 flex items-center justify-between gap-2 shrink-0`}>
                  <div className="flex items-center gap-2 min-w-0">
                    {sStudent ? (
                      <div
                        className={`w-8 h-8 rounded-full bg-gradient-to-br ${sStudent.avatarBg || 'from-amber-400 to-yellow-500'} border-2 border-[#3B82F6] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0`}
                        title={`Aktif Öğrenci: ${sStudent.name}`}
                      >
                        {sStudent.avatar}
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#1D4ED8] font-black text-xs sm:text-sm flex items-center justify-center shrink-0">
                        1
                      </div>
                    )}
                    <div className="flex items-center min-w-0 gap-1.5">
                      <span className={`font-black text-sm sm:text-base ${theme.headerAccent} truncate`}>
                        {sStudent ? sStudent.name : '1. Öğrenci'}
                      </span>
                      <span className="text-slate-400 font-bold">•</span>
                      <span className="text-xs sm:text-sm font-extrabold text-[#14213D] truncate">
                        {sPlayer.questionIndex + 1}/5 • Noktalama Avcısı
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className={`rounded-full px-2.5 py-1 flex items-center gap-1 font-mono font-black text-xs shrink-0 ${
                      singleTimeLeft <= 3
                        ? 'bg-[#E11D48] text-white ring-2 ring-rose-300 animate-pulse'
                        : 'bg-[#1E293B] text-white'
                    }`}>
                      <span>⏱️</span>
                      <span>{singleTimeLeft}s</span>
                    </div>
                    <div className="bg-white border-2 border-[#1E293B] rounded-xl px-2.5 py-0.5 flex flex-col items-center justify-center leading-none min-w-[54px]">
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">PUAN</span>
                      <span className={`text-sm font-black ${theme.headerAccent}`}>{sPlayer.score}</span>
                    </div>
                  </div>
                </div>

                {/* CENTER: SORU KUTUSU */}
                <div className="flex-1 flex items-stretch justify-center p-2.5 sm:p-4 min-h-0 w-full overflow-hidden">
                  <div className="relative flex-1 min-h-0 flex">
                    <ActivityQuestionFrame mode={1} contentKey={sPlayer.questionIndex}>
                      <NoktalamaQuestionContent
                        before={currentQ.before}
                        after={currentQ.after}
                        mark={sPlayer.selectedMark}
                        showFeedback={sPlayer.showFeedback}
                        isCorrect={!!sPlayer.isCorrect}
                      />
                    </ActivityQuestionFrame>
                    {sPlayer.showFeedback && (
                      <div className="absolute bottom-2 inset-x-4 z-20 px-3 py-1.5 rounded-xl bg-white border-2 border-[#3B82F6] text-xs sm:text-sm text-[#14213D] text-center animate-fade-in shadow-md">
                        <span className="font-black text-[#1D4ED8] mr-1.5">{currentQ.markName}:</span>
                        <span className="font-bold">{currentQ.explanation}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* FLUSH WHITE BOTTOM DOCK */}
                <div className={`bg-white border-t ${theme.footerBorder} p-2.5 sm:p-3.5 shrink-0`}>
                  <div className="grid grid-cols-5 gap-2 sm:gap-3 w-full">
                    {availableMarks.map((m) => {
                      const isChosen = sPlayer.selectedMark === m.symbol;
                      const isRight = m.symbol === currentQ.correctMark;
                      let btnClass = `${theme.btnBg} ${theme.btnBorder} text-white shadow-sm`;
                      if (sPlayer.showFeedback) {
                        if (isRight) btnClass = "bg-[#00B84B] border-emerald-400 text-white ring-4 ring-emerald-300/60 scale-[1.02]";
                        else if (isChosen) btnClass = "bg-[#E11D48] border-rose-400 text-white ring-4 ring-rose-300/60";
                        else btnClass = "opacity-35 border-slate-200 bg-slate-200 text-slate-500";
                      }
                      return (
                        <button
                          key={m.symbol}
                          disabled={sPlayer.showFeedback}
                          onClick={() => handleMarkClick(0, m.symbol)}
                          className={`fast-quiz-btn relative w-full py-2 sm:py-3 px-1 min-h-[58px] sm:min-h-[68px] md:min-h-[76px] rounded-2xl border-2 transition-all duration-75 flex flex-col items-center justify-center text-center cursor-pointer uppercase tracking-wider overflow-hidden active:scale-95 ${btnClass}`}
                        >
                          <span className="relative text-3xl sm:text-4xl md:text-5xl leading-none font-black">{m.symbol}</span>
                          <span className="relative text-[10px] sm:text-xs md:text-sm font-black mt-1 truncate max-w-full opacity-95">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
          );
        })() : (
        <div className={`w-full flex-1 grid gap-2 sm:gap-2.5 ${
          playerMode === 1 ? 'grid-cols-1 max-w-3xl mx-auto' : playerMode === 2 ? 'grid-cols-2' : 'grid-cols-3'
        } min-h-0 items-stretch`}>
          {players.map((player, pIdx) => {
            const currentQ = questions[player.questionIndex % questions.length];
            const pStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
              : null;
            const displayName = pStudent ? pStudent.name : player.name;
            const theme = getCleanArithmeticTheme(pIdx);

            return (
              <div
                key={player.id}
                className={`rounded-2xl sm:rounded-3xl border-[2.5px] ${theme.cardBg} ${theme.cardBorder} flex flex-col justify-between shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
              >
                {/* FLUSH WHITE HEADER */}
                <div className={`bg-white border-b-2 ${theme.headerBorder} px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 shrink-0`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`font-black text-xs sm:text-sm ${theme.headerAccent} truncate`}>
                      {displayName}
                    </span>
                    <span className="text-[10px] sm:text-xs font-extrabold text-slate-500 shrink-0">
                      • {player.questionIndex + 1}/5
                    </span>
                  </div>
                  <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 flex flex-col items-center leading-none min-w-[44px] shrink-0">
                    <span className="text-[8px] font-black text-slate-500 uppercase">PUAN</span>
                    <span className={`text-xs font-black ${theme.headerAccent}`}>{player.score}</span>
                  </div>
                </div>

                {/* SORU KUTUSU */}
                <div className="flex-1 min-h-0 flex p-2 overflow-hidden">
                  <ActivityQuestionFrame mode={playerMode as 2 | 3} contentKey={player.questionIndex}>
                    <NoktalamaQuestionContent
                      before={currentQ.before}
                      after={currentQ.after}
                      mark={player.selectedMark}
                      showFeedback={player.showFeedback}
                      isCorrect={!!player.isCorrect}
                    />
                  </ActivityQuestionFrame>
                </div>

                {/* FLUSH WHITE BOTTOM DOCK */}
                <div className={`bg-white border-t ${theme.footerBorder} p-2 shrink-0`}>
                  <div className={`grid grid-cols-5 ${
                    playerMode === 2 ? 'gap-1.5 sm:gap-2' : 'gap-1'
                  } w-full`}>
                    {availableMarks.map((m) => {
                      const isChosen = player.selectedMark === m.symbol;
                      const isRight = m.symbol === currentQ.correctMark;
                      let btnStyle = `${theme.btnBg} ${theme.btnBorder} text-white shadow-sm`;

                      if (player.showFeedback) {
                        if (isRight) {
                          btnStyle = 'bg-[#00B84B] border-emerald-400 text-white ring-4 ring-emerald-300/60 scale-105';
                        } else if (isChosen && !isRight) {
                          btnStyle = 'bg-[#E11D48] border-rose-400 text-white ring-4 ring-rose-300/60';
                        } else {
                          btnStyle = 'opacity-35 bg-slate-200 border-slate-200 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={m.symbol}
                          disabled={player.showFeedback}
                          onClick={() => handleMarkClick(pIdx, m.symbol)}
                          className={`flex flex-col items-center justify-center rounded-xl sm:rounded-2xl transition-all font-black cursor-pointer active:scale-95 border-2 ${
                            playerMode === 2
                              ? 'py-2 sm:py-2.5 px-1.5 min-h-[56px] sm:min-h-[64px]'
                              : 'py-1.5 sm:py-2 px-1 min-h-[48px]'
                          } ${btnStyle}`}
                        >
                          <span className={`${
                            playerMode === 2 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                          } leading-none font-black`}>
                            {m.symbol}
                          </span>
                          <span className={`${
                            playerMode === 2 ? 'text-[10px] sm:text-xs font-black mt-0.5' : 'text-[9px] sm:text-[10px] font-bold mt-0.5'
                          } uppercase tracking-wider truncate max-w-full`}>
                            {m.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Didaktik Açıklama */}
                  {player.showFeedback && (
                    <div className="mt-1.5 p-1.5 rounded-lg bg-[#F3F8FF] border border-[#BFDBFE] text-[10px] sm:text-xs text-[#14213D] text-center animate-fade-in">
                      <span className="font-black text-[#1D4ED8] mr-1">{currentQ.markName}:</span>
                      <span className="font-semibold">{currentQ.explanation}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
      </main>

      {/* Student Avatar Dock (Single Row) */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
          <StudentAvatarDock
            students={students}
            currentGrade={2}
            playerCount={playerMode}
            selectedStudentIds={effectiveSelectedStudentIds}
            onSelectStudentForPlayer={handleSelectStudentForPlayer}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={triggerSound}
          />
        </div>
      )}

      {/* Victory Celebration Modal */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/55 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-[0_20px_50px_rgba(15,23,42,0.28)] text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border-2 border-[#3B82F6] flex items-center justify-center text-3xl shadow-sm">
              🎯
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1D4ED8] uppercase">
              Tebrikler Noktalama Avcısı!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              Tüm noktalama işaretlerini hedeften vurarak cümleleri eksiksiz tamamladın!
            </p>

            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find(s => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                return (
                  <div key={p.id} className="flex-1 bg-[#F3F8FF] border border-[#BFDBFE] rounded-xl p-2">
                    <span className="text-[11px] block font-bold text-slate-600 truncate">
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-base font-black text-[#1D4ED8]">{p.score} P</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                Menüye Dön
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};