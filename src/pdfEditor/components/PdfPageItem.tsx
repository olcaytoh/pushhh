// Tek bir PDF sayfasının tembel (lazy) canvas render'ı ve sayfaya gömülü SVG çizim + metin katmanı
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist/types/src/display/api';
import {
  isStampShapeType,
  type PageAnnotations,
  type PageMeta,
  type SelectedObject,
  type ShapeAnnotation,
  type ShapeFillMode,
  type ShapeType,
  STAMP_OPTIONS,
  type StampType,
  type StrokeAnnotation,
  type StrokePoint,
  type StrokeSmoothingLevel,
  type TextAnnotation,
  type ToolMode,
} from '../types/pdf';
import {
  appendSmoothedPointInPlace,
  buildSmoothSvgPath,
  constrainShapeEndPoint,
  getArrowHeadNormPoints,
  getClosedShapeNormPolygon,
  getStampGeometry,
  isPointInsideText,
  isPointNearShape,
  isPointNearStroke,
  resolveShapeFill,
  smoothCompletedStroke,
} from '../utils/geometry';

interface PdfPageItemProps {
  pdfDoc: PDFDocumentProxy;
  meta: PageMeta;
  zoom: number;
  renderZoom: number;
  toolMode: ToolMode;
  activeColor: string;
  activeFontSizeRatio: number;
  activeBold: boolean;
  activePenWidthRatio: number;
  activeStrokeSmoothing: StrokeSmoothingLevel;
  activeShapeType: ShapeType;
  activeShapeFillMode: ShapeFillMode;
  activeShapeBorderColor: string;
  activeShapeFillColor: string;
  activeStampType: StampType;
  activeStampSizeRatio: number;
  annotations: PageAnnotations;
  selectedObject: SelectedObject | null;
  onSelectObject: (obj: SelectedObject | null) => void;
  onAddText: (pageNumber: number, item: TextAnnotation) => void;
  onUpdateText: (pageNumber: number, id: string, patch: Partial<TextAnnotation>, recordUndo?: boolean) => void;
  onDeleteText: (pageNumber: number, id: string) => void;
  onAddStroke: (pageNumber: number, stroke: StrokeAnnotation) => void;
  onDeleteStroke: (pageNumber: number, id: string) => void;
  onAddShape: (pageNumber: number, shape: ShapeAnnotation) => void;
  onUpdateShape: (pageNumber: number, id: string, patch: Partial<ShapeAnnotation>, recordUndo?: boolean) => void;
  onDeleteShape: (pageNumber: number, id: string) => void;
  onEraseBatch: (pageNumber: number, textIds: string[], strokeIds: string[], shapeIds: string[]) => void;
  registerPageElement: (pageNumber: number, el: HTMLDivElement | null) => void;
}

