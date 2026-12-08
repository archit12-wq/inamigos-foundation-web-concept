import React from 'react';
import { Download, Printer } from 'lucide-react';
import type { AuditProject, Severity } from '../types/audit';
import { computeAuditSummary, getPageAnnotationNumbers } from '../utils/auditLogic';

interface ReportViewProps {
  project: AuditProject;
  onUpdateProjectMeta: (patch: Partial<AuditProject>) => void;
  onExportWord: () => void;
  isExporting: boolean;
}

const BOX_STYLES: Record<Severity, { border: string; bg: string; badge: string }> = {
  High: {
    border: 'border-red-600',
    bg: 'bg-red-600/12',
    badge: 'bg-red-600 text-white',
  },
  Medium: {
    border: 'border-amber-600',
    bg: 'bg-amber-500/14',
    badge: 'bg-amber-600 text-white',
  },
  Low: {
    border: 'border-sky-600',
    bg: 'bg-sky-600/12',
    badge: 'bg-sky-700 text-white',
  },
};

export const ReportView: React.FC<ReportViewProps> = ({
  project,
  onUpdateProjectMeta,
  onExportWord,
  isExporting,
}) => {
  const summary = computeAuditSummary(project.pages, project.annotations);

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Action & Metadata Controls (hidden when printing to PDF) */}
      <div className="no-print bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Compile Final Audit Report
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Customize your author details below, then export directly as a Word (.doc) document or Print to PDF for Google Drive submission.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onExportWord}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{isExporting ? 'Compiling Word...' : 'Download Word (.doc)'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="meta-report-title"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Report Title
            </label>
            <input
              id="meta-report-title"
              type="text"
              value={project.reportTitle}
              onChange={(e) => onUpdateProjectMeta({ reportTitle: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <div>
            <label
              htmlFor="meta-analyst-name"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Your Full Name
            </label>
            <input
              id="meta-analyst-name"
              type="text"
              value={project.analystName}
              onChange={(e) => onUpdateProjectMeta({ analystName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <div>
            <label
              htmlFor="meta-analyst-role"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Role / Task Label
            </label>
            <input
              id="meta-analyst-role"
              type="text"
              value={project.analystRole}
              onChange={(e) => onUpdateProjectMeta({ analystRole: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <div>
            <label
              htmlFor="meta-website-url"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Audited Website URL
            </label>
            <input
              id="meta-website-url"
              type="text"
              value={project.websiteUrl}
              onChange={(e) => onUpdateProjectMeta({ websiteUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="meta-exec-summary"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Executive Summary
            </label>
            <textarea
              id="meta-exec-summary"
              rows={3}
              value={project.executiveSummary}
              onChange={(e) =>
                onUpdateProjectMeta({ executiveSummary: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <article
        aria-label="Compiled website improvement analysis document"
        className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10 space-y-10 print:border-0 print:p-0"
      >
        {/* Document Header */}
        <header className="border-b-2 border-[#1B4D3E] pb-6 space-y-3">
          <p className="text-xs font-semibold text-[#1B4D3E] tracking-wide">
            Task 2 · Website Improvement Analysis Deliverable
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            {project.reportTitle}
          </h2>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600 pt-1">
            <span>
              <strong className="text-slate-900">Organization:</strong>{' '}
              {project.organizationName}
            </span>
            <span>
              <strong className="text-slate-900">Website:</strong>{' '}
              <span className="font-mono">{project.websiteUrl}</span>
            </span>
            <span>
              <strong className="text-slate-900">Prepared by:</strong>{' '}
              {project.analystName} ({project.analystRole})
            </span>
            <span>
              <strong className="text-slate-900">Deadline:</strong> 9 December, 7:00 PM
            </span>
          </div>
        </header>

        {/* Executive Summary & Distribution */}
        <section className="space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Executive Summary
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
            {project.executiveSummary}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50/70">
            <div className="p-3.5">
              <p className="text-xs text-slate-500">Pages Reviewed</p>
              <p className="font-display text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {summary.totalPages}
              </p>
            </div>
            <div className="p-3.5">
              <p className="text-xs text-slate-500">Total Findings</p>
              <p className="font-display text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {summary.totalFindings}
              </p>
            </div>
            <div className="p-3.5">
              <p className="text-xs text-slate-500">High Priority</p>
              <p className="font-display text-xl font-bold text-red-700 tabular-nums mt-0.5">
                {summary.bySeverity.High}
              </p>
            </div>
            <div className="p-3.5">
              <p className="text-xs text-slate-500">Medium Priority</p>
              <p className="font-display text-xl font-bold text-amber-700 tabular-nums mt-0.5">
                {summary.bySeverity.Medium}
              </p>
            </div>
            <div className="p-3.5 col-span-2 sm:col-span-1">
              <p className="text-xs text-slate-500">Low Priority</p>
              <p className="font-display text-xl font-bold text-sky-700 tabular-nums mt-0.5">
                {summary.bySeverity.Low}
              </p>
            </div>
          </div>
        </section>

        {/* Annotated Page-by-Page Breakdown */}
        {project.pages.map((page, pageIdx) => {
          const pageAnns = project.annotations.filter((a) => a.pageId === page.id);
          const numbers = getPageAnnotationNumbers(project.annotations, page.id);

          return (
            <section
              key={page.id}
              className={`space-y-5 pt-6 border-t border-slate-200 ${
                pageIdx > 0 ? 'print-break-before' : ''
              }`}
            >
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {pageIdx + 1}. {page.name}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  {page.url} · {page.viewport} · Captured {page.capturedAt}
                </p>
                {page.notes && (
                  <p className="text-sm text-slate-600 mt-2">{page.notes}</p>
                )}
              </div>

              {/* Annotated Screenshot Figure */}
              <figure className="print-break-inside-avoid">
                <div className="relative w-full border border-slate-300 rounded-md overflow-hidden bg-slate-100">
                  <img
                    src={page.imageSrc}
                    alt={`Annotated screenshot for ${page.name}`}
                    referrerPolicy="no-referrer"
                    className="block w-full h-auto"
                  />
                  {pageAnns.map((ann) => {
                    const num = numbers.get(ann.id) ?? 1;
                    const styles = BOX_STYLES[ann.severity];
                    return (
                      <div
                        key={ann.id}
                        style={{
                          left: `${ann.box.x}%`,
                          top: `${ann.box.y}%`,
                          width: `${ann.box.w}%`,
                          height: `${ann.box.h}%`,
                        }}
                        className={`absolute border-2 ${styles.border} ${styles.bg}`}
                      >
                        <span
                          className={`absolute -top-3 -left-3 w-6 h-6 rounded-full text-[11px] font-display font-bold flex items-center justify-center border-2 border-white tabular-nums ${styles.badge}`}
                        >
                          {num}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <figcaption className="text-xs text-slate-500 mt-2 tabular-nums">
                  Figure {pageIdx + 1}: Annotated capture of {page.name} highlighting{' '}
                  {pageAnns.length} improvement {pageAnns.length === 1 ? 'area' : 'areas'}.
                </figcaption>
              </figure>

              {/* Findings Table for this Page */}
              {pageAnns.length > 0 && (
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                        <th className="py-2.5 px-3 w-12">Pin</th>
                        <th className="py-2.5 px-3 w-44">Area &amp; Priority</th>
                        <th className="py-2.5 px-3">Current Observation</th>
                        <th className="py-2.5 px-3">Recommended Improvement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {pageAnns.map((ann) => {
                        const num = numbers.get(ann.id) ?? 1;
                        return (
                          <tr
                            key={ann.id}
                            className="print-break-inside-avoid align-top"
                          >
                            <td className="py-3 px-3 font-mono font-semibold text-slate-900 tabular-nums">
                              #{num}
                            </td>
                            <td className="py-3 px-3">
                              <p className="font-semibold text-slate-900">
                                {ann.title}
                              </p>
                              <p className="text-slate-500 mt-0.5">
                                {ann.severity} · {ann.category}
                              </p>
                            </td>
                            <td className="py-3 px-3 text-slate-600 leading-relaxed">
                              {ann.issue}
                            </td>
                            <td className="py-3 px-3 text-slate-800 leading-relaxed">
                              <p>{ann.recommendation}</p>
                              {ann.impact && (
                                <p className="text-[#1B4D3E] mt-1 font-medium">
                                  Expected impact: {ann.impact}
                                </p>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </article>
    </main>
  );
};
