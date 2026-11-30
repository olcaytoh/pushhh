import React from 'react';
import { InfoPageLayout } from './InfoPageLayout';
import { createSpaLinkHandler } from '../utils/siteNavigation';

export const GizlilikPolitikasiPage: React.FC = () => {
  return (
    <InfoPageLayout
      activePage="gizlilik-politikasi"
      pageTitle="Gizlilik Politikası ve Çerez Bildirimi | OLCİCO"
      metaDescription="OLCİCO İlkokul Eğitim Platformu gizlilik politikası, çocuk gizliliği (KVKK ve COPPA), çerez kullanımı ve Google AdSense kişiselleştirilmemiş reklam ilkeleri."
      kicker="Gizlilik ve Veri Güvenliği"
      heading="Gizlilik Politikası ve Çerez Bildirimi"
      lead="OLCİCO olarak öğretmenlerin, velilerin ve ilkokul öğrencilerinin gizliliğini korumaya büyük önem veriyoruz. Bu politika, web sitemizde ve ilişkili eğitim araçlarımızda hangi verilerin nasıl işlendiğini açıklar."
      updatedLabel="Son Güncelleme: 30 Kasım 2026"
    >
      <article className="space-y-10 text-[15px] sm:text-base leading-relaxed text-slate-300">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">1. Toplanan Bilgiler ve Kullanım Amacı</h2>
          <p>
            OLCİCO&apos;daki eğitsel etkinliklerin büyük çoğunluğu herhangi bir üyelik, isim veya kişisel bilgi girmeden doğrudan kullanılabilir. Öğrencilerden kayıt formu doldurmaları, telefon numarası ya da açık kimlik bilgisi paylaşmaları istenmez.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong className="text-white">Yerel Tarayıcı Depolama (localStorage):</strong> Ses tercihleri, tema seçimi, kazanılan oyun rozetleri ve öğretmenlerin isteğe bağlı oluşturduğu sınıf listeleri yalnızca kullanıcının kendi tarayıcısında saklanır.
            </li>
            <li>
              <strong className="text-white">İsteğe Bağlı Öğretmen Bulut Senkronizasyonu:</strong> Öğretmenler sınıf listelerini veya ödev akvaryumu kayıtlarını farklı cihazlarda yedeklemek isterse Google hesabı ile isteğe bağlı oturum açabilir. Bu veriler yalnızca ilgili öğretmenin hesabına özel olarak Firebase altyapısında güvenle tutulur ve üçüncü taraflarla paylaşılmaz.
            </li>
            <li>
              <strong className="text-white">Geri Bildirim Mesajları:</strong> Hata bildirimi veya iletişim formu aracılığıyla tarafımıza ilettiğiniz mesajlar yalnızca ilgili soruyu yanıtlamak ve platformu iyileştirmek amacıyla kullanılır.
            </li>
          </ul>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">2. Çocukların Gizliliği (COPPA ve KVKK Uyumu)</h2>
          <p>
            OLCİCO, 1.–4. sınıf düzeyindeki çocuklara ve sınıf öğretmenlerine yönelik bir eğitim sitesidir. 13 yaş altındaki çocuklardan bilerek kişisel olarak tanımlanabilir bilgi toplamıyor, profilleme yapmıyor ve çocuklara yönelik kişiselleştirilmiş (ilgi alanına dayalı) reklam hedeflemesi kullanmıyoruz.
          </p>
          <p>
            Bir velinin veya öğretmenin çocuğa ait herhangi bir bilginin yanlışlıkla sisteme girildiğini fark etmesi halinde,{' '}
            <a href="mailto:olcaytoh@gmail.com" className="text-amber-300 hover:text-amber-200 underline underline-offset-4">
              olcaytoh@gmail.com
            </a>{' '}
            adresine bildirimde bulunması yeterlidir; ilgili kayıt en kısa sürede kalıcı olarak silinir.
          </p>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">3. Google AdSense ve Çerez Kullanımı</h2>
          <p>
            Platformumuzun ücretsiz olarak sürdürülebilmesi ve yeni eğitim etkinliklerinin geliştirilebilmesi amacıyla web sitemizin yalnızca uygun içerik bölümlerinde Google AdSense reklam hizmeti kullanılabilir. Aktif oyun ve soru çözme ekranlarında reklam gösterilmez.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Google dahil üçüncü taraf satıcılar, kullanıcının bu web sitesine veya diğer web sitelerine yaptığı önceki ziyaretlere dayalı reklam sunmak ya da reklam sıklığını ve güvenliğini ölçmek için çerezler kullanabilir.
            </li>
            <li>
              Çocuklara yönelik eğitim içeriği politikasına uyum gereği, reklam bileşenlerimizde <strong className="text-white">kişiselleştirilmemiş reklam (NPA)</strong> modu varsayılan olarak etkinleştirilmiştir.
            </li>
            <li>
              Google&apos;ın reklamcılık teknolojilerinde verileri nasıl kullandığı hakkında ayrıntılı bilgiye{' '}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                Google Reklamcılık İlkeleri
              </a>{' '}
              sayfasından ulaşabilir; tarayıcı ayarlarınız üzerinden çerezleri dilediğiniz zaman devre dışı bırakabilir veya temizleyebilirsiniz.
            </li>
          </ul>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">4. Üçüncü Taraf Bağlantıları</h2>
          <p>
            Web sitemizde Google Play Store üzerindeki mobil eğitim uygulamalarımıza yönlendiren bağlantılar bulunabilir. Dış platformların kendi gizlilik politikaları geçerlidir; ziyaret ettiğiniz dış sitelerin gizlilik metinlerini incelemenizi öneririz.
          </p>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">5. Kullanıcı Hakları ve İletişim</h2>
          <p>
            6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında verilerinizin işlenip işlenmediğini öğrenme, düzeltme veya silinmesini talep etme hakkına sahipsiniz. Gizlilik politikamız veya{' '}
            <a
              href="/hizmet-sartlari"
              onClick={createSpaLinkHandler('/hizmet-sartlari')}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Hizmet Şartları
            </a>{' '}
            hakkında sorularınız için{' '}
            <a
              href="/iletisim"
              onClick={createSpaLinkHandler('/iletisim')}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              İletişim
            </a>{' '}
            sayfasından veya doğrudan{' '}
            <a href="mailto:olcaytoh@gmail.com" className="text-amber-300 hover:text-amber-200 underline underline-offset-4">
              olcaytoh@gmail.com
            </a>{' '}
            adresinden bizimle iletişime geçebilirsiniz.
          </p>
        </section>
      </article>
    </InfoPageLayout>
  );
};

export default GizlilikPolitikasiPage;
