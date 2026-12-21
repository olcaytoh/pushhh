import React from 'react';
import { createSpaLinkHandler } from '../utils/siteNavigation';

const GRADE_GUIDES = [
  {
    index: '01',
    title: '1. Sınıf İlk Okuma Yazma ve Matematik',
    meta: 'TYMM Yeni Harf Grupları · Sesli Hece Birleştirme · 20’ye Kadar İşlemler',
    body: 'Birinci sınıf öğrencileri için ses temelli okuma yazma çalışmaları doğal Türkçe seslendirme desteğiyle sunulur. Harf tanıma, açık ve kapalı hece birleştirme, kelime oluşturma ve kısa cümle okuma alıştırmaları; nesne sayma, onluk-birlik, ritmik sayma ve 20’ye kadar toplama-çıkarma oyunlarıyla desteklenir.',
  },
  {
    index: '02',
    title: '2. Sınıf Matematik, Türkçe ve Hayat Bilgisi',
    meta: 'Çarpım Tablosu · Kesirler · 5N1K · Noktalama · Trafik ve Güvenli İnternet',
    body: 'İkinci sınıfta iki basamaklı toplama-çıkarma, onluğa yuvarlama, çarpma başlangıcı, saat-zaman okuma, market kasası ve sıvı ölçme etkinlikleri yer alır. Türkçe bölümünde kurallı cümle, sözlük sıralama, hece makası, noktalama işaretleri ve 5N1K; Hayat Bilgisi bölümünde ise trafik levhaları, sağlıklı beslenme, geri dönüşüm ve güvenli internet kazanımları işlenir.',
  },
  {
    index: '03',
    title: '3. ve 4. Sınıf İleri Matematik ve Geometri',
    meta: 'Çok Basamaklı Sayılar · Dört İşlem · Kesir Duvarı · 3B Geometri Laboratuvarı',
    body: 'Üçüncü ve dördüncü sınıf düzeyinde 3 ile 6 basamaklı doğal sayılar, zihinden dört işlem, bölme, eşdeğer kesirler, denge terazisi, 2 boyutlu ve 3 boyutlu geometrik cisimler, küp açınımları ve veri-olasılık konuları etkileşimli laboratuvarlar ve çok oyunculu sınıf yarışmalarıyla pekiştirilir.',
  },
  {
    index: '04',
    title: 'BİLSEM Hazırlık ve Akıl Zeka Oyunları',
    meta: '1.–3. Sınıf Görsel Algı · Matris · Örüntü · Pentago · Q-Bitz · Sudoku',
    body: 'Bilim ve Sanat Merkezleri (BİLSEM) genel yetenek alanına yönelik hazırlanan görsel algı, 3×3 matris tamamlama, küp sayma, ayna simetri, gölge bulma ve farklı olanı bulma sorularına ek olarak; Q-Bitz, Pentago, Küre, Abluka, Dörtlü Sıra, Trafikten Çıkış, Hafıza Melodisi ve Hanoi Kulesi oyunlarıyla mantıksal düşünme geliştirilir.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'OLCİCO etkinlikleri ücretsiz mi ve üyelik gerekiyor mu?',
    a: 'Evet. Platformdaki 1., 2., 3. ve 4. sınıf ders etkinlikleri, İngilizce kelime oyunları, BİLSEM alıştırmaları ve akıl-zeka oyunlarının tamamı ücretsizdir ve öğrenci kaydı olmadan doğrudan tarayıcıdan oynanabilir.',
  },
  {
    q: 'Akıllı tahtada 2 ve 3 öğrenci aynı anda nasıl yarışabilir?',
    a: 'Çoklu dokunmatik destekli etkinliklerde 1, 2 veya 3 oyuncu modu seçilebilir. Ekran otomatik olarak her oyuncu için bağımsız bölgelere ayrılır; öğrenciler birbirinin alanına müdahale etmeden aynı anda soru çözerek yarışabilir.',
  },
  {
    q: 'Etkinlikler Türkiye Yüzyılı Maarif Modeli (TYMM) ile uyumlu mu?',
    a: 'Tüm sınıf düzeylerindeki matematik, ilk okuma yazma, Türkçe ve hayat bilgisi içerikleri güncel ilkokul öğretim programı ve TYMM kazanımları doğrultusunda hazırlanmakta ve yeni konularla düzenli olarak güncellenmektedir.',
  },
  {
    q: 'Oyun oynarken ekranda dikkat dağıtıcı reklam çıkıyor mu?',
    a: 'Hayır. Öğrencilerin odaklanmasını korumak amacıyla aktif oyun ve soru çözme ekranlarında reklam gösterilmez. Çocuklara yönelik eğitim sitesi ilkeleri gereği yalnızca uygun bilgi alanlarında kişiselleştirilmemiş reklam prensibi benimsenir.',
  },
  {
    q: 'Öğretmenler sınıf listesi ve ödev takibini nasıl kullanabilir?',
    a: 'Üst araç çubuğundaki sınıf yönetimi, rastgele öğrenci seçici, Ödev Kontrol Akvaryumu ve ekran üstü PDF/çizim kalemi araçları ders içinde ek program kurmadan çalışır. İsteğe bağlı bulut senkronizasyonu ile sınıf listeleri güvenle yedeklenebilir.',
  },
];

