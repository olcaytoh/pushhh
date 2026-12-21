import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { createSpaLinkHandler, navigateToSitePath } from '../utils/siteNavigation';

export type InfoPageId =
  | 'egitim-rehberi'
  | 'hakkimizda'
  | 'gizlilik-politikasi'
  | 'hizmet-sartlari'
  | 'iletisim';

interface InfoPageLayoutProps {
  activePage: InfoPageId;
  pageTitle: string;
  metaDescription: string;
  kicker: string;
  heading: string;
  lead: string;
  updatedLabel?: string;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: InfoPageId; label: string; href: string }> = [
  { id: 'egitim-rehberi', label: 'Eğitim Rehberi', href: '/egitim-rehberi' },
  { id: 'hakkimizda', label: 'Hakkımızda', href: '/hakkimizda' },
  { id: 'gizlilik-politikasi', label: 'Gizlilik Politikası', href: '/gizlilik-politikasi' },
  { id: 'iletisim', label: 'İletişim', href: '/iletisim' },
];

export const InfoPageLayout: React.FC<InfoPageLayoutProps> = ({
  activePage,
  pageTitle,
  metaDescription,
  kicker,
  heading,
  lead,
  updatedLabel,
  children,
}) => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = pageTitle;

    const descEl = document.querySelector('meta[name="description"]');
    const prevDesc = descEl?.getAttribute('content') || '';
    if (descEl) {
      descEl.setAttribute('content', metaDescription);
    }

    return () => {
      document.title = prevTitle;
      if (descEl && prevDesc) {
        descEl.setAttribute('content', prevDesc);
      }
    };
  }, [pageTitle, metaDescription]);

  return (
    <div className="min-h-screen bg-[#09101f] text-slate-200 flex flex-col font-sans antialiased selection:bg-amber-400 selection:text-slate-950">
      {/* ÜST GEZİNME ÇUBUĞU (3 Bölge: Marka — Sayfa Linkleri — Ana Eylem) */}
      <header className="sticky top-0 z-50 bg-[#09101f]/95 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={createSpaLinkHandler('/')}
            className="text-lg font-extrabold tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            OLCİCO
          </a>

          <nav
            aria-label="Bilgi Sayfaları"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === activePage;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={createSpaLinkHandler(item.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
                    isActive
                      ? 'text-amber-300 border-b-2 border-amber-400 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigateToSitePath('/')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Etkinliklere Dön</span>
            </button>
          </div>
        </div>

        {/* Mobil Yatay Sayfa Bağlantıları */}
        <nav
          aria-label="Mobil Bilgi Sayfaları"
          className="md:hidden border-t border-slate-800/80 px-4 py-2 flex items-center gap-5 overflow-x-auto no-scrollbar text-xs font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activePage;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={createSpaLinkHandler(item.href)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 ${
                  isActive ? 'text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </header>

      {/* SAYFA BAŞLIK BÖLÜMÜ */}
      <section className="border-b border-slate-800/80 bg-[#0d1527]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-400 mb-3">
            <span className="text-amber-300 font-semibold">{kicker}</span>
            {updatedLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{updatedLabel}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight text-balance max-w-3xl">
            {heading}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            {lead}
          </p>
        </div>
      </section>

      {/* ANA İÇERİK */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {children}
      </main>

      {/* ALT BİLGİ */}
      <footer className="mt-auto border-t border-slate-800 bg-[#070d1a]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-400">
          <p className="text-slate-300 font-semibold">
            © 2026 OLCİCO İlkokul Eğitim Platformu. Tüm hakları saklıdır.
          </p>
          <nav aria-label="Alt Bilgi Bağlantıları" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href="/" onClick={createSpaLinkHandler('/')} className="hover:text-amber-300 transition-colors whitespace-nowrap">
              Ana Sayfa
            </a>
            <a href="/egitim-rehberi" onClick={createSpaLinkHandler('/egitim-rehberi')} className="hover:text-amber-300 transition-colors whitespace-nowrap">
              Eğitim Rehberi
            </a>
            <a href="/hakkimizda" onClick={createSpaLinkHandler('/hakkimizda')} className="hover:text-amber-300 transition-colors whitespace-nowrap">
              Hakkımızda
            </a>
            <a href="/gizlilik-politikasi" onClick={createSpaLinkHandler('/gizlilik-politikasi')} className="hover:text-amber-300 transition-colors whitespace-nowrap">
              Gizlilik Politikası
            </a>
            <a href="/hizmet-sartlari" onClick={createSpaLinkHandler('/hizmet-sartlari')} className="hover:text-amber-300 transition-colors whitespace-nowrap">
              Hizmet Şartları
            </a>
            <a href="/iletisim" onClick={createSpaLinkHandler('/iletisim')} className="hover:text-amber-300 transition-colors whitespace-nowrap">
              İletişim
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};
