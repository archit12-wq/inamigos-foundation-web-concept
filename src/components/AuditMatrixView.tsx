import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import type { Annotation, AuditCategory, AuditPage, Severity } from '../types/audit';
import {
  AUDIT_CATEGORIES,
  computeAuditSummary,
  filterAnnotations,
  getPageAnnotationNumbers,
  SEVERITY_LEVELS,
} from '../utils/auditLogic';

interface AuditMatrixViewProps {
  pages: AuditPage[];
  annotations: Annotation[];
  onInspectFinding: (pageId: string, annotationId: string) => void;
}

const SEVERITY_TEXT_CLASS: Record<Severity, string> = {
  High: 'text-red-700 font-semibold',
  Medium: 'text-amber-700 font-semibold',
  Low: 'text-sky-700 font-semibold',
};

export const AuditMatrixView: React.FC<AuditMatrixViewProps> = ({
  pages,
  annotations,
  onInspectFinding,
}) => {
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState<Severity | 'All'>('All');
  const [category, setCategory] = useState<AuditCategory | 'All'>('All');
  const [pageId, setPageId] = useState<string | 'All'>('All');

  const summary = useMemo(
    () => computeAuditSummary(pages, annotations),
    [pages, annotations]
  );

  const pageMap = useMemo(() => {
    const map = new Map<string, AuditPage>();
    for (const p of pages) map.set(p.id, p);
    return map;
  }, [pages]);

  const pinLookup = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of pages) {
      const pageNums = getPageAnnotationNumbers(annotations, p.id);
      pageNums.forEach((num, annId) => map.set(annId, num));
    }
    return map;
  }, [pages, annotations]);

  const filtered = useMemo(
    () => filterAnnotations(annotations, { search, severity, category, pageId }),
    [annotations, search, severity, category, pageId]
  );

  const hasActiveFilters =
    search.trim().length > 0 ||
    severity !== 'All' ||
    category !== 'All' ||
    pageId !== 'All';

  const resetFilters = () => {
    setSearch('');
    setSeverity('All');
    setCategory('All');
    setPageId('All');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Audit Findings Matrix
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured review of every documented improvement across {summary.totalPages} captured sections of inamigosfoundation.org.in.
          </p>
        </div>
      </div>

      {/* Summary Strip — flat hairline divided row, no nested card sandwiches */}
      <div className="grid grid-cols-2 sm:grid-cols-5 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4">
          <p className="text-xs text-slate-500">Total Findings</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {summary.totalFindings}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">High Priority</p>
          <p className="font-display text-2xl font-bold text-red-700 tabular-nums mt-1">
            {summary.bySeverity.High}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Medium Priority</p>
          <p className="font-display text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {summary.bySeverity.Medium}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Low Priority</p>
          <p className="font-display text-2xl font-bold text-sky-700 tabular-nums mt-1">
            {summary.bySeverity.Low}
          </p>
        </div>
        <div className="p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500">Pages Audited</p>
          <p className="font-display text-2xl font-bold text-[#1B4D3E] tabular-nums mt-1">
            {summary.totalPages}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search findings by keyword"
            placeholder="Search by issue, recommendation, or keyword (e.g., 80G, logo, LinkedIn)..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Severity Filter */}
          <div
            role="group"
            aria-label="Filter by priority severity"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200"
          >
            {(['All', ...SEVERITY_LEVELS] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSeverity(level)}
                aria-pressed={severity === level}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  severity === level
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {level}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value as AuditCategory | 'All')}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          >
            <option value="All">All Categories</option>
            {AUDIT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat} ({summary.byCategory[cat]})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by screenshot page"
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          >
            <option value="All">All Pages</option>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">
          Showing {filtered.length} of {annotations.length} findings
        </span>
      </div>

      {/* Findings Table */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No matching audit findings
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Adjust your search query or clear the active priority and category filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-lg"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-16">Pin</th>
                  <th className="py-3 px-4 min-w-[220px]">Finding &amp; Metadata</th>
                  <th className="py-3 px-4 min-w-[240px]">Current Observation</th>
                  <th className="py-3 px-4 min-w-[240px]">Recommended Improvement</th>
                  <th className="py-3 px-4 w-28 text-right">Canvas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((ann) => {
                  const page = pageMap.get(ann.pageId);
                  const pinNum = pinLookup.get(ann.id) ?? 1;
                  return (
                    <tr
                      key={ann.id}
                      className="hover:bg-slate-50/80 transition-colors align-top"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                        #{pinNum}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900 leading-snug">
                          {ann.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          <span className={SEVERITY_TEXT_CLASS[ann.severity]}>
                            {ann.severity}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{ann.category}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{page?.name ?? 'Page'}</span>
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 leading-relaxed">
                        {ann.issue}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-800 leading-relaxed">
                        <p>{ann.recommendation}</p>
                        {ann.impact && (
                          <p className="text-[#1B4D3E] mt-1 font-medium">
                            Impact: {ann.impact}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onInspectFinding(ann.pageId, ann.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B4D3E] hover:bg-[#1B4D3E]/8 rounded-md transition-colors whitespace-nowrap"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};
