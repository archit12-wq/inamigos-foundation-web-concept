import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnnotationCanvas } from './components/AnnotationCanvas';
import { AnnotationInspector } from './components/AnnotationInspector';
import { AuditMatrixView } from './components/AuditMatrixView';
import { ReportView } from './components/ReportView';
import { ScreenshotRail } from './components/ScreenshotRail';
import { SubmissionHubView } from './components/SubmissionHubView';
import { TopBar } from './components/TopBar';
import { INITIAL_INAMIGOS_PROJECT } from './data/inamigosSeed';
import type {
  Annotation,
  AuditPage,
  AuditProject,
  NormalizedBox,
  WorkspaceTab,
} from './types/audit';
import { downloadAnnotatedPng, exportWordDocument } from './utils/exportReport';
import {
  clearProjectStorage,
  loadProjectFromStorage,
  saveProjectToStorage,
} from './utils/storage';

export default function App() {
  const [project, setProject] = useState<AuditProject>(() =>
    loadProjectFromStorage(INITIAL_INAMIGOS_PROJECT)
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('studio');
  const [activePageId, setActivePageId] = useState<string>(
    () => project.pages[0]?.id ?? INITIAL_INAMIGOS_PROJECT.pages[0].id
  );
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(
    () =>
      project.annotations.find(
        (a) => a.pageId === (project.pages[0]?.id ?? INITIAL_INAMIGOS_PROJECT.pages[0].id)
      )?.id ?? null
  );
  const [isExporting, setIsExporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    saveProjectToStorage(project);
  }, [project]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? null : current));
    }, 4000);
  };

  const activePage =
    project.pages.find((p) => p.id === activePageId) ?? project.pages[0];

  const activePageAnnotations = activePage
    ? project.annotations.filter((a) => a.pageId === activePage.id)
    : [];

  const handleSelectPage = (pageId: string) => {
    setActivePageId(pageId);
    const firstOnPage = project.annotations.find((a) => a.pageId === pageId);
    setSelectedAnnotationId(firstOnPage?.id ?? null);
  };

  const handleAddPage = (newPageData: Omit<AuditPage, 'id'>) => {
    const newId = `page-${Date.now()}`;
    const page: AuditPage = { id: newId, ...newPageData };
    setProject((prev) => ({
      ...prev,
      pages: [...prev.pages, page],
    }));
    setActivePageId(newId);
    setSelectedAnnotationId(null);
    showNotice(`Added screenshot "${page.name}" to your audit.`);
  };

  const handleDeletePage = (pageId: string) => {
    if (project.pages.length <= 1) return;
    const remaining = project.pages.filter((p) => p.id !== pageId);
    setProject((prev) => ({
      ...prev,
      pages: prev.pages.filter((p) => p.id !== pageId),
      annotations: prev.annotations.filter((a) => a.pageId !== pageId),
    }));
    if (activePageId === pageId && remaining[0]) {
      setActivePageId(remaining[0].id);
      setSelectedAnnotationId(null);
    }
    showNotice('Screenshot removed from audit.');
  };

  const handleCreateBox = (box: NormalizedBox) => {
    if (!activePage) return;
    const newId = `ann-${Date.now()}`;
    const newAnn: Annotation = {
      id: newId,
      pageId: activePage.id,
      title: 'New improvement area',
      category: 'UX',
      severity: 'Medium',
      issue: 'Describe what users currently experience in this highlighted region.',
      recommendation: 'Specify the recommended design, copy, or layout improvement.',
      impact: 'Clarifies user flow and strengthens page quality.',
      box,
    };
    setProject((prev) => ({
      ...prev,
      annotations: [...prev.annotations, newAnn],
    }));
    setSelectedAnnotationId(newId);
  };

  const handleUpdateAnnotation = (id: string, patch: Partial<Annotation>) => {
    setProject((prev) => ({
      ...prev,
      annotations: prev.annotations.map((ann) =>
        ann.id === id ? { ...ann, ...patch } : ann
      ),
    }));
  };

  const handleDeleteAnnotation = (id: string) => {
    setProject((prev) => ({
      ...prev,
      annotations: prev.annotations.filter((ann) => ann.id !== id),
    }));
    if (selectedAnnotationId === id) {
      setSelectedAnnotationId(null);
    }
    showNotice('Finding removed.');
  };

  const handleInspectFinding = (pageId: string, annotationId: string) => {
    setActivePageId(pageId);
    setSelectedAnnotationId(annotationId);
    setActiveTab('studio');
  };

  const handleExportWord = async () => {
    setIsExporting(true);
    try {
      await exportWordDocument(project);
      setProject((prev) => ({
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === 'chk-3' ? { ...item, completed: true } : item
        ),
      }));
      showNotice(
        'Word report (InAmigos-Foundation-Website-Improvement-Analysis.doc) downloaded.'
      );
    } catch {
      showNotice('Could not compile the Word document. Try Print / Save PDF from the Report tab.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadCurrentPng = async () => {
    if (!activePage) return;
    try {
      await downloadAnnotatedPng(activePage, project.annotations);
      showNotice(`Saved annotated PNG for "${activePage.name}".`);
    } catch {
      showNotice('Could not export annotated PNG for this screenshot.');
    }
  };

  const handleToggleChecklist = (id: string) => {
    setProject((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const handleUpdateProjectMeta = (patch: Partial<AuditProject>) => {
    setProject((prev) => ({ ...prev, ...patch }));
  };

  const handleResetWorkspace = () => {
    clearProjectStorage();
    setProject(INITIAL_INAMIGOS_PROJECT);
    setActivePageId(INITIAL_INAMIGOS_PROJECT.pages[0].id);
    setSelectedAnnotationId(INITIAL_INAMIGOS_PROJECT.annotations[0].id);
    showNotice('Restored default InAmigos Foundation website analysis.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportWord={handleExportWord}
        isExporting={isExporting}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="no-print bg-[#1B4D3E] text-white text-xs sm:text-sm px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="text-white/80 hover:text-white p-0.5 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeTab === 'studio' && activePage && (
        <div className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden">
          <ScreenshotRail
            pages={project.pages}
            annotations={project.annotations}
            activePageId={activePage.id}
            onSelectPage={handleSelectPage}
            onAddPage={handleAddPage}
            onDeletePage={handleDeletePage}
          />

          <AnnotationCanvas
            page={activePage}
            annotations={activePageAnnotations}
            selectedAnnotationId={selectedAnnotationId}
            onSelectAnnotation={setSelectedAnnotationId}
            onCreateBox={handleCreateBox}
            onDownloadPng={handleDownloadCurrentPng}
          />

          <AnnotationInspector
            pageName={activePage.name}
            annotations={activePageAnnotations}
            selectedAnnotationId={selectedAnnotationId}
            onSelectAnnotation={setSelectedAnnotationId}
            onUpdateAnnotation={handleUpdateAnnotation}
            onDeleteAnnotation={handleDeleteAnnotation}
            onQuickAdd={() =>
              handleCreateBox({
                x: 20 + ((activePageAnnotations.length * 8) % 40),
                y: 22 + ((activePageAnnotations.length * 10) % 40),
                w: 22,
                h: 14,
              })
            }
          />
        </div>
      )}

      {activeTab === 'matrix' && (
        <AuditMatrixView
          pages={project.pages}
          annotations={project.annotations}
          onInspectFinding={handleInspectFinding}
        />
      )}

      {activeTab === 'report' && (
        <ReportView
          project={project}
          onUpdateProjectMeta={handleUpdateProjectMeta}
          onExportWord={handleExportWord}
          isExporting={isExporting}
        />
      )}

      {activeTab === 'submission' && (
        <SubmissionHubView
          project={project}
          onToggleChecklist={handleToggleChecklist}
          onUpdateLinkedinDraft={(text) =>
            handleUpdateProjectMeta({ linkedinDraft: text })
          }
          onExportWord={handleExportWord}
          onResetWorkspace={handleResetWorkspace}
          isExporting={isExporting}
        />
      )}
    </div>
  );
}
