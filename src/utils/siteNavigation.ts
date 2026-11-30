/**
 * SPA içi temiz sayfa geçişi (gerçek <a href="..."> linkleriyle tam uyumlu;
 * Googlebot ve arama motorları gerçek URL'leri tararken kullanıcılar anında geçiş yapar).
 */
export function navigateToSitePath(path: string): void {
  if (typeof window === 'undefined') return;
  try {
    const target = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname === target && !window.location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', target);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'auto' });
  } catch {
    window.location.href = path;
  }
}

export function createSpaLinkHandler(path: string) {
  return (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Yeni sekmede açma (Ctrl/Cmd/Shift/Orta tık) davranışını koru
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateToSitePath(path);
  };
}
