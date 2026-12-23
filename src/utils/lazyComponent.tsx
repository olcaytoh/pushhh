import React, { lazy, Suspense, useState } from 'react';

/** Oyun/modal yüklenirken görünen küçük, hafif yükleme göstergesi. */
function LoadingSpinner() {
  return (
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center pointer-events-none"
      role="status"
      aria-label="Yükleniyor"
    >
      <div className="h-12 w-12 rounded-full border-4 border-white/30 border-t-amber-400 animate-spin" />
    </div>
  );
}

function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return (
    /Failed to fetch dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message) ||
    /Loading chunk [\d]+ failed/i.test(message) ||
    /error loading dynamically imported module/i.test(message) ||
    /Load failed/i.test(message)
  );
}

async function loadWithRetry<M>(
  loader: () => Promise<M>,
  maxAttempts = 4
): Promise<M> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await loader();
    } catch (err) {
      lastError = err;
      if (!isDynamicImportError(err) || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = attempt * 450;
      await new Promise((resolve) => window.setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

interface ChunkBoundaryProps {
  onRetry: () => void;
  onClose?: () => void;
  children: React.ReactNode;
}

interface ChunkBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

class LazyChunkErrorBoundary extends React.Component<
  ChunkBoundaryProps,
  ChunkBoundaryState
> {
  public override state: ChunkBoundaryState = {
    hasError: false,
    isChunkError: false,
  };

  public static getDerivedStateFromError(error: Error): ChunkBoundaryState {
    if (isDynamicImportError(error)) {
      return { hasError: true, isChunkError: true };
    }
    throw error;
  }

  public override componentDidCatch(error: Error) {
    if (isDynamicImportError(error)) {
      console.warn('Lazy module load failed after retries:', error);
    }
  }

  private handleRetry = () => {
    this.setState({ hasError: false, isChunkError: false });
    this.props.onRetry();
  };

  public override render() {
    if (this.state.hasError && this.state.isChunkError) {
      return (
        <div className="fixed inset-0 z-[9998] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 text-center">
          <div className="bg-slate-900 border-2 border-amber-400/80 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 text-white">
            <div className="text-4xl">🔄</div>
            <h3 className="text-lg font-black text-amber-300">Etkinlik Yüklenemedi</h3>
            <p className="text-xs text-slate-300">
              Bağlantı geçici olarak kesildi. Tekrar deneyerek etkinliği açabilirsiniz.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm shadow-lg cursor-pointer transition-transform active:scale-95"
              >
                Tekrar Dene
              </button>
              {this.props.onClose && (
                <button
                  type="button"
                  onClick={this.props.onClose}
                  className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer transition"
                >
                  Kapat
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Bir bileşeni ilk kullanıldığında yükler (code splitting).
 * Geçici ağ/sunucu kesintilerinde dinamik import'u otomatik yeniden dener.
 * İstenen named export yoksa default export'u dener; ikisi de yoksa
 * React'in belirsiz "lazy element type is invalid" hatası yerine export adlarını bildirir.
 */
export function lazyComponent<M extends Record<string, any>, K extends keyof M>(
  loader: () => Promise<M>,
  name: K
): M[K] {
  const createLazy = () =>
    lazy(() =>
      loadWithRetry(loader).then((module) => {
        const component = module[name] ?? module.default;
        if (!component) {
          const availableExports = Object.keys(module).join(', ') || '(hiçbiri)';
          throw new Error(
            `lazyComponent: "${String(name)}" export'u bulunamadı. Modüldeki export'lar: ${availableExports}`
          );
        }
        return { default: component as React.ComponentType<any> };
      })
    );

  let LazyInner = createLazy();

  const Wrapped = (props: any) => {
    const [retryKey, setRetryKey] = useState(0);

    const handleRetry = () => {
      LazyInner = createLazy();
      setRetryKey((k) => k + 1);
    };

    const closeHandler =
      typeof props?.onClose === 'function'
        ? props.onClose
        : typeof props?.onExit === 'function'
        ? props.onExit
        : undefined;

    return (
      <LazyChunkErrorBoundary key={retryKey} onRetry={handleRetry} onClose={closeHandler}>
        <Suspense fallback={<LoadingSpinner />}>
          <LazyInner {...props} />
        </Suspense>
      </LazyChunkErrorBoundary>
    );
  };
  return Wrapped as unknown as M[K];
}
