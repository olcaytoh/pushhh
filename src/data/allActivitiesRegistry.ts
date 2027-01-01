import { topics1stGrade } from './topics1stGrade';
import { topics2ndGrade } from './topics2ndGrade';
import { topics3rdGrade } from './topics3rdGrade';
import { topics4thGrade } from './topics4thGrade';
import { halatCekmeTopics, sureliExtraTopics } from './halatCekmeTopics';
import { OKUMA_YAZMA_ACTIVITIES } from './okumaYazmaData';
import { getActivitiesForGrade, type BilsemGrade } from './bilsemActivitiesData';

export interface ActivityRegistryItem {
  id: string;
  type: 'lesson_video' | 'grade_topic' | 'okuma_yazma' | 'bilsem' | '3d_lab' | 'xox' | 'word_game' | 'aynisini_bul' | 'farkli_olani_bul' | 'onu_bul' | 'yirmiyi_bul' | 'geoboard' | 'geometric_nets' | 'kuralli_cumle' | 'sozluk_sirala' | 'kelime_sirala' | 'hece_sayisi' | 'geometrik_sekilleri_bul' | 'hece_makasi' | 'yazim_dedektifi' | 'dedektif_5n1k' | 'satir_sonu_hece' | 'noktalama_avcisi' | 'noktalama_surukle' | 'harf_corbasi' | 'geri_donusum' | 'saglikli_tabak' | 'istek_ihtiyac' | 'mevsim_gardirobu' | 'adresimi_biliyorum' | 'abluka' | 'kure' | 'pentago' | 'qbitz' | 'dortlu_sira' | 'trafikten_cikis' | 'hafiza_melodisi' | 'hanoi_kulesi' | 'sudoku' | 'gorselli_sudoku' | 'school_life' | 'sivi_tahmin_akvaryum' | 'onluk_birlik' | 'sivi_olcme_video' | 'sayi_basketi' | 'saat_zaman' | 'market_kasasi' | 'kesir_duvari_pizza' | 'es_sesli' | 'denge_terazisi' | 'kodlama_mutfagi' | 'ritmik_balon' | 'carpim_balon' | 'onluk_yuvarlama_oyunu' | 'guvenli_internet' | 'saglikli_buyume' | 'trafik_levhalari' | 'simetri_aynasi' | 'cetvel_iletki' | 'sayi_dogrusu' | 'cetele_grafik' | 'elektrik_devresi' | 'miknatis_madde' | 'es_zit_eslestir' | 'hizli_okuma' | 'kisaltmalar_yazimi' | 'deprem_cantasi' | 'turkiye_yonler' | 'yerli_teknoloji_filosu' | 'yerli_muhendislik_atolyesi' | 'yerli_kimim_ben' | 'yerli_savunma_puzzle' | 'eldeli_toplama_gorsel' | 'onluk_bozmali_cikarma_gorsel' | 'paralarla_onluk_bozma' | 'kar_parkuru_cikarma_yarisi' | 'ailenin_onemi' | 'nezaket_gorgu_kurallari';
  grade?: 1 | 2 | 3 | 4;
  topicKey?: string;
  wordGameType?: 'zit_anlam' | 'es_anlam' | 'ingilizce';
  title: string;
  categoryLabel: string;
  /** Konu anlatım videosu (type: 'lesson_video') için video dosyası yolu */
  videoSrc?: string;
}

const resolveTitle = (key: string, grade?: number): string => {
  if (key === 'ritmik_balon_2') return "2'şer Ritmik Balon (2-20)";
  if (key === 'ritmik_balon_3') return "3'er Ritmik Balon (3-30)";
  if (key === 'ritmik_balon_4') return "4'er Ritmik Balon (4-40)";
  if (key === 'ritmik_balon_5') return "5'er Ritmik Balon (5-50)";
  if (key === 'ritmik_balon_6') return "6'şar Ritmik Balon (6-60)";
  if (key === 'ritmik_balon_7') return "7'şer Ritmik Balon (7-70)";
  if (key === 'ritmik_balon_8') return "8'er Ritmik Balon (8-80)";
  if (key === 'ritmik_balon_9') return "9'ar Ritmik Balon (9-90)";
  if (key === 'ritmik_balon_10') return "10'ar Ritmik Balon (10-100)";
  if (key === 'carpim_balon_2') return "2'ler Çarpım Tablosu Balon";
  if (key === 'carpim_balon_3') return "3'ler Çarpım Tablosu Balon";
  if (key === 'carpim_balon_4') return "4'ler Çarpım Tablosu Balon";
  if (key === 'carpim_balon_5') return "5'ler Çarpım Tablosu Balon";
  if (key === 'carpim_balon_6') return "6'lar Çarpım Tablosu Balon";
  if (key === 'sayi_basketi') return 'Sayı Basketi';
  if (key === 'en_yakin_onluk_oyunu') return 'En Yakın Onluğa Yuvarlama Oyunu';
  if (key === 'g3_onluk_yuvarlama_oyunu') return "En Yakın Onluğa Yuvarlama Oyunu (1000'e Kadar)";
  if (key === 'g3_yuzluk_yuvarlama_oyunu') return "En Yakın Yüzlüğe Yuvarlama Oyunu (1000'e Kadar)";
  if (key === 'g4_onluk_yuvarlama_oyunu') return 'En Yakın Onluğa Yuvarlama Oyunu (4 Basamaklı)';
  if (key === 'g4_yuzluk_yuvarlama_oyunu') return 'En Yakın Yüzlüğe Yuvarlama Oyunu (4 Basamaklı)';
  if (key === 'saglikli_aliskanliklar') return 'Sağlıklı Alışkanlıklar';
  if (key === 'cisimler_acilimi') return 'Geometrik Cisimler Açılımı';
  if (key === 'sivi_tahmin_akvaryum') return 'Sıvı Ölçme Tahmini';
  if (key === 'eldeli_toplama_gorsel') return 'Eldeli Toplama (Dokunarak)';
  if (key === 'onluk_bozmali_cikarma_gorsel') return 'Onluk Bozarak Çıkarma (Dokunarak)';
  if (key === 'paralarla_onluk_bozma') return 'Paralarla Onluk Bozma';
  if (key === 'kar_parkuru_cikarma_yarisi') return 'Kar Parkuru: Çıkarma Yarışı';
  if (key === 'ailenin_onemi') return 'Ailenin Önemi';
  if (key === 'nezaket_gorgu_kurallari') return 'Nezaket ve Görgü Kuralları';
  if (key === 'kisaltmalar_yazimi') return 'Kısaltmaların Yazımı';
  if (halatCekmeTopics[key]?.title) return halatCekmeTopics[key].title;
  if (sureliExtraTopics[key]?.title) return sureliExtraTopics[key].title;
  if (grade === 1 && topics1stGrade[key]?.title) return topics1stGrade[key].title;
  if (grade === 2 && topics2ndGrade[key]?.title) return topics2ndGrade[key].title;
  if (grade === 3 && topics3rdGrade[key]?.title) return topics3rdGrade[key].title;
  if (grade === 4 && topics4thGrade[key]?.title) return topics4thGrade[key].title;
  if (topics1stGrade[key]?.title) return topics1stGrade[key].title;
  if (topics2ndGrade[key]?.title) return topics2ndGrade[key].title;
  if (topics3rdGrade[key]?.title) return topics3rdGrade[key].title;
  if (topics4thGrade[key]?.title) return topics4thGrade[key].title;
  return key;
};

