export type YerliGameId =
  | 'yerli_teknoloji_filosu'
  | 'yerli_muhendislik_atolyesi'
  | 'yerli_kimim_ben'
  | 'yerli_savunma_puzzle';

export type VehicleDomain = 'kara' | 'hava' | 'deniz';

export type VehicleArtKey =
  | 'altay'
  | 'som'
  | 'heybeliada'
  | 'oruc_reis'
  | 'nene_hatun'
  | 'tcg_ufuk'
  | 'kaan'
  | 'hurjet'
  | 'kizilelma'
  | 'tcg_anadolu'
  | 'atak'
  | 'gokbey'
  | 'piri_reis'
  | 'tb2'
  | 'akinci'
  | 'siper'
  | 'togg';

export interface YerliVehicle {
  id: string;
  posterNumber: number;
  name: string;
  shortTitle: string;
  shortTitleEn: string;
  category: VehicleDomain;
  categoryLabel: string;
  categoryLabelEn: string;
  producer: string;
  artKey: VehicleArtKey;
  tagline: string;
  taglineEn: string;
  missionClue: string;
  missionClueEn: string;
  clues3: [string, string, string];
  clues3En: [string, string, string];
  funFact: string;
  funFactEn: string;
}

export const DOMAIN_META: Record<
  VehicleDomain,
  {
    label: string;
    labelEn: string;
    emoji: string;
    badgeBg: string;
    border: string;
    buttonBg: string;
    text: string;
  }
> = {
  kara: {
    label: 'KARA',
    labelEn: 'LAND',
    emoji: '🚙',
    badgeBg: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
    border: 'border-amber-400',
    buttonBg: 'bg-amber-600/35 hover:bg-amber-600/55 border-amber-400 text-amber-200',
    text: 'text-amber-300',
  },
  hava: {
    label: 'HAVA',
    labelEn: 'AIR',
    emoji: '✈️',
    badgeBg: 'bg-sky-500/20 border-sky-400/60 text-sky-200',
    border: 'border-sky-400',
    buttonBg: 'bg-sky-600/35 hover:bg-sky-600/55 border-sky-400 text-sky-200',
    text: 'text-sky-300',
  },
  deniz: {
    label: 'DENİZ',
    labelEn: 'SEA',
    emoji: '🚢',
    badgeBg: 'bg-teal-500/20 border-teal-400/60 text-teal-200',
    border: 'border-teal-400',
    buttonBg: 'bg-teal-600/35 hover:bg-teal-600/55 border-teal-400 text-teal-200',
    text: 'text-teal-300',
  },
};

