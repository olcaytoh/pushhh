import React, { useState } from 'react';
import { Mail, Send, CheckCircle2 } from 'lucide-react';
import { InfoPageLayout } from './InfoPageLayout';

export const IletisimPage: React.FC = () => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Öğretmen' | 'Veli' | 'Öğrenci' | 'Diğer'>('Öğretmen');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedMessage) return;

    const mailSubject = encodeURIComponent(
      `[OLCİCO İletişim - ${role}] ${trimmedSubject || 'Genel Mesaj'}`
    );
    const mailBody = encodeURIComponent(
      `Gönderen: ${trimmedName} (${role})\n\nMesaj:\n${trimmedMessage}\n\n---\nGönderim Kaynağı: olcico.com.tr/iletisim`
    );
    setSubmitted(true);
    window.location.href = `mailto:olcaytoh@gmail.com?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <InfoPageLayout
      activePage="iletisim"
      pageTitle="İletişim | OLCİCO İlkokul Eğitim Platformu"
      metaDescription="OLCİCO Eğitim Platformu iletişim bilgileri, öğretmen ve veli destek kanalı, etkinlik önerileri ve teknik hata bildirimi."
      kicker="Destek ve Geri Bildirim"
      heading="Bizimle İletişime Geçin"
      lead="Sınıf içi kullanım, yeni etkinlik önerileri, müfredat geri bildirimleri veya teknik destek talepleriniz için bize doğrudan yazabilirsiniz."
      updatedLabel="olcico.com.tr"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* SOL SÜTUN: İLETİŞİM BİLGİLERİ */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-white">Resmi İletişim Kanalları</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Tüm e-posta mesajlarını düzenli olarak inceliyor ve eğitim-öğretim dönemlerinde genellikle 1–2 iş günü içerisinde dönüş yapıyoruz.
            </p>

            <div className="pt-2 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail size={18} className="text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs text-slate-400 font-medium">E-Posta Adresi</div>
                  <a
                    href="mailto:olcaytoh@gmail.com"
                    className="text-amber-300 hover:text-amber-200 font-semibold underline underline-offset-4"
                  >
                    olcaytoh@gmail.com
                  </a>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-1">
                <div className="text-xs text-slate-400 font-medium">Platform Alan Adı</div>
                <div className="text-slate-200 font-medium">olcico.com.tr</div>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-1">
                <div className="text-xs text-slate-400 font-medium">Destek Kapsamı</div>
                <ul className="list-disc pl-5 text-slate-300 space-y-1 text-xs sm:text-sm">
                  <li>1.–4. sınıf ders kazanımı ve yeni oyun önerileri</li>
                  <li>BİLSEM soru ve görsel inceleme bildirimleri</li>
                  <li>Akıllı tahta ve dokunmatik ekran uyumluluk desteği</li>
                  <li>Gizlilik, telif hakkı ve kurumsal iş birliği talepleri</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* SAĞ SÜTUN: MESAJ FORMU */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-8 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white">Mesaj Gönderin</h2>
              <p className="text-sm text-slate-400">
                Formu doldurup gönderdiğinizde e-posta istemciniz mesajınız hazır halde açılacaktır.
              </p>
            </div>

            {submitted && (
              <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-sm flex items-start gap-2.5">
                <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  E-posta taslağınız hazırlandı. Eğer e-posta uygulamanız otomatik açılmadıysa doğrudan{' '}
                  <a href="mailto:olcaytoh@gmail.com" className="underline font-semibold text-white">
                    olcaytoh@gmail.com
                  </a>{' '}
                  adresine yazabilirsiniz.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Adınız Soyadınız</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn. Ayşe Yılmaz"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#09101f] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Kullanıcı Profili</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'Öğretmen' | 'Veli' | 'Öğrenci' | 'Diğer')}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#09101f] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Öğretmen">Öğretmen</option>
                  <option value="Veli">Veli</option>
                  <option value="Öğrenci">Öğrenci</option>
                  <option value="Diğer">Diğer</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Konu</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Örn. 2. Sınıf Matematik Etkinlik Önerisi"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09101f] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Mesajınız</span>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Görüş, öneri veya teknik bildiriminizi buraya yazabilirsiniz..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09101f] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 resize-y"
              />
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
            >
              <Send size={15} aria-hidden="true" />
              <span>E-Posta ile Gönder</span>
            </button>
          </form>
        </div>
      </div>
    </InfoPageLayout>
  );
};

export default IletisimPage;
