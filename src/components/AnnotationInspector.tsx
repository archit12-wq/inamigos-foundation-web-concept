import React, { useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import type { Annotation, AuditCategory, Severity } from '../types/audit';
import { AUDIT_CATEGORIES, SEVERITY_LEVELS } from '../utils/auditLogic';

interface AnnotationInspectorProps {
  pageName: string;
  annotations: Annotation[];
  selectedAnnotationId: string | null;
  onSelectAnnotation: (id: string | null) => void;
  onUpdateAnnotation: (id: string, patch: Partial<Annotation>) => void;
  onDeleteAnnotation: (id: string) => void;
  onQuickAdd: () => void;
}

const SEVERITY_TEXT_CLASS: Record<Severity, string> = {
  High: 'text-red-700 font-semibold',
  Medium: 'text-amber-700 font-semibold',
  Low: 'text-sky-700 font-semibold',
};

export const AnnotationInspector: React.FC<AnnotationInspectorProps> = ({
  pageName,
  annotations,
  selectedAnnotationId,
  onSelectAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onQuickAdd,
}) => {
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const selectedIndex = annotations.findIndex((a) => a.id === selectedAnnotationId);
  const selected = selectedIndex >= 0 ? annotations[selectedIndex] : null;

  if (selected) {
    return (
      <aside
        aria-label="Annotation detail editor"
        className="w-full lg:w-88 xl:w-96 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col"
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setValidationMsg(null);
              onSelectAnnotation(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Findings ({annotations.length})</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteAnnotation(selected.id)}
            aria-label={`Delete finding ${selected.title}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              Marker #{selectedIndex + 1}
            </span>
            <span>{pageName}</span>
          </div>

          {validationMsg && (
            <div
              role="alert"
              className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md"
            >
              {validationMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="ann-title"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Improvement Headline
            </label>
            <input
              id="ann-title"
              type="text"
              value={selected.title}
              onChange={(e) => {
                const value = e.target.value;
                setValidationMsg(value.trim() ? null : 'Headline cannot be empty.');
                onUpdateAnnotation(selected.id, { title: value });
              }}
              placeholder="Summarize the issue clearly"
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ann-category"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Category
              </label>
              <select
                id="ann-category"
                value={selected.category}
                onChange={(e) =>
                  onUpdateAnnotation(selected.id, {
                    category: e.target.value as AuditCategory,
                  })
                }
                className="w-full px-2.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              >
                {AUDIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ann-severity"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Priority
              </label>
              <select
                id="ann-severity"
                value={selected.severity}
                onChange={(e) =>
                  onUpdateAnnotation(selected.id, {
                    severity: e.target.value as Severity,
                  })
                }
                className="w-full px-2.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              >
                {SEVERITY_LEVELS.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="ann-issue"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Current Observation
            </label>
            <textarea
              id="ann-issue"
              rows={4}
              value={selected.issue}
              onChange={(e) =>
                onUpdateAnnotation(selected.id, { issue: e.target.value })
              }
              placeholder="What UX, layout, or content friction did you observe?"
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>

          <div>
            <label
              htmlFor="ann-recommendation"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Recommended Improvement
            </label>
            <textarea
              id="ann-recommendation"
              rows={4}
              value={selected.recommendation}
              onChange={(e) =>
                onUpdateAnnotation(selected.id, { recommendation: e.target.value })
              }
              placeholder="Specify the concrete design or copy improvement."
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>

          <div>
            <label
              htmlFor="ann-impact"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Expected User Impact
            </label>
            <input
              id="ann-impact"
              type="text"
              value={selected.impact}
              onChange={(e) =>
                onUpdateAnnotation(selected.id, { impact: e.target.value })
              }
              placeholder="e.g., Improves donor trust and form completion"
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>

          {/* Highlight Box Coordinates */}
          <div className="pt-3 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-700 mb-2">
              Highlight Box Position (%)
            </p>
            <div className="grid grid-cols-4 gap-2">
              {(['x', 'y', 'w', 'h'] as const).map((axis) => (
                <div key={axis}>
                  <label
                    htmlFor={`box-${axis}`}
                    className="block text-[11px] font-mono text-slate-500 uppercase mb-0.5"
                  >
                    {axis}
                  </label>
                  <input
                    id={`box-${axis}`}
                    type="number"
                    min={axis === 'w' || axis === 'h' ? 3 : 0}
                    max={100}
                    step={1}
                    value={Math.round(selected.box[axis])}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isNaN(val)) return;
                      const clamped = Math.max(
                        axis === 'w' || axis === 'h' ? 3 : 0,
                        Math.min(100, val)
                      );
                      onUpdateAnnotation(selected.id, {
                        box: { ...selected.box, [axis]: clamped },
                      });
                    }}
                    className="w-full px-2 py-1 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Findings list for current screenshot"
      className="w-full lg:w-88 xl:w-96 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col"
    >
      <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Marked Improvements
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click a marker or item to edit notes
          </p>
        </div>

        <button
          type="button"
          onClick={onQuickAdd}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B4D3E] bg-[#1B4D3E]/8 hover:bg-[#1B4D3E]/14 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Note</span>
        </button>
      </div>

      {annotations.length === 0 ? (
        <div className="p-6 text-center flex-1 flex flex-col items-center justify-center">
          <p className="font-display text-sm font-semibold text-slate-900">
            No highlights on this screenshot yet
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Choose Draw Highlight above the screenshot or click New Note to mark your first UX observation.
          </p>
          <button
            type="button"
            onClick={onQuickAdd}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add First Marker</span>
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-y-auto flex-1">
          {annotations.map((ann, idx) => (
            <li key={ann.id}>
              <button
                type="button"
                onClick={() => onSelectAnnotation(ann.id)}
                className="w-full text-left p-4 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B4D3E]"
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                      {ann.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      <span className={SEVERITY_TEXT_CLASS[ann.severity]}>
                        {ann.severity} Priority
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{ann.category}</span>
                    </p>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {ann.recommendation}
                    </p>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
};