export const ALL_ACTIVITIES_LIST: ActivityRegistryItem[] = [];

// ==========================================
// 1. SINIF: Müfredat Sırasına Göre
// ==========================================
// 1. Nesnelerin Geometrisi
const g1Geometri = [
  'uzamsal_iliskiler',
  'uzamsal_iliskiler_simetri',
  'es_nesneler',
  'geometrik_sekil_cisim',
  'geometri_tahtasi',
  'cisimler_acilimi'
];
g1Geometri.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g1_${key}`,
    type: key === 'geometri_tahtasi' ? 'geoboard' : key === 'cisimler_acilimi' ? 'geometric_nets' : 'grade_topic',
    grade: 1,
    topicKey: key,
    title: resolveTitle(key, 1),
    categoryLabel: '1. Sınıf Geometri'
  });
});

// 2. Sayılar ve Nicelikler
const g1Sayilar = [
  'nesne_sayisi',
  'sira_sayilari',
  'cok_az_esit',
  'ritmik_ileri_1',
  'ritmik_ileri_2',
  'ritmik_ileri_5',
  'ritmik_ileri_10',
  'ritmik_geri_1',
  'ritmik_geri_2',
  'ritmik_geri_10'
];
g1Sayilar.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g1_${key}`,
    type: 'grade_topic',
    grade: 1,
    topicKey: key,
    title: resolveTitle(key, 1),
    categoryLabel: '1. Sınıf Sayılar'
  });
});

// 3. İşlemlerden Cebirsel Düşünmeye
const g1Islemler = [
  'toplama_20_ici',
  'toplama_onluk',
  'verilmeyen_toplanan',
  'zihinden_toplama',
  'tek_islem_toplama_problemleri',
  'iki_islem_toplama_problemleri',
  'cikarma_20_ici',
  'cikarma_onluk',
  'zihinden_cikarma',
  'tek_islem_cikarma_problemleri',
  'iki_islem_cikarma_problemleri',
  'toplama_cikarma_problemleri'
];
g1Islemler.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g1_${key}`,
    type: 'grade_topic',
    grade: 1,
    topicKey: key,
    title: resolveTitle(key, 1),
    categoryLabel: '1. Sınıf İşlemler'
  });
});
ALL_ACTIVITIES_LIST.push({
  id: 'g1_sayi_dogrusu',
  type: 'sayi_dogrusu',
  grade: 1,
  topicKey: 'sayi_dogrusu',
  title: 'Sayı Doğrusunda Zıplama',
  categoryLabel: '1. Sınıf İşlemler'
});

// 4. Veri İşleme & Ölçme
const g1Olcme = ['veri_grafik'];
g1Olcme.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g1_${key}`,
    type: 'grade_topic',
    grade: 1,
    topicKey: key,
    title: resolveTitle(key, 1),
    categoryLabel: '1. Sınıf Veri ve Ölçme'
  });
});

// 5. Diğer Oyunlar (1. Sınıf Mini Oyunları)
const g1Diger = [
  'halat_toplama_1', 'halat_cikarma_1',
  'sureli_toplama_cikarma', 'sureli_on_tamamlama',
  'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
];
g1Diger.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g1_${key}`,
    type: 'grade_topic',
    grade: 1,
    topicKey: key,
    title: resolveTitle(key, 1),
    categoryLabel: '1. Sınıf Diğer Oyunlar'
  });
});
ALL_ACTIVITIES_LIST.push({
  id: 'g1_hizli_okuma',
  type: 'hizli_okuma',
  grade: 1,
  topicKey: 'hizli_okuma',
  title: 'Hızlı Okuma ve Göz Egzersizi',
  categoryLabel: '1. Sınıf Diğer Oyunlar'
});

// 1. Sınıf Okuma Yazma Etkinlikleri (1. Sınıf sırasının devamı)
OKUMA_YAZMA_ACTIVITIES.forEach(act => {
  ALL_ACTIVITIES_LIST.push({
    id: `g1_oy_${act.id}`,
    type: 'okuma_yazma',
    grade: 1,
    topicKey: act.id,
    title: act.title,
    categoryLabel: '1. Sınıf Okuma Yazma'
  });
});

// ==========================================
// 2. SINIF: Müfredat Sırasına Göre
// ==========================================
// 1. Nesnelerin Geometrisi
const g2Geometri = [
  'geometrik_sekil_cisim',
  'geometri_tahtasi',
  'yuz_ayrit_kose',
  'geometrik_oruntu',
  'uzamsal_iliskiler_simetri',
  'sivi_olcme',
  'sivi_tahmin_akvaryum',
  'tartma_olcme',
  'cisimler_acilimi'
];
g2Geometri.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g2_${key}`,
    type: key === 'geometri_tahtasi' 
      ? 'geoboard' 
      : key === 'cisimler_acilimi' 
      ? 'geometric_nets' 
      : key === 'sivi_tahmin_akvaryum'
      ? 'sivi_tahmin_akvaryum'
      : 'grade_topic',
    grade: 2,
    topicKey: key,
    title: resolveTitle(key, 2),
    categoryLabel: '2. Sınıf Geometri'
  });
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_simetri_aynasi',
  type: 'simetri_aynasi',
  grade: 2,
  topicKey: 'simetri_aynasi',
  title: 'Simetri Aynası ve Desen Tamamlama',
  categoryLabel: '2. Sınıf Geometri'
});

