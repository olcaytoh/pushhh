import React, { useState } from 'react';
import { InfoPageLayout } from './InfoPageLayout';
import { AdSenseBanner } from '../components/AdSenseBanner';
import { navigateToSitePath } from '../utils/siteNavigation';

type GuideCategory = 'tumu' | 'okuma-yazma' | 'matematik' | 'bilsem' | 'akilli-tahta';

interface PedagogicalArticle {
  id: string;
  category: Exclude<GuideCategory, 'tumu'>;
  categoryLabel: string;
  readTime: string;
  title: string;
  summary: string;
  paragraphs: string[];
  keyTakeaways: string[];
}

const ARTICLES: PedagogicalArticle[] = [
  {
    id: 'ses-temelli-okuma-yazma',
    category: 'okuma-yazma',
    categoryLabel: '1. Sınıf Okuma Yazma',
    readTime: '4 dk okuma',
    title: '1. Sınıfta Ses Temelli Okuma Yazma ve İlk Matematik Kavramları Nasıl Pekişir?',
    summary:
      'Türkiye Yüzyılı Maarif Modeli (TYMM) yeni harf gruplarıyla ses-hece birleştirme süreci ve somut nesne sayma alıştırmaları için sınıf içi uygulama önerileri.',
    paragraphs: [
      'İlkokul birinci sınıf, öğrencilerin hem okuryazarlık temellerini attığı hem de sayı kavramını somut nesnelerle ilişkilendirdiği en kritik dönemdir. Ses temelli ilk okuma yazma sürecinde çocuğun önce sesi fark etmesi, ardından açık ve kapalı heceleri doğal tonlamayla birleştirmesi gerekir. Harflerin tek tek isimleriyle değil, saf ses değerleriyle ve doğru vurgulu seslendirmelerle duyulması okuma akıcılığını doğrudan hızlandırır.',
      'Matematik alanında ise 1. sınıf öğrencileri soyut rakam sembollerini tek başına ezberlemek yerine nesne gruplarıyla eşleştirdiğinde kalıcı öğrenme gerçekleşir. 10’a ve 20’ye tamamlama, onluk-birlik bloklarıyla sayı oluşturma ve ikişer-beşer ritmik sayma etkinlikleri, ilerleyen sınıflardaki zihinden toplama ve çarpma becerilerinin altyapısını kurar.',
      'Sınıf içinde günde 10–15 dakikalık kısa, etkileşimli tekrarlar yapmak öğrencilerin dikkatini taze tutar. Özellikle sesli hece birleştirme ve nesne sayma oyunlarını tahtada öğrencilerin birebir dokunarak çözmesi, pasif dinleme yerine aktif katılım sağlar.',
    ],
    keyTakeaways: [
      'Yeni harf gruplarında her ses önce görsel ve işitsel örnekle tanıtılmalı, ardından kısa hece birleştirmelerine geçilmelidir.',
      '20’ye kadar toplama ve çıkarma işlemlerinde onluk tamamlama stratejisi görsel materyallerle desteklenmelidir.',
      'Kısa ve sık tekrarlar, uzun tek oturumluk çalışmalara göre birinci sınıf düzeyinde çok daha yüksek kalıcılık sağlar.',
    ],
  },
  {
    id: 'ikinci-dorduncu-sinif-matematik-turkce',
    category: 'matematik',
    categoryLabel: '2.–4. Sınıf Müfredat',
    readTime: '5 dk okuma',
    title: '2, 3 ve 4. Sınıfta Çarpım Tablosu, Kesirler ve 5N1K Okuduğunu Anlama Stratejileri',
    summary:
      'İki basamaklı işlemlerden kesir duvarına, noktalama işaretlerinden sözlük sıralamasına kadar temel kazanımlarda kalıcı öğrenme yöntemleri.',
    paragraphs: [
      'İkinci sınıftan itibaren öğrenciler ritmik saymadan çarpma işlemine, tek basamaklı sayılardan basamak değeri kavramına ve basit kesirlere geçiş yapar. Çarpım tablosunu yalnızca ezber listesi olarak sunmak yerine ritmik sayma bağlantıları, görsel gruplamalar ve süreli-süresiz etkileşimli alıştırmalarla desteklemek işlem hızını ve özgüveni artırır.',
      'Kesirler konusu ilkokulda en çok karıştırılan alanlardan biridir. Bir bütünün eş parçalara ayrıldığını gösteren kesir duvarı ve pizza modelleri, öğrencinin pay ve payda arasındaki ilişkiyi sezgisel olarak kavramasını sağlar. Benzer biçimde saat-zaman okuma, para hesaplama (market kasası) ve sıvı ölçme gibi günlük hayat bağlantılı etkinlikler matematiği soyutluktan çıkarır.',
      'Türkçe dersinde ise sözlük sırasına dizme, hece sayısını belirleme, satır sonuna sığmayan kelimeleri bölme, kurallı cümle kurma, noktalama işaretleri ve 5N1K soruları düzenli pratik ister. Cümle kurma ve noktalama etkinliklerinin sürükle-bırak mekaniğiyle uygulanması, öğrencinin kuralı deneyerek fark etmesine yardımcı olur.',
    ],
    keyTakeaways: [
      'Çarpım tablosunda önce 2, 5, 10 ardından 3, 4 ve 6–9 gruplarıyla kademeli ilerleme önerilir.',
      'Kesirler ve geometri konularında 3 boyutlu şekil inceleme ile parça-bütün modelleri birlikte kullanılmalıdır.',
      'Türkçe dil bilgisinde 5N1K ve noktalama alıştırmaları kısa günlük okuma metinleriyle birleştirilmelidir.',
    ],
  },
  {
    id: 'bilsem-hazirlik-kilavuzu',
    category: 'bilsem',
    categoryLabel: 'BİLSEM ve Akıl Oyunları',
    readTime: '5 dk okuma',
    title: 'BİLSEM Görsel Algı, Matris Tamamlama ve Örüntü Sorularına Hazırlık Kılavuzu',
    summary:
      '1., 2. ve 3. sınıf öğrencileri için BİLSEM genel yetenek değerlendirmesinde öne çıkan soru türleri ve evde düzenli zeka egzersizi planı.',
    paragraphs: [
      'Bilim ve Sanat Merkezleri (BİLSEM) genel yetenek ön değerlendirme sürecinde öğrencilerden ezber okul bilgisi değil; görsel-uzamsal algı, mantıksal akıl yürütme, örüntü keşfi, parça-bütün ilişkisi ve kısa süreli bellek becerileri beklenir. Bu beceriler son gün ezberiyle değil, oyunlaştırılmış düzenli görsel alıştırmalarla gelişir.',
      'Matris tamamlama sorularında öğrencinin satır ve sütun boyunca renk, şekil, yön veya sayı değişim kuralını sistematik olarak incelemesi gerekir. Küp sayma ve 3 boyutlu perspektif sorularında görünmeyen alt katmanları zihinde canlandırmak, ayna simetri ve gölge eşleştirme sorularında ise şeklin eksene göre ters dönüşünü takip etmek temel becerilerdir.',
      'BİLSEM çalışmalarının yanında Q-Bitz, Pentago, Küre, Abluka, Sudoku, Dörtlü Sıra ve Hanoi Kulesi gibi klasik akıl-zeka oyunları da stratejik planlama, hamle öngörüsü ve sabır gelişimini destekler. Haftada 3–4 gün, günde 15 dakikayı aşmayan keyifli zeka egzersizleri sınav kaygısı oluşturmadan dikkat ve problem çözme gücünü belirgin biçimde yükseltir.',
    ],
    keyTakeaways: [
      'Matris sorularında önce satır kuralı, ardından sütun kuralı ve dönüş yönü (90° saat yönü/tersi) kontrol edilmelidir.',
      'Küp sayma ve katlama sorularında somut bloklarla yapılan kısa canlandırmalar uzamsal zekayı hızla geliştirir.',
      'BİLSEM hazırlığı yarış baskısı oluşturmadan, merak ve keşif duygusunu koruyan oyunlarla sürdürülmelidir.',
    ],
  },
  {
    id: 'akilli-tahta-etkilesimli-ogrenme',
    category: 'akilli-tahta',
    categoryLabel: 'Akıllı Tahta Pedagojisi',
    readTime: '4 dk okuma',
    title: 'Akıllı Tahtada 2 ve 3 Oyunculu Yarışmalarla Sınıf İçi Katılımı Artırma Yöntemleri',
    summary:
      'Çoklu dokunmatik etkileşimli tahtalarda grup yarışmaları, rastgele öğrenci seçimi ve ödev takip sistemleriyle ders verimliliğini yükseltme rehberi.',
    paragraphs: [
      'İlkokul sınıflarında etkileşimli tahtaların yalnızca sunum yansıtma ekranı olarak kullanılması, teknolojinin sunduğu en büyük avantaj olan aktif öğrenci katılımını sınırlar. Ekranı 2 veya 3 bağımsız dokunmatik bölgeye ayıran eğitsel yarışmalar sayesinde öğrenciler sırayla beklemek yerine eş zamanlı olarak tahtada soru çözebilir.',
      'Grup yarışmalarında en önemli nokta, yalnızca sınıfın en hızlı birkaç öğrencisinin değil tüm öğrencilerin eşit söz hakkı almasıdır. Rastgele öğrenci seçici araçları kullanmak ve ödül akvaryumu gibi pozitif pekiştireçlerle ödev/katılım takibi yapmak, çekingen öğrencilerin de tahtaya çıkma isteğini gözle görülür biçimde artırır.',
      'Ayrıca ders sırasında PDF çalışma kağıtları veya etkinlik ekranları üzerinde anlık çizim kalemi kullanmak, öğretmenin işlem adımlarını renkli vurgularla göstermesini ve öğrencilerin dikkatini kritik noktaya toplamasını kolaylaştırır.',
    ],
    keyTakeaways: [
      '2 ve 3 oyunculu eş zamanlı modlar, bir ders saatinde çok daha fazla öğrencinin tahtada aktif olmasını sağlar.',
      'Rastgele seçim ve olumlu geri bildirim mekanizmaları sınıf içi adalet duygusunu ve motivasyonu güçlendirir.',
      'Ders içi ekran kalemi ile çözülen örnekler, soyut matematik ve dil bilgisi adımlarını görsel olarak netleştirir.',
    ],
  },
];

