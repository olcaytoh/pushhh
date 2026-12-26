import React from 'react';
import { Bell, CheckCircle2, ShieldCheck, Sparkles, X } from 'lucide-react';

const GOOGLE_LOGIN_NOTICE_STORAGE_KEY = 'olcico_google_login_notice_seen_v1';

export function hasSeenGoogleLoginNotice(): boolean {
  try {
    return localStorage.getItem(GOOGLE_LOGIN_NOTICE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markGoogleLoginNoticeSeen(): void {
  try {
    localStorage.setItem(GOOGLE_LOGIN_NOTICE_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

interface GoogleLoginNoticeModalProps {
  isOpen: boolean;
  onDismiss: () => void;
}

export const GoogleLoginNoticeModal: React.FC<GoogleLoginNoticeModalProps> = ({
  isOpen,
  onDismiss,
}) => {
  if (!isOpen) return null;

  const handleClose = () => {
    markGoogleLoginNoticeSeen();
    onDismiss();
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-login-notice-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-[#0d1627] border border-slate-700/80 shadow-2xl shadow-cyan-950/50 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-sky-400 to-indigo-500" />

        <button
          type="button"
          onClick={handleClose}
          aria-label="Duyuruyu kapat"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3.5 pr-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 shrink-0">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h2
                id="google-login-notice-title"
                className="text-lg sm:text-xl font-black tracking-tight text-white"
              >
                Önemli Bilgilendirme
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Google ile Giriş ve Bulut Kullanımı Hakkında
              </p>
            </div>
          </div>

          <div className="space-y-3.5 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
            <p>
              Değerli öğretmenlerimiz ve kullanıcılarımız; artan bulut veritabanı maliyetleri nedeniyle{' '}
              <strong className="text-white">Google ile Giriş Yap</strong> özelliğimiz yeni kayıtlar için bundan böyle yalnızca{' '}
              <strong className="text-amber-300">onaylı üyelerimizin</strong> kullanımına sunulacaktır.
            </p>

            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5 text-xs sm:text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Mevcut kayıtlı üyelerimiz:</strong> Veritabanında daha önce kayıtlı Google hesapları aynı şekilde sorunsuzca giriş yapmaya devam edebilir.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Yeni giriş talepleri:</strong> İlk kez Google ile giriş yapmak isteyen hesaplar için onay talebi iletilir; onay verildikten sonra yalnızca izin verilen cihazdan giriş yapılabilir.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Ücretsiz tarayıcı kullanımı:</strong> Giriş yapmadan da sitedeki tüm oyun ve etkinlikleri tarayıcınız üzerinden ücretsiz ve kesintisiz kullanabilirsiniz.
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-black text-sm sm:text-base shadow-lg shadow-blue-600/25 transition-all active:scale-[0.99] cursor-pointer"
          >
            Anladım, Siteye Devam Et
          </button>
        </div>
      </div>
    </div>
  );
};