// 2. Sayılar ve Nicelikler
const g2Sayilar = [
  'nesne_sayisi',
  'sayi_basketi',
  'sayi_basamak_degeri',
  'en_yakin_onluk_oyunu',
  'en_yakin_onluk',
  'deste_duzine',
  'kesirler',
  'sayi_karsilastirma',
  'sira_sayilari',
  'paralarimiz',
  'zaman_olcme',
  'uzunluk_olcme',
  'ritmik_balon_3',
  'ritmik_balon_4',
  'ritmik_balon_5',
  'ritmik_balon_6',
  'ritmik_ileri_2',
  'ritmik_ileri_3',
  'ritmik_ileri_4',
  'ritmik_ileri_5',
  'ritmik_ileri_10',
  'ritmik_geri_2',
  'ritmik_geri_10',
  'saat_tam',
  'saat_yarim',
  'saat_ceyrek_gece',
  'saat_ceyrek_kala'
];
g2Sayilar.forEach(key => {
  let itemType: ActivityRegistryItem['type'] = 'grade_topic';
  if (key === 'sayi_basketi') itemType = 'sayi_basketi';
  else if (key.startsWith('ritmik_balon_')) itemType = 'ritmik_balon';
  else if (key === 'en_yakin_onluk_oyunu') itemType = 'onluk_yuvarlama_oyunu';

  ALL_ACTIVITIES_LIST.push({
    id: `g2_${key}`,
    type: itemType,
    grade: 2,
    topicKey: key,
    title: resolveTitle(key, 2),
    categoryLabel: '2. Sınıf Sayılar'
  });
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_cetvel_iletki',
  type: 'cetvel_iletki',
  grade: 2,
  topicKey: 'cetvel_iletki',
  title: 'Sanal Cetvel ve İletki Atölyesi',
  categoryLabel: '2. Sınıf Sayılar'
});

// 3. İşlemlerden Cebirsel Düşünmeye
const g2Islemler = [
  'toplama_eldesiz_50',
  'toplama_eldeli_50',
  'eldeli_toplama_gorsel',
  'verilmeyen_toplanani_bul',
  'zihinden_toplama',
  'tek_islem_toplama_problemleri',
  'iki_islem_toplama_problemleri',
  'cikarma_onluksuz_50',
  'cikarma_onluklu_50',
  'onluk_bozmali_cikarma_gorsel',
  'paralarla_onluk_bozma',
  'kar_parkuru_cikarma_yarisi',
  'zihinden_cikarma',
  'tek_islem_cikarma_problemleri',
  'iki_islem_cikarma_problemleri',
  'toplama_cikarma_problemleri',
  'ardisik_toplama',
  'ritmik_carpim',
  'esit_paylastirma',
  'ardisik_cikarma',
  'kalansiz_bolme'
];
g2Islemler.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g2_${key}`,
    type: key === 'eldeli_toplama_gorsel'
      ? 'eldeli_toplama_gorsel'
      : key === 'onluk_bozmali_cikarma_gorsel'
        ? 'onluk_bozmali_cikarma_gorsel'
        : key === 'paralarla_onluk_bozma'
          ? 'paralarla_onluk_bozma'
          : key === 'kar_parkuru_cikarma_yarisi'
            ? 'kar_parkuru_cikarma_yarisi'
            : 'grade_topic',
    grade: 2,
    topicKey: key,
    title: resolveTitle(key, 2),
    categoryLabel: '2. Sınıf İşlemler'
  });
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_sayi_dogrusu',
  type: 'sayi_dogrusu',
  grade: 2,
  topicKey: 'sayi_dogrusu',
  title: 'Sayı Doğrusunda Zıplama',
  categoryLabel: '2. Sınıf İşlemler'
});

// 4. Veri İşleme & Ölçme
const g2Olcme = ['veri_grafik', 'takvim_olcme'];
g2Olcme.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g2_${key}`,
    type: 'grade_topic',
    grade: 2,
    topicKey: key,
    title: resolveTitle(key, 2),
    categoryLabel: '2. Sınıf Veri ve Ölçme'
  });
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_cetele_grafik',
  type: 'cetele_grafik',
  grade: 2,
  topicKey: 'cetele_grafik',
  title: 'Çetele Tablosu ve Sütun Grafiği',
  categoryLabel: '2. Sınıf Veri ve Ölçme'
});

// ==========================================
// 2. SINIF TÜRKÇE DERSİ ETKİNLİKLERİ
// ==========================================
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_noktalama_video',
  type: 'lesson_video',
  grade: 2,
  title: 'Noktalama İşaretleri',
  categoryLabel: '2. Sınıf Türkçe',
  videoSrc: '/noktalama_isaretleri.mp4'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_noktalama_surukle',
  type: 'noktalama_surukle',
  grade: 2,
  title: 'Noktalama İşaretleri (Sürükle Bırak)',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_sozluk_sirala',
  type: 'sozluk_sirala',
  grade: 2,
  title: 'Sözlük Sıralama (Alfabe Portalı)',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_kelime_sirala',
  type: 'kelime_sirala',
  grade: 2,
  title: 'Kelime Sıralama (Sözlük Sırası)',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_zit_anlam',
  type: 'word_game',
  wordGameType: 'zit_anlam',
  grade: 2,
  title: 'Zıt Anlamlı Kelimeler',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_es_anlam',
  type: 'word_game',
  wordGameType: 'es_anlam',
  grade: 2,
  title: 'Eş Anlamlı Kelimeler',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_kuralli_cumle',
  type: 'kuralli_cumle',
  grade: 2,
  title: 'Kurallı Cümle Oluşturma',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_hece_sayisi',
  type: 'hece_sayisi',
  grade: 2,
  title: 'Kelimelerin Hece Sayısını Belirleme',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_hece_makasi',
  type: 'hece_makasi',
  grade: 2,
  title: 'Hece Makası (Hecelere Ayırma)',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_yazim_dedektifi',
  type: 'yazim_dedektifi',
  grade: 2,
  title: 'Yazım Yanlışı Dedektifi',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_dedektif_5n1k',
  type: 'dedektif_5n1k',
  grade: 2,
  title: '5N 1K Dedektifi',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_satir_sonu_hece',
  type: 'satir_sonu_hece',
  grade: 2,
  title: 'Satır Sonu Hece Ayırma',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_es_zit_eslestir',
  type: 'es_zit_eslestir',
  grade: 2,
  topicKey: 'es_zit_eslestir',
  title: 'Eş & Zıt Anlamlı Sürükle-Bırak',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_hizli_okuma',
  type: 'hizli_okuma',
  grade: 2,
  topicKey: 'hizli_okuma',
  title: 'Hızlı Okuma ve Göz Egzersizi',
  categoryLabel: '2. Sınıf Türkçe'
});
ALL_ACTIVITIES_LIST.push({
  id: 'g2_turkce_kisaltmalar_yazimi',
  type: 'kisaltmalar_yazimi',
  grade: 2,
  topicKey: 'kisaltmalar_yazimi',
  title: 'Kısaltmaların Yazımı',
  categoryLabel: '2. Sınıf Türkçe'
});

