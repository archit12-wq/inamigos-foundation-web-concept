import type { AuditProject } from '../types/audit';

const STORAGE_KEY = 'auditdesk_inamigos_task2_v1';

export function loadProjectFromStorage(fallback: AuditProject): AuditProject {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AuditProject>;
    if (!parsed || !Array.isArray(parsed.pages) || !Array.isArray(parsed.annotations)) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      pages: parsed.pages.length > 0 ? parsed.pages : fallback.pages,
      annotations: parsed.annotations,
      checklist: Array.isArray(parsed.checklist) && parsed.checklist.length > 0
        ? parsed.checklist
        : fallback.checklist,
    };
  } catch {
    return fallback;
  }
}

export function saveProjectToStorage(project: AuditProject): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    return true;
  } catch {
    return false;
  }
}

export function clearProjectStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
