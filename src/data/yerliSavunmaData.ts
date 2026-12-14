export type YerliGameId =
  | 'yerli_teknoloji_filosu'
  | 'yerli_muhendislik_atolyesi'
  | 'yerli_kimim_ben'
  | 'yerli_savunma_matematik'
  | 'yerli_uretim_dedektifi';

export type VehicleDomain = 'kara' | 'hava' | 'deniz';

export type VehicleArtKey =
  | 'kaan'
  | 'kizilelma'
  | 'tb2'
  | 'akinci'
  | 'hurjet'
  | 'gokbey'
  | 'atak'
  | 'anka3'
  | 'tcg_anadolu'
  | 'ulaq'
  | 'milgem'
  | 'altay'
  | 'togg'
  | 'kirpi'
  | 'hisar';

export interface YerliVehicle {
  id: string;
  name: string;
  shortTitle: string;
  category: VehicleDomain;
  categoryLabel: string;
  producer: string;
  artKey: VehicleArtKey;
  tagline: string;
  missionClue: string;
  clues3: [string, string, string];
  funFact: string;
}

export const DOMAIN_META: Record<
  VehicleDomain,
  {
    label: string;
    emoji: string;
    badgeBg: string;
    border: string;
    buttonBg: string;
    text: string;
  }
> = {
  kara: {
    label: 'KARA',
    emoji: '🚙',
    badgeBg: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
    border: 'border-amber-400',
    buttonBg: 'bg-amber-600/35 hover:bg-amber-600/55 border-amber-400 text-amber-200',
    text: 'text-amber-300',
  },
  hava: {
    label: 'HAVA',
    emoji: '✈️',
    badgeBg: 'bg-sky-500/20 border-sky-400/60 text-sky-200',
    border: 'border-sky-400',
    buttonBg: 'bg-sky-600/35 hover:bg-sky-600/55 border-sky-400 text-sky-200',
    text: 'text-sky-300',
  },
  deniz: {
    label: 'DENİZ',
    emoji: '🚢',
    badgeBg: 'bg-teal-500/20 border-teal-400/60 text-teal-200',
    border: 'border-teal-400',
    buttonBg: 'bg-teal-600/35 hover:bg-teal-600/55 border-teal-400 text-teal-200',
    text: 'text-teal-300',
  },
};