// ==========================================
// 2. SINIF HAYAT BİLGİSİ DERSİ ETKİNLİKLERİ
// ==========================================
export const G2_HAYAT_BILGISI_ACTIVITIES: ActivityRegistryItem[] = [
  {
    id: 'g2_hb_ailenin_onemi',
    type: 'ailenin_onemi',
    grade: 2,
    topicKey: 'ailenin_onemi',
    title: 'Ailenin Önemi',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_nezaket_gorgu_kurallari',
    type: 'nezaket_gorgu_kurallari',
    grade: 2,
    topicKey: 'nezaket_gorgu_kurallari',
    title: 'Nezaket ve Görgü Kuralları',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_trafik_levhalari',
    type: 'trafik_levhalari',
    grade: 2,
    topicKey: 'hb_trafik_levhalari',
    title: 'Trafik İşaret Levhaları (Sürükle-Bırak)',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_deprem_cantasi',
    type: 'deprem_cantasi',
    grade: 2,
    topicKey: 'deprem_cantasi',
    title: 'Deprem Çantası ve Afet Güvenliği',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_guvenli_internet',
    type: 'guvenli_internet',
    grade: 2,
    topicKey: 'hb_guvenli_internet',
    title: 'Güvenli İnternet Dünyası',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_saglikli_buyume',
    type: 'saglikli_buyume',
    grade: 2,
    topicKey: 'hb_saglikli_buyume',
    title: 'Sağlıklı Büyüme ve Alışkanlıklar',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_saglikli_tabak',
    type: 'saglikli_tabak',
    grade: 2,
    topicKey: 'saglikli_tabak',
    title: 'Sağlıklı Tabak Şefi',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_geri_donusum',
    type: 'geri_donusum',
    grade: 2,
    topicKey: 'geri_donusum',
    title: 'Geri Dönüşüm Kahramanı',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_istek_ihtiyac',
    type: 'istek_ihtiyac',
    grade: 2,
    topicKey: 'istek_ihtiyac',
    title: 'İstek mi, İhtiyaç mı?',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_mevsim_gardirobu',
    type: 'mevsim_gardirobu',
    grade: 2,
    topicKey: 'mevsim_gardirobu',
    title: 'Mevsim Gardırobu',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  },
  {
    id: 'g2_hb_karar_alma_video',
    type: 'lesson_video',
    topicKey: 'karar_alma',
    grade: 2,
    title: 'Karar Alma Süreci',
    categoryLabel: '2. Sınıf Hayat Bilgisi',
    videoSrc: '/karar_alma_sunum.mp4'
  },
  {
    id: 'g2_hb_saglikli_aliskanliklar_video',
    type: 'lesson_video',
    topicKey: 'saglikli_aliskanliklar',
    grade: 2,
    title: 'Sağlıklı Alışkanlıklar',
    categoryLabel: '2. Sınıf Hayat Bilgisi',
    videoSrc: '/saglikli_aliskanliklar_tanitim.mp4'
  },
  {
    id: 'g2_hb_adresimi_biliyorum',
    type: 'adresimi_biliyorum',
    topicKey: 'adresimi_biliyorum',
    grade: 2,
    title: 'Adresimi Biliyorum',
    categoryLabel: '2. Sınıf Hayat Bilgisi'
  }
];

G2_HAYAT_BILGISI_ACTIVITIES.forEach(act => ALL_ACTIVITIES_LIST.push(act));

// 5. Diğer Oyunlar (2. Sınıf Mini Oyunları)
const g2Diger = [
  'halat_toplama_2', 'halat_cikarma_2', 'halat_carpma_2', 'halat_bolme_2',
  'sureli_toplama_cikarma', 'sureli_carpma_bolme',
  'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
];
g2Diger.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g2_${key}`,
    type: 'grade_topic',
    grade: 2,
    topicKey: key,
    title: resolveTitle(key, 2),
    categoryLabel: '2. Sınıf Diğer Oyunlar'
  });
});

// ==========================================
// 3. SINIF: Müfredat Sırasına Göre
// ==========================================
// Tema 1: Sayılar ve Nicelikler (1)
const g3Tema1 = [
  'g3_uc_basamakli_okuma_yazma',
  'g3_sayi_cozumleme',
  'g3_sayi_siralama_karsilastirma',
  'g3_en_yakin_onluga_yuvarlama_100',
  'g3_en_yakin_onluga_yuvarlama',
  'g3_onluk_yuvarlama_oyunu',
  'g3_en_yakin_yuzluge_yuvarlama',
  'g3_yuzluk_yuvarlama_oyunu',
  'ritmik_balon_6',
  'ritmik_balon_7',
  'ritmik_balon_8',
  'ritmik_balon_9',
  'g3_ritmik_6',
  'g3_ritmik_7',
  'g3_ritmik_8',
  'g3_ritmik_9',
  'g3_ritmik_10',
  'g3_ritmik_100',
  'g3_tek_cift_20ye_kadar_islemler',
  'g3_tek_cift_sayilar',
  'g3_sayi_sekil_oruntuleri',
  'g3_nesne_tahmin_karsilastirma'
];
g3Tema1.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g3_${key}`,
    type: key.startsWith('ritmik_balon_') ? 'ritmik_balon' : key.endsWith('_yuvarlama_oyunu') ? 'onluk_yuvarlama_oyunu' : 'grade_topic',
    grade: 3,
    topicKey: key,
    title: resolveTitle(key, 3),
    categoryLabel: '3. Sınıf Sayılar (1)'
  });
});

// Tema 2: Sayılar ve Nicelikler (2)
const g3Tema2 = [
  'g3_birim_kesirler',
  'g3_pay_payda_modelleme',
  'g3_payda_10_100_kesir',
  'g3_zaman_olcme',
  'g3_uzunluk_kutle_sivi',
  'g3_paralarimiz_lira_kurus'
];
g3Tema2.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g3_${key}`,
    type: 'grade_topic',
    grade: 3,
    topicKey: key,
    title: resolveTitle(key, 3),
    categoryLabel: '3. Sınıf Sayılar (2)'
  });
});
ALL_ACTIVITIES_LIST.push({
  id: 'g3_sayi_dogrusu',
  type: 'sayi_dogrusu',
  grade: 3,
  topicKey: 'sayi_dogrusu',
  title: 'Sayı Doğrusunda Zıplama',
  categoryLabel: '3. Sınıf Sayılar (2)'
});

// Tema 3: İşlemlerden Cebirsel Düşünmeye
const g3Tema3 = [
  'g3_zihinden_toplama_cikarma_tahmin',
  'g3_toplama_cikarma_problemleri',
  'g3_carpma_bolme_pratik',
  'g3_verilmeyen_ogeyi_bulma'
];
g3Tema3.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g3_${key}`,
    type: 'grade_topic',
    grade: 3,
    topicKey: key,
    title: resolveTitle(key, 3),
    categoryLabel: '3. Sınıf İşlemler'
  });
});

