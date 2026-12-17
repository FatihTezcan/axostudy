import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Loader2, Minus, Plus, X } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

/**
 * Site içinde PDF görüntüleyici. Tarayıcının kendi PDF görüntüleyicisi telefonlarda
 * iframe içinde çalışmadığı için sayfalar pdf.js ile canvas'a çizilir. pdf.js yalnızca
 * bu bileşen açılınca yüklenir (bkz. App'teki React.lazy).
 */

interface Section {
  title: string;
  page: number; // 1'den başlar
}

interface PdfViewerProps {
  url: string;
  title: string;
  downloadName: string;
  /** Yer imlerinde aranacak ünite numarası ("3. ..." ile başlayan bölüm) */
  unitOrder?: number;
  onClose: () => void;
}

const ZOOMS = [1, 1.25, 1.5, 2];
/** .pdf-scroll üst boşluğu ve sayfalar arası boşluk (index.css ile aynı) */
const PAD = 12;
const GAP = 12;

async function loadPdf(url: string): Promise<PDFDocumentProxy> {
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs.getDocument({ url }).promise;
}

/** Ünitenin bölümü ve alt bölümleri (Konu özeti, Test 1-4) yer imlerinden. */
async function findUnitSections(doc: PDFDocumentProxy, unitOrder: number): Promise<Section[]> {
  const outline = await doc.getOutline();
  const item = outline?.find((it) => it.title.trim().startsWith(`${unitOrder}.`));
  if (!item) return [];
  const pageOf = async (dest: unknown): Promise<number | null> => {
    try {
      const resolved = typeof dest === 'string' ? await doc.getDestination(dest) : dest;
      if (!Array.isArray(resolved)) return null;
      return (await doc.getPageIndex(resolved[0])) + 1;
    } catch {
      return null;
    }
  };
  const out: Section[] = [];
  const own = await pageOf(item.dest);
  if (own) out.push({ title: 'Ünite başı', page: own });
  for (const child of item.items ?? []) {
    const p = await pageOf(child.dest);
    if (p) out.push({ title: child.title.replace(/:.*$/, '').trim(), page: p });
  }
  return out;
}

/** Görünür olunca çizilen tek sayfa. */
const PdfPage: React.FC<{
  doc: PDFDocumentProxy;
  pageNumber: number;
  width: number;
  aspect: number;
  /** Kaydırma kutusu: önceden çizme payı buna göre hesaplanır */
  root: HTMLElement | null;
}> = ({ doc, pageNumber, width, aspect, root }) => {
  const holderRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = holderRef.current;
    if (!el || !root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setNear(true);
        }
      },
      { root, rootMargin: '1200px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  useEffect(() => {
    if (!near || width <= 0) return;
    let cancelled = false;
    let task: { cancel: () => void } | null = null;
    (async () => {
      const page = await doc.getPage(pageNumber);
      if (cancelled || !canvasRef.current) return;
      const base = page.getViewport({ scale: 1 });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: (width / base.width) * dpr });
      const canvas = canvasRef.current;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const render = page.render({ canvas, viewport });
      task = render;
      try {
        await render.promise;
      } catch {
        /* sayfa değişince iptal edilen çizim */
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, pageNumber, width, near]);

  return (
    <div
      ref={holderRef}
      className="pdf-page"
      data-page={pageNumber}
      style={{ width, height: width * aspect }}
    >
      {near && <canvas ref={canvasRef} aria-label={`Sayfa ${pageNumber}`} />}
    </div>
  );
};