export const YERLI_VEHICLES: YerliVehicle[] = [
  {
    id: 'v-altay',
    posterNumber: 1,
    name: 'ALTAY',
    shortTitle: 'İlk Yerli Tank',
    shortTitleEn: 'First Domestic Tank',
    category: 'kara',
    categoryLabel: 'Kara Aracı',
    categoryLabelEn: 'Land Vehicle',
    producer: 'BMC & Savunma Sanayii',
    artKey: 'altay',
    tagline: 'Türkiye’nin ilk yerli ve milli yeni nesil ana muharebe tankı!',
    taglineEn: "Türkiye's first domestic next-generation main battle tank!",
    missionClue:
      'Paletli ağır gövdesiyle engebeli arazileri ve dik tepeleri aşar, güçlü zırhıyla kara birliklerine destek verir.',
    missionClueEn:
      'Crosses rough terrain and steep hills with heavy steel tracks while protecting ground teams with strong armor.',
    clues3: [
      'Tekerleklerim yerine çelik paletlerim var; çamurda ve taşlık arazide rahatça ilerlerim.',
      'Üzerimde 360 derece dönebilen uzun namlulu bir kule ve aktif koruma kalkanı bulunur.',
      'Türkiye’nin ilk yerli tankıyım; adım beş harflidir ve AL... ile başlar!',
    ],
    clues3En: [
      'I have steel tracks instead of tires, so I move easily across mud and rocky ground.',
      'I carry a 360-degree rotating turret and an active protection shield.',
      "I am Türkiye's first domestic tank; my five-letter name starts with AL...!",
    ],
    funFact: 'ALTAY tankının elektronik nişan ve komuta sistemleri tamamen yerli yazılımla çalışır.',
    funFactEn: "The ALTAY tank's targeting and command electronics run on domestically developed software.",
  },
  {
    id: 'v-som',
    posterNumber: 2,
    name: 'SOM',
    shortTitle: 'İlk Yerli Seyir Füzesi',
    shortTitleEn: 'First Domestic Cruise Missile',
    category: 'hava',
    categoryLabel: 'Hava Aracı (Füze)',
    categoryLabelEn: 'Air System (Missile)',
    producer: 'TÜBİTAK SAGE & ROKETSAN',
    artKey: 'som',
    tagline: 'Uzun menzilli Türkiye’nin ilk yerli seyir füzesi!',
    taglineEn: "Türkiye's first long-range domestic cruise missile!",
    missionClue:
      'Savaş uçaklarından bırakıldıktan sonra kendi akıllı yönlendirme sistemiyle uzun mesafeleri yüksek doğrulukla aşar.',
    missionClueEn:
      'Launched from aircraft, it flies long distances with high precision using its own smart guidance system.',
    clues3: [
      'İnsansız veya pilotlu uçakların kanat altından havaya bırakılan akıllı bir sistemim.',
      'Kanatçıklarım açılarak yüzlerce kilometre uzağa alçaktan uçabilirim.',
      'İlk yerli seyir füzemizin adı üç harflidir: S-O-M!',
    ],
    clues3En: [
      'I am a smart system launched from under the wings of manned or unmanned jets.',
      'My wings unfold so I can fly low for hundreds of kilometers.',
      'Our first domestic cruise missile has a 3-letter name: S-O-M!',
    ],
    funFact: 'SOM seyir füzesi, yerli mühendislerin geliştirdiği hassas navigasyon teknolojisiyle yolunu bulur.',
    funFactEn: 'The SOM cruise missile navigates with precision guidance designed by Turkish engineers.',
  },
  {
    id: 'v-heybeliada',
    posterNumber: 3,
    name: 'HEYBELİADA (MİLGEM)',
    shortTitle: 'İlk Yerli Savaş Gemisi',
    shortTitleEn: 'First Domestic Warship',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    categoryLabelEn: 'Naval Vessel',
    producer: 'STM & İstanbul Tersanesi',
    artKey: 'heybeliada',
    tagline: 'MİLGEM projesinin ilk yerli milli savaş gemisi!',
    taglineEn: 'The first domestic warship of the MİLGEM project!',
    missionClue:
      'Türk mühendislerince tasarlanan ilk milli korvet olarak açık denizlerde devriye ve deniz savunması görevi yapar.',
    missionClueEn:
      'Designed by Turkish engineers as our first national corvette, it patrols open seas and defends maritime waters.',
    clues3: [
      'Açık denizlerde görev yapan modern, çelik gövdeli bir savaş gemisiyim.',
      'MİLGEM (Milli Gemi) projesinin ilk gemisi olarak 2011’de donanmamıza katıldım.',
      'Adımı İstanbul’daki güzel bir adadan alırım: TCG HEYBELİ...!',
    ],
    clues3En: [
      'I am a modern steel-hulled warship serving on the open seas.',
      'I joined the fleet in 2011 as the lead ship of the MİLGEM national ship program.',
      'I am named after an island near Istanbul: TCG HEYBELİ...!',
    ],
    funFact: 'TCG Heybeliada ile Türkiye, kendi savaş gemisini tasarlayıp inşa eden ülkeler arasına girdi.',
    funFactEn: 'With TCG Heybeliada, Türkiye joined the nations able to design and build their own warships.',
  },
  {
    id: 'v-oruc-reis',
    posterNumber: 4,
    name: 'ORUÇ REİS',
    shortTitle: 'İlk Yerli Sismik Araştırma Gemisi',
    shortTitleEn: 'First Domestic Research Vessel',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    categoryLabelEn: 'Naval Vessel',
    producer: 'MTA & Türk Tersaneleri',
    artKey: 'oruc_reis',
    tagline: 'Denizlerin derinliklerini inceleyen kırmızı-beyaz araştırma gemimiz!',
    taglineEn: 'Our red-and-white research vessel exploring the deep seabed!',
    missionClue:
      'Mavi Vatan sularında deniz tabanının haritasını çıkarır, yer altındaki enerji kaynaklarını araştırır.',
    missionClueEn:
      'Maps the ocean floor and searches for underwater energy resources across our seas.',
    clues3: [
      'Kırmızı-beyaz gövdemde büyük bir Ay-Yıldız taşırım; savaş değil bilim ve keşif gemisiyim.',
      'Deniz tabanını ses dalgalarıyla tarayarak üç boyutlu haritalar oluştururum.',
      'Adımı tarihteki ünlü Türk denizcisinden alırım: ORUÇ ...!',
    ],
    clues3En: [
      'Painted red and white with a crescent and star, I am a science and discovery ship.',
      'I scan the seafloor with sound waves to create 3D underwater maps.',
      'I carry the name of a famous Turkish mariner: ORUÇ ...!',
    ],
    funFact: 'MTA Oruç Reis gemisi, yerli mühendislerle geliştirilen yüksek teknoloji sismik araştırma cihazlarına sahiptir.',
    funFactEn: 'MTA Oruç Reis carries high-tech seismic survey instruments built with local engineering.',
  },
  {
    id: 'v-nene-hatun',
    posterNumber: 5,
    name: 'NENE HATUN',
    shortTitle: 'İlk Yerli Acil Müdahale Gemisi',
    shortTitleEn: 'First Emergency Response Ship',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    categoryLabelEn: 'Naval Vessel',
    producer: 'Kıyı Emnieti / Yalova Tersanesi',
    artKey: 'nene_hatun',
    tagline: 'Denizde yardım, kurtarma ve yangın söndürme kahramanı!',
    taglineEn: 'Sea rescue, emergency response, and firefighting hero!',
    missionClue:
      'Deniz kazalarında zor durumda kalan gemileri çeker, yangınlara güçlü su toplarıyla müdahale eder ve hastane desteği sunar.',
    missionClueEn:
      'Tows ships in distress, fights marine fires with powerful water cannons, and provides onboard medical aid.',
    clues3: [
      'Mavi-beyaz gövdeli, üzerinde helikopter pisti de bulunan güçlü bir yardım gemisiyim.',
      'Denizlerde yangın söndürme, kurtarma ve çevre kirliliğiyle mücadele görevleri yaparım.',
      'Adımı Erzurum’un kahraman Türk kadını NENE ...’dan alırım!',
    ],
    clues3En: [
      'I am a blue-and-white rescue ship equipped with a helipad.',
      'I perform sea rescue, firefighting, and marine environmental protection.',
      'I am named after the Turkish heroine NENE ...!',
    ],
    funFact: 'Nene Hatun gemisi, dünyanın en donanımlı acil müdahale ve deniz kurtarma gemilerinden biridir.',
    funFactEn: 'Nene Hatun is one of the best-equipped emergency response and sea rescue vessels in the world.',
  },
  {
    id: 'v-tcg-ufuk',
    posterNumber: 6,
    name: 'TCG UFUK',
    shortTitle: 'İlk Yerli İstihbarat Gemisi',
    shortTitleEn: 'First Domestic Intelligence Ship',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    categoryLabelEn: 'Naval Vessel',
    producer: 'STM & ASELSAN',
    artKey: 'tcg_ufuk',
    tagline: 'Yerli radar ve sensörlerle donatılan ilk test ve eğitim gemisi!',
    taglineEn: 'Test and intelligence ship outfitted with domestic radars!',
    missionClue:
      'Üzerindeki gelişmiş yerli radar ve haberleşme antenleriyle denizden gökyüzüne geniş alanı izler ve test görevleri yürütür.',
    missionClueEn:
      'Monitors wide sea and air zones with advanced domestic radars and communications domes.',
    clues3: [
      'Üst güvertemde radar küreleri ve çok sayıda yüksek teknoloji anten taşırım.',
      'ASELSAN ve Türk mühendislerin geliştirdiği yerli elektronik sistemlerle donatıldım.',
      'İlk yerli istihbarat ile test gemisiyim; adım gökyüzüyle denizin birleştiği çizgi: UF...!',
    ],
    clues3En: [
      'My upper deck carries radar domes and many high-tech communication antennas.',
      'I am equipped with domestic electronic systems developed by ASELSAN.',
      'My name means "Horizon" in Turkish: TCG UF...!',
    ],
    funFact: 'TCG Ufuk’taki görev sistemlerinin tamamına yakını yerli ve milli savunma firmalarımızca üretilmiştir.',
    funFactEn: 'Nearly all mission systems aboard TCG Ufuk were produced by Turkish defense firms.',
  },
  {
    id: 'v-kaan',
    posterNumber: 7,
    name: 'KAAN',
    shortTitle: 'İlk Yerli Milli Muharip Savaş Uçağı',
    shortTitleEn: 'First National Combat Aircraft',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    categoryLabelEn: 'Aircraft',
    producer: 'TUSAŞ',
    artKey: 'kaan',
    tagline: 'Türkiye’nin 5. nesil süpersonik milli savaş uçağı!',
    taglineEn: "Türkiye's 5th-generation supersonic combat aircraft!",
    missionClue:
      'Çift motorlu, radara görünmeyen gövdesiyle gökyüzünde ses hızının çok üstünde görev yapan yeni nesil yerli savaş uçağımızdır.',
    missionClueEn:
      'A twin-engine stealth fighter designed to fly faster than sound with low radar visibility.',
    clues3: [
      'Çift jet motorum var ve radarda gizlenebilen özel bir gövdeye sahibim.',
      'TUSAŞ mühendisleri tarafından geliştirildim ve ilk uçuşumu 2024 yılında yaptım.',
      'Adım eski Türk hakanlarından geliyor; 5. nesil Milli Muharip Uçağım!',
    ],
    clues3En: [
      'I have twin jet engines and a stealth body designed to evade radar.',
      'Built by TUSAŞ engineers, I completed my maiden flight in 2024.',
      'I am the 5th-generation National Combat Aircraft: KA...!',
    ],
    funFact: 'KAAN, Türkiye’yi dünyada 5. nesil savaş uçağı üretebilen sayılı ülkeler arasına taşıdı.',
    funFactEn: 'KAAN placed Türkiye among the few countries capable of developing a 5th-gen fighter.',
  },
  {
    id: 'v-hurjet',
    posterNumber: 8,
    name: 'HÜRJET',
    shortTitle: 'İlk Yerli Jet Eğitim ve Hafif Taarruz Uçağı',
    shortTitleEn: 'First Domestic Jet Trainer',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    categoryLabelEn: 'Aircraft',
    producer: 'TUSAŞ',
    artKey: 'hurjet',
    tagline: 'Genç Türk pilotlarının kırmızı-beyaz jet eğitim uçağı!',
    taglineEn: 'Sleek red-and-white supersonic jet trainer for young pilots!',
    missionClue:
      'Yeni pilotların süpersonik uçuş eğitimi alması ve gökyüzünde akrobasi gösterileri yapması için geliştirilen jet uçağıdır.',
    missionClueEn:
      'Built for advanced pilot supersonic training and aerial aerobatic demonstrations.',
    clues3: [
      'Tek jet motorlu, kırmızı-beyaz renkli çok hızlı ve çevik bir uçağım.',
      'Genç savaş pilotları büyük jetlere geçmeden önce benim kokpitimde eğitim alır.',
      'Adım "özgür" anlamına gelen "HÜR" kelimesi ile "JET" sözcüğünün birleşimidir!',
    ],
    clues3En: [
      'I am a fast, agile red-and-white single-engine supersonic jet.',
      'Young pilots train in my cockpit before moving to front-line fighters.',
      'My name combines "HÜR" (free) and "JET"!',
    ],
    funFact: 'HÜRJET, Türk Yıldızları akrobasi timinin gelecekteki gösteri uçağı olmaya adaydır.',
    funFactEn: 'HÜRJET is set to become the future aircraft of the Turkish Stars aerobatics team.',
  },
  {
    id: 'v-kizilelma',
    posterNumber: 9,
    name: 'Bayraktar KIZILELMA',
    shortTitle: 'İlk Yerli İnsansız Savaş Uçağı',
    shortTitleEn: 'First Unmanned Fighter Jet',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    categoryLabelEn: 'Aircraft',
    producer: 'BAYKAR',
    artKey: 'kizilelma',
    tagline: 'Jet motorlu Türkiye’nin ilk insansız savaş uçağı!',
    taglineEn: "Türkiye's first jet-powered unmanned combat aircraft!",
    missionClue:
      'İçinde pilot olmadan jet hızıyla uçabilen ve TCG Anadolu gibi kısa pistli gemilerden havalanabilecek şekilde tasarlanan araçtır.',
    missionClueEn:
      'Flies at jet speeds without an onboard pilot and is designed to take off from short-runway ships.',
    clues3: [
      'Kokpitimde pilot yok ama jet motorum sayesinde savaş uçakları gibi çok hızlı uçarım.',
      'Kısa pistli gemilere iniş ve kalkış yapabilecek akıllı bir yapıya sahibim.',
      'Adım Türk kültüründeki büyük bir ülküyü simgeleyen kırmızı bir meyveden gelir!',
    ],
    clues3En: [
      'I have no human pilot inside, yet my jet engine lets me fly at fighter speeds.',
      'I am built to take off from and land on short-deck naval ships.',
      'My name translates to "Red Apple" — Bayraktar KIZIL...!',
    ],
    funFact: 'Bayraktar KIZILELMA, yapay zekâ destekli uçuş bilgisayarı ile otonom manevralar yapabilir.',
    funFactEn: 'Bayraktar KIZILELMA can perform autonomous maneuvers with its AI flight computer.',
  },
  {
    id: 'v-tcg-anadolu',
    posterNumber: 10,
    name: 'TCG ANADOLU',
    shortTitle: 'İlk Yerli SİHA / Amfibi Hücum Gemisi',
    shortTitleEn: 'First Domestic Drone Carrier',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    categoryLabelEn: 'Naval Vessel',
    producer: 'Sedef Tersanesi / Savunma Sanayii',
    artKey: 'tcg_anadolu',
    tagline: 'Dünyanın ilk SİHA gemisi ve donanmamızın en büyük gemisi!',
    taglineEn: "The world's first UCAV carrier and our fleet's largest ship!",
    missionClue:
      'Dev uçuş pistinden helikopter ve İHA’ları havalandırır, içinde tam donanımlı hastane ve kurtarma araçları taşır.',
    missionClueEn:
      'Launches helicopters and drones from its long flight deck and houses a full onboard hospital.',
    clues3: [
      '231 metre uzunluğumla Türk Donanmasının en büyük gemisiyim.',
      'Üst güvertem bir uçuş pistidir; afetlerde yüzen bir hastane olarak da görev yapabilirim.',
      'İçinde güzel yurdumuzun adı geçer: TCG ANA...!',
    ],
    clues3En: [
      'At 231 meters long, I am the largest ship in the Turkish Navy.',
      'My top deck is a runway, and I can also serve as a floating hospital during disasters.',
      'I carry the name of Anatolia: TCG ANA...!',
    ],
    funFact: 'TCG Anadolu, dünyadaki ilk SİHA (Silahlı İnsansız Hava Aracı) gemisi olarak tarihe geçti.',
    funFactEn: "TCG Anadolu made history as the world's first dedicated armed drone carrier.",
  },
  {
    id: 'v-atak',
    posterNumber: 11,
    name: 'T129 ATAK',
    shortTitle: 'İlk Yerli Taarruz Helikopteri',
    shortTitleEn: 'First Domestic Attack Helicopter',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    categoryLabelEn: 'Aircraft',
    producer: 'TUSAŞ',
    artKey: 'atak',
    tagline: 'Çevik, iki kişilik yerli keşif ve taarruz helikopteri!',
    taglineEn: 'Agile twin-seat domestic reconnaissance and attack helicopter!',
    missionClue:
      'İnce gövdesi, yüksek manevra gücü ve ASELSAN yapımı gece görüş kamerasıyla zorlu dağlık arazilerde görev yapar.',
    missionClueEn:
      'Operates in rugged mountain terrain with high agility and a domestic night-vision camera.',
    clues3: [
      'Pilotlarım arkamda ve önümde oturur; dar ve çevik bir helikopter gövdem vardır.',
      'Gece bile karanlıkta net görebilen yerli kameralar taşırım.',
      'Adım hızlı ve kararlı hamle anlamına gelen "ATAK"tır!',
    ],
    clues3En: [
      'My two pilots sit tandem in a narrow, agile helicopter fuselage.',
      'I carry domestic electro-optical cameras that can see clearly even at night.',
      'My name is T129 AT...!',
    ],
    funFact: 'T129 ATAK helikopterindeki görev bilgisayarı ve kask sistemi Türk mühendislerince geliştirilmiştir.',
    funFactEn: "The T129 ATAK's mission computer and helmet display were engineered in Türkiye.",
  },
  {
    id: 'v-gokbey',
    posterNumber: 12,
    name: 'T625 GÖKBEY',
    shortTitle: 'İlk Yerli Genel Maksat Helikopteri',
    shortTitleEn: 'First Utility Helicopter',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    categoryLabelEn: 'Aircraft',
    producer: 'TUSAŞ',
    artKey: 'gokbey',
    tagline: 'Her mevsim uçabilen yerli genel maksat helikopterimiz!',
    taglineEn: 'All-weather domestic multi-purpose utility helicopter!',
    missionClue:
      'Dağlık bölgelere kurtarma ekipleri ulaştırır, hasta taşır ve her türlü hava koşulunda güvenli yolcu taşımacılığı yapar.',
    missionClueEn:
      'Delivers rescue teams to mountain areas, flies air-ambulance missions, and carries passengers safely.',
    clues3: [
      'Pist olmadan dikey olarak havalanabilir, tepemdeki pervanemle havada asılı kalabilirim.',
      'Hava ambulansı, arama-kurtarma ve yolcu taşıma gibi pek çok sivil görevde yer alırım.',
      'Yerli TS1400 motoruyla uçan mavi-beyaz milli helikopterim; adım GÖK ile başlar!',
    ],
    clues3En: [
      'I take off vertically without a runway and hover with my top rotor.',
      'I serve in civil missions like air ambulance, search-and-rescue, and transport.',
      'Powered by the domestic TS1400 engine, my name starts with GÖK...!',
    ],
    funFact: 'T625 GÖKBEY helikopteri, yerli motorumuz TEI-TS1400 ile uçuş yaparak tarihi bir başarıya imza attı.',
    funFactEn: 'T625 GÖKBEY achieved a milestone by flying on the domestic TEI-TS1400 turboshaft engine.',
  },
  {
    id: 'v-piri-reis',
    posterNumber: 13,
    name: 'TCG PİRİ REİS',
    shortTitle: 'Milli Denizaltı Projesi İlk Denizaltı',
    shortTitleEn: 'First Reis-Class Submarine',
    category: 'deniz',
    categoryLabel: 'Deniz Aracı',
    categoryLabelEn: 'Naval Vessel',
    producer: 'Gölcük Tersanesi / STM',
    artKey: 'piri_reis',
    tagline: 'Reis sınıfının ilk modern denizaltısı!',
    taglineEn: 'First modern Reis-class submarine built at Gölcük!',
    missionClue:
      'Su altında çok sessiz şekilde uzun süre kalabilen ve Mavi Vatan’ın derinliklerinde görev yapan yeni nesil denizaltımızdır.',
    missionClueEn:
      'Runs silently underwater for long periods patrolling deep beneath the sea surface.',
    clues3: [
      'Su üstünde değil, denizin metrelerce altında sessizce ilerlerim.',
      'Özel havadan bağımsız motorum sayesinde haftalarca su yüzüne çıkmadan görev yapabilirim.',
      'Adımı 500 yıl önce dünya haritası çizen ünlü Türk denizcisinden alırım: PİRİ ...!',
    ],
    clues3En: [
      'I glide silently meters below the ocean waves rather than on top.',
      'My air-independent propulsion lets me stay submerged for weeks.',
      'I am named after the famous 16th-century Turkish mapmaker: PİRİ ...!',
    ],
    funFact: 'TCG Piri Reis, Gölcük Tersanesi’nde inşa edilen Reis sınıfı denizaltıların ilkidir.',
    funFactEn: 'TCG Piri Reis is the lead vessel of the Reis-class submarines built in Gölcük.',
  },
  {
    id: 'v-tb2',
    posterNumber: 14,
    name: 'Bayraktar TB2',
    shortTitle: 'İlk Yerli İnsansız Hava Aracı',
    shortTitleEn: 'First Domestic Tactical UAV',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    categoryLabelEn: 'Aircraft',
    producer: 'BAYKAR',
    artKey: 'tb2',
    tagline: 'Dünyanın tanıdığı yerli gözlem ve görev İHA’sı!',
    taglineEn: 'World-renowned domestic observation and mission drone!',
    missionClue:
      'Pervaneli arka motoruyla saatlerce havada kalıp orman yangınlarını erken tespit etmeye ve keşif görevlerine yardımcı olur.',
    missionClueEn:
      'Stays airborne for hours with its pusher propeller, helping spot forest fires early and fly reconnaissance.',
    clues3: [
      'Uzun kanatlarım ve arka tarafta dönen bir pervanem var; 27 saate kadar havada kalabilirim.',
      'Sadece savunmada değil, orman yangınlarını ve afet bölgelerini havadan izlemede de görev alırım.',
      'Adımda bir kısaltma ile 2 sayısı bulunur; dünyanın onlarca ülkesinde tanınırım!',
    ],
    clues3En: [
      'I have long wings and a rear propeller, staying aloft for up to 27 hours.',
      'I also monitor forest fires and disaster zones from the sky.',
      'My name has two letters and the number 2: Bayraktar T...!',
    ],
    funFact: 'Bayraktar TB2, afet ve orman yangını gözetlemelerinde de aktif olarak kullanılmaktadır.',
    funFactEn: 'Bayraktar TB2 is actively used for disaster monitoring and early forest fire detection.',
  },
  {
    id: 'v-akinci',
    posterNumber: 15,
    name: 'AKINCI',
    shortTitle: 'İlk Yerli Taarruz İHA',
    shortTitleEn: 'First Domestic Heavy Combat UAV',
    category: 'hava',
    categoryLabel: 'Hava Aracı',
    categoryLabelEn: 'Aircraft',
    producer: 'BAYKAR',
    artKey: 'akinci',
    tagline: 'Çift pervaneli, yüksek irtifada uçabilen dev taarruz İHA!',
    taglineEn: 'Twin-propeller high-altitude heavy unmanned aircraft!',
    missionClue:
      'Martı kanatlı iki güçlü motoruyla çok yüksek irtifalara çıkıp uydu üzerinden iletişim kurarak uzun menzilli görev yapar.',
    missionClueEn:
      'Climbs to high altitudes with twin turboprop wings and communicates via satellite on long-range missions.',
    clues3: [
      'Diğer İHA’lardan daha büyüğüm ve kanatlarımda iki güçlü pervaneli motor taşırım.',
      'Deprem ve afet durumlarında yükseklerden kesintisiz haberleşme ve görüntü desteği sağlarım.',
      'Adım tarihteki hızlı süvari birliklerinden gelir: AKIN...!',
    ],
    clues3En: [
      'Larger than other drones, I carry two powerful propeller engines on curved wings.',
      'During earthquakes and disasters, I provide high-altitude relay and imaging support.',
      'My name means "Raider" in Turkish: AKIN...!',
    ],
    funFact: 'AKINCI, 40.000 fitin üzerindeki yüksek irtifa rekorlarıyla gökyüzünde görev yapar.',
    funFactEn: 'AKINCI flies above 40,000 feet, setting national altitude records.',
  },
  {
    id: 'v-siper',
    posterNumber: 16,
    name: 'SİPER',
    shortTitle: 'İlk Yerli Hava Savunma Sistemi',
    shortTitleEn: 'First Long-Range Air Defense',
    category: 'kara',
    categoryLabel: 'Kara Aracı (Sistem)',
    categoryLabelEn: 'Land System',
    producer: 'ASELSAN, ROKETSAN & TÜBİTAK SAGE',
    artKey: 'siper',
    tagline: 'Karadan gökyüzünü koruyan uzun menzilli milli hava savunma kalkanı!',
    taglineEn: 'Long-range ground-to-air national defense shield!',
    missionClue:
      'Karadaki dev 8 tekerlekli araçlar üzerindeki fırlatma rampasıyla şehirleri ve tesisleri yüksek irtifadan gelebilecek tehlikelerden korur.',
    missionClueEn:
      'Mounted on giant 8-wheeled trucks, its vertical launcher shields cities and facilities from high-altitude threats.',
    clues3: [
      'Ağır kara taşıyıcı kamyonların üzerinde taşınır ve rampamı gökyüzüne doğru kaldırırım.',
      'Uzun menzilli yerli radarlarla gökyüzünü tarayıp ülkemizin hava sahasını korurum.',
      'Koruma duvarı anlamına gelen beş harfli bir adım var: Sİ...!',
    ],
    clues3En: [
      'Carried on a heavy 8-wheeled truck, I raise my launcher toward the sky.',
      'Paired with long-range domestic radars, I guard the national airspace.',
      'My five-letter name means "Shield/Trench": Sİ...!',
    ],
    funFact: 'SİPER, Türkiye’nin katmanlı Çelik Kubbe hava savunma şemsiyesinin en uzun menzilli sistemidir.',
    funFactEn: "SİPER is the longest-range layer of Türkiye's Steel Dome air-defense umbrella.",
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
