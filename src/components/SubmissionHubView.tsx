import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, FolderArchive, RefreshCw, RotateCcw } from 'lucide-react';
import type { AuditProject } from '../types/audit';
import {
  buildLinkedinSummaryPost,
  computeAuditSummary,
  computeChecklistProgress,
  formatDeadlineCountdown,
} from '../utils/auditLogic';

interface SubmissionHubViewProps {
  project: AuditProject;
  onToggleChecklist: (id: string) => void;
  onUpdateLinkedinDraft: (text: string) => void;
  onExportWord: () => void;
  onResetWorkspace: () => void;
  isExporting: boolean;
}

export const SubmissionHubView: React.FC<SubmissionHubViewProps> = ({
  project,
  onToggleChecklist,
  onUpdateLinkedinDraft,
  onExportWord,
  onResetWorkspace,
  isExporting,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const progress = computeChecklistProgress(project.checklist);
  const deadline = formatDeadlineCountdown(project.deadlineIso, nowMs);
  const summary = computeAuditSummary(project.pages, project.annotations);

  const handleCopyPost = async () => {
    try {
      await navigator.clipboard.writeText(project.linkedinDraft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback selection copy for restricted iframe clipboard permissions
      const el = document.getElementById('linkedin-post-textarea') as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    }
  };

  const handleRegeneratePost = () => {
    const highHighlights = project.annotations
      .filter((a) => a.severity === 'High')
      .map((a) => a.title);
    const fallbackHighlights = project.annotations.map((a) => a.title);

    const freshPost = buildLinkedinSummaryPost({
      organizationName: project.organizationName,
      websiteUrl: project.websiteUrl,
      totalPages: summary.totalPages,
      totalFindings: summary.totalFindings,
      highPriorityCount: summary.bySeverity.High,
      topHighlights:
        highHighlights.length >= 2 ? highHighlights : fallbackHighlights,
    });
    onUpdateLinkedinDraft(freshPost);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Deadline Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Task 2 Submission Hub
          </h1>
          <p className="text-sm text-slate-600">
            Track every deliverable required for InAmigos Foundation before uploading to Drive and posting on LinkedIn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Submission Deadline</p>
            <p className="font-display text-base font-bold text-slate-900 mt-0.5">
              9 December, 7:00 PM
            </p>
            <p
              className={`text-xs font-mono tabular-nums mt-0.5 ${
                deadline.isPast ? 'text-red-700' : 'text-[#1B4D3E]'
              }`}
            >
              {deadline.label}
            </p>
          </div>

          <div className="h-10 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div>
            <p className="text-xs text-slate-500">Checklist Progress</p>
            <p className="font-display text-base font-bold text-slate-900 tabular-nums mt-0.5">
              {progress.completed} / {progress.total} completed ({progress.percent}%)
            </p>
            <div className="w-36 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1.5">
              <div
                style={{ width: `${progress.percent}%` }}
                className="h-full bg-[#1B4D3E] transition-all duration-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: Checklist Left, LinkedIn Composer + Drive Guide Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 6-Step Assignment Checklist */}
        <section
          aria-label="Task 2 submission checklist"
          className="lg:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden"
        >
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Required Steps
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Check off each requirement as you finish it.
              </p>
            </div>
            <button
              type="button"
              onClick={onExportWord}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1B4D3E] bg-[#1B4D3E]/8 hover:bg-[#1B4D3E]/14 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export .doc</span>
            </button>
          </div>

          <ul className="divide-y divide-slate-200">
            {project.checklist.map((item, idx) => (
              <li key={item.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => onToggleChecklist(item.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1B4D3E] focus:ring-[#1B4D3E]"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        item.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900'
                      }`}
                    >
                      {idx + 1}. {item.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </label>
              </li>
            ))}
          </ul>
        </section>

        {/* Right: LinkedIn Post Builder + Drive Folder Guide */}
        <div className="lg:col-span-6 space-y-6">
          <section
            aria-label="LinkedIn post composer"
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  LinkedIn Post Composer
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Includes the required @InAmigos Foundation tag. Attach 1–2 annotated PNGs when posting, then screenshot your live post for Drive.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRegeneratePost}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sync Findings</span>
              </button>
            </div>

            <div>
              <label
                htmlFor="linkedin-post-textarea"
                className="sr-only"
              >
                LinkedIn post text
              </label>
              <textarea
                id="linkedin-post-textarea"
                rows={10}
                value={project.linkedinDraft}
                onChange={(e) => onUpdateLinkedinDraft(e.target.value)}
                className="w-full p-3 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {project.linkedinDraft.length} characters
              </span>
              <button
                type="button"
                onClick={handleCopyPost}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-lg transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Copied to Clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy Post Text</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Drive Archive Structure Reference */}
          <section
            aria-label="Google Drive archive guide"
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <FolderArchive className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-slate-900">
                Recommended Google Drive Folder Structure
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Keep all original assets and your compiled report neatly organized in your assigned Drive folder:
            </p>
            <pre className="p-3 bg-slate-50 border border-slate-200 rounded-md font-mono text-xs text-slate-700 overflow-x-auto leading-relaxed">
{`Task-2-Website-Analysis/
├── InAmigos-Foundation-Website-Improvement-Analysis.doc
├── InAmigos-Foundation-Website-Improvement-Analysis.pdf
├── Annotated-Screenshots/
│   ├── annotated-homepage-hero.png
│   ├── annotated-causes-grid.png
│   ├── annotated-newsletter-footer.png
│   └── annotated-donation-flow.png
└── LinkedIn-Post-Screenshot.png`}
            </pre>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Need a clean slate? Restore the default InAmigos audit dataset.
              </span>
              {confirmReset ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onResetWorkspace();
                      setConfirmReset(false);
                    }}
                    className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-red-700 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Audit</span>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