export const PdfViewer: React.FC<PdfViewerProps> = ({ url, title, downloadName, unitOrder, onClose }) => {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState(false);
  const [aspect, setAspect] = useState(1.414);
  const [sections, setSections] = useState<Section[]>([]);
  const [current, setCurrent] = useState(1);
  const [zoom, setZoom] = useState(0);
  const [boxWidth, setBoxWidth] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // Sayfaların gözlemcileri kaydırma kutusuna bağlanır; kutu DOM'a girince yeniden çizilir
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
  const attachScroll = useCallback((el: HTMLDivElement | null) => {
    scrollRef.current = el;
    setScrollEl(el);
  }, []);
  const startPageRef = useRef<number | null>(null);

  // Belge ve ünitenin yer imleri
  useEffect(() => {
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    loadPdf(url)
      .then(async (d) => {
        loaded = d;
        if (cancelled) return;
        const first = await d.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        const secs = unitOrder !== undefined ? await findUnitSections(d, unitOrder) : [];
        if (cancelled) return;
        setAspect(vp.height / vp.width);
        setSections(secs);
        startPageRef.current = secs[0]?.page ?? null;
        setDoc(d);
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
      void loaded?.loadingTask.destroy();
    };
  }, [url, unitOrder]);

  // Kutunun genişliği (yakınlaştırma bunun katı)
  useEffect(() => {
    const el = scrollEl;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxWidth(el.clientWidth));
    ro.observe(el);
    setBoxWidth(el.clientWidth);
    return () => ro.disconnect();
  }, [scrollEl]);

  // Esc ile kapat, arkadaki sayfa kaymasın
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const pageWidth = Math.max(0, Math.min(boxWidth - 24, 860) * ZOOMS[zoom]);

  const total = doc?.numPages ?? 0;
  // Sayfaların boyu sabit: konumlar hesaplanır, DOM ölçümüne ve kare çizimine bağlı kalınmaz
  const step = pageWidth * aspect + GAP;
  const topOf = (n: number) => PAD + (n - 1) * step;

  const goTo = (n: number, smooth = true) => {
    const el = scrollRef.current;
    if (!el || step <= 0) return;
    const page = Math.min(Math.max(1, n), Math.max(1, total));
    el.scrollTo({ top: topOf(page) - PAD, behavior: smooth ? 'smooth' : 'auto' });
    setCurrent(page);
  };

  // Ekranın ortasından geçen sayfa "şu anki sayfa"dır
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el || step <= 0) return;
    const n = Math.floor((el.scrollTop + el.clientHeight / 2 - PAD) / step) + 1;
    setCurrent(Math.min(Math.max(1, n), total));
  };

  // Açılınca ünitenin sayfasına, yakınlaştırınca bulunulan sayfaya git
  const pendingPageRef = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (!doc || step <= 0) return;
    const n = startPageRef.current ?? pendingPageRef.current;
    startPageRef.current = null;
    pendingPageRef.current = null;
    if (n !== null) goTo(n, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, step]);

  // Yakınlaştırınca bulunulan sayfada kal
  const changeZoom = (next: number) => {
    pendingPageRef.current = current;
    setZoom(next);
  };

  return (
    <div className="pdf-viewer" role="dialog" aria-modal="true" aria-label={title}>
      <header className="pdf-bar">
        <div className="pdf-bar-title">
          <strong>{title}</strong>
          {total > 0 && (
            <span>
              Sayfa {current} / {total}
            </span>
          )}
        </div>
        <div className="pdf-bar-actions">
          <button type="button" onClick={() => goTo(Math.max(1, current - 1))} disabled={current <= 1} aria-label="Önceki sayfa">
            <ChevronLeft size={18} />
          </button>
          <button type="button" onClick={() => goTo(Math.min(total, current + 1))} disabled={current >= total} aria-label="Sonraki sayfa">
            <ChevronRight size={18} />
          </button>
          <button type="button" onClick={() => changeZoom(zoom - 1)} disabled={zoom === 0} aria-label="Uzaklaştır">
            <Minus size={18} />
          </button>
          <button type="button" onClick={() => changeZoom(zoom + 1)} disabled={zoom === ZOOMS.length - 1} aria-label="Yakınlaştır">
            <Plus size={18} />
          </button>
          <a href={url} download={downloadName} aria-label="PDF'i indir" title="İndir">
            <Download size={18} />
          </a>
          <button type="button" onClick={onClose} aria-label="Kapat" className="pdf-close">
            <X size={20} />
          </button>
        </div>
      </header>

      {sections.length > 0 && (
        <nav className="pdf-sections" aria-label="Ünitenin bölümleri">
          {sections.map((s) => {
            const next = sections.find((o) => o.page > s.page)?.page ?? Infinity;
            const active = current >= s.page && current < next;
            return (
              <button key={s.title} type="button" aria-pressed={active} onClick={() => goTo(s.page)}>
                {s.title}
              </button>
            );
          })}
        </nav>
      )}

      <div ref={attachScroll} className="pdf-scroll" onScroll={onScroll}>
        {error ? (
          <div className="pdf-status">
            PDF açılamadı.{' '}
            <a href={url} download={downloadName}>
              İndirerek açmayı dene
            </a>
            .
          </div>
        ) : !doc || pageWidth <= 0 ? (
          <div className="pdf-status">
            <Loader2 size={22} className="pdf-spin" /> Kitap açılıyor…
          </div>
        ) : (
          Array.from({ length: total }, (_, i) => (
            <PdfPage key={i + 1} doc={doc} pageNumber={i + 1} width={pageWidth} aspect={aspect} root={scrollEl} />
          ))
        )}
      </div>
    </div>
  );
};

export default PdfViewer;