// Tema 4: Nesnelerin Geometrisi ve Ölçme
const g3Tema4 = [
  'g3_geometrik_cisimler_ozellikleri',
  'g3_temel_geometri_kavramlari',
  'g3_cevre_ve_olculebilir_nitelikler',
  'cisimler_acilimi'
];
g3Tema4.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g3_${key}`,
    type: key === 'cisimler_acilimi' ? 'geometric_nets' : 'grade_topic',
    grade: 3,
    topicKey: key,
    title: resolveTitle(key, 3),
    categoryLabel: '3. Sınıf Geometri'
  });
});
ALL_ACTIVITIES_LIST.push(
  {
    id: 'g3_simetri_aynasi',
    type: 'simetri_aynasi',
    grade: 3,
    topicKey: 'simetri_aynasi',
    title: 'Simetri Aynası ve Desen Tamamlama',
    categoryLabel: '3. Sınıf Geometri'
  },
  {
    id: 'g3_cetvel_iletki',
    type: 'cetvel_iletki',
    grade: 3,
    topicKey: 'cetvel_iletki',
    title: 'Sanal Cetvel ve İletki Atölyesi',
    categoryLabel: '3. Sınıf Geometri'
  },
  {
    id: 'g3_cetele_grafik',
    type: 'cetele_grafik',
    grade: 3,
    topicKey: 'cetele_grafik',
    title: 'Çetele Tablosu ve Sütun Grafiği',
    categoryLabel: '3. Sınıf Geometri'
  },
  {
    id: 'g3_elektrik_devresi',
    type: 'elektrik_devresi',
    grade: 3,
    topicKey: 'elektrik_devresi',
    title: 'Basit Elektrik Devresi Laboratuvarı',
    categoryLabel: '3. Sınıf Fen & Sosyal'
  },
  {
    id: 'g3_miknatis_madde',
    type: 'miknatis_madde',
    grade: 3,
    topicKey: 'miknatis_madde',
    title: 'Mıknatıs ve Maddenin Halleri Deneyi',
    categoryLabel: '3. Sınıf Fen & Sosyal'
  },
  {
    id: 'g3_turkiye_yonler',
    type: 'turkiye_yonler',
    grade: 3,
    topicKey: 'turkiye_yonler',
    title: 'Türkiye Haritası ve Yön Bulma',
    categoryLabel: '3. Sınıf Fen & Sosyal'
  },
  {
    id: 'g3_deprem_cantasi',
    type: 'deprem_cantasi',
    grade: 3,
    topicKey: 'deprem_cantasi',
    title: 'Deprem Çantası ve Afet Güvenliği',
    categoryLabel: '3. Sınıf Fen & Sosyal'
  },
  {
    id: 'g3_es_zit_eslestir',
    type: 'es_zit_eslestir',
    grade: 3,
    topicKey: 'es_zit_eslestir',
    title: 'Eş & Zıt Anlamlı Sürükle-Bırak',
    categoryLabel: '3. Sınıf Fen & Sosyal'
  },
  {
    id: 'g3_hizli_okuma',
    type: 'hizli_okuma',
    grade: 3,
    topicKey: 'hizli_okuma',
    title: 'Hızlı Okuma ve Göz Egzersizi',
    categoryLabel: '3. Sınıf Fen & Sosyal'
  }
);

// 5. Diğer Oyunlar (3. Sınıf Mini Oyunları)
const g3Diger = [
  'halat_toplama_3', 'halat_cikarma_3', 'halat_carpma_3', 'halat_bolme_3',
  'sureli_carpma_3', 'sureli_bolme_3', 'sureli_carpma_bolme', 'sureli_toplama_cikarma',
  'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
];
g3Diger.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g3_${key}`,
    type: 'grade_topic',
    grade: 3,
    topicKey: key,
    title: resolveTitle(key, 3),
    categoryLabel: '3. Sınıf Diğer Oyunlar'
  });
});

// ==========================================
// 4. SINIF: Müfredat Sırasına Göre
// ==========================================
// Tema 1: Sayılar ve Nicelikler (1)
const g4Tema1 = [
  'ritmik_balon_6',
  'ritmik_balon_7',
  'ritmik_balon_8',
  'ritmik_balon_9',
  'g4_sayi_okuma_yazma',
  'g4_basamak_ve_cozumleme',
  'g4_sayi_siralama',
  'g4_en_yakin_onluk_yuzluk',
  'g4_onluk_yuvarlama_oyunu',
  'g4_yuzluk_yuvarlama_oyunu',
  'g4_ritmik_yuzer_biner',
  'g4_sayi_sekil_oruntuleri'
];
g4Tema1.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g4_${key}`,
    type: key.startsWith('ritmik_balon_') ? 'ritmik_balon' : key.endsWith('_yuvarlama_oyunu') ? 'onluk_yuvarlama_oyunu' : 'grade_topic',
    grade: 4,
    topicKey: key,
    title: resolveTitle(key, 4),
    categoryLabel: '4. Sınıf Sayılar (1)'
  });
});

// Tema 2: Sayılar ve Nicelikler (2)
const g4Tema2 = [
  'g4_kesir_cesitleri_modelleme',
  'g4_birim_kesirler_karsilastirma',
  'g4_paydalari_esit_kesir_islemleri',
  'g4_uzunluk_olculeri_donusum',
  'g4_kutle_olculeri_ton_kg_g'
];
g4Tema2.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g4_${key}`,
    type: 'grade_topic',
    grade: 4,
    topicKey: key,
    title: resolveTitle(key, 4),
    categoryLabel: '4. Sınıf Kesirler & Ölçme'
  });
});

