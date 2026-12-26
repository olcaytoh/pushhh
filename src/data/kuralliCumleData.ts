export type KuralliGradeLevel = 1 | 2 | 3 | 4;

export interface SentenceData {
  id: string;
  grade: KuralliGradeLevel;
  themeTitle: string;
  themeEmoji: string;
  categoryTheme: 'nature' | 'animals' | 'space' | 'school' | 'robot';
  themeGradient: string;
  borderColor: string;
  glowColor: string;
  correctWords: string[];
  /** Çok kelimeli bileşik yüklem varsa (ör. ["dans", "etti"]) */
  verbWords?: string[];
  punctuation: string;
  didacticHint: string;
  funFact: string;
}

interface RawSentenceSeed {
  title: string;
  emoji: string;
  cat: SentenceData['categoryTheme'];
  words: string[];
  verbWords?: string[];
  fact: string;
}

const SOFT_CARD_STYLES: Record<
  SentenceData['categoryTheme'],
  { gradient: string; border: string; glow: string }
> = {
  nature: {
    gradient: 'from-[#eef6f2] via-[#f6fbf8] to-[#eaf4ee]',
    border: 'border-emerald-300',
    glow: 'shadow-[0_12px_32px_rgba(15,23,42,0.12)]',
  },
  animals: {
    gradient: 'from-[#fdf6ec] via-[#fffaf2] to-[#faefe0]',
    border: 'border-amber-300',
    glow: 'shadow-[0_12px_32px_rgba(15,23,42,0.12)]',
  },
  space: {
    gradient: 'from-[#eef2fc] via-[#f6f8ff] to-[#e9effb]',
    border: 'border-indigo-300',
    glow: 'shadow-[0_12px_32px_rgba(15,23,42,0.12)]',
  },
  school: {
    gradient: 'from-[#eef5fc] via-[#f6faff] to-[#e9f2fb]',
    border: 'border-sky-300',
    glow: 'shadow-[0_12px_32px_rgba(15,23,42,0.12)]',
  },
  robot: {
    gradient: 'from-[#f3f1fb] via-[#f8f7ff] to-[#ede9fa]',
    border: 'border-violet-300',
    glow: 'shadow-[0_12px_32px_rgba(15,23,42,0.12)]',
  },
};

function buildGradeList(grade: KuralliGradeLevel, seeds: RawSentenceSeed[]): SentenceData[] {
  return seeds.map((s, idx) => {
    const style = SOFT_CARD_STYLES[s.cat];
    const verbDisplay = (s.verbWords ?? [s.words[s.words.length - 1]]).join(' ');
    return {
      id: `g${grade}-${idx + 1}`,
      grade,
      themeTitle: s.title,
      themeEmoji: s.emoji,
      categoryTheme: s.cat,
      themeGradient: style.gradient,
      borderColor: style.border,
      glowColor: style.glow,
      correctWords: s.words,
      verbWords: s.verbWords,
      punctuation: '.',
      didacticHint: `Kurallı cümlede iş ve hareket bildiren "${verbDisplay}" sözcüğü en sonda yer alır.`,
      funFact: s.fact,
    };
  });
}