interface ActiveTextEditorState {
  id: string | null;
  x: number;
  y: number;
  text: string;
  fontSizeRatio: number;
  color: string;
  bold: boolean;
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const PdfPageItemInner: React.FC<PdfPageItemProps> = ({
  pdfDoc,
  meta,
  zoom,
  renderZoom,
  toolMode,
  activeColor,
  activeFontSizeRatio,
  activeBold,
  activePenWidthRatio,
  activeStrokeSmoothing,
  activeShapeType,
  activeShapeFillMode,
  activeShapeBorderColor,
  activeShapeFillColor,
  activeStampType,
  activeStampSizeRatio,
  annotations,
  selectedObject,
  onSelectObject,
  onAddText,
  onUpdateText,
  onDeleteText,
  onAddStroke,
  onDeleteStroke,
  onAddShape,
  onUpdateShape,
  onDeleteShape,
  onEraseBatch,
  registerPageElement,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const liveStrokePathRef = useRef<SVGPathElement | null>(null);

  const [isNearViewport, setIsNearViewport] = useState(meta.pageNumber <= 2);
  const [isRendered, setIsRendered] = useState(false);

  // Akıllı tahtada avuç içi / ikinci parmak temasının çizimi kesmemesi için aktif işaretçi kilidi
  const activePointerIdRef = useRef<number | null>(null);
  const activeRectRef = useRef<DOMRect | null>(null);
  const detachWindowPointerRef = useRef<(() => void) | null>(null);

  // Sıfır React yeniden çizimiyle canlı kalem izi tamponları (rAF + doğrudan SVG path güncelleme)
  const liveStrokeMetaRef = useRef<{ id: string; color: string; widthRatio: number } | null>(null);
  const liveStrokePointsRef = useRef<StrokePoint[]>([]);
  const liveRafRef = useRef<number | null>(null);
  const lastRawPenPointRef = useRef<StrokePoint | null>(null);
  const [draftShape, setDraftShape] = useState<ShapeAnnotation | null>(null);
  const draftShapeRef = useRef<ShapeAnnotation | null>(null);
  const [draggingShape, setDraggingShape] = useState<{
    id: string;
    startPointerX: number;
    startPointerY: number;
    origX1: number;
    origY1: number;
    origX2: number;
    origY2: number;
    dx: number;
    dy: number;
    moved: boolean;
  } | null>(null);
  const draggingShapeRef = useRef<typeof draggingShape>(null);

  const isDrawingRef = useRef(false);
  const isDrawingShapeRef = useRef(false);
  const isPlacingStampRef = useRef(false);
  const stampOriginRef = useRef<{ pt: StrokePoint; dragged: boolean } | null>(null);
  const isErasingRef = useRef(false);
  const erasedInGestureRef = useRef<{
    texts: Set<string>;
    strokes: Set<string>;
    shapes: Set<string>;
  }>({
    texts: new Set(),
    strokes: new Set(),
    shapes: new Set(),
  });

  const [editingText, setEditingText] = useState<ActiveTextEditorState | null>(null);
  const [draggingText, setDraggingText] = useState<{
    id: string;
    startPointerX: number;
    startPointerY: number;
    origX: number;
    origY: number;
    currX: number;
    currY: number;
    moved: boolean;
  } | null>(null);

  const pageWidthPx = Math.max(1, meta.baseWidth * zoom);
  const pageHeightPx = Math.max(1, meta.baseHeight * zoom);

  useEffect(() => {
    registerPageElement(meta.pageNumber, wrapperRef.current);
    return () => registerPageElement(meta.pageNumber, null);
  }, [meta.pageNumber, registerPageElement]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsNearViewport(entry.isIntersecting);
        }
      },
      {
        rootMargin: '850px 0px',
        threshold: 0,
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!isNearViewport) {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Yoksay
        }
        renderTaskRef.current = null;
      }
      canvas.width = 0;
      canvas.height = 0;
      setIsRendered(false);
      return;
    }

    let cancelled = false;

    const renderPage = async () => {
      try {
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {
            // Yoksay
          }
          renderTaskRef.current = null;
        }

        const page = await pdfDoc.getPage(meta.pageNumber);
        if (cancelled) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const viewport = page.getViewport({ scale: renderZoom });

        const maxCanvasDim = 4096;
        const targetW = viewport.width * dpr;
        const targetH = viewport.height * dpr;
        const clampRatio = Math.min(1, maxCanvasDim / Math.max(targetW, targetH, 1));
        const effectiveDpr = dpr * clampRatio;

        canvas.width = Math.max(1, Math.floor(viewport.width * effectiveDpr));
        canvas.height = Math.max(1, Math.floor(viewport.height * effectiveDpr));

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx || cancelled) return;

        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();

        const renderContext = {
          canvasContext: ctx,
          viewport,
          transform: effectiveDpr !== 1 ? [effectiveDpr, 0, 0, effectiveDpr, 0, 0] : undefined,
        };

        const task = page.render(renderContext);
        renderTaskRef.current = task;
        await task.promise;

        if (!cancelled) {
          setIsRendered(true);
        }
      } catch (err) {
        const name = err instanceof Error ? err.name : '';
        if (name !== 'RenderingCancelledException') {
          console.warn(`Sayfa ${meta.pageNumber} çizilemedi:`, err);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Yoksay
        }
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, meta.pageNumber, renderZoom, isNearViewport]);

  useEffect(() => {
    if (editingText && textareaRef.current) {
      const ta = textareaRef.current;
      ta.focus();
      const len = ta.value.length;
      ta.setSelectionRange(len, len);
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight}px`;
    }
  }, [editingText?.id, editingText?.x, editingText?.y]);

  useEffect(() => {
    if (toolMode !== 'text' && toolMode !== 'select' && editingText) {
      commitEditingText();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toolMode]);

  useEffect(() => {
    return () => {
      if (detachWindowPointerRef.current) {
        detachWindowPointerRef.current();
        detachWindowPointerRef.current = null;
      }
      if (liveRafRef.current !== null) {
        window.cancelAnimationFrame(liveRafRef.current);
        liveRafRef.current = null;
      }
    };
  }, []);

  const flushLiveStrokePath = () => {
    liveRafRef.current = null;
    const pathEl = liveStrokePathRef.current;
    const pts = liveStrokePointsRef.current;
    if (!pathEl || pts.length === 0) return;
    pathEl.setAttribute('d', buildSmoothSvgPath(pts, pageWidthPx, pageHeightPx));
  };

  const scheduleLiveStrokeRender = () => {
    if (liveRafRef.current !== null) return;
    liveRafRef.current = window.requestAnimationFrame(flushLiveStrokePath);
  };

  const clearLiveStrokePath = () => {
    if (liveRafRef.current !== null) {
      window.cancelAnimationFrame(liveRafRef.current);
      liveRafRef.current = null;
    }
    const pathEl = liveStrokePathRef.current;
    if (pathEl) {
      pathEl.setAttribute('visibility', 'hidden');
      pathEl.setAttribute('d', '');
    }
  };

  const getNormalizedPoint = (
    clientX: number,
    clientY: number,
    useCachedRect = false,
  ): StrokePoint => {
    const rect =
      (useCachedRect ? activeRectRef.current : null) ?? wrapperRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { x: 0, y: 0 };
    }
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    return {
      x: Math.max(0, Math.min(1, nx)),
      y: Math.max(0, Math.min(1, ny)),
    };
  };

  const commitEditingText = () => {
    if (!editingText) return;
    const trimmed = editingText.text.replace(/\s+$/g, '');
    const isEmpty = trimmed.trim().length === 0;

    if (editingText.id === null) {
      if (!isEmpty) {
        const newItem: TextAnnotation = {
          id: createId('txt'),
          x: editingText.x,
          y: editingText.y,
          text: trimmed,
          fontSizeRatio: editingText.fontSizeRatio,
          color: editingText.color,
          bold: editingText.bold,
        };
        onAddText(meta.pageNumber, newItem);
      }
    } else if (isEmpty) {
      onDeleteText(meta.pageNumber, editingText.id);
    } else {
      onUpdateText(meta.pageNumber, editingText.id, { text: trimmed }, true);
    }

    setEditingText(null);
  };

  const eraseAtPoint = (pt: StrokePoint) => {
    for (const stroke of annotations.strokes) {
      if (erasedInGestureRef.current.strokes.has(stroke.id)) continue;
      if (isPointNearStroke(pt, stroke, pageWidthPx, pageHeightPx, 14)) {
        erasedInGestureRef.current.strokes.add(stroke.id);
      }
    }
    for (const shape of annotations.shapes || []) {
      if (erasedInGestureRef.current.shapes.has(shape.id)) continue;
      if (isPointNearShape(pt, shape, pageWidthPx, pageHeightPx, 14)) {
        erasedInGestureRef.current.shapes.add(shape.id);
      }
    }
    for (const txt of annotations.texts) {
      if (erasedInGestureRef.current.texts.has(txt.id)) continue;
      if (isPointInsideText(pt, txt, pageWidthPx, pageHeightPx)) {
        erasedInGestureRef.current.texts.add(txt.id);
      }
    }
  };

  const finalizeActivePointer = (pointerId?: number) => {
    if (activePointerIdRef.current === null) return;
    if (typeof pointerId === 'number' && pointerId !== activePointerIdRef.current) return;

    const finishedPointerId = activePointerIdRef.current;
    activePointerIdRef.current = null;
    activeRectRef.current = null;

    if (detachWindowPointerRef.current) {
      detachWindowPointerRef.current();
      detachWindowPointerRef.current = null;
    }

    const overlayEl = overlayRef.current;
    if (overlayEl) {
      try {
        if (overlayEl.hasPointerCapture(finishedPointerId)) {
          overlayEl.releasePointerCapture(finishedPointerId);
        }
      } catch {
        // Yoksay
      }
    }

    if (draggingShapeRef.current) {
      const finished = draggingShapeRef.current;
      draggingShapeRef.current = null;
      setDraggingShape(null);
      if (finished.moved) {
        onUpdateShape(
          meta.pageNumber,
          finished.id,
          {
            x1: finished.origX1 + finished.dx,
            y1: finished.origY1 + finished.dy,
            x2: finished.origX2 + finished.dx,
            y2: finished.origY2 + finished.dy,
          },
          true,
        );
      }
      return;
    }

    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      clearLiveStrokePath();

      const strokeMeta = liveStrokeMetaRef.current;
      const rawPoints = liveStrokePointsRef.current;
      const lastRawPt = lastRawPenPointRef.current;
      liveStrokeMetaRef.current = null;
      liveStrokePointsRef.current = [];
      lastRawPenPointRef.current = null;

      if (strokeMeta && rawPoints.length > 0) {
        const pts = rawPoints.slice();
        if (lastRawPt && pts.length >= 1) {
          const tail = pts[pts.length - 1];
          const tailDistPx = Math.hypot(
            (lastRawPt.x - tail.x) * pageWidthPx,
            (lastRawPt.y - tail.y) * pageHeightPx,
          );
          if (tailDistPx >= 0.4) {
            pts.push(lastRawPt);
          }
        }
        const smoothedPoints = smoothCompletedStroke(
          pts,
          activeStrokeSmoothing,
          pageWidthPx,
          pageHeightPx,
        );
        onAddStroke(meta.pageNumber, {
          id: strokeMeta.id,
          color: strokeMeta.color,
          widthRatio: strokeMeta.widthRatio,
          points: smoothedPoints,
        });
      }
      return;
    }

    if (isDrawingShapeRef.current) {
      isDrawingShapeRef.current = false;
      const finalized = draftShapeRef.current;
      draftShapeRef.current = null;
      setDraftShape(null);
      if (finalized) {
        const spanPx = Math.hypot(
          (finalized.x2 - finalized.x1) * pageWidthPx,
          (finalized.y2 - finalized.y1) * pageHeightPx,
        );
        if (spanPx >= 5) {
          onAddShape(meta.pageNumber, finalized);
        }
      }
      return;
    }

    if (isPlacingStampRef.current) {
      isPlacingStampRef.current = false;
      stampOriginRef.current = null;
      const finalized = draftShapeRef.current;
      draftShapeRef.current = null;
      setDraftShape(null);
      if (finalized) {
        onAddShape(meta.pageNumber, finalized);
      }
      return;
    }

    if (isErasingRef.current) {
      isErasingRef.current = false;
      const textIds = Array.from(erasedInGestureRef.current.texts);
      const strokeIds = Array.from(erasedInGestureRef.current.strokes);
      const shapeIds = Array.from(erasedInGestureRef.current.shapes);
      erasedInGestureRef.current = { texts: new Set(), strokes: new Set(), shapes: new Set() };
      if (textIds.length > 0 || strokeIds.length > 0 || shapeIds.length > 0) {
        onEraseBatch(meta.pageNumber, textIds, strokeIds, shapeIds);
      }
    }
  };

  const handleWindowPointerMove = (e: PointerEvent) => {
    if (activePointerIdRef.current === null || e.pointerId !== activePointerIdRef.current) {
      return;
    }

    if (e.pointerType === 'mouse' && e.buttons === 0) {
      finalizeActivePointer(e.pointerId);
      return;
    }

    const liveRect = wrapperRef.current?.getBoundingClientRect();
    if (liveRect && liveRect.width > 0 && liveRect.height > 0) {
      activeRectRef.current = liveRect;
    }

    if (draggingShapeRef.current) {
      const ds = draggingShapeRef.current;
      const dxPx = e.clientX - ds.startPointerX;
      const dyPx = e.clientY - ds.startPointerY;
      if (!ds.moved && Math.hypot(dxPx, dyPx) < 3) return;

      const rawDx = dxPx / pageWidthPx;
      const rawDy = dyPx / pageHeightPx;
      const minX = Math.min(ds.origX1, ds.origX2);
      const maxX = Math.max(ds.origX1, ds.origX2);
      const minY = Math.min(ds.origY1, ds.origY2);
      const maxY = Math.max(ds.origY1, ds.origY2);
      const clampedDx = Math.max(-minX, Math.min(1 - maxX, rawDx));
      const clampedDy = Math.max(-minY, Math.min(1 - maxY, rawDy));

      const updated = { ...ds, dx: clampedDx, dy: clampedDy, moved: true };
      draggingShapeRef.current = updated;
      setDraggingShape(updated);
      return;
    }

    if (isDrawingRef.current && liveStrokeMetaRef.current) {
      const coalesced =
        typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const samples = coalesced && coalesced.length > 0 ? coalesced : [e];

      let addedAny = false;
      for (let i = 0; i < samples.length; i++) {
        const sample = samples[i];
        const pt = getNormalizedPoint(sample.clientX, sample.clientY, true);
        lastRawPenPointRef.current = pt;
        if (
          appendSmoothedPointInPlace(
            liveStrokePointsRef.current,
            pt,
            activeStrokeSmoothing,
            pageWidthPx,
            pageHeightPx,
          )
        ) {
          addedAny = true;
        }
      }

      if (addedAny) {
        scheduleLiveStrokeRender();
      }
      return;
    }

    if (isDrawingShapeRef.current && draftShapeRef.current) {
      const rawPt = getNormalizedPoint(e.clientX, e.clientY, true);
      const constrained = constrainShapeEndPoint(
        draftShapeRef.current.shapeType,
        { x: draftShapeRef.current.x1, y: draftShapeRef.current.y1 },
        rawPt,
        pageWidthPx,
        pageHeightPx,
        e.shiftKey,
      );
      const updated: ShapeAnnotation = {
        ...draftShapeRef.current,
        x2: constrained.x,
        y2: constrained.y,
      };
      draftShapeRef.current = updated;
      setDraftShape(updated);
      return;
    }

    if (isPlacingStampRef.current && stampOriginRef.current && draftShapeRef.current) {
      const rawPt = getNormalizedPoint(e.clientX, e.clientY, true);
      const origin = stampOriginRef.current;
      const distPx = Math.hypot(
        (rawPt.x - origin.pt.x) * pageWidthPx,
        (rawPt.y - origin.pt.y) * pageHeightPx,
      );
      if (origin.dragged || distPx >= 12) {
        origin.dragged = true;
        const constrained = constrainShapeEndPoint(
          'rectangle',
          origin.pt,
          rawPt,
          pageWidthPx,
          pageHeightPx,
          true,
        );
        const updated: ShapeAnnotation = {
          ...draftShapeRef.current,
          x1: origin.pt.x,
          y1: origin.pt.y,
          x2: constrained.x,
          y2: constrained.y,
        };
        draftShapeRef.current = updated;
        setDraftShape(updated);
      }
      return;
    }

    if (isErasingRef.current) {
      const coalesced =
        typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const samples = coalesced && coalesced.length > 0 ? coalesced : [e];
      for (let i = 0; i < samples.length; i++) {
        const pt = getNormalizedPoint(samples[i].clientX, samples[i].clientY, true);
        eraseAtPoint(pt);
      }
      if (
        erasedInGestureRef.current.texts.size > 0 ||
        erasedInGestureRef.current.strokes.size > 0 ||
        erasedInGestureRef.current.shapes.size > 0
      ) {
        const textIds = Array.from(erasedInGestureRef.current.texts);
        const strokeIds = Array.from(erasedInGestureRef.current.strokes);
        const shapeIds = Array.from(erasedInGestureRef.current.shapes);
        erasedInGestureRef.current = { texts: new Set(), strokes: new Set(), shapes: new Set() };
        onEraseBatch(meta.pageNumber, textIds, strokeIds, shapeIds);
      }
    }
  };

  const windowHandlersRef = useRef<{
    onMove: (e: PointerEvent) => void;
    onFinish: (pointerId?: number) => void;
  }>({
    onMove: () => {},
    onFinish: () => {},
  });
  windowHandlersRef.current = {
    onMove: handleWindowPointerMove,
    onFinish: finalizeActivePointer,
  };

  const attachWindowPointerTracking = () => {
    if (detachWindowPointerRef.current) {
      detachWindowPointerRef.current();
    }
    const onMove = (ev: PointerEvent) => windowHandlersRef.current.onMove(ev);
    const onUp = (ev: PointerEvent) => windowHandlersRef.current.onFinish(ev.pointerId);
    const onCancel = (ev: PointerEvent) => windowHandlersRef.current.onFinish(ev.pointerId);
    const onBlur = () => windowHandlersRef.current.onFinish();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onBlur);

    detachWindowPointerRef.current = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onBlur);
    };
  };

  const handleOverlayPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    // İkinci parmak / avuç içi dokunuşunu yoksay; yeni bir birincil kalem dokunuşunda önceki takılı kaldıysa güvenle kapat
    if (activePointerIdRef.current !== null) {
      if (!e.isPrimary || e.pointerId === activePointerIdRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      finalizeActivePointer();
    }

    if (editingText) {
      commitEditingText();
      return;
    }

    const freshRect = wrapperRef.current?.getBoundingClientRect() ?? null;
    activeRectRef.current = freshRect;
    const pt = getNormalizedPoint(e.clientX, e.clientY, true);

    if (toolMode === 'select') {
      const shapes = annotations.shapes || [];
      for (let i = shapes.length - 1; i >= 0; i--) {
        const shape = shapes[i];
        if (isPointNearShape(pt, shape, pageWidthPx, pageHeightPx, 12)) {
          e.stopPropagation();
          onSelectObject({ type: 'shape', pageNumber: meta.pageNumber, id: shape.id });
          activePointerIdRef.current = e.pointerId;
          attachWindowPointerTracking();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Yoksay
          }
          const dragState = {
            id: shape.id,
            startPointerX: e.clientX,
            startPointerY: e.clientY,
            origX1: shape.x1,
            origY1: shape.y1,
            origX2: shape.x2,
            origY2: shape.y2,
            dx: 0,
            dy: 0,
            moved: false,
          };
          draggingShapeRef.current = dragState;
          setDraggingShape(dragState);
          return;
        }
      }

      for (let i = annotations.strokes.length - 1; i >= 0; i--) {
        const stroke = annotations.strokes[i];
        if (isPointNearStroke(pt, stroke, pageWidthPx, pageHeightPx, 12)) {
          e.stopPropagation();
          onSelectObject({ type: 'stroke', pageNumber: meta.pageNumber, id: stroke.id });
          activeRectRef.current = null;
          return;
        }
      }
      activeRectRef.current = null;
      onSelectObject(null);
      return;
    }

    if (toolMode === 'text') {
      e.preventDefault();
      e.stopPropagation();
      activeRectRef.current = null;
      onSelectObject(null);
      setEditingText({
        id: null,
        x: Math.min(pt.x, 0.92),
        y: Math.min(pt.y, 0.94),
        text: '',
        fontSizeRatio: activeFontSizeRatio,
        color: activeColor,
        bold: activeBold,
      });
      return;
    }

    if (toolMode === 'pen') {
      e.preventDefault();
      e.stopPropagation();
      if (selectedObject) onSelectObject(null);
      activePointerIdRef.current = e.pointerId;
      attachWindowPointerTracking();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Yoksay
      }
      isDrawingRef.current = true;
      lastRawPenPointRef.current = pt;
      liveStrokeMetaRef.current = {
        id: createId('str'),
        color: activeColor,
        widthRatio: activePenWidthRatio,
      };
      liveStrokePointsRef.current = [pt];

      const pathEl = liveStrokePathRef.current;
      if (pathEl) {
        pathEl.setAttribute('stroke', activeColor);
        pathEl.setAttribute('stroke-width', String(Math.max(1, activePenWidthRatio * pageWidthPx)));
        pathEl.setAttribute('d', buildSmoothSvgPath(liveStrokePointsRef.current, pageWidthPx, pageHeightPx));
        pathEl.setAttribute('visibility', 'visible');
      }
      return;
    }

    if (toolMode === 'shape') {
      e.preventDefault();
      e.stopPropagation();
      if (selectedObject) onSelectObject(null);
      activePointerIdRef.current = e.pointerId;
      attachWindowPointerTracking();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Yoksay
      }
      isDrawingShapeRef.current = true;
      const isClosable = activeShapeType !== 'line' && activeShapeType !== 'arrow';
      const effectiveFillMode: ShapeFillMode = isClosable ? activeShapeFillMode : 'none';
      const newShape: ShapeAnnotation = {
        id: createId('shp'),
        shapeType: activeShapeType,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
        color: activeShapeBorderColor,
        fillColor: activeShapeFillColor,
        fillMode: effectiveFillMode,
        widthRatio: activePenWidthRatio,
        filled: effectiveFillMode !== 'none',
      };
      draftShapeRef.current = newShape;
      setDraftShape(newShape);
      return;
    }

    if (toolMode === 'stamp') {
      e.preventDefault();
      e.stopPropagation();
      if (selectedObject) onSelectObject(null);
      activePointerIdRef.current = e.pointerId;
      attachWindowPointerTracking();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Yoksay
      }
      isPlacingStampRef.current = true;
      stampOriginRef.current = { pt, dragged: false };
      const stampOpt = STAMP_OPTIONS.find((s) => s.type === activeStampType);
      const sizePx = Math.max(20, activeStampSizeRatio * pageWidthPx);
      const halfW = sizePx / 2 / pageWidthPx;
      const halfH = sizePx / 2 / pageHeightPx;
      const clampedCx = Math.max(halfW, Math.min(1 - halfW, pt.x));
      const clampedCy = Math.max(halfH, Math.min(1 - halfH, pt.y));
      const newStamp: ShapeAnnotation = {
        id: createId('stp'),
        shapeType: activeStampType,
        x1: Math.max(0, clampedCx - halfW),
        y1: Math.max(0, clampedCy - halfH),
        x2: Math.min(1, clampedCx + halfW),
        y2: Math.min(1, clampedCy + halfH),
        color: activeColor,
        widthRatio: activePenWidthRatio,
        filled: stampOpt ? stampOpt.filled : false,
      };
      draftShapeRef.current = newStamp;
      setDraftShape(newStamp);
      return;
    }

    if (toolMode === 'eraser') {
      e.preventDefault();
      e.stopPropagation();
      if (selectedObject) onSelectObject(null);
      activePointerIdRef.current = e.pointerId;
      attachWindowPointerTracking();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Yoksay
      }
      isErasingRef.current = true;
      erasedInGestureRef.current = { texts: new Set(), strokes: new Set(), shapes: new Set() };
      eraseAtPoint(pt);
    }
  };

  const handleTextPointerDown = (e: React.PointerEvent<HTMLDivElement>, item: TextAnnotation) => {
    if (toolMode === 'eraser') {
      e.stopPropagation();
      e.preventDefault();
      onDeleteText(meta.pageNumber, item.id);
      return;
    }

    if (toolMode !== 'select') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    onSelectObject({ type: 'text', pageNumber: meta.pageNumber, id: item.id });

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Yoksay
    }

    setDraggingText({
      id: item.id,
      startPointerX: e.clientX,
      startPointerY: e.clientY,
      origX: item.x,
      origY: item.y,
      currX: item.x,
      currY: item.y,
      moved: false,
    });
  };

  const handleTextPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingText) return;
    const dxPx = e.clientX - draggingText.startPointerX;
    const dyPx = e.clientY - draggingText.startPointerY;
    if (!draggingText.moved && Math.hypot(dxPx, dyPx) < 3) return;

    const nextX = Math.max(0, Math.min(0.95, draggingText.origX + dxPx / pageWidthPx));
    const nextY = Math.max(0, Math.min(0.96, draggingText.origY + dyPx / pageHeightPx));

    setDraggingText((prev) =>
      prev ? { ...prev, currX: nextX, currY: nextY, moved: true } : null,
    );
  };

  const handleTextPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingText) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Yoksay
    }

    const finished = draggingText;
    setDraggingText(null);
    if (finished.moved) {
      onUpdateText(
        meta.pageNumber,
        finished.id,
        { x: finished.currX, y: finished.currY },
        true,
      );
    }
  };

  const handleTextDoubleClick = (e: React.MouseEvent, item: TextAnnotation) => {
    if (toolMode !== 'select') return;
    e.stopPropagation();
    setDraggingText(null);
    setEditingText({
      id: item.id,
      x: item.x,
      y: item.y,
      text: item.text,
      fontSizeRatio: item.fontSizeRatio,
      color: item.color,
      bold: item.bold,
    });
  };

  const overlayCursorClass =
    toolMode === 'pen' || toolMode === 'shape' || toolMode === 'stamp'
      ? 'cursor-crosshair'
      : toolMode === 'text'
        ? 'cursor-text'
        : toolMode === 'eraser'
          ? 'cursor-cell'
          : draggingShape
            ? 'cursor-grabbing'
            : 'cursor-default';

  const blockTouchScroll =
    toolMode === 'pen' ||
    toolMode === 'shape' ||
    toolMode === 'stamp' ||
    toolMode === 'eraser' ||
    Boolean(draggingShape);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el || !blockTouchScroll) return;

    // Yavaş yazımda tarayıcı/işletim sistemi uzun basma (sağ tık) ve kaydırma iptallerini (pointercancel) engelle
    const preventTouchDefault = (ev: TouchEvent) => {
      if (ev.cancelable) {
        ev.preventDefault();
      }
    };

    el.addEventListener('touchstart', preventTouchDefault, { passive: false });
    el.addEventListener('touchmove', preventTouchDefault, { passive: false });
    return () => {
      el.removeEventListener('touchstart', preventTouchDefault);
      el.removeEventListener('touchmove', preventTouchDefault);
    };
  }, [blockTouchScroll]);

  const renderSvgShape = (shape: ShapeAnnotation, isSelected: boolean, isDraft = false) => {
    const strokePx = Math.max(1.2, shape.widthRatio * pageWidthPx);
    const dx = draggingShape?.id === shape.id ? draggingShape.dx : 0;
    const dy = draggingShape?.id === shape.id ? draggingShape.dy : 0;
    const effectiveShape: ShapeAnnotation =
      dx !== 0 || dy !== 0
        ? {
            ...shape,
            x1: shape.x1 + dx,
            y1: shape.y1 + dy,
            x2: shape.x2 + dx,
            y2: shape.y2 + dy,
          }
        : shape;

    if (isStampShapeType(effectiveShape.shapeType)) {
      const geom = getStampGeometry(effectiveShape);
      const boxMinPx = Math.min(
        Math.abs(effectiveShape.x2 - effectiveShape.x1) * pageWidthPx,
        Math.abs(effectiveShape.y2 - effectiveShape.y1) * pageHeightPx,
      );
      const stampStrokePx = Math.max(strokePx * 1.35, boxMinPx * 0.14);
      const minX = Math.min(effectiveShape.x1, effectiveShape.x2) * pageWidthPx;
      const minY = Math.min(effectiveShape.y1, effectiveShape.y2) * pageHeightPx;
      const boxW = Math.abs(effectiveShape.x2 - effectiveShape.x1) * pageWidthPx;
      const boxH = Math.abs(effectiveShape.y2 - effectiveShape.y1) * pageHeightPx;

      return (
        <g key={shape.id} opacity={isDraft ? 0.85 : 1}>
          {isSelected && (
            <rect
              x={minX - 5}
              y={minY - 5}
              width={boxW + 10}
              height={boxH + 10}
              rx={8}
              fill="#3b82f6"
              fillOpacity={0.08}
              stroke="#3b82f6"
              strokeWidth={2}
              strokeDasharray="5 3"
            />
          )}

          {geom.polygon && geom.polygon.length >= 3 && (
            <polygon
              points={geom.polygon
                .map((pt) => `${(pt.x * pageWidthPx).toFixed(2)},${(pt.y * pageHeightPx).toFixed(2)}`)
                .join(' ')}
              fill={geom.fillOpacity > 0 ? effectiveShape.color : 'none'}
              fillOpacity={geom.fillOpacity}
              stroke={effectiveShape.color}
              strokeWidth={Math.max(1.5, boxMinPx * 0.065)}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {geom.polylines.map((linePts, idx) => (
            <polyline
              key={idx}
              points={linePts
                .map((pt) => `${(pt.x * pageWidthPx).toFixed(2)},${(pt.y * pageHeightPx).toFixed(2)}`)
                .join(' ')}
              fill="none"
              stroke={effectiveShape.color}
              strokeWidth={stampStrokePx}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {geom.dotPolygons.map((dotPts, idx) => (
            <polygon
              key={idx}
              points={dotPts
                .map((pt) => `${(pt.x * pageWidthPx).toFixed(2)},${(pt.y * pageHeightPx).toFixed(2)}`)
                .join(' ')}
              fill={effectiveShape.color}
            />
          ))}
        </g>
      );
    }

    if (effectiveShape.shapeType === 'line' || effectiveShape.shapeType === 'arrow') {
      const x1 = effectiveShape.x1 * pageWidthPx;
      const y1 = effectiveShape.y1 * pageHeightPx;
      const x2 = effectiveShape.x2 * pageWidthPx;
      const y2 = effectiveShape.y2 * pageHeightPx;
      const wings =
        effectiveShape.shapeType === 'arrow'
          ? getArrowHeadNormPoints(effectiveShape, pageWidthPx, pageHeightPx)
          : null;
      const wingPoints = wings
        ? `${(wings[0].x * pageWidthPx).toFixed(2)},${(wings[0].y * pageHeightPx).toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)} ${(wings[1].x * pageWidthPx).toFixed(2)},${(wings[1].y * pageHeightPx).toFixed(2)}`
        : '';

      return (
        <g key={shape.id} opacity={isDraft ? 0.85 : 1}>
          {isSelected && (
            <>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#3b82f6"
                strokeOpacity={0.35}
                strokeWidth={strokePx + 8}
                strokeLinecap="round"
              />
              {wingPoints && (
                <polyline
                  points={wingPoints}
                  fill="none"
                  stroke="#3b82f6"
                  strokeOpacity={0.35}
                  strokeWidth={strokePx + 8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </>
          )}
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={effectiveShape.color}
            strokeWidth={strokePx}
            strokeLinecap="round"
          />
          {wingPoints && (
            <polyline
              points={wingPoints}
              fill="none"
              stroke={effectiveShape.color}
              strokeWidth={strokePx}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      );
    }

    const poly = getClosedShapeNormPolygon(effectiveShape, 64);
    if (poly.length < 3) return null;
    const pointsAttr = poly
      .map((pt) => `${(pt.x * pageWidthPx).toFixed(2)},${(pt.y * pageHeightPx).toFixed(2)}`)
      .join(' ');
    const resolvedFill = resolveShapeFill(effectiveShape);

    return (
      <g key={shape.id} opacity={isDraft ? 0.85 : 1}>
        {isSelected && (
          <polygon
            points={pointsAttr}
            fill="none"
            stroke="#3b82f6"
            strokeOpacity={0.35}
            strokeWidth={strokePx + 8}
            strokeLinejoin="round"
          />
        )}
        <polygon
          points={pointsAttr}
          fill={resolvedFill.mode !== 'none' ? resolvedFill.fillColor : 'none'}
          fillOpacity={resolvedFill.opacity}
          stroke={effectiveShape.color}
          strokeWidth={strokePx}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
    );
  };

  const selectedStrokeId =
    selectedObject?.type === 'stroke' && selectedObject.pageNumber === meta.pageNumber
      ? selectedObject.id
      : null;

  const committedStrokesSvg = useMemo(
    () =>
      annotations.strokes.map((stroke) => {
        const pathD = buildSmoothSvgPath(stroke.points, pageWidthPx, pageHeightPx);
        const strokePx = Math.max(1, stroke.widthRatio * pageWidthPx);
        const isSelectedStroke = selectedStrokeId === stroke.id;

        return (
          <g key={stroke.id}>
            {isSelectedStroke && (
              <path
                d={pathD}
                fill="none"
                stroke="#3b82f6"
                strokeOpacity={0.35}
                strokeWidth={strokePx + 8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <path
              d={pathD}
              fill="none"
              stroke={stroke.color}
              strokeWidth={strokePx}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      }),
    [annotations.strokes, pageWidthPx, pageHeightPx, selectedStrokeId],
  );

  return (
    <div
      ref={wrapperRef}
      data-page-number={meta.pageNumber}
      className="relative bg-white shadow-md ring-1 ring-slate-300/80 select-none mx-auto"
      style={{
        width: `${pageWidthPx}px`,
        height: `${pageHeightPx}px`,
      }}
    >
      {!isRendered && (
        <div className="absolute inset-0 flex items-center justify-center bg-white text-slate-400 text-sm">
          Sayfa {meta.pageNumber} yükleniyor...
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="block w-full h-full pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      />

      <div
        ref={overlayRef}
        onPointerDown={handleOverlayPointerDown}
        onContextMenu={(e) => {
          if (blockTouchScroll) e.preventDefault();
        }}
        className={`absolute inset-0 ${overlayCursorClass}`}
        style={{
          touchAction: blockTouchScroll ? 'none' : 'auto',
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
        }}
      >
        <svg
          width={pageWidthPx}
          height={pageHeightPx}
          viewBox={`0 0 ${pageWidthPx} ${pageHeightPx}`}
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          style={{ touchAction: blockTouchScroll ? 'none' : 'auto' }}
        >
          {committedStrokesSvg}

          {(annotations.shapes || []).map((shape) => {
            const isSelectedShape =
              selectedObject?.type === 'shape' &&
              selectedObject.pageNumber === meta.pageNumber &&
              selectedObject.id === shape.id;
            return renderSvgShape(shape, isSelectedShape, false);
          })}

          <path
            ref={liveStrokePathRef}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            visibility="hidden"
          />

          {draftShape && renderSvgShape(draftShape, false, true)}
        </svg>

        {annotations.texts.map((item) => {
          if (editingText && editingText.id === item.id) return null;

          const isSelected =
            selectedObject?.type === 'text' &&
            selectedObject.pageNumber === meta.pageNumber &&
            selectedObject.id === item.id;
          const isBeingDragged = draggingText?.id === item.id;
          const displayX = isBeingDragged ? draggingText.currX : item.x;
          const displayY = isBeingDragged ? draggingText.currY : item.y;
          const fontSizePx = item.fontSizeRatio * pageHeightPx;

          return (
            <div
              key={item.id}
              onPointerDown={(e) => handleTextPointerDown(e, item)}
              onPointerMove={handleTextPointerMove}
              onPointerUp={handleTextPointerUp}
              onDoubleClick={(e) => handleTextDoubleClick(e, item)}
              title={
                toolMode === 'select'
                  ? 'Taşımak için sürükle, düzenlemek için çift tıkla, silmek için Delete'
                  : undefined
              }
              className={`pdf-text-overlay absolute whitespace-pre bg-transparent ${
                toolMode === 'select'
                  ? 'cursor-move pointer-events-auto'
                  : toolMode === 'eraser'
                    ? 'cursor-cell pointer-events-auto'
                    : 'pointer-events-none'
              } ${
                isSelected
                  ? 'ring-2 ring-blue-500/80 ring-offset-2 ring-offset-transparent rounded-sm'
                  : ''
              }`}
              style={{
                left: `${displayX * 100}%`,
                top: `${displayY * 100}%`,
                fontSize: `${fontSizePx}px`,
                lineHeight: 1.25,
                color: item.color,
                fontWeight: item.bold ? 700 : 400,
                touchAction: toolMode === 'select' ? 'none' : 'auto',
              }}
            >
              {item.text}

              {isSelected && toolMode === 'select' && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteText(meta.pageNumber, item.id);
                    onSelectObject(null);
                  }}
                  title="Metni sil (Delete)"
                  className="absolute -top-7 -right-7 w-7 h-7 rounded-full bg-rose-600 text-white shadow-md flex items-center justify-center text-xs font-bold hover:bg-rose-700 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}

        {selectedObject?.type === 'stroke' &&
          selectedObject.pageNumber === meta.pageNumber &&
          toolMode === 'select' &&
          (() => {
            const st = annotations.strokes.find((s) => s.id === selectedObject.id);
            if (!st || st.points.length === 0) return null;
            const anchor = st.points[0];
            return (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteStroke(meta.pageNumber, st.id);
                  onSelectObject(null);
                }}
                title="Seçili çizimi sil (Delete)"
                className="absolute z-20 -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-full bg-rose-600 text-white text-xs font-semibold shadow-md hover:bg-rose-700 cursor-pointer"
                style={{
                  left: `${anchor.x * 100}%`,
                  top: `${Math.max(0.03, anchor.y) * 100}%`,
                }}
              >
                Çizimi Sil ✕
              </button>
            );
          })()}

        {selectedObject?.type === 'shape' &&
          selectedObject.pageNumber === meta.pageNumber &&
          toolMode === 'select' &&
          (() => {
            const sh = (annotations.shapes || []).find((s) => s.id === selectedObject.id);
            if (!sh) return null;
            const dx = draggingShape?.id === sh.id ? draggingShape.dx : 0;
            const dy = draggingShape?.id === sh.id ? draggingShape.dy : 0;
            const anchorX = (sh.x1 + sh.x2) / 2 + dx;
            const anchorY = Math.min(sh.y1, sh.y2) + dy;
            return (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteShape(meta.pageNumber, sh.id);
                  onSelectObject(null);
                }}
                title="Seçili şekli sil (Delete)"
                className="absolute z-20 -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-full bg-rose-600 text-white text-xs font-semibold shadow-md hover:bg-rose-700 cursor-pointer"
                style={{
                  left: `${Math.max(0.06, Math.min(0.94, anchorX)) * 100}%`,
                  top: `${Math.max(0.04, anchorY - 0.01) * 100}%`,
                }}
              >
                {isStampShapeType(sh.shapeType) ? 'Sembolü Sil ✕' : 'Şekli Sil ✕'}
              </button>
            );
          })()}

        {editingText && (
          <textarea
            ref={textareaRef}
            value={editingText.text}
            rows={1}
            spellCheck={false}
            placeholder="Yazın..."
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => {
              const val = e.target.value;
              setEditingText((prev) => (prev ? { ...prev, text: val } : null));
              e.target.style.height = 'auto';
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                commitEditingText();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setEditingText(null);
              }
            }}
            onBlur={commitEditingText}
            className="pdf-text-overlay absolute bg-transparent border border-dashed border-blue-500 rounded-sm outline-none resize-none overflow-hidden px-0.5 py-0 m-0 min-w-[70px] z-30"
            style={{
              left: `${editingText.x * 100}%`,
              top: `${editingText.y * 100}%`,
              fontSize: `${editingText.fontSizeRatio * pageHeightPx}px`,
              lineHeight: 1.25,
              color: editingText.color,
              fontWeight: editingText.bold ? 700 : 400,
              maxWidth: `${Math.max(120, (1 - editingText.x) * pageWidthPx - 8)}px`,
            }}
          />
        )}
      </div>

      <div className="absolute bottom-1.5 right-2 pointer-events-none px-1.5 py-0.5 rounded bg-slate-900/55 text-white text-[11px] font-medium">
        {meta.pageNumber}
      </div>
    </div>
  );
};

export const PdfPageItem = React.memo(PdfPageItemInner);