// Tema 3: İşlemlerden Cebirsel Düşünmeye
const g4Tema3 = [
  'g4_dort_islem_toplama_cikarma',
  'g4_carpma_islemi_3basamakli',
  'g4_kisa_yoldan_carpma_5',
  'g4_kisa_yoldan_carpma_50',
  'g4_kisa_yoldan_carpma_25',
  'g4_bolme_islemi_4basamakli',
  'g4_zihinden_carpma_bolme_10_100_1000',
  'g4_esitlik_ve_verilmeyen_deger'
];
g4Tema3.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g4_${key}`,
    type: 'grade_topic',
    grade: 4,
    topicKey: key,
    title: resolveTitle(key, 4),
    categoryLabel: '4. Sınıf İşlemler'
  });
});

// Tema 4: Geometri, Veri ve Olasılık
const g4Tema4 = [
  'g4_geometrik_cisimler',
  'g4_cevre_uzunlugu',
  'g4_alan_tahmini_ve_birim_kare',
  'g4_dogru_isin_dogru_parcasi_acilar',
  'g4_simetri_dogrulari',
  'g4_sutun_grafigi_ve_tablolar',
  'g4_olaylarin_olasiligi',
  'cisimler_acilimi'
];
g4Tema4.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g4_${key}`,
    type: key === 'cisimler_acilimi' ? 'geometric_nets' : 'grade_topic',
    grade: 4,
    topicKey: key,
    title: resolveTitle(key, 4),
    categoryLabel: '4. Sınıf Geometri & Veri'
  });
});
ALL_ACTIVITIES_LIST.push(
  {
    id: 'g4_simetri_aynasi',
    type: 'simetri_aynasi',
    grade: 4,
    topicKey: 'simetri_aynasi',
    title: 'Simetri Aynası ve Desen Tamamlama',
    categoryLabel: '4. Sınıf Geometri & Veri'
  },
  {
    id: 'g4_cetvel_iletki',
    type: 'cetvel_iletki',
    grade: 4,
    topicKey: 'cetvel_iletki',
    title: 'Sanal Cetvel ve İletki Atölyesi',
    categoryLabel: '4. Sınıf Geometri & Veri'
  },
  {
    id: 'g4_cetele_grafik',
    type: 'cetele_grafik',
    grade: 4,
    topicKey: 'cetele_grafik',
    title: 'Çetele Tablosu ve Sütun Grafiği',
    categoryLabel: '4. Sınıf Geometri & Veri'
  },
  {
    id: 'g4_elektrik_devresi',
    type: 'elektrik_devresi',
    grade: 4,
    topicKey: 'elektrik_devresi',
    title: 'Basit Elektrik Devresi Laboratuvarı',
    categoryLabel: '4. Sınıf Fen & Sosyal'
  },
  {
    id: 'g4_miknatis_madde',
    type: 'miknatis_madde',
    grade: 4,
    topicKey: 'miknatis_madde',
    title: 'Mıknatıs ve Maddenin Halleri Deneyi',
    categoryLabel: '4. Sınıf Fen & Sosyal'
  },
  {
    id: 'g4_turkiye_yonler',
    type: 'turkiye_yonler',
    grade: 4,
    topicKey: 'turkiye_yonler',
    title: 'Türkiye Haritası ve Yön Bulma',
    categoryLabel: '4. Sınıf Fen & Sosyal'
  },
  {
    id: 'g4_deprem_cantasi',
    type: 'deprem_cantasi',
    grade: 4,
    topicKey: 'deprem_cantasi',
    title: 'Deprem Çantası ve Afet Güvenliği',
    categoryLabel: '4. Sınıf Fen & Sosyal'
  },
  {
    id: 'g4_es_zit_eslestir',
    type: 'es_zit_eslestir',
    grade: 4,
    topicKey: 'es_zit_eslestir',
    title: 'Eş & Zıt Anlamlı Sürükle-Bırak',
    categoryLabel: '4. Sınıf Fen & Sosyal'
  },
  {
    id: 'g4_hizli_okuma',
    type: 'hizli_okuma',
    grade: 4,
    topicKey: 'hizli_okuma',
    title: 'Hızlı Okuma ve Göz Egzersizi',
    categoryLabel: '4. Sınıf Fen & Sosyal'
  }
);

// 5. Diğer Oyunlar (4. Sınıf Mini Oyunları)
const g4Diger = [
  'halat_toplama_4', 'halat_cikarma_4', 'halat_carpma_4', 'halat_bolme_4',
  'sureli_carpma_4', 'sureli_bolme_4', 'sureli_carpma_bolme', 'sureli_toplama_cikarma',
  'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
];
g4Diger.forEach(key => {
  ALL_ACTIVITIES_LIST.push({
    id: `g4_${key}`,
    type: 'grade_topic',
    grade: 4,
    topicKey: key,
    title: resolveTitle(key, 4),
    categoryLabel: '4. Sınıf Diğer Oyunlar'
  });
});

