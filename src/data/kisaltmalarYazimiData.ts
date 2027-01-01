export interface KisaltmaRuleExample {
  short: string;
  full: string;
  withSuffix?: string;
  suffixReading?: string;
  isException?: boolean;
}

export interface KisaltmaRuleCard {
  id: string;
  orderLabel: string;
  title: string;
  accentColor: 'blue' | 'emerald' | 'amber' | 'rose';
  bullets: string[];
  highlightNote?: string;
  examples: KisaltmaRuleExample[];
}

export interface KisaltmaMatchPair {
  id: string;
  short: string;
  full: string;
}

export interface KisaltmaMatchRound {
  id: string;
  title: string;
  subtitle: string;
  pairs: KisaltmaMatchPair[];
}

export interface KisaltmaDotItem {
  id: string;
  fullWord: string;
  category: string;
  withDotForm: string;
  withoutDotForm: string;
  needsDot: boolean;
  ruleExplanation: string;
}

export interface KisaltmaQuizQuestion {
  id: string;
  topic: 'acilim' | 'yazim' | 'ekler' | 'cumle';
  topicLabel: string;
  prompt: string;
  highlightToken?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

/**
 * 2. Sınıf Türkçe - Kısaltmaların Yazımı Defter Notu Kartları
 * (Ekli 3 ders notu PDF'indeki tüm kurallar ve örneklerle birebir uyumludur.)
 */
export const KISALTMA_RULES: KisaltmaRuleCard[] = [
  {
    id: 'kurumlar',
    orderLabel: '1. Kural',
    title: 'Kurum, Kuruluş, Ülke ve Yön Adları',
    accentColor: 'blue',
    bullets: [
      'Her sözcüğün ilk harfi BÜYÜK yazılır.',
      'Araya ve sona NOKTA KONULMAZ.',
      'İstisna: Sadece T.C. (Türkiye Cumhuriyeti) ve T. (Türkçe) kısaltmalarında nokta konur.',
    ],
    highlightNote: 'T.C. ve T. büyük harfli olduğu hâlde nokta konulan özel kısaltmalardır.',
    examples: [
      { short: 'MEB', full: 'Millî Eğitim Bakanlığı' },
      { short: 'TBMM', full: 'Türkiye Büyük Millet Meclisi' },
      { short: 'TDK', full: 'Türk Dil Kurumu' },
      { short: 'TRT', full: 'Türkiye Radyo ve Televizyon Kurumu' },
      { short: 'THY', full: 'Türk Hava Yolları' },
      { short: 'AFAD', full: 'Afet ve Acil Durum Yönetim Başkanlığı' },
      { short: 'AKM', full: 'Atatürk Kültür Merkezi' },
      { short: 'EGM', full: 'Emniyet Genel Müdürlüğü' },
      { short: 'SGK', full: 'Sosyal Güvenlik Kurumu' },
      { short: 'TOKİ', full: 'Toplu Konut İdaresi' },
      { short: 'PTT', full: 'Posta ve Telgraf Teşkilatı' },
      { short: 'TSK', full: 'Türk Silahlı Kuvvetleri' },
      { short: 'TR', full: 'Türkiye' },
      { short: 'D / B / GB', full: 'Doğu / Batı / Güneybatı' },
      { short: 'T.C.', full: 'Türkiye Cumhuriyeti', isException: true },
      { short: 'T.', full: 'Türkçe', isException: true },
    ],
  },
  {
    id: 'unvan_adres_dil',
    orderLabel: '2. Kural',
    title: 'Diller, Unvanlar, Şehirler ve Adres Bilgileri',
    accentColor: 'emerald',
    bullets: [
      'İlk harf BÜYÜK, diğer harfler küçük yazılır.',
      'Kısaltmanın sonuna mutlaka NOKTA (.) KONUR.',
      'İlk harfle birlikte kelimeyi oluşturan temel harfler dikkate alınır.',
    ],
    examples: [
      { short: 'Dr.', full: 'Doktor' },
      { short: 'Prof.', full: 'Profesör' },
      { short: 'Av.', full: 'Avukat' },
      { short: 'Org.', full: 'Orgeneral' },
      { short: 'Müh.', full: 'Mühendis' },
      { short: 'Öğr.', full: 'Öğretmen' },
      { short: 'Ecz.', full: 'Eczane / Eczacı' },
      { short: 'Uzm.', full: 'Uzman' },
      { short: 'Mah.', full: 'Mahalle' },
      { short: 'Cad.', full: 'Cadde' },
      { short: 'Sok.', full: 'Sokak' },
      { short: 'Apt.', full: 'Apartman' },
      { short: 'No.', full: 'Numara' },
      { short: 'İng.', full: 'İngilizce' },
      { short: 'Alm.', full: 'Almanca' },
      { short: 'Rus.', full: 'Rusça' },
      { short: 'Ar.', full: 'Arapça' },
      { short: 'Fr.', full: 'Fransızca' },
      { short: 'İsp.', full: 'İspanyolca' },
      { short: 'İst.', full: 'İstanbul' },
      { short: 'Ank.', full: 'Ankara' },
      { short: 'Ant.', full: 'Antalya' },
      { short: 'Kon.', full: 'Konya' },
    ],
  },
  {
    id: 'olcu_gunluk',
    orderLabel: '3. Kural',
    title: 'Ölçü Birimleri ve Günlük Kısaltmalar',
    accentColor: 'amber',
    bullets: [
      'Ölçü birimleri KÜÇÜK HARFLERLE yazılır.',
      'Ölçü birimlerinin sonuna NOKTA KONULMAZ.',
      'Günlük hayatta sık kullanılan kısaltmaları doğru yazımına dikkat ederek okuruz.',
    ],
    examples: [
      { short: 'm', full: 'metre' },
      { short: 'cm', full: 'santimetre' },
      { short: 'km', full: 'kilometre' },
      { short: 'g', full: 'gram' },
      { short: 'kg', full: 'kilogram' },
      { short: 'TV', full: 'televizyon' },
      { short: 'SKT', full: 'son kullanma tarihi' },
      { short: 'AVM', full: 'alışveriş merkezi' },
      { short: 'TL', full: 'Türk Lirası' },
      { short: 'kr.', full: 'kuruş' },
    ],
  },
  {
    id: 'ekler',
    orderLabel: '4. Kural',
    title: 'Kısaltmalara Gelen Ekler ve Kesme İşareti',
    accentColor: 'rose',
    bullets: [
      "Büyük harfli kısaltmalarda ek, SON HARFİN OKUNUŞUNA göre gelir ve kesme işareti (') konur.",
      "Küçük harfli noktasız ölçülerde ek, KELİMENİN OKUNUŞUNA göre gelir ve kesme işareti (') konur.",
      'Sonunda NOKTA varsa kesme işareti KONULMAZ! İki noktalama işareti yan yana gelmez.',
    ],
    highlightNote: "Dikkat: TDK harfleri 'te-de-ke' diye okunur; bu yüzden TDK'nin yazılır!",
    examples: [
      { short: 'MEB', full: 'Millî Eğitim Bakanlığı', withSuffix: "MEB'de", suffixReading: 'me-e-be-de' },
      { short: 'TDK', full: 'Türk Dil Kurumu', withSuffix: "TDK'nin", suffixReading: 'te-de-ke-nin' },
      { short: 'TRT', full: 'Türkiye Radyo Televizyon', withSuffix: "TRT'ye", suffixReading: 'te-re-te-ye' },
      { short: 'TBMM', full: 'Türkiye Büyük Millet Meclisi', withSuffix: "TBMM'nin", suffixReading: 'te-be-me-me-nin' },
      { short: 'TL', full: 'Türk Lirası', withSuffix: "TL'nin", suffixReading: 'te-le-nin' },
      { short: 'kg', full: 'kilogram', withSuffix: "kg'dan", suffixReading: 'kilogramdan' },
      { short: 'cm', full: 'santimetre', withSuffix: "cm'nin", suffixReading: 'santimetrenin' },
      { short: 'm', full: 'metre', withSuffix: "m'lik", suffixReading: 'metrelik' },
      { short: 'Dr.', full: 'doktor', withSuffix: 'Dr.a', suffixReading: 'doktora (kesme yok!)' },
      { short: 'Cad.', full: 'cadde', withSuffix: 'Cad.nin', suffixReading: 'caddenin (kesme yok!)' },
      { short: 'kr.', full: 'kuruş', withSuffix: 'kr.un', suffixReading: 'kuruşun (kesme yok!)' },
    ],
  },
];

/**
 * Eşleştirme Turları (Her turda 4 kısaltma - 4 açılım)
 */
export const KISALTMA_MATCH_ROUNDS: KisaltmaMatchRound[] = [
  {
    id: 'kurumlar_1',
    title: 'Kurumlar 1',
    subtitle: 'Büyük harfli kurum kısaltmalarını açılımlarıyla eşleştir.',
    pairs: [
      { id: 'meb', short: 'MEB', full: 'Millî Eğitim Bakanlığı' },
      { id: 'tbmm', short: 'TBMM', full: 'Türkiye Büyük Millet Meclisi' },
      { id: 'tdk', short: 'TDK', full: 'Türk Dil Kurumu' },
      { id: 'trt', short: 'TRT', full: 'Türkiye Radyo ve Televizyon Kurumu' },
    ],
  },
  {
    id: 'kurumlar_2',
    title: 'Kurumlar 2',
    subtitle: 'Günlük hayatta sık gördüğümüz kurum kısaltmalarını eşleştir.',
    pairs: [
      { id: 'thy', short: 'THY', full: 'Türk Hava Yolları' },
      { id: 'afad', short: 'AFAD', full: 'Afet ve Acil Durum Yönetim Başkanlığı' },
      { id: 'akm', short: 'AKM', full: 'Atatürk Kültür Merkezi' },
      { id: 'egm', short: 'EGM', full: 'Emniyet Genel Müdürlüğü' },
    ],
  },
  {
    id: 'kurumlar_3',
    title: 'Ülke ve Kurumlar',
    subtitle: 'T.C. istisnasına dikkat ederek kısaltmaları eşleştir.',
    pairs: [
      { id: 'tc', short: 'T.C.', full: 'Türkiye Cumhuriyeti' },
      { id: 'sgk', short: 'SGK', full: 'Sosyal Güvenlik Kurumu' },
      { id: 'toki', short: 'TOKİ', full: 'Toplu Konut İdaresi' },
      { id: 'ptt', short: 'PTT', full: 'Posta ve Telgraf Teşkilatı' },
    ],
  },
  {
    id: 'unvanlar',
    title: 'Unvanlar',
    subtitle: 'Sonunda nokta bulunan unvan kısaltmalarını eşleştir.',
    pairs: [
      { id: 'dr', short: 'Dr.', full: 'Doktor' },
      { id: 'prof', short: 'Prof.', full: 'Profesör' },
      { id: 'av', short: 'Av.', full: 'Avukat' },
      { id: 'muh', short: 'Müh.', full: 'Mühendis' },
    ],
  },
  {
    id: 'adresler',
    title: 'Adres Bilgileri',
    subtitle: 'Adres yazarken kullandığımız noktalı kısaltmaları eşleştir.',
    pairs: [
      { id: 'mah', short: 'Mah.', full: 'Mahalle' },
      { id: 'cad', short: 'Cad.', full: 'Cadde' },
      { id: 'sok', short: 'Sok.', full: 'Sokak' },
      { id: 'apt', short: 'Apt.', full: 'Apartman' },
    ],
  },
  {
    id: 'diller_sehirler',
    title: 'Diller ve Şehirler',
    subtitle: 'Dil ve şehir adlarının kısaltmalarını açılımlarıyla eşleştir.',
    pairs: [
      { id: 'ing', short: 'İng.', full: 'İngilizce' },
      { id: 'alm', short: 'Alm.', full: 'Almanca' },
      { id: 'ist', short: 'İst.', full: 'İstanbul' },
      { id: 'ank', short: 'Ank.', full: 'Ankara' },
    ],
  },
  {
    id: 'olcu_gunluk',
    title: 'Ölçü ve Günlük Hayat',
    subtitle: 'Ölçü birimleri ile günlük hayat kısaltmalarını eşleştir.',
    pairs: [
      { id: 'cm', short: 'cm', full: 'santimetre' },
      { id: 'kg', short: 'kg', full: 'kilogram' },
      { id: 'skt', short: 'SKT', full: 'son kullanma tarihi' },
      { id: 'avm', short: 'AVM', full: 'alışveriş merkezi' },
    ],
  },
];

/**
 * "Noktalı mı, Noktasız mı?" Sınıflandırma Bankası
 * Öğrenci açılımı ve iki yazım şeklini görür, kurala göre doğru olanı seçer.
 */
export const KISALTMA_DOT_ITEMS: KisaltmaDotItem[] = [
  {
    id: 'dot_meb',
    fullWord: 'Millî Eğitim Bakanlığı',
    category: 'Kurum Adı',
    withDotForm: 'M.E.B.',
    withoutDotForm: 'MEB',
    needsDot: false,
    ruleExplanation: 'Kurum adları büyük harflerle yazılır ve araya ya da sona nokta konulmaz: MEB.',
  },
  {
    id: 'dot_tc',
    fullWord: 'Türkiye Cumhuriyeti',
    category: 'Özel İstisna',
    withDotForm: 'T.C.',
    withoutDotForm: 'TC',
    needsDot: true,
    ruleExplanation: 'Türkiye Cumhuriyeti kısaltması özel bir istisnadır; mutlaka nokta ile T.C. şeklinde yazılır.',
  },
  {
    id: 'dot_dr',
    fullWord: 'Doktor',
    category: 'Unvan',
    withDotForm: 'Dr.',
    withoutDotForm: 'Dr',
    needsDot: true,
    ruleExplanation: 'Unvan kısaltmaları büyük harfle başlar ve sonuna nokta konur: Dr.',
  },
  {
    id: 'dot_cm',
    fullWord: 'santimetre',
    category: 'Ölçü Birimi',
    withDotForm: 'cm.',
    withoutDotForm: 'cm',
    needsDot: false,
    ruleExplanation: 'Ölçü birimleri küçük harflerle yazılır ve sonuna nokta konulmaz: cm.',
  },
  {
    id: 'dot_mah',
    fullWord: 'Mahalle',
    category: 'Adres Bilgisi',
    withDotForm: 'Mah.',
    withoutDotForm: 'Mah',
    needsDot: true,
    ruleExplanation: 'Adres bilgileri büyük harfle başlar ve sonuna nokta konur: Mah.',
  },
  {
    id: 'dot_tbmm',
    fullWord: 'Türkiye Büyük Millet Meclisi',
    category: 'Kurum Adı',
    withDotForm: 'T.B.M.M.',
    withoutDotForm: 'TBMM',
    needsDot: false,
    ruleExplanation: 'Büyük harfli kurum kısaltmalarında nokta kullanılmaz: TBMM.',
  },
  {
    id: 'dot_ing',
    fullWord: 'İngilizce',
    category: 'Dil Adı',
    withDotForm: 'İng.',
    withoutDotForm: 'İng',
    needsDot: true,
    ruleExplanation: 'Dil adlarının kısaltması büyük harfle başlar ve sonuna nokta konur: İng.',
  },
  {
    id: 'dot_kg',
    fullWord: 'kilogram',
    category: 'Ölçü Birimi',
    withDotForm: 'kg.',
    withoutDotForm: 'kg',
    needsDot: false,
    ruleExplanation: 'Ölçü birimlerinin sonuna nokta konulmaz: kg.',
  },
  {
    id: 'dot_t',
    fullWord: 'Türkçe',
    category: 'Özel İstisna',
    withDotForm: 'T.',
    withoutDotForm: 'T',
    needsDot: true,
    ruleExplanation: 'Türkçe kelimesinin kısaltması T.C. gibi nokta konulan istisnadır: T.',
  },
  {
    id: 'dot_cad',
    fullWord: 'Cadde',
    category: 'Adres Bilgisi',
    withDotForm: 'Cad.',
    withoutDotForm: 'Cad',
    needsDot: true,
    ruleExplanation: 'Adres kısaltmalarının sonuna nokta konur: Cad.',
  },
  {
    id: 'dot_thy',
    fullWord: 'Türk Hava Yolları',
    category: 'Kurum Adı',
    withDotForm: 'T.H.Y.',
    withoutDotForm: 'THY',
    needsDot: false,
    ruleExplanation: 'Kurum kısaltmalarında nokta kullanılmaz: THY.',
  },
  {
    id: 'dot_m',
    fullWord: 'metre',
    category: 'Ölçü Birimi',
    withDotForm: 'm.',
    withoutDotForm: 'm',
    needsDot: false,
    ruleExplanation: 'Ölçü birimleri küçük harfle ve noktasız yazılır: m.',
  },
  {
    id: 'dot_av',
    fullWord: 'Avukat',
    category: 'Unvan',
    withDotForm: 'Av.',
    withoutDotForm: 'Av',
    needsDot: true,
    ruleExplanation: 'Unvan kısaltmalarının sonuna nokta konur: Av.',
  },
  {
    id: 'dot_tdk',
    fullWord: 'Türk Dil Kurumu',
    category: 'Kurum Adı',
    withDotForm: 'T.D.K.',
    withoutDotForm: 'TDK',
    needsDot: false,
    ruleExplanation: 'Kurum adları büyük harfle ve noktasız kısaltılır: TDK.',
  },
  {
    id: 'dot_ist',
    fullWord: 'İstanbul',
    category: 'Şehir Adı',
    withDotForm: 'İst.',
    withoutDotForm: 'İst',
    needsDot: true,
    ruleExplanation: 'Şehir kısaltmaları büyük harfle başlar ve sonuna nokta konur: İst.',
  },
  {
    id: 'dot_tl',
    fullWord: 'Türk Lirası',
    category: 'Para Birimi',
    withDotForm: 'T.L.',
    withoutDotForm: 'TL',
    needsDot: false,
    ruleExplanation: 'Türk Lirası büyük harflerle ve noktasız yazılır: TL.',
  },
  {
    id: 'dot_sok',
    fullWord: 'Sokak',
    category: 'Adres Bilgisi',
    withDotForm: 'Sok.',
    withoutDotForm: 'Sok',
    needsDot: true,
    ruleExplanation: 'Adres bilgilerinde sonuna nokta konur: Sok.',
  },
  {
    id: 'dot_km',
    fullWord: 'kilometre',
    category: 'Ölçü Birimi',
    withDotForm: 'km.',
    withoutDotForm: 'km',
    needsDot: false,
    ruleExplanation: 'Ölçü birimleri küçük harfle ve noktasız yazılır: km.',
  },
  {
    id: 'dot_prof',
    fullWord: 'Profesör',
    category: 'Unvan',
    withDotForm: 'Prof.',
    withoutDotForm: 'Prof',
    needsDot: true,
    ruleExplanation: 'Unvan kısaltmalarının sonuna nokta konur: Prof.',
  },
  {
    id: 'dot_afad',
    fullWord: 'Afet ve Acil Durum Yönetim Başkanlığı',
    category: 'Kurum Adı',
    withDotForm: 'A.F.A.D.',
    withoutDotForm: 'AFAD',
    needsDot: false,
    ruleExplanation: 'Kurum kısaltmalarında araya ve sona nokta konulmaz: AFAD.',
  },
  {
    id: 'dot_apt',
    fullWord: 'Apartman',
    category: 'Adres Bilgisi',
    withDotForm: 'Apt.',
    withoutDotForm: 'Apt',
    needsDot: true,
    ruleExplanation: 'Adres kısaltmalarında ilk harf büyük yazılır ve sonuna nokta konur: Apt.',
  },
  {
    id: 'dot_g',
    fullWord: 'gram',
    category: 'Ölçü Birimi',
    withDotForm: 'g.',
    withoutDotForm: 'g',
    needsDot: false,
    ruleExplanation: 'Gram birimi küçük harfle ve noktasız yazılır: g.',
  },
  {
    id: 'dot_ecz',
    fullWord: 'Eczane',
    category: 'Meslek / Kurum',
    withDotForm: 'Ecz.',
    withoutDotForm: 'Ecz',
    needsDot: true,
    ruleExplanation: 'Eczane kısaltması büyük harfle başlar ve sonuna nokta konur: Ecz.',
  },
  {
    id: 'dot_trt',
    fullWord: 'Türkiye Radyo ve Televizyon Kurumu',
    category: 'Kurum Adı',
    withDotForm: 'T.R.T.',
    withoutDotForm: 'TRT',
    needsDot: false,
    ruleExplanation: 'Kurum kısaltmaları büyük harfle ve noktasız yazılır: TRT.',
  },
];

/**
 * Yazım Testi Soru Bankası (Açılım, Doğru Kısaltma, Ek Getirme, Cümle İçi Yazım)
 */
export const KISALTMA_QUIZ_QUESTIONS: KisaltmaQuizQuestion[] = [
  // --- AÇILIM BULMA ---
  {
    id: 'q_acilim_tbmm',
    topic: 'acilim',
    topicLabel: 'Açılım Bulma',
    prompt: 'Aşağıdakilerden hangisi bu kısaltmanın doğru açılımıdır?',
    highlightToken: 'TBMM',
    options: [
      'Türkiye Büyük Millet Meclisi',
      'Türk Bilim ve Matematik Merkezi',
      'Türkiye Bilgi ve Kültür Meclisi',
      'Türk Büyük Müze Merkezi',
    ],
    correctAnswer: 'Türkiye Büyük Millet Meclisi',
    explanation: 'TBMM, Türkiye Büyük Millet Meclisi kurumunun kısaltmasıdır.',
  },
  {
    id: 'q_acilim_afad',
    topic: 'acilim',
    topicLabel: 'Açılım Bulma',
    prompt: 'Bu kısaltmanın doğru açılımı hangisidir?',
    highlightToken: 'AFAD',
    options: [
      'Afet ve Acil Durum Yönetim Başkanlığı',
      'Ankara Fen ve Araştırma Derneği',
      'Acil Fener ve Arama Dairesi',
      'Anadolu Fuar ve Kültür Derneği',
    ],
    correctAnswer: 'Afet ve Acil Durum Yönetim Başkanlığı',
    explanation: 'AFAD, Afet ve Acil Durum Yönetim Başkanlığı demektir.',
  },
  {
    id: 'q_acilim_akm',
    topic: 'acilim',
    topicLabel: 'Açılım Bulma',
    prompt: 'Bu kısaltmanın doğru açılımı hangisidir?',
    highlightToken: 'AKM',
    options: [
      'Atatürk Kültür Merkezi',
      'Ankara Kitap Müzesi',
      'Anadolu Konser Merkezi',
      'Atatürk Kütüphane Müdürlüğü',
    ],
    correctAnswer: 'Atatürk Kültür Merkezi',
    explanation: 'AKM, Atatürk Kültür Merkezi anlamına gelir.',
  },
  {
    id: 'q_acilim_egm',
    topic: 'acilim',
    topicLabel: 'Açılım Bulma',
    prompt: 'Bu kısaltmanın doğru açılımı hangisidir?',
    highlightToken: 'EGM',
    options: [
      'Emniyet Genel Müdürlüğü',
      'Eğitim Geliştirme Merkezi',
      'Enerji Genel Müdürlüğü',
      'Edebiyat ve Güzel Sanatlar Merkezi',
    ],
    correctAnswer: 'Emniyet Genel Müdürlüğü',
    explanation: 'EGM, Emniyet Genel Müdürlüğü kurumunun kısaltmasıdır.',
  },
  {
    id: 'q_acilim_skt',
    topic: 'acilim',
    topicLabel: 'Açılım Bulma',
    prompt: 'Paketlerin üzerinde gördüğümüz bu kısaltma ne anlama gelir?',
    highlightToken: 'SKT',
    options: [
      'Son kullanma tarihi',
      'Satış kayıt tablosu',
      'Süt ve kahvaltı takımı',
      'Sağlık kontrol testi',
    ],
    correctAnswer: 'Son kullanma tarihi',
    explanation: 'SKT, ürünlerin üzerindeki "son kullanma tarihi" kısaltmasıdır.',
  },
  {
    id: 'q_acilim_ptt',
    topic: 'acilim',
    topicLabel: 'Açılım Bulma',
    prompt: 'Bu kısaltmanın doğru açılımı hangisidir?',
    highlightToken: 'PTT',
    options: [
      'Posta ve Telgraf Teşkilatı',
      'Park ve Tarım Topluluğu',
      'Pazar ve Ticaret Teşkilatı',
      'Posta ve Taşıma Takımı',
    ],
    correctAnswer: 'Posta ve Telgraf Teşkilatı',
    explanation: 'PTT, Posta ve Telgraf Teşkilatı demektir.',
  },
  {
    id: 'q_acilim_gb',
    topic: 'acilim',
    topicLabel: 'Açılım Bulma',
    prompt: 'Yön adlarından olan bu kısaltma hangi yönü gösterir?',
    highlightToken: 'GB',
    options: ['Güneybatı', 'Güneydoğu', 'Kuzeybatı', 'Genel Batı'],
    correctAnswer: 'Güneybatı',
    explanation: 'Yön adları büyük harfle ve noktasız kısaltılır: D (Doğu), B (Batı), GB (Güneybatı).',
  },

  // --- DOĞRU KISALTMA YAZIMI ---
  {
    id: 'q_yazim_tc',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"Türkiye Cumhuriyeti" kısaltması hangi seçenekte doğru yazılmıştır?',
    options: ['T.C.', 'TC', 'T.c.', 't.c.'],
    correctAnswer: 'T.C.',
    explanation: 'Türkiye Cumhuriyeti kısaltması büyük harfli olmasına rağmen nokta konulan özel istisnadır: T.C.',
  },
  {
    id: 'q_yazim_meb',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"Millî Eğitim Bakanlığı" kısaltması nasıl doğru yazılır?',
    options: ['MEB', 'M.E.B.', 'Meb.', 'meb'],
    correctAnswer: 'MEB',
    explanation: 'Kurum adları büyük harflerle yazılır ve aralarına nokta konulmaz: MEB.',
  },
  {
    id: 'q_yazim_dr',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"Doktor" unvanının doğru kısaltması hangisidir?',
    options: ['Dr.', 'DR', 'dr.', 'Dr'],
    correctAnswer: 'Dr.',
    explanation: 'Unvan kısaltmaları büyük harfle başlar, diğer harfleri küçük olur ve sonuna nokta konur: Dr.',
  },
  {
    id: 'q_yazim_mah',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"Mahalle" kelimesinin doğru kısaltması hangisidir?',
    options: ['Mah.', 'MAH', 'mah.', 'Mah'],
    correctAnswer: 'Mah.',
    explanation: 'Adres bilgileri büyük harfle başlar ve sonuna nokta konur: Mah.',
  },
  {
    id: 'q_yazim_cm',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"santimetre" ölçü biriminin doğru kısaltması hangisidir?',
    options: ['cm', 'cm.', 'Cm.', 'CM'],
    correctAnswer: 'cm',
    explanation: 'Ölçü birimleri küçük harflerle yazılır ve sonuna nokta konulmaz: cm.',
  },
  {
    id: 'q_yazim_kg',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"kilogram" ölçü biriminin doğru kısaltması hangisidir?',
    options: ['kg', 'kg.', 'Kg.', 'KG'],
    correctAnswer: 'kg',
    explanation: 'Ölçü birimleri küçük harflerle yazılır ve sonuna nokta konulmaz: kg.',
  },
  {
    id: 'q_yazim_turkce',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"Türkçe" kelimesinin tek harfli doğru kısaltması hangisidir?',
    options: ['T.', 'T', 't.', 'TÜ'],
    correctAnswer: 'T.',
    explanation: 'T.C. ve T. (Türkçe) nokta konulan özel kısaltmalardır.',
  },
  {
    id: 'q_yazim_apt',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"Apartman" kelimesinin doğru kısaltması hangisidir?',
    options: ['Apt.', 'APT', 'apt.', 'Apt'],
    correctAnswer: 'Apt.',
    explanation: 'Adres kısaltmaları büyük harfle başlar ve sonuna nokta konur: Apt.',
  },
  {
    id: 'q_yazim_ing',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"İngilizce" dil adının doğru kısaltması hangisidir?',
    options: ['İng.', 'İNG', 'ing.', 'İng'],
    correctAnswer: 'İng.',
    explanation: 'Dil adlarının kısaltması büyük harfle başlar ve sonuna nokta konur: İng.',
  },
  {
    id: 'q_yazim_no',
    topic: 'yazim',
    topicLabel: 'Doğru Yazım',
    prompt: '"Numara" kelimesinin doğru kısaltması hangisidir?',
    options: ['No.', 'NO', 'n.', 'No'],
    correctAnswer: 'No.',
    explanation: 'Adreslerde kullanılan "Numara" kelimesi ilk harfi büyük ve sonu noktalı yazılır: No.',
  },

  // --- KISALTMALARA GELEN EKLER ---
  {
    id: 'q_ek_tdk',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"TDK" kısaltmasına gelen ek hangi seçenekte doğru yazılmıştır?',
    highlightToken: 'TDK + ek',
    options: ["TDK'nin", "TDK'nın", 'TDK.nin', "TDK'nun"],
    correctAnswer: "TDK'nin",
    explanation: "Büyük harfli kısaltmalarda son harfin okunuşu esas alınır: 'te-de-ke' → TDK'nin.",
  },
  {
    id: 'q_ek_meb',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"MEB" kısaltmasına gelen ek hangisinde doğru yazılmıştır?',
    highlightToken: 'MEB + ek',
    options: ["MEB'de", "MEB'da", 'MEB.de', "MEB'te"],
    correctAnswer: "MEB'de",
    explanation: "Son harf 'be' diye okunur ve kesme işareti ile ayrılır: MEB'de.",
  },
  {
    id: 'q_ek_trt',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"TRT" kısaltmasına gelen ek hangisinde doğru yazılmıştır?',
    highlightToken: 'TRT + ek',
    options: ["TRT'ye", "TRT'ya", 'TRT.ye', "TRT'e"],
    correctAnswer: "TRT'ye",
    explanation: "Son harf 'te' diye okunur; kesme işareti konarak TRT'ye şeklinde yazılır.",
  },
  {
    id: 'q_ek_tbmm',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"TBMM" kısaltmasına gelen ek hangisinde doğru yazılmıştır?',
    highlightToken: 'TBMM + ek',
    options: ["TBMM'nin", "TBMM'nın", 'TBMM.nin', "TBMM'i"],
    correctAnswer: "TBMM'nin",
    explanation: "Son harf 'me' diye okunur ve kesme işareti ile ayrılır: TBMM'nin.",
  },
  {
    id: 'q_ek_tl',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"TL" kısaltmasına gelen ek hangisinde doğru yazılmıştır?',
    highlightToken: 'TL + ek',
    options: ["TL'nin", "TL'nın", 'TL.nin', "TL'si"],
    correctAnswer: "TL'nin",
    explanation: "Son harf 'le' diye okunduğu için kesme işaretiyle TL'nin yazılır.",
  },
  {
    id: 'q_ek_kg',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"kg" ölçü birimine gelen ek hangisinde doğru yazılmıştır?',
    highlightToken: 'kg + ek',
    options: ["kg'dan", "kg'den", "kg.'dan", 'kg.dan'],
    correctAnswer: "kg'dan",
    explanation: "Küçük harfli noktasız ölçü birimlerinde kelimenin okunuşu (kilogram) esas alınır: kg'dan.",
  },
  {
    id: 'q_ek_cm',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"cm" ölçü birimine gelen ek hangisinde doğru yazılmıştır?',
    highlightToken: 'cm + ek',
    options: ["cm'nin", "cm'nın", "cm.'nin", 'cm.nin'],
    correctAnswer: "cm'nin",
    explanation: "Ölçü biriminde kelimenin okunuşu (santimetre) esas alınır ve kesme konur: cm'nin.",
  },
  {
    id: 'q_ek_m',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: '"m" (metre) kısaltmasına gelen ek hangisinde doğru yazılmıştır?',
    highlightToken: 'm + ek',
    options: ["m'lik", "m'lık", "m.'lik", 'm.lik'],
    correctAnswer: "m'lik",
    explanation: "Kelimenin okunuşu 'metre' olduğu için kesme işaretiyle m'lik (metrelik) yazılır.",
  },
  {
    id: 'q_ek_dr',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: 'Sonunda nokta bulunan "Dr." kısaltmasına ek nasıl getirilir?',
    highlightToken: 'Dr. + a',
    options: ['Dr.a', "Dr.'a", "Dr'a", "Dr.'ya"],
    correctAnswer: 'Dr.a',
    explanation: 'Sonunda nokta bulunan kısaltmalara kesme işareti KONULMAZ! İki noktalama işareti yan yana gelmez: Dr.a (doktora).',
  },
  {
    id: 'q_ek_cad',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: 'Sonunda nokta bulunan "Cad." kısaltmasına ek nasıl getirilir?',
    highlightToken: 'Cad. + nin',
    options: ['Cad.nin', "Cad.'nin", "Cad'nin", 'Cad.nın'],
    correctAnswer: 'Cad.nin',
    explanation: 'Noktalı kısaltmalarda kesme işareti kullanılmaz, kelimenin okunuşuna (caddenin) göre yazılır: Cad.nin.',
  },
  {
    id: 'q_ek_kr',
    topic: 'ekler',
    topicLabel: 'Ek Getirme',
    prompt: 'Sonunda nokta bulunan "kr." (kuruş) kısaltmasına ek nasıl getirilir?',
    highlightToken: 'kr. + un',
    options: ['kr.un', "kr.'un", "kr'un", 'kr.ın'],
    correctAnswer: 'kr.un',
    explanation: 'Sonunda nokta olduğu için kesme işareti konulmaz, "kuruşun" okunuşuna göre yazılır: kr.un.',
  },

  // --- CÜMLE İÇİNDE YAZIM ---
  {
    id: 'q_cumle_1',
    topic: 'cumle',
    topicLabel: 'Cümlede Yazım',
    prompt: 'Hangi cümlede kısaltmanın yazımı DOĞRUDUR?',
    options: [
      'Pazardan 3 kg elma aldık.',
      'Pazardan 3 kg. elma aldık.',
      'Pazardan 3 Kg elma aldık.',
      'Pazardan 3 KG. elma aldık.',
    ],
    correctAnswer: 'Pazardan 3 kg elma aldık.',
    explanation: 'Ölçü birimleri küçük harfle yazılır ve sonuna nokta konulmaz: 3 kg.',
  },
  {
    id: 'q_cumle_2',
    topic: 'cumle',
    topicLabel: 'Cümlede Yazım',
    prompt: 'Hangi cümlede kısaltmanın yazımı DOĞRUDUR?',
    options: [
      'Evimiz Atatürk Mah. Çiçek Sok. No. 5 adresindedir.',
      'Evimiz Atatürk MAH Çiçek SOK No 5 adresindedir.',
      'Evimiz Atatürk mah Çiçek sok no 5 adresindedir.',
      'Evimiz Atatürk Mah Çiçek Sok No 5 adresindedir.',
    ],
    correctAnswer: 'Evimiz Atatürk Mah. Çiçek Sok. No. 5 adresindedir.',
    explanation: 'Adres kısaltmaları büyük harfle başlar ve sonlarına mutlaka nokta konur: Mah., Sok., No.',
  },
  {
    id: 'q_cumle_3',
    topic: 'cumle',
    topicLabel: 'Cümlede Yazım',
    prompt: 'Hangi cümlede kısaltmanın yazımı YANLIŞTIR?',
    options: [
      'Abim T.H.Y. ile Ankara’ya uçtu.',
      'T.C. kimlik kartımı çantama koydum.',
      'Kalemimin boyu 15 cm kadardır.',
      'Yarın Dr. Selin Hanım’a gideceğiz.',
    ],
    correctAnswer: 'Abim T.H.Y. ile Ankara’ya uçtu.',
    explanation: 'Kurum kısaltmalarında nokta konulmaz; "THY" şeklinde yazılmalıdır.',
  },
];