export const HomeEducationalGuide: React.FC = () => {
  return (
    <section
      aria-labelledby="olcico-egitim-rehberi-baslik"
      className="w-full max-w-[1400px] mx-auto mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-slate-700/70 text-left"
    >
      <div className="rounded-2xl bg-[#0d1527]/95 border border-slate-800 px-5 py-7 sm:px-9 sm:py-10 space-y-10 shadow-xl">
        {/* GİRİŞ VE PLATFORM ÖZETİ */}
        <div className="max-w-4xl space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-400">
            <span className="text-amber-300 font-semibold">OLCİCO Eğitim Platformu</span>
            <span aria-hidden="true">·</span>
            <span>1, 2, 3 ve 4. Sınıf İlkokul Rehberi</span>
            <span aria-hidden="true">·</span>
            <span>Akıllı Tahta ve Ev Çalışması</span>
          </div>
          <h1
            id="olcico-egitim-rehberi-baslik"
            className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug text-balance"
          >
            İlkokul 1–4. Sınıf İnteraktif Ders Oyunları ve BİLSEM Hazırlık Platformu
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            OLCİCO; sınıf öğretmenlerinin etkileşimli akıllı tahtalarda derslerini zenginleştirmesi, ilkokul öğrencilerinin ise matematik, Türkçe, ilk okuma yazma, hayat bilgisi, İngilizce ve BİLSEM becerilerini oyunlaştırılmış etkinliklerle kalıcı biçimde öğrenmesi için hazırlanmış ücretsiz bir eğitim portalıdır.
          </p>
        </div>

        {/* SINIF VE ALAN REHBERLERİ (4 DETAYLI KART) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GRADE_GUIDES.map((item) => (
            <article
              key={item.index}
              className="p-5 sm:p-6 rounded-xl bg-[#09101f]/90 border border-slate-800/90 space-y-2.5"
            >
              <div className="text-xs text-slate-400 font-medium">
                <span className="text-amber-300 font-semibold">{item.index}.</span>{' '}
                <span>{item.meta}</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                {item.title}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        {/* SIKÇA SORULAN SORULAR */}
        <div className="pt-2 border-t border-slate-800 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Öğretmenler ve Veliler İçin Sıkça Sorulan Sorular
            </h2>
            <p className="text-sm text-slate-400">
              Platformun sınıf içi kullanımı, BİLSEM çalışmaları ve çocuk gizliliği ilkeleri hakkında temel bilgiler.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5">
            {FAQ_ITEMS.map((faq, idx) => (
              <div key={idx} className="space-y-1.5">
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-100">
                  {faq.q}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* REHBER VE BİLGİ SAYFALARI BAĞLANTILARI */}
        <div className="pt-5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-slate-300">
            Müfredat kılavuzlarımızı, gizlilik ilkelerimizi ve platform hakkındaki ayrıntıları inceleyin:
          </p>
          <nav aria-label="Rehber ve Kurumsal Sayfalar" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <a
              href="/egitim-rehberi"
              onClick={createSpaLinkHandler('/egitim-rehberi')}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap"
            >
              Eğitim Rehberi
            </a>
            <a
              href="/hakkimizda"
              onClick={createSpaLinkHandler('/hakkimizda')}
              className="text-slate-200 hover:text-amber-300 underline underline-offset-4 whitespace-nowrap"
            >
              Hakkımızda
            </a>
            <a
              href="/gizlilik-politikasi"
              onClick={createSpaLinkHandler('/gizlilik-politikasi')}
              className="text-slate-200 hover:text-amber-300 underline underline-offset-4 whitespace-nowrap"
            >
              Gizlilik Politikası
            </a>
            <a
              href="/hizmet-sartlari"
              onClick={createSpaLinkHandler('/hizmet-sartlari')}
              className="text-slate-200 hover:text-amber-300 underline underline-offset-4 whitespace-nowrap"
            >
              Hizmet Şartları
            </a>
            <a
              href="/iletisim"
              onClick={createSpaLinkHandler('/iletisim')}
              className="text-slate-200 hover:text-amber-300 underline underline-offset-4 whitespace-nowrap"
            >
              İletişim
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
};

export default HomeEducationalGuide;