// ==========================================
// GENEL DİĞER OYUNLAR & İNGİLİZCE (Tüm Hub Listesi - 20 Özel Oyun Sıralı)
// ==========================================
export const OTHER_GAMES_HUB_LIST: ActivityRegistryItem[] = [
  {
    id: 'other_kodlama_mutfagi',
    type: 'kodlama_mutfagi',
    title: 'Kodlama & Algoritma Mutfağı',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_ritmik_balon_solo',
    type: 'ritmik_balon',
    topicKey: 'ritmik_balon_3',
    title: 'Tek Kişilik Ritmik Balon Patlatma',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_ritmik_balon',
    type: 'ritmik_balon',
    topicKey: 'ritmik_balon_3',
    title: 'Ritmik Balon Patlatma Düellosu',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_carpim_balon',
    type: 'carpim_balon',
    topicKey: 'carpim_balon_2',
    title: 'Çarpım Tablosu Balon Düellosu',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_sozluk_sirala',
    type: 'sozluk_sirala',
    title: 'Sözlük Sıralama (Alfabe Portalı)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_kelime_sirala',
    type: 'kelime_sirala',
    title: 'Kelime Sıralama (Sözlük Sırası)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_hece_makasi',
    type: 'hece_makasi',
    title: 'Hece Makası (Hecelere Ayırma)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_yazim_dedektifi',
    type: 'yazim_dedektifi',
    title: 'Yazım Yanlışı Dedektifi',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_aynisini_bul',
    type: 'aynisini_bul',
    title: 'Aynısını Bul (2 Kişilik)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_onu_bul',
    type: 'onu_bul',
    title: "10'u Bul (2 Kişilik)",
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_yirmiyi_bul',
    type: 'yirmiyi_bul',
    title: "20'yi Bul (2 Kişilik)",
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_xox',
    type: 'xox',
    title: 'XOX & Zeka Düellosu',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_zit_anlam',
    type: 'word_game',
    wordGameType: 'zit_anlam',
    title: 'Zıt Anlamlı Kelimeler',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_es_anlam',
    type: 'word_game',
    wordGameType: 'es_anlam',
    title: 'Eş Anlamlı Kelimeler',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_3d_lab',
    type: '3d_lab',
    title: '3D Geometri & Şekil Laboratuvarı',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_geoboard',
    type: 'geoboard',
    title: 'Geometri Tahtası',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_cisimler_acilimi',
    type: 'geometric_nets',
    title: 'Geometrik Cisimler Açılımı',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_kuralli_cumle',
    type: 'kuralli_cumle',
    title: 'Kurallı Cümle Oluştur',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_geometrik_sekilleri_bul',
    type: 'geometrik_sekilleri_bul',
    title: 'Geometrik Cisimleri Bul',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_dedektif_5n1k',
    type: 'dedektif_5n1k',
    title: '5N 1K Dedektifi',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_satir_sonu_hece',
    type: 'satir_sonu_hece',
    title: 'Satır Sonu Hece Ayırma',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_noktalama_avcisi',
    type: 'noktalama_avcisi',
    title: 'Noktalama İşareti Avcısı',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_harf_corbasi',
    type: 'harf_corbasi',
    title: 'Harf Çorbası / Anagram',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_geri_donusum',
    type: 'geri_donusum',
    title: 'Geri Dönüşüm Kahramanı (Doğada Hayat)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_saglikli_tabak',
    type: 'saglikli_tabak',
    title: 'Sağlıklı Tabak Şefi',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_istek_ihtiyac',
    type: 'istek_ihtiyac',
    title: 'İstek mi, İhtiyaç mı?',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_mevsim_gardirobu',
    type: 'mevsim_gardirobu',
    title: 'Mevsim Gardırobu',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_abluka',
    type: 'abluka',
    title: 'Abluka Zeka Oyunu',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_kure',
    type: 'kure',
    title: 'Küre Zeka Oyunu',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_pentago',
    type: 'pentago',
    title: 'Pentago (Dönen Bloklar)',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_qbitz',
    type: 'qbitz',
    title: 'Q-Bitz (2 Kişilik Görsel Küp Yarışı)',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_dortlu_sira',
    type: 'dortlu_sira',
    title: 'Dörtlü Sıra (Connect 4)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_trafikten_cikis',
    type: 'trafikten_cikis',
    title: 'Trafikten Çıkış (Akıllı Otopark)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_hafiza_melodisi',
    type: 'hafiza_melodisi',
    title: 'Hafıza Melodisi (Renk & Nota)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_hanoi_kulesi',
    type: 'hanoi_kulesi',
    title: 'Hanoi Kulesi (Mantık Halkaları)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_farkli_olani_bul',
    type: 'farkli_olani_bul',
    title: 'Farklı Olanı Bul',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_gorselli_sudoku',
    type: 'gorselli_sudoku',
    title: '2 Kişilik Görselli Sudoku (4x4 & 6x6)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_sudoku',
    type: 'sudoku',
    title: 'Sudoku Zeka Oyunu (4x4 & 6x6)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_sivi_tahmin_akvaryum',
    type: 'sivi_tahmin_akvaryum',
    title: 'Sıvı Ölçme Tahmini (Akvaryum & Kova & Sürahi)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_saat_zaman',
    type: 'saat_zaman',
    title: 'İnteraktif Saat & Zaman Laboratuvarı',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_market_kasasi',
    type: 'market_kasasi',
    title: 'Bakkal & Market Kasası (Paralarımız)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_kesir_duvari_pizza',
    type: 'kesir_duvari_pizza',
    title: 'Kesir Duvarı & Pizza Dilimleme',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_es_sesli',
    type: 'es_sesli',
    title: 'Eş Sesli (Sesteş) Kelimeler Dedektifi',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_denge_terazisi',
    type: 'denge_terazisi',
    title: 'Eşit Kollu Denge Terazisi (Tartma & Kütle)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_yerli_teknoloji_filosu',
    type: 'yerli_teknoloji_filosu',
    title: 'Yerli Teknoloji Filosu (Kara - Hava - Deniz)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_yerli_muhendislik_atolyesi',
    type: 'yerli_muhendislik_atolyesi',
    title: 'Yerli Mühendislik Atölyesi (Görev & Araç)',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_yerli_kimim_ben',
    type: 'yerli_kimim_ben',
    title: 'Kimim Ben? Yerli Araç Tahmini',
    categoryLabel: 'Diğer Oyunlar'
  },
  {
    id: 'other_yerli_savunma_puzzle',
    type: 'yerli_savunma_puzzle',
    title: 'Yerli Araçlar 3×3 Puzzle',
    categoryLabel: 'Diğer Oyunlar'
  }
];

/**
 * 8. Akıl ve Zeka Oyunları Hub'ındaki TÜM oyunların birebir ekran sırasına göre listesi.
 * Üst araç çubuğundaki İleri / Geri butonları bu listede eksiksiz ve sırayla dolaşır.
 */
export const AKIL_ZEKA_GAMES_LIST: ActivityRegistryItem[] = [
  {
    id: 'other_qbitz',
    type: 'qbitz',
    title: 'Q-Bitz (2 Kişilik)',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_pentago',
    type: 'pentago',
    title: 'Pentago',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_dortlu_sira',
    type: 'dortlu_sira',
    title: 'Dörtlü Sıra',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_trafikten_cikis',
    type: 'trafikten_cikis',
    title: 'Trafikten Çıkış',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_hafiza_melodisi',
    type: 'hafiza_melodisi',
    title: 'Hafıza Melodisi',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_hanoi_kulesi',
    type: 'hanoi_kulesi',
    title: 'Hanoi Kulesi',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_kure',
    type: 'kure',
    title: 'Küre Zeka Oyunu',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_abluka',
    type: 'abluka',
    title: 'Abluka Zeka Oyunu',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_farkli_olani_bul',
    type: 'farkli_olani_bul',
    title: 'Farklı Olanı Bul',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_gorselli_sudoku',
    type: 'gorselli_sudoku',
    title: '2 Kişilik Görselli Sudoku',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_sudoku',
    type: 'sudoku',
    title: 'Sudoku Zeka Oyunu',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_kodlama_mutfagi',
    type: 'kodlama_mutfagi',
    title: 'Kodlama & Algoritma Mutfağı',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_aynisini_bul',
    type: 'aynisini_bul',
    title: 'Aynısını Bul',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  },
  {
    id: 'other_xox',
    type: 'xox',
    title: 'XOX & Zeka Düellosu',
    categoryLabel: 'Akıl ve Zeka Oyunları'
  }
];