// =========================================================================
// 1. SINIF — TAM 3 KELİMELİ, ÇEŞİTLİ KONULU DOĞAL KURALLI CÜMLELER (30)
// =========================================================================
const GRADE_1_SEEDS: RawSentenceSeed[] = [
  { title: 'Elma Bahçesi', emoji: '🍎', cat: 'nature', words: ['Ali', 'elma', 'yedi'], fact: 'Elmalar vitamin bakımından çok zengindir ve bize enerji verir.' },
  { title: 'Sevimli Kedi', emoji: '🐱', cat: 'animals', words: ['Kedi', 'süt', 'içti'], fact: 'Kediler bıyıkları sayesinde dar yerlerden geçip geçemeyeceğini anlar.' },
  { title: 'Sabah Güneşi', emoji: '☀️', cat: 'nature', words: ['Güneş', 'erken', 'doğdu'], fact: 'Güneş ışığı Dünya’mıza yaklaşık sekiz dakikada ulaşır.' },
  { title: 'Kitap Keyfi', emoji: '📖', cat: 'school', words: ['Ayşe', 'kitap', 'okudu'], fact: 'Her gün kitap okumak kelime hazinemizi hızla geliştirir.' },
  { title: 'Mavi Gökyüzü', emoji: '🕊️', cat: 'animals', words: ['Kuşlar', 'yüksekten', 'uçtu'], fact: 'Kuşların hafif kemikleri gökyüzünde kolayca süzülmelerini sağlar.' },
  { title: 'Yağmur Zamanı', emoji: '🌧️', cat: 'nature', words: ['Bahçeye', 'yağmur', 'yağdı'], fact: 'Yağmur damlaları toprağa ve ağaçlara can verir.' },
  { title: 'Sıcak Çorba', emoji: '🍲', cat: 'school', words: ['Dedem', 'çorba', 'içti'], fact: 'Sıcak çorba kış günlerinde içimizi ısıtır.' },
  { title: 'Uçurtma Şenliği', emoji: '🪁', cat: 'nature', words: ['Mert', 'uçurtma', 'uçurdu'], fact: 'Rüzgârlı havalarda uçurtmalar gökyüzünde dans eder.' },
  { title: 'Taze Çiçekler', emoji: '🌷', cat: 'nature', words: ['Baharda', 'çiçekler', 'açtı'], fact: 'İlkbaharda havalar ısınınca doğa rengârenk çiçeklerle uyanır.' },
  { title: 'Oyun Parkı', emoji: '🛝', cat: 'school', words: ['Ela', 'parkta', 'oynadı'], fact: 'Açık havada oyun oynamak kaslarımızı güçlendirir.' },
  { title: 'Hızlı Tavşan', emoji: '🐇', cat: 'animals', words: ['Tavşan', 'havuç', 'yedi'], fact: 'Tavşanların güçlü arka ayakları çok uzağa zıplamalarını sağlar.' },
  { title: 'Okul Zili', emoji: '🔔', cat: 'school', words: ['Okul', 'zili', 'çaldı'], fact: 'Zil çalınca dersimiz neşeyle başlar.' },
  { title: 'Deniz Kıyısı', emoji: '⛵', cat: 'nature', words: ['Gemi', 'denizde', 'yüzdü'], fact: 'Gemiler suyun kaldırma kuvveti sayesinde batmadan ilerler.' },
  { title: 'Müzik Saati', emoji: '🎵', cat: 'school', words: ['Kerem', 'şarkı', 'söyledi'], fact: 'Şarkı söylemek nefesimizi düzenler ve bizi mutlu eder.' },
  { title: 'Resim Defteri', emoji: '🎨', cat: 'school', words: ['Defne', 'resim', 'çizdi'], fact: 'Resim yapmak hayal gücümüzü renklendirir.' },
  { title: 'Yavru Köpek', emoji: '🐶', cat: 'animals', words: ['Köpek', 'topu', 'yakaladı'], fact: 'Köpeklerin koku alma duyusu insanlardan çok daha güçlüdür.' },
  { title: 'Bisiklet Turu', emoji: '🚲', cat: 'school', words: ['Emir', 'bisiklet', 'sürdü'], fact: 'Bisiklet sürerken kask takmak güvenliğimizi korur.' },
  { title: 'Gece Gökyüzü', emoji: '⭐', cat: 'space', words: ['Gece', 'yıldızlar', 'parladı'], fact: 'Yıldızlar kendi ışığını üreten dev gök cisimleridir.' },
  { title: 'Arı Kovanı', emoji: '🐝', cat: 'animals', words: ['Arılar', 'bal', 'yaptı'], fact: 'Bir arı hayatı boyunca binlerce çiçeği ziyaret eder.' },
  { title: 'Fırın Kokusu', emoji: '🥖', cat: 'school', words: ['Fırıncı', 'simit', 'pişirdi'], fact: 'Susamlı sıcak simit kahvaltıların vazgeçilmezidir.' },
  { title: 'Sınıf Tahtası', emoji: '✏️', cat: 'school', words: ['Öğretmen', 'soru', 'yazdı'], fact: 'Tahtadaki örnekleri dikkatle incelemek öğrenmeyi kolaylaştırır.' },
  { title: 'Kelebek Bahçesi', emoji: '🦋', cat: 'animals', words: ['Kelebek', 'çiçeğe', 'kondu'], fact: 'Kelebekler tat alma duyularını ayaklarında taşır.' },
  { title: 'Tren Yolculuğu', emoji: '🚂', cat: 'robot', words: ['Tren', 'istasyona', 'geldi'], fact: 'Trenler raylar üzerinde sessiz ve güvenli yolculuk sunar.' },
  { title: 'Mutfak Keyfi', emoji: '🧁', cat: 'school', words: ['Annem', 'kek', 'yaptı'], fact: 'Evde birlikte hazırlanan yemekler çok daha lezzetli olur.' },
  { title: 'Yavru Ördek', emoji: '🦆', cat: 'animals', words: ['Ördekler', 'gölde', 'yüzdü'], fact: 'Ördeklerin perdeli ayakları suda kürek gibi çalışır.' },
  { title: 'Doğum Günü', emoji: '🎂', cat: 'school', words: ['Zeynep', 'mumları', 'üfledi'], fact: 'Sevdiklerimizle kutlanan günler unutulmaz anılar bırakır.' },
  { title: 'Sonbahar Rüzgârı', emoji: '🍂', cat: 'nature', words: ['Yapraklar', 'yere', 'düştü'], fact: 'Sonbaharda ağaçlar kışa hazırlanmak için yapraklarını döker.' },
  { title: 'Yeşil Bahçe', emoji: '🌳', cat: 'nature', words: ['Babam', 'ağaç', 'dikti'], fact: 'Ağaçlar havamızı temizler ve gölgesiyle bizi serinletir.' },
  { title: 'Bahçe Oyunu', emoji: '🤸', cat: 'school', words: ['Çocuklar', 'ip', 'atladı'], fact: 'İp atlamak denge ve ritim duygumuzu geliştirir.' },
  { title: 'Yeşil Çayır', emoji: '🐑', cat: 'animals', words: ['Kuzu', 'çimen', 'yedi'], fact: 'Kuzular ilkbaharda yeşil çayırlarda koşmayı çok sever.' },
];