export const YERLI_VEHICLES: YerliVehicle[] = [
  {
    id: 'v-kaan',
    name: 'KAAN',
    shortTitle: 'Milli Muharip Uçak',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'TUSAŞ',
    artKey: 'kaan',
    tagline: 'Türkiye’nin 5. nesil süpersonik milli savaş uçağı!',
    missionClue:
      'Çift motorlu, radara görünmeyen gövdesiyle gökyüzünde ses hızının çok üstünde görev yapan yeni nesil yerli savaş uçağımızdır.',
    clues3: [
      'Çift jet motorum var ve radarda gizlenebilen özel bir gövdeye sahibim.',
      'TUSAŞ mühendisleri tarafından geliştirildim ve ilk uçuşumu 2024 yılında yaptım.',
      'Adım eski Türk hakanlarından geliyor; 5. nesil Milli Muharip Uçağım!',
    ],
    funFact: 'KAAN, Türkiye’yi dünyada 5. nesil savaş uçağı üretebilen sayılı ülkeler arasına taşıdı.',
  },
  {
    id: 'v-kizilelma',
    name: 'Bayraktar KIZILELMA',
    shortTitle: 'İnsansız Savaş Uçağı',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'BAYKAR',
    artKey: 'kizilelma',
    tagline: 'Jet motorlu Türkiye’nin ilk insansız savaş uçağı!',
    missionClue:
      'İçinde pilot olmadan jet hızıyla uçabilen ve TCG Anadolu gibi kısa pistli gemilerden havalanabilecek şekilde tasarlanan araçtır.',
    clues3: [
      'Kokpitimde pilot yok ama jet motorum sayesinde savaş uçakları gibi çok hızlı uçarım.',
      'Kısa pistli gemilere iniş ve kalkış yapabilecek akıllı bir yapıya sahibim.',
      'Adım Türk kültüründeki büyük bir ülküyü simgeleyen kırmızı bir meyveden gelir!',
    ],
    funFact: 'Bayraktar KIZILELMA, yapay zekâ destekli uçuş bilgisayarı ile otonom manevralar yapabilir.',
  },
  {
    id: 'v-tb2',
    name: 'Bayraktar TB2',
    shortTitle: 'Silahlı İnsansız Hava Aracı',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'BAYKAR',
    artKey: 'tb2',
    tagline: 'Dünyanın tanıdığı yerli gözlem ve görev İHA’sı!',
    missionClue:
      'Pervaneli arka motoruyla saatlerce havada kalıp orman yangınlarını erken tespit etmeye ve keşif görevlerine yardımcı olur.',
    clues3: [
      'Uzun kanatlarım ve arka tarafta dönen bir pervanem var; 27 saate kadar havada kalabilirim.',
      'Sadece savunmada değil, orman yangınlarını ve afet bölgelerini havadan izlemede de görev alırım.',
      'Adımda bir kısaltma ile 2 sayısı bulunur; dünyanın onlarca ülkesinde tanınırım!',
    ],
    funFact: 'Bayraktar TB2, afet ve orman yangını gözetlemelerinde de aktif olarak kullanılmaktadır.',
  },
  {
    id: 'v-akinci',
    name: 'Bayraktar AKINCI',
    shortTitle: 'Yüksek İrtifa TİHA',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'BAYKAR',
    artKey: 'akinci',
    tagline: 'Çift pervaneli, yüksek irtifada uçabilen dev İHA!',
    missionClue:
      'Martı kanatlı iki güçlü motoruyla çok yüksek irtifalara çıkıp uydu üzerinden iletişim kurarak uzun menzilli görev yapar.',
    clues3: [
      'Diğer İHA’lardan daha büyüğüm ve kanatlarımda iki güçlü pervaneli motor taşırım.',
      'Deprem ve afet durumlarında yükseklerden kesintisiz haberleşme ve görüntü desteği sağlarım.',
      'Adım tarihteki hızlı süvari birliklerinden gelir: AKIN...!',
    ],
    funFact: 'Bayraktar AKINCI, 40.000 fitin üzerindeki yüksek irtifa rekorlarıyla gökyüzünde görev yapar.',
  },
  {
    id: 'v-hurjet',
    name: 'HÜRJET',
    shortTitle: 'Jet Eğitim Uçağı',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'TUSAŞ',
    artKey: 'hurjet',
    tagline: 'Genç Türk pilotlarının jet eğitim uçağı!',
    missionClue:
      'Yeni pilotların süpersonik uçuş eğitimi alması ve gökyüzünde akrobasi gösterileri yapması için geliştirilen jet uçağıdır.',
    clues3: [
      'Tek jet motorlu, hızlı ve çevik bir uçağım.',
      'Genç savaş pilotları büyük jetlere geçmeden önce benim kokpitimde eğitim alır.',
      'Adım "özgür" anlamına gelen "HÜR" kelimesi ile "JET" sözcüğünün birleşimidir!',
    ],
    funFact: 'HÜRJET, Türk Yıldızları akrobasi timinin gelecekteki gösteri uçağı olmaya adaydır.',
  },
  {
    id: 'v-gokbey',
    name: 'T625 GÖKBEY',
    shortTitle: 'Yerli Genel Maksat Helikopteri',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'TUSAŞ',
    artKey: 'gokbey',
    tagline: 'Her mevsim uçabilen milli helikopterimiz!',
    missionClue:
      'Dağlık bölgelere kurtarma ekipleri ulaştırır, hasta taşır ve her türlü hava koşulunda güvenli yolcu taşımacılığı yapar.',
    clues3: [
      'Pist olmadan dikey olarak havalanabilir, tepemdeki pervanemle havada asılı kalabilirim.',
      'Hava ambulansı, arama-kurtarma ve yolcu taşıma gibi pek çok sivil görevde yer alırım.',
      'Yerli TS1400 motoruyla uçan kırmızı-beyaz milli helikopterim; adım GÖK ile başlar!',
    ],
    funFact: 'GÖKBEY helikopteri, yerli motorumuz TEI-TS1400 ile uçuş yaparak tarihi bir başarıya imza attı.',
  },
  {
    id: 'v-atak',
    name: 'T129 ATAK',
    shortTitle: 'Taarruz ve Keşif Helikopteri',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'TUSAŞ',
    artKey: 'atak',
    tagline: 'Çevik, iki kişilik yerli keşif ve koruma helikopteri!',
    missionClue:
      'İnce gövdesi, yüksek manevra gücü ve ASELSAN yapımı gece görüş kamerasıyla zorlu dağlık arazilerde keşif görevi yapar.',
    clues3: [
      'Pilotlarım arkamda ve önümde oturur; dar ve çevik bir helikopter gövdem vardır.',
      'Gece bile karanlıkta net görebilen yerli kameralar taşırım.',
      'Adım hızlı ve kararlı hamle anlamına gelen "ATAK"tır!',
    ],
    funFact: 'ATAK helikopterindeki görev bilgisayarı ve kask sistemi Türk mühendislerince geliştirilmiştir.',
  },
  {
    id: 'v-anka3',
    name: 'ANKA-3',
    shortTitle: 'Uçan Kanat İnsansız Uçak',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    producer: 'TUSAŞ',
    artKey: 'anka3',
    tagline: 'Kuyruksuz "uçan kanat" tasarımlı gizli jet İHA!',
    missionClue:
      'Üçgen şeklindeki kuyruksuz özel gövdesiyle radarlara yakalanmadan derin keşif ve görev uçuşları yapar.',
    clues3: [
      'Gövdem büyük bir üçgene benzer ve arka dikey kuyruğum hiç yoktur.',
      'Jet motorumla yüksekten uçar, özel şeklim sayesinde radarlara yakalanmam.',
      'Efsanevi kuştan adını alan serinin 3 numaralı üyesiyim!',
    ],
    funFact: 'ANKA-3’ün uçan kanat tasarımı, hava direncini azaltarak çok sessiz ve gizli uçuş sağlar.',
  },
  {
    id: 'v-tcg-anadolu',
    name: 'TCG ANADOLU',
    shortTitle: 'Çok Maksatlı Amfibi Gemisi',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    producer: 'Sedef Tersanesi / Savunma Sanayii',
    artKey: 'tcg_anadolu',
    tagline: 'Türkiye’nin en büyük savaş ve SİHA gemisi!',
    missionClue:
      'Dev uçuş pistinden helikopter ve İHA’ları havalandırır, içinde tam donanımlı hastane ve kurtarma araçları taşır.',
    clues3: [
      '231 metre uzunluğumla Türk Donanmasının en büyük gemisiyim.',
      'Üst güvertem bir uçuş pistidir; afetlerde yüzen bir hastane olarak da görev yapabilirim.',
      'İçinde güzel yurdumuzun adı geçer: TCG ANA...!',
    ],
    funFact: 'TCG Anadolu, dünyadaki ilk SİHA (Silahlı İnsansız Hava Aracı) gemisi olarak tarihe geçti.',
  },
  {
    id: 'v-ulaq',
    name: 'ULAQ SİDA',
    shortTitle: 'İnsansız Deniz Aracı',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    producer: 'ARES & Meteksan',
    artKey: 'ulaq',
    tagline: 'Dalgaları yaran uzaktan kumandalı akıllı deniz botu!',
    missionClue:
      'İçinde mürettebat olmadan Mavi Vatan sularında devriye gezer, liman ve boğaz güvenliğini uzaktan kontrolle sağlar.',
    clues3: [
      'Çok hızlı bir deniz botuyum ama içimde hiç kaptan veya tayfa bulunmaz.',
      'Kıyıdan ya da büyük gemilerden uzaktan kumanda ile kontrol edilirim.',
      'Eski Türkçede "haberci" anlamına gelen dört harfli bir adım var: ULA...!',
    ],
    funFact: 'ULAQ, Türkiye’nin ilk silahlı insansız deniz aracı olarak Mavi Vatan’ı koruyor.',
  },
  {
    id: 'v-milgem',
    name: 'TCG İSTANBUL (MİLGEM)',
    shortTitle: 'Milli Fırkateyn',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    producer: 'STM & İstanbul Tersanesi',
    artKey: 'milgem',
    tagline: 'Yerli radar ve yazılımla donatılan milli savaş gemisi!',
    missionClue:
      'Yüzlerce yerli sensör ve radarla donatılmış olup açık denizlerde uzun süre güvenli seyir ve deniz savunması yapar.',
    clues3: [
      'Açık denizlerde görev yapan modern, çelik gövdeli bir savaş gemisiyim.',
      '"Milli Gemi" projesinin ilk yerli fırkateyniyim; radarım ve yazılımım Türk mühendislerin eseri.',
      'Adımı iki kıtayı birleştiren güzel şehrimizden alırım!',
    ],
    funFact: 'MİLGEM projesinde yerlilik oranı yüzde 80’in üzerine çıkarak büyük gurur yaşattı.',
  },
  {
    id: 'v-altay',
    name: 'ALTAY Tankı',
    shortTitle: 'Yeni Nesil Ana Muharebe Tankı',
    category: 'kara',
    categoryLabel: 'Kara Aracı',
    producer: 'BMC & Savunma Sanayii',
    artKey: 'altay',
    tagline: 'Zırhlı, güçlü ve yüksek teknolojili milli tankımız!',
    missionClue:
      'Paletli ağır gövdesiyle engebeli arazileri ve dik tepeleri aşar, gelişmiş koruma kalkanlarıyla kara birliklerine destek verir.',
    clues3: [
      'Tekerleklerim yerine çelik paletlerim var; çamurda ve taşlık arazide rahatça ilerlerim.',
      'Üzerimde 360 derece dönebilen uzun namlulu bir kule ve aktif koruma kalkanı bulunur.',
      'Milli tankımızın adı beş harflidir ve AL... ile başlar!',
    ],
    funFact: 'ALTAY tankının elektronik nişan ve komuta sistemleri tamamen yerli yazılımla çalışır.',
  },
  {
    id: 'v-togg',
    name: 'TOGG T10X',
    shortTitle: 'Yerli Elektrikli Akıllı Cihaz',
    category: 'kara',
    categoryLabel: 'Kara Aracı',
    producer: 'TOGG (Gemlik / Bursa)',
    artKey: 'togg',
    tagline: 'Temiz enerjili, sıfır emisyonlu yerli akıllı otomobil!',
    missionClue:
      'Benzin yerine elektrik enerjisiyle sessizce yol alır, doğayı kirletmez ve dijital ekranlarıyla sürücüye rehberlik eder.',
    clues3: [
      'Dört tekerlekliyim, Bursa Gemlik’teki akıllı fabrikada üretiliyorum.',
      'Benzin kullanmam; bataryamı şarj ederek doğaya sıfır egzoz dumanı bırakırım.',
      'Anadolu kırmızısı, Gemlik mavisi, Kapadokya beji gibi ülkemizin renklerini taşırım!',
    ],
    funFact: 'TOGG’un renkleri Türkiye’nin doğal güzelliklerinden: Oltu, Kula, Pamukkale, Gemlik ve Anadolu’dan esinlenmiştir.',
  },
  {
    id: 'v-kirpi',
    name: 'KİRPİ II',
    shortTitle: 'Zırhlı Personel Taşıyıcı',
    category: 'kara',
    categoryLabel: 'Kara Aracı',
    producer: 'BMC',
    artKey: 'kirpi',
    tagline: 'İçindeki yolcuları zırhla koruyan güçlü kara aracı!',
    missionClue:
      'Özel V şekilli alt zırhı sayesinde taşlık, engebeli ve zorlu yollarda görevli ekibi güvenle hedefine ulaştırır.',
    clues3: [
      'Kocaman arazi tekerleklerim ve kalın koruyucu zırhım vardır.',
      'İçindeki görevlileri dış tehlikelere karşı kalkan gibi korumak için tasarlandım.',
      'Adım kendini dikenleriyle koruyan sevimli bir hayvanla aynıdır!',
    ],
    funFact: 'KİRPİ araçları, özel süspansiyonu sayesinde bataklık, kar ve dağ yollarında yüksek hareket kabiliyetine sahiptir.',
  },
  {
    id: 'v-hisar',
    name: 'HİSAR / SİPER',
    shortTitle: 'Milli Hava Savunma Sistemi',
    category: 'kara',
    categoryLabel: 'Kara Aracı (Platform)',
    producer: 'ASELSAN & ROKETSAN',
    artKey: 'hisar',
    tagline: 'Karadan gökyüzünü koruyan akıllı radar ve savunma kalkanı!',
    missionClue:
      'Karadaki dev kamyonların üzerine yerleştirilen dikey fırlatma sistemiyle şehirleri ve tesisleri gökyüzünden korur.',
    clues3: [
      'Ağır kara taşıyıcı araçlar üzerinde taşınır ve kurulunca gökyüzüne bakarım.',
      'ASELSAN radarları ile gökyüzünü tarar, tehlikeleri uzaktan durdururum.',
      'Eski kaleler ve surlar gibi koruma anlamına gelen "HİSAR" ve "SİPER" adlarını taşırım!',
    ],
    funFact: 'Çelik Kubbe sisteminin önemli parçaları olan HİSAR ve SİPER, çok katmanlı milli hava kalkanımızı oluşturur.',
  },
];