// 5. Diğer Oyunlar (8. Akıl ve Zeka Oyunları bölümünde yer alan 14 oyun tekrar edilmez; onlar en sonda 8. bölümde sırayla gelir)
const AKIL_ZEKA_TYPE_SET = new Set(AKIL_ZEKA_GAMES_LIST.map(g => g.type));
OTHER_GAMES_HUB_LIST.forEach(item => {
  if (!AKIL_ZEKA_TYPE_SET.has(item.type)) {
    ALL_ACTIVITIES_LIST.push(item);
  }
});

// ==========================================
// 6. İNGİLİZCE OYUNLAR
// ==========================================
ALL_ACTIVITIES_LIST.push({
  id: 'other_ingilizce',
  type: 'word_game',
  wordGameType: 'ingilizce',
  title: 'İngilizce Kelime Oyunu',
  categoryLabel: '6. İngilizce Oyunlar'
});

ALL_ACTIVITIES_LIST.push({
  id: 'english_school_life',
  type: 'school_life',
  title: 'School Life (Okul Hayatı)',
  categoryLabel: '6. İngilizce Oyunlar'
});

// ==========================================
// 7. BİLSEM ETKİNLİKLERİ (1., 2. ve 3. Sınıf Düzeyleri Sırayla)
// ==========================================
([1, 2, 3] as BilsemGrade[]).forEach(bGrade => {
  getActivitiesForGrade(bGrade).forEach(act => {
    ALL_ACTIVITIES_LIST.push({
      id: `bilsem_g${bGrade}_${act.id}`,
      type: 'bilsem',
      grade: bGrade,
      topicKey: act.id,
      title: act.title,
      categoryLabel: `7. BİLSEM · ${bGrade}. Sınıf`
    });
  });
});

// ==========================================
// 8. AKIL VE ZEKA OYUNLARI (14 Oyun Ekran Sırasıyla)
// ==========================================
AKIL_ZEKA_GAMES_LIST.forEach(item => {
  ALL_ACTIVITIES_LIST.push({
    ...item,
    id: `akil_zeka_${item.type}`,
    categoryLabel: '8. Akıl ve Zeka Oyunları'
  });
});

export const getGradeOtherGamesList = (grade: 1 | 2 | 3 | 4): ActivityRegistryItem[] => {
  let topicKeys: string[] = [];
  if (grade === 1) {
    topicKeys = [
      'halat_toplama_1', 'halat_cikarma_1',
      'sureli_toplama_cikarma', 'sureli_on_tamamlama',
      'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
    ];
  } else if (grade === 2) {
    topicKeys = [
      'halat_toplama_2', 'halat_cikarma_2', 'halat_carpma_2', 'halat_bolme_2',
      'sureli_toplama_cikarma', 'sureli_carpma_bolme',
      'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
    ];
  } else if (grade === 3) {
    topicKeys = [
      'halat_toplama_3', 'halat_cikarma_3', 'halat_carpma_3', 'halat_bolme_3',
      'sureli_carpma_3', 'sureli_bolme_3', 'sureli_carpma_bolme', 'sureli_toplama_cikarma',
      'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
    ];
  } else {
    topicKeys = [
      'halat_toplama_4', 'halat_cikarma_4', 'halat_carpma_4', 'halat_bolme_4',
      'sureli_carpma_4', 'sureli_bolme_4', 'sureli_carpma_bolme', 'sureli_toplama_cikarma',
      'balon_patlatma_mat', 'matematik_hafiza', 'hizli_islem_carki', 'sayi_dedektifi', 'ritim_labirent', 'geometri_eslestirme'
    ];
  }

  const topicItems: ActivityRegistryItem[] = topicKeys.map(key => ({
    id: `g${grade}_${key}`,
    type: 'grade_topic',
    grade,
    topicKey: key,
    title: resolveTitle(key, grade),
    categoryLabel: `${grade}. Sınıf Diğer Oyunlar`
  }));

  return topicItems;
};

export const findActivityIndex = (
  type?: ActivityRegistryItem['type'],
  topicKey?: string,
  grade?: number | null,
  wordGameType?: 'zit_anlam' | 'es_anlam' | 'ingilizce' | null,
  preferOtherHub?: boolean
): number => {
  if (preferOtherHub) {
    const isHubId = (id: string) => id.startsWith('other_') || id.startsWith('akil_zeka_');
    if (wordGameType) {
      const idx = ALL_ACTIVITIES_LIST.findIndex(a => isHubId(a.id) && a.type === 'word_game' && a.wordGameType === wordGameType);
      if (idx !== -1) return idx;
    }
    if (topicKey) {
      const idx = ALL_ACTIVITIES_LIST.findIndex(a => isHubId(a.id) && (a.topicKey === topicKey || a.id === `other_${topicKey}` || a.id === `akil_zeka_${topicKey}` || a.id.includes(topicKey)));
      if (idx !== -1) return idx;
    }
    if (type) {
      const idx = ALL_ACTIVITIES_LIST.findIndex(a => isHubId(a.id) && a.type === type);
      if (idx !== -1) return idx;
    }
  }

  // If grade is specified (1, 2, 3, 4), strictly look within that grade first!
  if (grade) {
    if (wordGameType) {
      const wgIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.grade === grade && a.wordGameType === wordGameType);
      if (wgIdx !== -1) return wgIdx;
    }

    if (topicKey) {
      // 1. Exact match by topicKey & grade
      const exactIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.grade === grade && a.topicKey === topicKey);
      if (exactIdx !== -1) return exactIdx;

      // 2. Exact match by generated id (e.g. g2_kesirler)
      const idIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.grade === grade && (a.id === `g${grade}_${topicKey}` || a.id === topicKey));
      if (idIdx !== -1) return idIdx;

      // 3. Partial match inside the same grade
      const partialIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.grade === grade && (a.id.includes(topicKey) || (a.topicKey && a.topicKey.includes(topicKey))));
      if (partialIdx !== -1) return partialIdx;
    }

    if (type) {
      const typeIdx = ALL_ACTIVITIES_LIST.findIndex(a => a.grade === grade && a.type === type);
      if (typeIdx !== -1) return typeIdx;
    }
  }

  // Special topic mappings fallback (when no grade was matched or grade is null)
  if (wordGameType) {
    const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.type === 'word_game' && a.wordGameType === wordGameType && (!grade || a.grade === grade));
    if (idx !== -1) return idx;
  }

  if (topicKey) {
    const idx = ALL_ACTIVITIES_LIST.findIndex(a => (a.topicKey === topicKey || a.id === topicKey || a.id.includes(topicKey)) && (!grade || a.grade === grade));
    if (idx !== -1) return idx;
  }

  if (type) {
    const idx = ALL_ACTIVITIES_LIST.findIndex(a => a.type === type && (!grade || a.grade === grade));
    if (idx !== -1) return idx;
  }

  return 0;
};