// =========================================================================
// 2. SINIF — TAM 4 KELİMELİ, ZENGİN KONULU KURALLI CÜMLELER (30)
// =========================================================================
const GRADE_2_SEEDS: RawSentenceSeed[] = [
  { title: 'Orman Sincabı', emoji: '🐿️', cat: 'animals', words: ['Küçük', 'sincap', 'ceviz', 'topladı'], fact: 'Sincaplar kış için sakladıkları tohumların bir kısmını unutup yeni ağaçlar yetişmesini sağlar.' },
  { title: 'Balkon Bahçesi', emoji: '🌺', cat: 'nature', words: ['Annem', 'balkondaki', 'çiçekleri', 'suladı'], fact: 'Bitkiler su ve güneş ışığıyla kendi besinlerini üretir.' },
  { title: 'Teneffüs Oyunu', emoji: '⚽', cat: 'school', words: ['Öğrenciler', 'bahçede', 'yakartop', 'oynadı'], fact: 'Takım oyunları arkadaşlarımızla iş birliği yapmayı öğretir.' },
  { title: 'Uzay Yolculuğu', emoji: '🚀', cat: 'space', words: ['Cesur', 'astronot', 'rokete', 'bindi'], fact: 'Uzayda yer çekimi çok az olduğu için astronotlar havada süzülür.' },
  { title: 'Müzik Dersimiz', emoji: '🎶', cat: 'school', words: ['Öğretmenimiz', 'yeni', 'şarkı', 'öğretti'], fact: 'Müzik dinlemek ve ritim tutmak hafızayı güçlendirir.' },
  { title: 'Çalışkan Karıncalar', emoji: '🐜', cat: 'animals', words: ['Karıncalar', 'yuvalarına', 'buğday', 'taşıdı'], fact: 'Karıncalar kendi ağırlıklarının onlarca katını taşıyabilir.' },
  { title: 'Manav Alışverişi', emoji: '🍓', cat: 'nature', words: ['Babam', 'manavdan', 'çilek', 'aldı'], fact: 'Mevsiminde yenen meyveler hem lezzetli hem de çok faydalıdır.' },
  { title: 'Kütüphane Gezisi', emoji: '📚', cat: 'school', words: ['Ece', 'kütüphaneden', 'kitap', 'seçti'], fact: 'Kütüphaneler binlerce farklı dünyaya açılan kapılardır.' },
  { title: 'Piknik Günü', emoji: '🧺', cat: 'nature', words: ['Ailemle', 'ormanda', 'piknik', 'yaptık'], fact: 'Doğada vakit geçirmek zihnimizi dinlendirir ve enerji verir.' },
  { title: 'Deniz Kıyısı', emoji: '🐚', cat: 'animals', words: ['Dalgalar', 'kumsala', 'taşlar', 'getirdi'], fact: 'Deniz dalgaları zamanla taşların köşelerini yumuşatıp pürüzsüzleştirir.' },
  { title: 'İtfaiye Kahramanı', emoji: '🚒', cat: 'robot', words: ['İtfaiyeciler', 'yangını', 'hızla', 'söndürdü'], fact: 'Acil durumlarda 112 numarası tek merkezden yardım ulaştırır.' },
  { title: 'Taze Kurabiye', emoji: '🍪', cat: 'school', words: ['Anneannem', 'mutfakta', 'kurabiye', 'pişirdi'], fact: 'Mutfakta ölçü kullanarak yemek yapmak matematiği günlük hayata taşır.' },
  { title: 'Gökkuşağı', emoji: '🌈', cat: 'nature', words: ['Yağmurdan', 'sonra', 'gökkuşağı', 'çıktı'], fact: 'Gökkuşağı, güneş ışığının yağmur damlalarından geçip kırılmasıyla oluşur.' },
  { title: 'Küçük Ressam', emoji: '🖌️', cat: 'school', words: ['Can', 'defterine', 'manzara', 'çizdi'], fact: 'Ana renkleri karıştırarak onlarca yeni renk tonu elde edebiliriz.' },
  { title: 'Köy Çiftliği', emoji: '🐄', cat: 'animals', words: ['Çiftçi', 'sabah', 'inekleri', 'sağdı'], fact: 'Çiftliklerde üretilen süt, peynir ve yoğurt yapımında kullanılır.' },
  { title: 'Kış Tatili', emoji: '⛷️', cat: 'nature', words: ['Kardeşim', 'tepede', 'kızakla', 'kaydı'], fact: 'Soğuk havalarda bere ve eldiven takmak vücut ısımızı korur.' },
  { title: 'Robot Atölyesi', emoji: '🤖', cat: 'robot', words: ['Yusuf', 'bloklarla', 'robot', 'yaptı'], fact: 'Yapı bloklarıyla tasarım yapmak mühendislik düşüncesini geliştirir.' },
  { title: 'Postacı Geldi', emoji: '✉️', cat: 'school', words: ['Postacı', 'kapımıza', 'mektup', 'bıraktı'], fact: 'Eskiden uzak şehirlerdeki haberler mektuplar aracılığıyla ulaşırdı.' },
  { title: 'Yavru Kırlangıç', emoji: '🐦', cat: 'animals', words: ['Kırlangıçlar', 'çatıya', 'yuva', 'kurdu'], fact: 'Kırlangıçlar her ilkbaharda eski yuvalarını bulacak kadar güçlü hafızaya sahiptir.' },
  { title: 'Veteriner Kliniği', emoji: '🩺', cat: 'animals', words: ['Veteriner', 'yaralı', 'kediyi', 'iyileştirdi'], fact: 'Veteriner hekimler tüm hayvanların sağlığını korumak için çalışır.' },
  { title: 'Tiyatro Salonu', emoji: '🎭', cat: 'school', words: ['Sınıfça', 'eğlenceli', 'oyun', 'izledik'], fact: 'Tiyatro izlemek empati kurma ve dinleme becerimizi güçlendirir.' },
  { title: 'Fidan Dikimi', emoji: '🌱', cat: 'nature', words: ['Öğrenciler', 'bahçeye', 'fidan', 'dikti'], fact: 'Bir tek ağaç bile büyüdüğünde onlarca canlıya yuva olur.' },
  { title: 'Vapur Gezisi', emoji: '⛴️', cat: 'nature', words: ['Martılar', 'vapurun', 'peşinden', 'uçtu'], fact: 'Martılar deniz kıyılarında rüzgâr akımlarını kullanarak zahmetsizce süzülür.' },
  { title: 'Akşam Masalı', emoji: '🌙', cat: 'space', words: ['Dedem', 'akşam', 'masal', 'anlattı'], fact: 'Uyumadan önce hikâye dinlemek zihnimizi sakinleştirir.' },
  { title: 'Sütlü Mısır', emoji: '🌽', cat: 'nature', words: ['Köyde', 'taze', 'mısır', 'topladık'], fact: 'Mısır bitkisi güneşli ve sıcak yaz aylarında hızla büyür.' },
  { title: 'Şemsiye Zamanı', emoji: '☂️', cat: 'nature', words: ['Beren', 'yağmurda', 'şemsiyesini', 'açtı'], fact: 'Hava durumunu önceden kontrol etmek mevsime uygun giyinmemizi sağlar.' },
  { title: 'Origami Kuşu', emoji: '🦢', cat: 'school', words: ['Deniz', 'kâğıttan', 'kuş', 'katladı'], fact: 'Kâğıt katlama sanatı el-göz koordinasyonunu ve sabrı geliştirir.' },
  { title: 'Sıcak Ekmek', emoji: '🍞', cat: 'school', words: ['Fırından', 'sıcak', 'ekmek', 'aldık'], fact: 'Ekmek israfını önlemek için ihtiyacımız kadar ekmek almalıyız.' },
  { title: 'Kış Eğlencesi', emoji: '⛄', cat: 'nature', words: ['Çocuklar', 'kardan', 'adam', 'yaptı'], fact: 'Kar tanelerinin her biri altıgen ve eşsiz desenlere sahiptir.' },
  { title: 'Orman Tavşanı', emoji: '🐇', cat: 'animals', words: ['Minik', 'tavşan', 'ormanda', 'zıpladı'], fact: 'Tavşanlar uzun kulaklarıyla uzak sesleri bile kolayca duyar.' },
];

