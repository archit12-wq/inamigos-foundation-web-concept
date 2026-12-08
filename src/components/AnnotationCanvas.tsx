import React, { useRef, useState } from 'react';
import {
  Crosshair,
  Download,
  Eye,
  EyeOff,
  MousePointer,
  Plus,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Annotation, AuditPage, NormalizedBox, Severity } from '../types/audit';
import { normalizeDragBox } from '../utils/auditLogic';

interface AnnotationCanvasProps {
  page: AuditPage;
  annotations: Annotation[];
  selectedAnnotationId: string | null;
  onSelectAnnotation: (id: string | null) => void;
  onCreateBox: (box: NormalizedBox) => void;
  onDownloadPng: () => void;
}

const SEVERITY_BOX_CLASSES: Record<
  Severity,
  { border: string; bg: string; badge: string; ring: string }
> = {
  High: {
    border: 'border-red-600',
    bg: 'bg-red-600/12 hover:bg-red-600/20',
    badge: 'bg-red-600 text-white',
    ring: 'ring-2 ring-red-600/40',
  },
  Medium: {
    border: 'border-amber-600',
    bg: 'bg-amber-500/14 hover:bg-amber-500/22',
    badge: 'bg-amber-600 text-white',
    ring: 'ring-2 ring-amber-600/40',
  },
  Low: {
    border: 'border-sky-600',
    bg: 'bg-sky-600/12 hover:bg-sky-600/20',
    badge: 'bg-sky-700 text-white',
    ring: 'ring-2 ring-sky-600/40',
  },
};

