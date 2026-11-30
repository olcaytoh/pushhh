import React from 'react';
import { InfoPageLayout } from './InfoPageLayout';
import { createSpaLinkHandler } from '../utils/siteNavigation';

export const HakkimizdaPage: React.FC = () => {
  return (
    <InfoPageLayout
      activePage="hakkimizda"
      pageTitle="Hakkımızda | OLCİCO İlkokul Eğitim Platformu"
      metaDescription="OLCİCO, Türkiye Yüzyılı Maarif Modeli (TYMM) ile uyumlu 1, 2, 3 ve 4. sınıf matematik, Türkçe, hayat bilgisi, İngilizce ve BİLSEM interaktif eğitim platformudur."
      kicker="Kurumsal Bilgi"
      heading="OLCİCO İlkokul Eğitim Platformu Hakkında"
      lead="İlkokul öğrencilerinin sınıf içi akıllı tahta ortamında ve evde güvenle kullanabileceği, Türkiye Yüzyılı Maarif Modeli (TYMM) kazanımlarına uygun etkileşimli ders ve zeka etkinlikleri geliştiriyoruz."
      updatedLabel="olcico.com.tr"
    >
      <article className="space-y-12 text-[15px] sm:text-base leading-relaxed text-slate-300">
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            01. Misyonumuz ve Eğitim Anlayışımız
          </h2>
          <p>
            OLCİCO, sınıf öğretmenlerinin ders anlatımını somutlaştırmak ve ilkokul 1., 2., 3. ile 4. sınıf öğrencilerinin temel kavramları severek pekiştirmesini sağlamak amacıyla geliştirilmiş bağımsız bir eğitim teknolojisi platformudur. Geleneksel çalışma kağıtlarının ötesine geçerek görsel, işitsel ve dokunmatik etkileşimi bir araya getiriyoruz.
          </p>
          <p>
            İlkokul çağındaki çocukların dikkat süreleri ve öğrenme hızları birbirinden farklıdır. Bu nedenle tüm etkinliklerimiz kademeli zorluk yapısıyla tasarlanır; öğrencinin hata yaptığında cesaretinin kırılmaması, anında geri bildirim alarak doğru kavrama kendi başına ulaşması hedeflenir.
          </p>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            02. Müfredat Kapsamı ve Ders Alanları
          </h2>
          <p>
            Platformumuzdaki her kategori, güncel ilkokul öğretim programları ve Türkiye Yüzyılı Maarif Modeli (TYMM) kazanımları gözetilerek hazırlanır ve düzenli olarak yeni etkinliklerle genişletilir:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="p-6 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-2">
              <h3 className="text-base font-bold text-white">1. Sınıf Okuma Yazma ve Matematik</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Ses temelli ilk okuma yazma hece-kelime çalışmaları, doğal sesli telaffuz destekli harf grupları, nesne sayma, 20&apos;ye kadar toplama-çıkarma, onluk-birlik ve ritmik sayma alıştırmaları.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-2">
              <h3 className="text-base font-bold text-white">2. Sınıf Matematik, Türkçe ve Hayat Bilgisi</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                İki basamaklı işlemler, çarpım tablosu, kesirler, saat okuma, kurallı cümle, sözlük sıralama, noktalama işaretleri, 5N1K, trafik levhaları, güvenli internet ve sağlıklı yaşam etkinlikleri.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-2">
              <h3 className="text-base font-bold text-white">3. ve 4. Sınıf İleri Matematik</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Üç ile altı basamaklı doğal sayılar, zihinden dört işlem, kesir duvarı ve eşdeğer kesirler, 2B-3B geometri laboratuvarı, küp açınımları, ölçme ve olasılık etkinlikleri.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-2">
              <h3 className="text-base font-bold text-white">BİLSEM ve Akıl Zeka Oyunları</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                1.–3. sınıf düzeyinde görsel algı, matris tamamlama, şekil örüntüsü, küp sayma, ayna simetri, gölge bulma çalışmaları ile Q-Bitz, Pentago, Küre, Abluka, Sudoku ve Hanoi Kulesi.
              </p>
            </div>
          </div>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            03. Akıllı Tahta ve Çok Oyunculu Sınıf Deneyimi
          </h2>
          <p>
            OLCİCO, yalnızca bireysel tablet veya bilgisayar kullanımı için değil, aynı zamanda sınıflardaki etkileşimli (akıllı) tahtalar için özel olarak tasarlanmıştır. Çoklu dokunmatik desteği sayesinde 2 veya 3 öğrenci aynı anda tahtada kendi oyun alanında yarışabilir; sınıf içi motivasyon ve iş birliği artar.
          </p>
          <p>
            Öğretmenler ayrıca yerleşik sınıf listesi, rastgele öğrenci seçici, ödev kontrol akvaryumu ve ekran üstü PDF/çizim kalemi gibi yardımcı araçları ek kurulum gerektirmeden doğrudan tarayıcı üzerinden kullanabilir.
          </p>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            04. Çocuk Güvenliği ve Sorumlu Yayıncılık İlkesi
          </h2>
          <p>
            İlkokul öğrencilerine hitap eden bir eğitim platformu olarak çocukların dijital güvenliğini önceliğimiz kabul ediyoruz. Aktif oyun ve soru çözme ekranlarında dikkat dağıtıcı reklam veya dış bağlantı bulundurmuyoruz. Kişisel veri koruması ve çerez tercihleri hakkında ayrıntıları{' '}
            <a
              href="/gizlilik-politikasi"
              onClick={createSpaLinkHandler('/gizlilik-politikasi')}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Gizlilik Politikası
            </a>{' '}
            sayfamızda şeffaf biçimde paylaşıyoruz.
          </p>
          <p>
            Görüş, öneri ve iş birliği talepleriniz için{' '}
            <a
              href="/iletisim"
              onClick={createSpaLinkHandler('/iletisim')}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              İletişim
            </a>{' '}
            sayfamızdan bize doğrudan ulaşabilirsiniz.
          </p>
        </section>
      </article>
    </InfoPageLayout>
  );
};

export default HakkimizdaPage;