/* ============================================================================
 * ACTIVITY 4: SAVUNMA SANAYİİ MATEMATİK GÖREVİ (1-4. SINIF)
 * ========================================================================== */

export interface SavunmaMathQuestion {
  id: string;
  grade: 1 | 2 | 3 | 4;
  vehicle: YerliVehicle;
  badge: string;
  questionText: string;
  options: number[];
  correctAnswer: number;
  explanation: string;
}

const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const pickVehicle = (preferredIds?: string[]): YerliVehicle => {
  const pool = preferredIds
    ? YERLI_VEHICLES.filter((v) => preferredIds.includes(v.id))
    : YERLI_VEHICLES;
  const source = pool.length > 0 ? pool : YERLI_VEHICLES;
  return source[Math.floor(Math.random() * source.length)];
};

const buildNumericOptions = (correct: number, stepScale: number = 1): number[] => {
  const set = new Set<number>([correct]);
  const deltas = [
    -2 * stepScale,
    -1 * stepScale,
    1 * stepScale,
    2 * stepScale,
    3 * stepScale,
    -3 * stepScale,
    5 * stepScale,
    10 * stepScale,
  ];
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const delta = deltas[Math.floor(Math.random() * deltas.length)];
    const candidate = correct + delta;
    if (candidate >= 1 && candidate !== correct) {
      set.add(candidate);
    } else {
      set.add(correct + guard * stepScale);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
};

export function generateSavunmaMathProblem(grade: 1 | 2 | 3 | 4): SavunmaMathQuestion {
  const uid = `${grade}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (grade === 1) {
    const type = randInt(1, 3);
    if (type === 1) {
      const a = randInt(3, 11);
      const b = randInt(2, 8);
      const ans = a + b;
      const v = pickVehicle(['v-kaan', 'v-tb2', 'v-hurjet']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '1. Sınıf • Toplama',
        questionText: `Pistte ${a} tane ${v.name} bekliyordu. Yanlarına ${b} tane daha geldi. Pistte toplam kaç ${v.name} oldu?`,
        options: buildNumericOptions(ans, 1),
        correctAnswer: ans,
        explanation: `${a} + ${b} = ${ans} tane ${v.name} oldu.`,
      };
    }
    if (type === 2) {
      const total = randInt(10, 19);
      const flew = randInt(3, 8);
      const ans = total - flew;
      const v = pickVehicle(['v-gokbey', 'v-kizilelma', 'v-atak']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '1. Sınıf • Çıkarma',
        questionText: `Hangarda ${total} tane ${v.name} vardı. Bunlardan ${flew} tanesi gökyüzüne havalandı. Hangarda kaç tane kaldı?`,
        options: buildNumericOptions(ans, 1),
        correctAnswer: ans,
        explanation: `${total} - ${flew} = ${ans} tane kaldı.`,
      };
    }
    const a = randInt(4, 9);
    const b = randInt(3, 9);
    const ans = a + b;
    const v = pickVehicle(['v-togg', 'v-kirpi']);
    return {
      id: uid,
      grade,
      vehicle: v,
      badge: '1. Sınıf • Toplama',
      questionText: `Fabrikadan sabah ${a} tane, öğleden sonra ${b} tane ${v.name} çıktı. Bir günde toplam kaç araç üretildi?`,
      options: buildNumericOptions(ans, 1),
      correctAnswer: ans,
      explanation: `${a} + ${b} = ${ans} araç üretildi.`,
    };
  }

  if (grade === 2) {
    const type = randInt(1, 4);
    if (type === 1) {
      const a = randInt(18, 46);
      const b = randInt(14, 38);
      const ans = a + b;
      const v = pickVehicle(['v-togg']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '2. Sınıf • Eldeli Toplama',
        questionText: `Bir ${v.name} aracı sabah ${a} kilometre, öğleden sonra ${b} kilometre yol gitti. Toplam kaç kilometre yol gitmiştir?`,
        options: buildNumericOptions(ans, 2),
        correctAnswer: ans,
        explanation: `${a} + ${b} = ${ans} km yol gitti.`,
      };
    }
    if (type === 2) {
      const a = randInt(52, 89);
      const b = randInt(16, 39);
      const ans = a - b;
      const v = pickVehicle(['v-tcg-anadolu', 'v-milgem']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '2. Sınıf • Çıkarma',
        questionText: `${v.name} gemisinin deposunda ${a} ton temiz su vardı. Yolculukta ${b} tonu kullanıldı. Kaç ton su kaldı?`,
        options: buildNumericOptions(ans, 2),
        correctAnswer: ans,
        explanation: `${a} - ${b} = ${ans} ton su kaldı.`,
      };
    }
    if (type === 3) {
      const count = randInt(3, 8);
      const wheels = 4;
      const ans = count * wheels;
      const v = pickVehicle(['v-togg', 'v-kirpi']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '2. Sınıf • Ritmik Çarpma',
        questionText: `Her birinde 4 tekerlek bulunan ${count} tane ${v.name} aracında toplam kaç tekerlek vardır?`,
        options: buildNumericOptions(ans, 2),
        correctAnswer: ans,
        explanation: `${count} × 4 = ${ans} tekerlek vardır.`,
      };
    }
    const groups = randInt(3, 9);
    const perGroup = 5;
    const ans = groups * perGroup;
    const v = pickVehicle(['v-tb2', 'v-hurjet']);
    return {
      id: uid,
      grade,
      vehicle: v,
      badge: '2. Sınıf • 5’er Çarpma',
      questionText: `Her grupta 5’er ${v.name} olmak üzere ${groups} ayrı filo hazırlandı. Toplam kaç ${v.name} vardır?`,
      options: buildNumericOptions(ans, 5),
      correctAnswer: ans,
      explanation: `${groups} × 5 = ${ans} adet hazırlandı.`,
    };
  }

  if (grade === 3) {
    const type = randInt(1, 4);
    if (type === 1) {
      const a = randInt(6, 9);
      const b = randInt(4, 9);
      const ans = a * b;
      const v = pickVehicle(['v-gokbey', 'v-atak']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '3. Sınıf • Çarpma',
        questionText: `${a} ayrı eğitim üssünün her birine ${b} tane ${v.name} helikopteri gönderildi. Toplam kaç helikopter gönderildi?`,
        options: buildNumericOptions(ans, 3),
        correctAnswer: ans,
        explanation: `${a} × ${b} = ${ans} helikopter gönderildi.`,
      };
    }
    if (type === 2) {
      const perShip = randInt(6, 12);
      const ships = randInt(3, 6);
      const total = perShip * ships;
      const v = pickVehicle(['v-ulaq', 'v-kizilelma']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '3. Sınıf • Bölme',
        questionText: `${total} adet yerli ${v.name} aracı, ${ships} farklı limana eşit sayıda paylaştırılıyor. Her limana kaç araç düşer?`,
        options: buildNumericOptions(perShip, 1),
        correctAnswer: perShip,
        explanation: `${total} ÷ ${ships} = ${perShip} araç düşer.`,
      };
    }
    if (type === 3) {
      const perHour = randInt(24, 48);
      const hours = randInt(3, 5);
      const ans = perHour * hours;
      const v = pickVehicle(['v-tb2', 'v-akinci']);
      return {
        id: uid,
        grade,
        vehicle: v,
        badge: '3. Sınıf • Zihin Çarpma',
        questionText: `Bir ${v.name} her saatte ${perHour} kilometre alanı tarıyor. ${hours} saat boyunca toplam kaç kilometre alan tarar?`,
        options: buildNumericOptions(ans, 4),
        correctAnswer: ans,
        explanation: `${perHour} × ${hours} = ${ans} kilometre tarar.`,
      };
    }
    const base = randInt(240, 560);
    const extra = randInt(135, 290);
    const ans = base + extra;
    const v = pickVehicle(['v-altay', 'v-hisar']);
    return {
      id: uid,
      grade,
      vehicle: v,
      badge: '3. Sınıf • 3 Basamaklı Toplama',
      questionText: `${v.name} mühendisleri yazılım için ilk hafta ${base}, ikinci hafta ${extra} satır test kodu yazdı. Toplam kaç satır test kodu yazıldı?`,
      options: buildNumericOptions(ans, 10),
      correctAnswer: ans,
      explanation: `${base} + ${extra} = ${ans} satır test kodu yazıldı.`,
    };
  }

  // Grade 4
  const type = randInt(1, 4);
  if (type === 1) {
    const speed = randInt(4, 8) * 100; // 400 - 800 km/sa
    const hours = randInt(2, 5);
    const ans = speed * hours;
    const v = pickVehicle(['v-kaan', 'v-hurjet']);
    return {
      id: uid,
      grade: 4,
      vehicle: v,
      badge: '4. Sınıf • Hız & Yol',
      questionText: `Saatte ortalama ${speed} km hızla uçan bir ${v.name}, ${hours} saat boyunca hiç durmadan uçarsa kaç kilometre yol alır?`,
      options: buildNumericOptions(ans, 100),
      correctAnswer: ans,
      explanation: `${speed} × ${hours} = ${ans} kilometre yol alır.`,
    };
  }
  if (type === 2) {
    const groupSize = randInt(12, 24);
    const teams = randInt(4, 9);
    const total = groupSize * teams;
    const v = pickVehicle(['v-togg', 'v-tcg-anadolu']);
    return {
      id: uid,
      grade: 4,
      vehicle: v,
      badge: '4. Sınıf • Bölme Problemi',
      questionText: `${v.name} projesindeki ${total} mühendis, her birinde ${teams} kişi olacak şekilde çalışma gruplarına ayrılıyor. Toplam kaç çalışma grubu kurulur?`,
      options: buildNumericOptions(groupSize, 2),
      correctAnswer: groupSize,
      explanation: `${total} ÷ ${teams} = ${groupSize} çalışma grubu kurulur.`,
    };
  }
  if (type === 3) {
    const totalBattery = randInt(4, 9) * 120;
    const quarter = totalBattery / 4;
    const used = quarter;
    const ans = totalBattery - used;
    const v = pickVehicle(['v-togg', 'v-akinci']);
    return {
      id: uid,
      grade: 4,
      vehicle: v,
      badge: '4. Sınıf • Kesir & Çıkarma',
      questionText: `Tam dolu bataryası ${totalBattery} km menzile denk gelen test sisteminin 1/4’ü (çeyreği) kullanıldı. Geriye kaç kilometrelik enerji kaldı?`,
      options: buildNumericOptions(ans, 20),
      correctAnswer: ans,
      explanation: `${totalBattery} ÷ 4 = ${used} km kullanıldı; ${totalBattery} - ${used} = ${ans} km kaldı.`,
    };
  }
  const range1 = randInt(1250, 2850);
  const range2 = randInt(450, 1150);
  const ans = range1 + range2;
  const v = pickVehicle(['v-milgem', 'v-anka3']);
  return {
    id: uid,
    grade: 4,
    vehicle: v,
    badge: '4. Sınıf • Büyük Sayılar',
    questionText: `${v.name} önce ${range1} metrelik test parkurunu, ardından ${range2} metrelik ikinci parkuru tamamladı. Toplam kaç metre test mesafesi katetti?`,
    options: buildNumericOptions(ans, 50),
    correctAnswer: ans,
    explanation: `${range1} + ${range2} = ${ans} metre test mesafesi katetti.`,
  };
}

/* ============================================================================
 * ACTIVITY 5: YERLİ ÜRETİM DEDEKTİFİ & DOĞRU / YANLIŞ KARTLARI
 * ========================================================================== */

export interface DetectiveChoiceItem {
  id: string;
  label: string;
  subtitle: string;
  emoji: string;
  artKey?: VehicleArtKey;
  isDomestic: boolean;
}

export interface DetectiveRound {
  id: string;
  kind: 'spot_domestic';
  prompt: string;
  items: DetectiveChoiceItem[];
  explanation: string;
}

export interface TrueFalseRound {
  id: string;
  kind: 'true_false';
  badge: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
  artKey?: VehicleArtKey;
}

export type Activity5Round = DetectiveRound | TrueFalseRound;

export const ACTIVITY5_DETECTIVE_ROUNDS: DetectiveRound[] = [
  {
    id: 'det-1',
    kind: 'spot_domestic',
    prompt: 'Hangisi Türkiye’nin yerli elektrikli akıllı otomobilidir?',
    items: [
      { id: 'd1-a', label: 'TOGG T10X', subtitle: 'Gemlik / Bursa', emoji: '🚙', artKey: 'togg', isDomestic: true },
      { id: 'd1-b', label: 'Shinkansen Treni', subtitle: 'Japonya Hızlı Treni', emoji: '🚅', isDomestic: false },
      { id: 'd1-c', label: 'Londra Çift Katlı Otobüs', subtitle: 'İngiltere', emoji: '🚌', isDomestic: false },
      { id: 'd1-d', label: 'Venedik Gondolu', subtitle: 'İtalya', emoji: '🛶', isDomestic: false },
    ],
    explanation: 'TOGG T10X, Bursa Gemlik’te üretilen Türkiye’nin yerli ve elektrikli akıllı otomobilidir.',
  },
  {
    id: 'det-2',
    kind: 'spot_domestic',
    prompt: 'Hangisi Türk mühendislerin geliştirdiği milli muharip savaş uçağımızdır?',
    items: [
      { id: 'd2-a', label: 'Eyfel Kulesi', subtitle: 'Fransa / Paris', emoji: '🗼', isDomestic: false },
      { id: 'd2-b', label: 'KAAN', subtitle: 'Milli Savaş Uçağı (TUSAŞ)', emoji: '✈️', artKey: 'kaan', isDomestic: true },
      { id: 'd2-c', label: 'Mısır Piramitleri', subtitle: 'Mısır', emoji: '🔺', isDomestic: false },
      { id: 'd2-d', label: 'Özgürlük Heykeli', subtitle: 'ABD / New York', emoji: '🗽', isDomestic: false },
    ],
    explanation: 'KAAN, TUSAŞ tarafından geliştirilen Türkiye’nin 5. nesil yerli savaş uçağıdır.',
  },
  {
    id: 'det-3',
    kind: 'spot_domestic',
    prompt: 'Hangisi Mavi Vatan’ı koruyan yerli dev amfibi gemimizdir?',
    items: [
      { id: 'd3-a', label: 'Pisa Kulesi', subtitle: 'İtalya', emoji: '🏛️', isDomestic: false },
      { id: 'd3-b', label: 'Kanguru', subtitle: 'Avustralya', emoji: '🦘', isDomestic: false },
      { id: 'd3-c', label: 'TCG ANADOLU', subtitle: 'Türk Donanması', emoji: '🚢', artKey: 'tcg_anadolu', isDomestic: true },
      { id: 'd3-d', label: 'Suşi Tabağı', subtitle: 'Japon Mutfağı', emoji: '🍣', isDomestic: false },
    ],
    explanation: 'TCG Anadolu, Türkiye’de inşa edilen en büyük askeri gemi ve dünyanın ilk SİHA gemisidir.',
  },
  {
    id: 'det-4',
    kind: 'spot_domestic',
    prompt: 'Hangisi yurdumuzun meşhur yerli meyve ve tarım ürünlerinden biridir?',
    items: [
      { id: 'd4-a', label: 'Amasya Elması', subtitle: 'Türkiye / Amasya', emoji: '🍎', isDomestic: true },
      { id: 'd4-b', label: 'Meksika Sombrero Şapka', subtitle: 'Meksika', emoji: '👒', isDomestic: false },
      { id: 'd4-c', label: 'Panda Ayısı', subtitle: 'Çin', emoji: '🐼', isDomestic: false },
      { id: 'd4-d', label: 'Tac Mahal', subtitle: 'Hindistan', emoji: '🕌', isDomestic: false },
    ],
    explanation: 'Amasya elması, Malatya kayısısı, Giresun fındığı ve Rize çayı ülkemizin değerli yerli tarım ürünleridir.',
  },
  {
    id: 'det-5',
    kind: 'spot_domestic',
    prompt: 'Hangisi yerli motorla uçan milli helikopterimizdir?',
    items: [
      { id: 'd5-a', label: 'T625 GÖKBEY', subtitle: 'TUSAŞ Yerli Helikopter', emoji: '🚁', artKey: 'gokbey', isDomestic: true },
      { id: 'd5-b', label: 'Eskimo İglosu', subtitle: 'Kutup Bölgesi', emoji: '🧊', isDomestic: false },
      { id: 'd5-c', label: 'Big Ben Saat Kulesi', subtitle: 'İngiltere', emoji: '🕰️', isDomestic: false },
      { id: 'd5-d', label: 'Kolezyum', subtitle: 'İtalya / Roma', emoji: '🏟️', isDomestic: false },
    ],
    explanation: 'T625 GÖKBEY, tasarımı ve yerli motoru Türk mühendislerince üretilen genel maksat helikopterimizdir.',
  },
  {
    id: 'det-6',
    kind: 'spot_domestic',
    prompt: 'Hangisi dünyaca tanınan yerli insansız hava aracımızdır?',
    items: [
      { id: 'd6-a', label: 'Bumerang', subtitle: 'Avustralya', emoji: '🪃', isDomestic: false },
      { id: 'd6-b', label: 'Akçaağaç Şurubu', subtitle: 'Kanada', emoji: '🍁', isDomestic: false },
      { id: 'd6-c', label: 'Bayraktar KIZILELMA', subtitle: 'BAYKAR İnsansız Jet', emoji: '🛸', artKey: 'kizilelma', isDomestic: true },
      { id: 'd6-d', label: 'Sarı New York Taksisi', subtitle: 'ABD', emoji: '🚕', isDomestic: false },
    ],
    explanation: 'Bayraktar KIZILELMA ve Bayraktar TB2, Türk mühendislerinin geliştirdiği milli insansız hava araçlarıdır.',
  },
];

export const ACTIVITY5_TRUE_FALSE_ROUNDS: TrueFalseRound[] = [
  {
    id: 'tf-1',
    kind: 'true_false',
    badge: 'Yerli Malı Haftası',
    statement: 'Tutum, Yatırım ve Türk Malları Haftası her yıl 12 - 18 Aralık tarihleri arasında kutlanır.',
    isTrue: true,
    explanation: 'Doğru! Her yıl 12-18 Aralık haftasında tutumlu olmayı ve yerli üretimi desteklemeyi hatırlarız.',
  },
  {
    id: 'tf-2',
    kind: 'true_false',
    badge: 'Milli Teknoloji',
    statement: 'Bayraktar KIZILELMA uçağının kokpitinde iki adet insan pilot oturur.',
    isTrue: false,
    artKey: 'kizilelma',
    explanation: 'Yanlış! KIZILELMA bir "insansız" savaş uçağıdır, içinde pilot olmadan yerden ve yapay zekâyla yönetilir.',
  },
  {
    id: 'tf-3',
    kind: 'true_false',
    badge: 'Çevre ve Tasarruf',
    statement: 'TOGG T10X elektrikle çalıştığı için egzozundan duman çıkararak havayı kirletmez.',
    isTrue: true,
    artKey: 'togg',
    explanation: 'Doğru! Yerli elektrikli otomobilimiz TOGG sıfır egzoz emisyonuyla doğamızı korur.',
  },
  {
    id: 'tf-4',
    kind: 'true_false',
    badge: 'Mavi Vatan',
    statement: 'TCG ANADOLU gemimiz üzerinde sadece otomobil taşır, üzerinden hava aracı kalkamaz.',
    isTrue: false,
    artKey: 'tcg_anadolu',
    explanation: 'Yanlış! TCG ANADOLU’nun dev pistinden helikopterler ve insansız hava araçları havalanabilir.',
  },
  {
    id: 'tf-5',
    kind: 'true_false',
    badge: 'Yerli Üretim Bilinci',
    statement: 'Yerli ürünleri tercih etmek ülkemizdeki çiftçilerin, işçilerin ve mühendislerin emeğine destek olur.',
    isTrue: true,
    explanation: 'Doğru! Yerli ürünleri kullandığımızda ülkemizin üretimi ve ekonomisi güçlenir.',
  },
  {
    id: 'tf-6',
    kind: 'true_false',
    badge: 'Gökyüzü Kahramanı',
    statement: 'T625 GÖKBEY helikopteri arama-kurtarma ve hava ambulansı gibi sivil görevlerde de kullanılabilir.',
    isTrue: true,
    artKey: 'gokbey',
    explanation: 'Doğru! GÖKBEY genel maksat helikopteridir; zor durumda kalan insanlara yardım ulaştırabilir.',
  },
  {
    id: 'tf-7',
    kind: 'true_false',
    badge: 'Savunma Teknolojisi',
    statement: 'ULAQ SİDA, karada tekerleklerle giden bir ağır nakliye kamyonudur.',
    isTrue: false,
    artKey: 'ulaq',
    explanation: 'Yanlış! ULAQ SİDA (Silahlı İnsansız Deniz Aracı) denizlerimizde görev yapan akıllı bir bottur.',
  },
  {
    id: 'tf-8',
    kind: 'true_false',
    badge: 'Tutumlu Olmak',
    statement: 'Tasarruf yapmak sadece parayı biriktirmek değil; suyu, elektriği ve ekmeği israf etmemektir.',
    isTrue: true,
    explanation: 'Doğru! Enerjiyi, suyu, zamanı ve yiyecekleri özenle kullanmak en güzel tasarruftur.',
  },
];

export function shuffleArray<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildActivity5Deck(totalRounds: number = 8): Activity5Round[] {
  const dets = shuffleArray(ACTIVITY5_DETECTIVE_ROUNDS).slice(0, 4);
  const tfs = shuffleArray(ACTIVITY5_TRUE_FALSE_ROUNDS).slice(0, 4);
  const mixed: Activity5Round[] = [];
  const maxLen = Math.max(dets.length, tfs.length);
  for (let i = 0; i < maxLen; i++) {
    if (dets[i]) mixed.push({ ...dets[i], items: shuffleArray(dets[i].items) });
    if (tfs[i]) mixed.push(tfs[i]);
  }
  return mixed.slice(0, totalRounds);
}