// =========================================================================
// 3. SINIF — TAM 5 KELİMELİ, BİLİM/DOĞA/SANAT/GÜNLÜK YAŞAM CÜMLELERİ (30)
// =========================================================================
const GRADE_3_SEEDS: RawSentenceSeed[] = [
  { title: 'Yıldız Gözlemi', emoji: '🔭', cat: 'space', words: ['Meraklı', 'çocuklar', 'teleskopla', 'yıldızları', 'inceledi'], fact: 'Teleskoplar uzaktaki gök cisimlerini yakından görmemizi sağlar.' },
  { title: 'Meşe Ağacı', emoji: '🌰', cat: 'animals', words: ['Sevimli', 'sincap', 'ağaçta', 'fındık', 'sakladı'], fact: 'Meşe ağaçları yüzlerce yıl yaşayabilen çok dayanıklı ağaçlardır.' },
  { title: 'Düzenli Kütüphane', emoji: '📚', cat: 'school', words: ['Kütüphaneci', 'raflara', 'yeni', 'kitapları', 'dizdi'], fact: 'Kütüphanelerde kitaplar konularına ve yazarlarına göre sınıflandırılır.' },
  { title: 'Sanat Atölyesi', emoji: '🎨', cat: 'school', words: ['Yetenekli', 'ressam', 'tuvale', 'manzara', 'çizdi'], fact: 'Ressamlar duygu ve düşüncelerini renkler aracılığıyla anlatır.' },
  { title: 'Karlı Zirve', emoji: '🏔️', cat: 'nature', words: ['Cesur', 'dağcı', 'karlı', 'zirveye', 'tırmandı'], fact: 'Yükseklere çıkıldıkça hava serinler ve rüzgâr hızlanır.' },
  { title: 'Deniz Feneri', emoji: '🗼', cat: 'nature', words: ['Deniz', 'feneri', 'gemilere', 'yol', 'gösterdi'], verbWords: ['yol', 'gösterdi'], fact: 'Deniz fenerlerinin ışığı kilometrelerce uzaktan gemilerce görülebilir.' },
  { title: 'Akıllı Fabrika', emoji: '🤖', cat: 'robot', words: ['Akıllı', 'robot', 'fabrikada', 'parçaları', 'birleştirdi'], fact: 'Robotlar sensörleri sayesinde çevrelerindeki nesneleri algılayabilir.' },
  { title: 'Mavi Yunus', emoji: '🐬', cat: 'animals', words: ['Neşeli', 'yunuslar', 'denizde', 'dans', 'etti'], verbWords: ['dans', 'etti'], fact: 'Yunuslar birbirleriyle ıslık benzeri sesler çıkararak iletişim kurar.' },
  { title: 'Okul Bahçıvanı', emoji: '🌿', cat: 'nature', words: ['Bahçıvan', 'verimli', 'toprağa', 'fidanlar', 'dikti'], fact: 'Topraktaki solucanlar toprağı havalandırarak bitkilerin büyümesine yardım eder.' },
  { title: 'Bilim Deneyi', emoji: '🧪', cat: 'robot', words: ['Öğrenciler', 'fen', 'dersinde', 'deney', 'yaptı'], fact: 'Mıknatısların kuzey ve güney olmak üzere iki kutbu vardır.' },
  { title: 'Geri Dönüşüm', emoji: '♻️', cat: 'nature', words: ['Sınıfımız', 'atık', 'kâğıtları', 'kutuda', 'topladı'], fact: 'Geri dönüştürülen her ton kâğıt onlarca ağacın kesilmesini önler.' },
  { title: 'Okul Orkestrası', emoji: '🎻', cat: 'school', words: ['Genç', 'müzisyenler', 'konserde', 'keman', 'çaldı'], fact: 'Birlikte müzik yapmak dinleme ve uyum becerisini güçlendirir.' },
  { title: 'Tarihi Müze', emoji: '🏛️', cat: 'school', words: ['Sınıfça', 'şehirdeki', 'tarihi', 'müzeyi', 'gezdik'], fact: 'Müzeler geçmiş uygarlıkların izlerini günümüze taşır.' },
  { title: 'Kuş Gözlemcisi', emoji: '🦉', cat: 'animals', words: ['Bilge', 'baykuş', 'ormanda', 'sessizce', 'uçtu'], fact: 'Baykuşların özel tüyleri uçarken neredeyse hiç ses çıkarmaz.' },
  { title: 'Güneş Enerjisi', emoji: '☀️', cat: 'robot', words: ['Çatıdaki', 'paneller', 'güneşten', 'elektrik', 'üretti'], fact: 'Güneş enerjisi doğayı kirletmeyen yenilenebilir bir enerji kaynağıdır.' },
  { title: 'Trafik Kuralları', emoji: '🚦', cat: 'school', words: ['Yayalar', 'yeşil', 'ışıkta', 'karşıya', 'geçti'], fact: 'Yaya geçitlerini kullanmak trafikte güvenliğimizi artırır.' },
  { title: 'Çiçekli Yayla', emoji: '🌼', cat: 'nature', words: ['Çoban', 'sürüsünü', 'serin', 'yaylaya', 'götürdü'], fact: 'Yaylalar yaz aylarında serin havası ve temiz sularıyla bilinir.' },
  { title: 'Satranç Turnuvası', emoji: '♟️', cat: 'school', words: ['Arda', 'satrançta', 'akıllıca', 'hamle', 'yaptı'], fact: 'Satranç oynamak birkaç adım sonrasını planlama becerisini geliştirir.' },
  { title: 'Buzul Penguenleri', emoji: '🐧', cat: 'animals', words: ['Penguenler', 'buzlu', 'kıyıdan', 'suya', 'atladı'], fact: 'Penguenler uçamasalar da su altında çok hızlı yüzebilirler.' },
  { title: 'Pazar Kahvaltısı', emoji: '🍯', cat: 'nature', words: ['Ailemiz', 'bahçede', 'keyifle', 'kahvaltı', 'yaptı'], fact: 'Sabah kahvaltısı gün boyu dikkatimizi toplamamıza yardımcı olur.' },
  { title: 'Balon Festivali', emoji: '🎈', cat: 'nature', words: ['Renkli', 'balonlar', 'sabah', 'gökyüzüne', 'yükseldi'], fact: 'Sıcak hava balonları içindeki hava ısınınca hafifleyip yükselir.' },
  { title: 'Göl Kenarı', emoji: '🐸', cat: 'animals', words: ['Yeşil', 'kurbağa', 'nilüfer', 'yaprağına', 'zıpladı'], fact: 'Kurbağalar hem suda hem de karada yaşayabilen canlılardır.' },
  { title: 'İzci Kampı', emoji: '⛺', cat: 'nature', words: ['İzciler', 'orman', 'kenarına', 'çadırlar', 'kurdu'], fact: 'Pusula kullanarak doğada yönümüzü kolayca bulabiliriz.' },
  { title: 'Fırın Ustası', emoji: '🥐', cat: 'school', words: ['Usta', 'aşçı', 'misafirlere', 'börek', 'hazırladı'], fact: 'Geleneksel mutfağımız bölgelere göre çok zengin tatlar sunar.' },
  { title: 'Ay Tutulması', emoji: '🌕', cat: 'space', words: ['Dolunay', 'bulutsuz', 'gecede', 'denizi', 'aydınlattı'], fact: 'Ay kendi ışığını üretmez, Güneş’ten aldığı ışığı yansıtır.' },
  { title: 'Basketbol Maçı', emoji: '🏀', cat: 'school', words: ['Takımımız', 'son', 'saniyede', 'sayı', 'attı'], fact: 'Spor yapmak hem bedensel hem de ruhsal sağlığımızı destekler.' },
  { title: 'Arkeoloji Kazısı', emoji: '🏺', cat: 'school', words: ['Uzmanlar', 'eski', 'şehirde', 'vazo', 'buldu'], fact: 'Arkeologlar toprak altındaki eserleri fırçalarla özenle temizler.' },
  { title: 'Rüzgâr Türbini', emoji: '🌬️', cat: 'robot', words: ['Dev', 'pervaneler', 'güçlü', 'rüzgârla', 'döndü'], fact: 'Rüzgâr türbinleri rüzgârın hareket enerjisini elektriğe çevirir.' },
  { title: 'Teneffüs Neşesi', emoji: '⚽', cat: 'school', words: ['Öğrenciler', 'okul', 'bahçesinde', 'yakartop', 'oynadı'], fact: 'Hareketli oyunlar hem enerjimizi dengeler hem de arkadaşlığı pekiştirir.' },
  { title: 'Deniz Martıları', emoji: '🕊️', cat: 'nature', words: ['Martılar', 'vapurun', 'peşinden', 'neşeyle', 'uçtu'], fact: 'Martılar kanat çırpmadan uzun süre rüzgârda süzülebilir.' },
];