export const AnnotationCanvas: React.FC<AnnotationCanvasProps> = ({
  page,
  annotations,
  selectedAnnotationId,
  onSelectAnnotation,
  onCreateBox,
  onDownloadPng,
}) => {
  const [tool, setTool] = useState<'select' | 'draw'>('select');
  const [showMarkers, setShowMarkers] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [imageError, setImageError] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);

  const getRelativePercent = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tool !== 'draw') return;
    if (e.button !== 0) return;
    e.preventDefault();
    const pos = getRelativePercent(e.clientX, e.clientY);
    setDragOrigin(pos);
    setDragCurrent(pos);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin) return;
    const pos = getRelativePercent(e.clientX, e.clientY);
    setDragCurrent(pos);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin || !dragCurrent) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const box = normalizeDragBox(
      dragOrigin.x,
      dragOrigin.y,
      dragCurrent.x,
      dragCurrent.y,
      6
    );
    setDragOrigin(null);
    setDragCurrent(null);
    setTool('select');
    onCreateBox(box);
  };

  const handleQuickAdd = () => {
    const offset = (annotations.length * 7) % 42;
    onCreateBox({
      x: 18 + offset,
      y: 20 + ((annotations.length * 9) % 40),
      w: 22,
      h: 14,
    });
  };

  const draftBox =
    dragOrigin && dragCurrent
      ? normalizeDragBox(dragOrigin.x, dragOrigin.y, dragCurrent.x, dragCurrent.y, 2)
      : null;

  return (
    <section
      aria-label="Interactive screenshot annotation canvas"
      className="flex-1 min-w-0 flex flex-col bg-[#F1F5F9]"
    >
      {/* Contextual Studio Toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-sm sm:text-base font-semibold text-slate-900 truncate">
            {page.name}
          </h1>
          <p className="text-xs text-slate-500 font-mono truncate">
            {page.url} · {page.viewport}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Select / Draw tool control */}
          <div
            role="group"
            aria-label="Annotation cursor mode"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200"
          >
            <button
              type="button"
              onClick={() => setTool('select')}
              aria-pressed={tool === 'select'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tool === 'select'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MousePointer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Select</span>
            </button>
            <button
              type="button"
              onClick={() => setTool('draw')}
              aria-pressed={tool === 'draw'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tool === 'draw'
                  ? 'bg-[#1B4D3E] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Draw Highlight</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Marker</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMarkers((v) => !v)}
            aria-pressed={showMarkers}
            aria-label={showMarkers ? 'Hide annotation overlays' : 'Show annotation overlays'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {showMarkers ? (
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{showMarkers ? 'Markers On' : 'Markers Off'}</span>
          </button>

          {/* Zoom Controls */}
          <div className="hidden xl:inline-flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(75, z - 15))}
              aria-label="Zoom out screenshot"
              className="p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              disabled={zoom <= 75}
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="px-2 text-xs font-mono tabular-nums text-slate-600 border-x border-slate-200">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(145, z + 15))}
              aria-label="Zoom in screenshot"
              className="p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              disabled={zoom >= 145}
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onDownloadPng}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1B4D3E] bg-white hover:bg-[#1B4D3E]/6 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save PNG</span>
          </button>
        </div>
      </div>

      {/* Draw mode contextual instruction */}
      {tool === 'draw' && (
        <div className="bg-[#1B4D3E] text-white text-xs px-4 py-2 flex items-center justify-between">
          <span>
            Click and drag anywhere on the screenshot below to highlight an area for improvement.
          </span>
          <button
            type="button"
            onClick={() => setTool('select')}
            className="underline font-medium hover:text-white/90 ml-4 shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Canvas Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-start justify-center">
        <div
          style={{ width: `${zoom}%`, maxWidth: zoom === 100 ? '1040px' : 'none' }}
          className="transition-[width] duration-150"
        >
          <div
            ref={stageRef}
            data-testid="annotation-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`relative w-full bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm select-none ${
              tool === 'draw' ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            {imageError ? (
              <div className="aspect-[16/10] flex flex-col items-center justify-center p-8 text-center bg-slate-100 text-slate-600">
                <p className="font-display font-semibold text-slate-800">{page.name}</p>
                <p className="text-xs mt-1">Screenshot preview unavailable. Upload a replacement image from the left sidebar.</p>
              </div>
            ) : (
              <img
                src={page.imageSrc}
                alt={`Captured screenshot of ${page.name}`}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImageError(true)}
                onLoad={() => setImageError(false)}
                className="block w-full h-auto"
              />
            )}

            {/* Existing Highlight Boxes */}
            {showMarkers &&
              annotations.map((ann, idx) => {
                const styles = SEVERITY_BOX_CLASSES[ann.severity];
                const isSelected = ann.id === selectedAnnotationId;
                const area = ann.box.w * ann.box.h;
                const baseZ = area > 2000 ? 5 : area > 800 ? 10 : 15;
                return (
                  <button
                    key={ann.id}
                    type="button"
                    aria-label={`Highlight ${idx + 1}: ${ann.title} (${ann.severity} priority)`}
                    onClick={(e) => {
                      if (tool === 'draw') return;
                      e.stopPropagation();
                      onSelectAnnotation(ann.id);
                    }}
                    style={{
                      left: `${ann.box.x}%`,
                      top: `${ann.box.y}%`,
                      width: `${ann.box.w}%`,
                      height: `${ann.box.h}%`,
                      zIndex: isSelected ? 25 : baseZ,
                    }}
                    className={`absolute border-2 rounded-xs transition-all duration-150 focus-visible:outline-none ${
                      styles.border
                    } ${styles.bg} ${
                      isSelected ? styles.ring : ''
                    }`}
                  >
                    <span
                      className={`absolute -top-3.5 -left-3.5 w-7 h-7 rounded-full text-xs font-display font-bold flex items-center justify-center shadow-sm border-2 border-white tabular-nums ${
                        styles.badge
                      } ${isSelected ? 'scale-110' : ''}`}
                    >
                      {idx + 1}
                    </span>
                  </button>
                );
              })}

            {/* Live Drag Preview Box */}
            {draftBox && (
              <div
                aria-hidden="true"
                style={{
                  left: `${draftBox.x}%`,
                  top: `${draftBox.y}%`,
                  width: `${draftBox.w}%`,
                  height: `${draftBox.h}%`,
                }}
                className="absolute z-30 border-2 border-dashed border-[#1B4D3E] bg-[#1B4D3E]/15 pointer-events-none"
              />
            )}
          </div>

          {/* Quiet Legend Strip below Canvas */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-red-600 inline-block" aria-hidden="true" />
                High Priority
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-600 inline-block" aria-hidden="true" />
                Medium Priority
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-700 inline-block" aria-hidden="true" />
                Low Priority
              </span>
            </div>
            <span className="tabular-nums">
              {annotations.length} {annotations.length === 1 ? 'area' : 'areas'} marked on this view
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
