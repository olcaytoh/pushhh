import React from 'react';
import { Mail } from 'lucide-react';
import { InfoPageLayout } from './InfoPageLayout';
import { createSpaLinkHandler } from '../utils/siteNavigation';

export const HizmetSartlariPage: React.FC = () => {
  return (
    <InfoPageLayout
      activePage="hizmet-sartlari"
      pageTitle="Hizmet Şartları ve Kullanım Koşulları | OLCİCO"
      metaDescription="OLCİCO İlkokul Matematik ve Türkçe İnteraktif Eğitim Platformu hizmet şartları, kullanım hakları, gizlilik ve sorumluluk koşulları."
      kicker="Yasal Bilgilendirme"
      heading="Hizmet Şartları ve Kullanım Koşulları"
      lead="Olcico İlkokul Matematik, Türkçe ve BİLSEM İnteraktif Eğitim Platformu kullanımına ilişkin hak, yükümlülük ve kurallar."
      updatedLabel="Son Güncelleme: 30 Kasım 2026"
    >
      <article className="space-y-10 text-[15px] sm:text-base leading-relaxed text-slate-300">
        <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800 text-slate-200 text-sm sm:text-[15px] leading-relaxed">
          Lütfen uygulamamızı kullanmadan önce işbu Hizmet Şartları&apos;nı dikkatlice okuyunuz. Uygulamamızı indirerek veya web tarayıcısı üzerinden kullanarak, bu şartların tümüyle ve çekincesiz olarak kabul etmiş olursunuz. Şartları kabul etmiyorsanız, lütfen uygulamayı kullanmayınız.
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">1. Taraflar ve Kapsam</h2>
          <p>
            İşbu Hizmet Şartları, uygulamayı geliştiren bağımsız geliştirici (<strong className="text-white">&quot;Biz&quot;, &quot;Geliştirici&quot;</strong>) ile uygulamayı mobil cihazına indirerek veya web platformu üzerinden kullanan son kullanıcı (<strong className="text-white">&quot;Kullanıcı&quot;, &quot;Siz&quot;</strong>) arasındaki hukuki koşulları düzenler. Bu şartlar, uygulamanın kullanımıyla ilgili hak ve yükümlülüklerinizi belirler.
          </p>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">2. Lisans ve Kullanım Hakları</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Geliştirici, kullanıcılara uygulamayı kişisel, ticari olmayan veya sunulan kapsam dahilindeki amaçlarla (ilkokul düzeyinde sınıf içi eğitim, akıllı tahta etkinlikleri, eğlenceli matematik, Türkçe ve BİLSEM alıştırmaları vb.) kullanmaları için münhasır olmayan, devredilemez ve sınırlı bir lisans verir.
            </li>
            <li>
              Uygulamanın kaynak kodlarını tersine mühendislik (<em>reverse engineering</em>) yapmamayı, kopyalamamayı, değiştirmemeyi veya izinsiz dağıtmamayı kabul edersiniz.
            </li>
          </ul>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">3. Gizlilik ve Veri Koruma</h2>
          <p>
            Uygulama üzerinden toplanan kişisel verileriniz (varsa isteğe bağlı öğretmen hesap bilgileri, sınıf listeleri, kullanım ve başarı istatistikleri vb.), yürürlükteki yasalara ve{' '}
            <a
              href="/gizlilik-politikasi"
              onClick={createSpaLinkHandler('/gizlilik-politikasi')}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Gizlilik Politikamıza
            </a>{' '}
            uygun olarak işlenir ve saklanır. Sınıf verileri öğretmenlerin ve öğrencilerin eğitimini kolaylaştırmak amacıyla güvenli şekilde tutulmaktadır.
          </p>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">4. Uygulama İçi Satın Alma ve Ödemeler</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Uygulama içerisinde ilerleyen süreçte sunulabilecek olan dijital ürünler, abonelikler veya reklam kaldırma gibi uygulama içi satın almalar Google Play Ödeme Sistemi altyapısı üzerinden gerçekleştirilir.
            </li>
            <li>
              Fiyatlandırma, iade ve iptal koşulları Google Play&apos;in güncel politika ve kurallarına tabidir.
            </li>
          </ul>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">5. Sorumluluk Sınırlaması</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Uygulama &quot;olduğu gibi&quot; ve &quot;mevcut olduğu sürece&quot; sunulur. Geliştirici, uygulamanın kesintisiz, hatasız veya tamamen güvenli olacağını garanti etmez.
            </li>
            <li>
              Uygulamanın kullanımından doğabilecek doğrudan veya dolaylı veri kaybı, cihaz arızası veya benzeri zararlardan geliştirici sorumlu tutulamaz.
            </li>
          </ul>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">6. Şartlarda Değişiklikler</h2>
          <p>
            Geliştirici, işbu Hizmet Şartları&apos;nı dilediği zaman değiştirme hakkını saklı tutar. Yapılan güncellemeler uygulama içinde veya web sitemizde yayınlandığı tarihte yürürlüğe girer. Güncellemelerden haberdar olmak için şartları periyodik olarak incelemeniz tavsiye edilir.
          </p>
        </section>

        <hr className="border-slate-800" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">7. İletişim</h2>
          <p>
            İşbu sözleşme ile ilgili her türlü soru, öneri ve geri bildiriminiz için{' '}
            <a
              href="/iletisim"
              onClick={createSpaLinkHandler('/iletisim')}
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              İletişim
            </a>{' '}
            sayfamızdan veya doğrudan aşağıdaki e-posta adresinden bizimle iletişime geçebilirsiniz:
          </p>
          <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800 flex items-center gap-3 w-fit">
            <Mail size={18} className="text-amber-400 shrink-0" aria-hidden="true" />
            <a
              href="mailto:olcaytoh@gmail.com"
              className="font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              olcaytoh@gmail.com
            </a>
          </div>
        </section>
      </article>
    </InfoPageLayout>
  );
};

export default HizmetSartlariPage;