// =========================================================================
// 4. SINIF — TAM 6 KELİMELİ, NİTELİKLİ VE AKICI KURALLI CÜMLELER (30)
// =========================================================================
const GRADE_4_SEEDS: RawSentenceSeed[] = [
  { title: 'Liman Kaptanı', emoji: '⚓', cat: 'nature', words: ['Deneyimli', 'kaptan', 'fırtınada', 'gemisini', 'limana', 'yanaştırdı'], fact: 'Kaptanlar radar ve harita yardımıyla gemilerin rotasını güvenle yönetir.' },
  { title: 'Bilim Laboratuvarı', emoji: '🔬', cat: 'robot', words: ['Meraklı', 'bilim', 'insanı', 'laboratuvarda', 'deneyler', 'yaptı'], fact: 'Bilimsel buluşlar merak, gözlem ve sabırlı denemelerle ortaya çıkar.' },
  { title: 'Kızıl Gezegen', emoji: '🪐', cat: 'space', words: ['Uzay', 'aracı', 'kızıl', 'gezegene', 'güvenle', 'indi'], fact: 'Mars yüzeyi demir oksit mineralleri nedeniyle kızıl renkte görünür.' },
  { title: 'Yeşil Köprü', emoji: '🌉', cat: 'nature', words: ['Yaratıcı', 'mimar', 'ormana', 'yeşil', 'köprü', 'tasarladı'], fact: 'Ekolojik köprüler yaban hayvanlarının yollardan güvenle geçmesini sağlar.' },
  { title: 'Antik Kent', emoji: '🏺', cat: 'school', words: ['Arkeologlar', 'antik', 'kentte', 'tarihi', 'eserler', 'buldu'], fact: 'Anadolu toprakları tarihin en eski yerleşimlerine ev sahipliği yapar.' },
  { title: 'Eğitici Oyun', emoji: '💻', cat: 'robot', words: ['Genç', 'yazılımcı', 'çocuklara', 'eğitici', 'oyun', 'geliştirdi'], fact: 'Algoritmik düşünme, büyük sorunları küçük adımlara bölerek çözmeyi öğretir.' },
  { title: 'Mercan Resifi', emoji: '🤿', cat: 'animals', words: ['Dalgıç', 'rengârenk', 'resiflerde', 'deniz', 'canlılarını', 'fotoğrafladı'], fact: 'Mercan resifleri denizlerdeki canlı türlerinin dörtte birine yuva olur.' },
  { title: 'Güneş Sistemi', emoji: '🌌', cat: 'space', words: ['Gezegenler', 'Güneş', 'etrafındaki', 'yörüngelerinde', 'düzenle', 'döner'], fact: 'Dünya’mız Güneş etrafındaki bir tam turunu 365 gün 6 saatte tamamlar.' },
  { title: 'Göçmen Kuşlar', emoji: '🦢', cat: 'animals', words: ['Leylekler', 'sonbahar', 'gelince', 'sıcak', 'ülkelere', 'göçtü'], fact: 'Göçmen kuşlar binlerce kilometrelik rotalarını şaşırmadan bulabilir.' },
  { title: 'Botanik Bahçesi', emoji: '🪴', cat: 'nature', words: ['Öğrenciler', 'botanik', 'bahçesinde', 'farklı', 'bitkileri', 'tanıdı'], fact: 'Botanik bahçeleri nadir bitkilerin korunması ve incelenmesi için kurulur.' },
  { title: 'Su Döngüsü', emoji: '💧', cat: 'nature', words: ['Isınan', 'deniz', 'suları', 'buharlaşıp', 'bulut', 'oluşturur'], fact: 'Yeryüzündeki sular buharlaşma ve yağışla sürekli bir döngü içindedir.' },
  { title: 'Okul Gazetesi', emoji: '📰', cat: 'school', words: ['Dördüncü', 'sınıflar', 'okul', 'gazetesine', 'röportaj', 'hazırladı'], fact: 'Gazetecilik doğru bilgiyi araştırıp anlaşılır biçimde aktarmayı gerektirir.' },
  { title: 'Kutup Işıkları', emoji: '🌠', cat: 'space', words: ['Kuzey', 'gökyüzünde', 'yeşil', 'kutup', 'ışıkları', 'dalgalandı'], fact: 'Kutup ışıkları Güneş’ten gelen parçacıkların atmosferle etkileşimiyle oluşur.' },
  { title: 'Anadolu Kilimi', emoji: '🧶', cat: 'school', words: ['Usta', 'dokumacı', 'tezgâhta', 'desenli', 'kilim', 'dokudu'], fact: 'Geleneksel kilim motiflerinin her biri sevgi, bereket veya umut anlamı taşır.' },
  { title: 'Doğal Afet', emoji: '🎒', cat: 'school', words: ['Ailemiz', 'acil', 'durumlara', 'deprem', 'çantası', 'hazırladı'], fact: 'Deprem çantasında su, fener, düdük ve ilk yardım malzemeleri bulunmalıdır.' },
  { title: 'İpek Böceği', emoji: '🐛', cat: 'animals', words: ['İpek', 'böcekleri', 'dut', 'yapraklarıyla', 'koza', 'ördü'], fact: 'İpek ipliği doğal lifler arasında hem en yumuşak hem en sağlam olanlardandır.' },
  { title: 'Müzik Korosu', emoji: '🎼', cat: 'school', words: ['Okul', 'korosu', 'bayram', 'töreninde', 'marşımızı', 'söyledi'], fact: 'Çok sesli koro çalışmaları birlikte uyum içinde hareket etmeyi geliştirir.' },
  { title: 'Tasarruf Bilinci', emoji: '💡', cat: 'robot', words: ['Bilinçli', 'tüketiciler', 'evde', 'sudan', 'tasarruf', 'eder'], verbWords: ['tasarruf', 'eder'], fact: 'Gereksiz yanan lambaları kapatmak doğal kaynaklarımızı korur.' },
  { title: 'Hava Tahmini', emoji: '🌤️', cat: 'nature', words: ['Meteoroloji', 'uzmanları', 'hafta', 'sonu', 'yağmur', 'bildirdi'], fact: 'Hava tahminleri uydular ve yer istasyonlarından gelen verilerle hazırlanır.' },
  { title: 'Kitap Fuarı', emoji: '📖', cat: 'school', words: ['Sevilen', 'yazar', 'fuarda', 'çocukların', 'kitaplarını', 'imzaladı'], fact: 'Yazarlarla tanışmak okuma heyecanını ve yazma isteğini artırır.' },
  { title: 'Yenilenebilir Enerji', emoji: '⚡', cat: 'robot', words: ['Mühendisler', 'şehirler', 'için', 'elektrikli', 'otobüs', 'üretti'], fact: 'Elektrikli ulaşım araçları şehirlerdeki hava ve ses kirliliğini azaltır.' },
  { title: 'Deniz Kaplumbağası', emoji: '🐢', cat: 'animals', words: ['Yavru', 'kaplumbağalar', 'ay', 'ışığıyla', 'denize', 'ulaştı'], fact: 'Caretta caretta kaplumbağaları yumurtlamak için doğdukları kumsala geri döner.' },
  { title: 'Karagöz Gölgesi', emoji: '🎭', cat: 'school', words: ['Geleneksel', 'gölge', 'oyunu', 'çocukları', 'çok', 'güldürdü'], fact: 'Karagöz ve Hacivat kültürümüzün yüzlerce yıllık mizah mirasıdır.' },
  { title: 'Volkanik Dağlar', emoji: '🌋', cat: 'nature', words: ['Araştırmacılar', 'haritada', 'ülkemizin', 'yüksek', 'dağlarını', 'gösterdi'], fact: 'Fiziki haritalarda yükselti arttıkça renk yeşilden kahverengiye döner.' },
  { title: 'Sağlıklı Beslenme', emoji: '🥗', cat: 'nature', words: ['Dengeli', 'beslenen', 'sporcular', 'yarışmalarda', 'dayanıklı', 'olur'], fact: 'Sebze, meyve, tahıl ve proteinleri dengeli tüketmek büyümeyi destekler.' },
  { title: 'Köprü İnşaatı', emoji: '🏗️', cat: 'robot', words: ['Çalışkan', 'ekipler', 'büyük', 'asma', 'köprüyü', 'tamamladı'], fact: 'Asma köprüler güçlü çelik halatlar sayesinde uzun açıklıkları geçer.' },
  { title: 'Orman Gönüllüleri', emoji: '🌲', cat: 'nature', words: ['Gönüllüler', 'ormanları', 'korumak', 'için', 'fidan', 'dikti'], fact: 'Cam şişeler güneş ışığını mercek gibi odaklayarak yangına yol açabilir.' },
  { title: 'Gelecek Hayali', emoji: '🌟', cat: 'space', words: ['Çalışkan', 'öğrenciler', 'okuyarak', 'parlak', 'geleceğini', 'kurar'], fact: 'Merak etmek ve düzenli çalışmak büyük başarıların ilk adımıdır.' },
  { title: 'İklim Gözlemi', emoji: '🌍', cat: 'space', words: ['Bilim', 'kurulu', 'gezegenimizdeki', 'iklim', 'değişimini', 'inceledi'], fact: 'Doğayı korumak tüm canlıların yaşam alanını güvence altına alır.' },
  { title: 'Düzenli Raflar', emoji: '📚', cat: 'school', words: ['Kütüphaneci', 'raflardaki', 'yeni', 'kitapları', 'özenle', 'dizdi'], fact: 'Kütüphanelerde düzenli raflar aradığımız kitabı hızla bulmamızı sağlar.' },
];

export const GRADE_SENTENCES: Record<KuralliGradeLevel, SentenceData[]> = {
  1: buildGradeList(1, GRADE_1_SEEDS),
  2: buildGradeList(2, GRADE_2_SEEDS),
  3: buildGradeList(3, GRADE_3_SEEDS),
  4: buildGradeList(4, GRADE_4_SEEDS),
};