const CATEGORY_TABS: Array<{ id: GuideCategory; label: string }> = [
  { id: 'tumu', label: 'Tüm Rehberler' },
  { id: 'okuma-yazma', label: '1. Sınıf' },
  { id: 'matematik', label: '2.–4. Sınıf' },
  { id: 'bilsem', label: 'BİLSEM' },
  { id: 'akilli-tahta', label: 'Akıllı Tahta' },
];

export const EgitimRehberiPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory>('tumu');

  const visibleArticles =
    selectedCategory === 'tumu'
      ? ARTICLES
      : ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <InfoPageLayout
      activePage="egitim-rehberi"
      pageTitle="İlkokul ve BİLSEM Eğitim Rehberi | OLCİCO"
      metaDescription="1, 2, 3 ve 4. sınıf matematik, Türkçe, ilk okuma yazma, BİLSEM görsel algı ve akıllı tahta kullanımı üzerine öğretmenler ve veliler için özgün eğitim rehberleri."
      kicker="Öğretmen ve Veli Kılavuzu"
      heading="İlkokul ve BİLSEM Eğitim Rehberi"
      lead="Türkiye Yüzyılı Maarif Modeli (TYMM) kazanımlarına uygun okuma yazma, matematik, Türkçe, BİLSEM hazırlık ve sınıf içi akıllı tahta uygulama stratejileri."
      updatedLabel="4 Kapsamlı Rehber"
    >
      <div className="space-y-10">
        {/* KATEGORİ FİLTRE ÇUBUĞU */}
        <div
          role="tablist"
          aria-label="Rehber Kategorileri"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0f172a] border border-slate-800 w-fit"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* MAKALELER */}
        <div className="space-y-10">
          {visibleArticles.map((article, idx) => (
            <article
              key={article.id}
              id={article.id}
              className="p-6 sm:p-8 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-5"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-400">
                <span className="text-amber-300 font-semibold">
                  0{idx + 1}. {article.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime}</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug text-balance">
                {article.title}
              </h2>

              <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
                {article.summary}
              </p>

              <div className="space-y-4 text-[15px] text-slate-300 leading-relaxed pt-1">
                {article.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2.5">
                <h3 className="text-sm font-bold text-white">Öne Çıkan Uygulama Noktaları</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-300">
                  {article.keyTakeaways.map((tip, tIdx) => (
                    <li key={tIdx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* REKLAM ALANI (YALNIZCA ZENGİN YAYINCI İÇERİĞİNİN ALTINDA) */}
        <AdSenseBanner />

        {/* ETKİNLİKLERE GEÇİŞ ÇAĞRISI */}
        <section className="p-6 sm:p-8 rounded-2xl bg-[#0d1527] border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Anlatılan Kazanımları İnteraktif Oyunlarla Uygulayın
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              1.–4. sınıf matematik, Türkçe, hayat bilgisi, İngilizce, BİLSEM ve akıl-zeka etkinliklerinin tamamına ana sayfadan ücretsiz erişebilirsiniz.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateToSitePath('/')}
            className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Ana Sayfaya Git
          </button>
        </section>
      </div>
    </InfoPageLayout>
  );
};

export default EgitimRehberiPage;
