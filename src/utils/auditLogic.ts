import type {
  Annotation,
  AuditCategory,
  AuditPage,
  ChecklistItem,
  NormalizedBox,
  Severity,
} from '../types/audit';

export const AUDIT_CATEGORIES: AuditCategory[] = [
  'Design',
  'Content',
  'Layout',
  'UX',
  'Accessibility',
  'Conversion',
];

export const SEVERITY_LEVELS: Severity[] = ['High', 'Medium', 'Low'];

export interface AuditSummaryStats {
  totalPages: number;
  totalFindings: number;
  bySeverity: Record<Severity, number>;
  byCategory: Record<AuditCategory, number>;
}

export interface FindingFilter {
  search: string;
  category: AuditCategory | 'All';
  severity: Severity | 'All';
  pageId: string | 'All';
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Normalizes a dragged rectangle from two corner points (in 0-100 percentage space)
 * ensuring minimum visible box dimensions and staying within [0, 100] bounds.
 */
export function normalizeDragBox(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  minSize = 4
): NormalizedBox {
  const sx = clamp(startX, 0, 100);
  const sy = clamp(startY, 0, 100);
  const ex = clamp(endX, 0, 100);
  const ey = clamp(endY, 0, 100);

  let x = Math.min(sx, ex);
  let y = Math.min(sy, ey);
  let w = Math.abs(ex - sx);
  let h = Math.abs(ey - sy);

  if (w < minSize) {
    w = minSize;
    x = clamp(x - minSize / 2, 0, 100 - minSize);
  }
  if (h < minSize) {
    h = minSize;
    y = clamp(y - minSize / 2, 0, 100 - minSize);
  }

  if (x + w > 100) {
    w = 100 - x;
  }
  if (y + h > 100) {
    h = 100 - y;
  }

  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    w: Number(w.toFixed(2)),
    h: Number(h.toFixed(2)),
  };
}

/**
 * Returns a 1-based global or per-page index map for annotations so marker pins
 * match report tables consistently.
 */
export function getPageAnnotationNumbers(
  annotations: Annotation[],
  pageId: string
): Map<string, number> {
  const map = new Map<string, number>();
  let counter = 1;
  for (const item of annotations) {
    if (item.pageId === pageId) {
      map.set(item.id, counter);
      counter += 1;
    }
  }
  return map;
}

export function computeAuditSummary(
  pages: AuditPage[],
  annotations: Annotation[]
): AuditSummaryStats {
  const bySeverity: Record<Severity, number> = {
    High: 0,
    Medium: 0,
    Low: 0,
  };

  const byCategory: Record<AuditCategory, number> = {
    Design: 0,
    Content: 0,
    Layout: 0,
    UX: 0,
    Accessibility: 0,
    Conversion: 0,
  };

  for (const item of annotations) {
    bySeverity[item.severity] += 1;
    byCategory[item.category] += 1;
  }

  return {
    totalPages: pages.length,
    totalFindings: annotations.length,
    bySeverity,
    byCategory,
  };
}

export function filterAnnotations(
  annotations: Annotation[],
  filter: FindingFilter
): Annotation[] {
  const q = filter.search.trim().toLowerCase();

  return annotations.filter((item) => {
    if (filter.pageId !== 'All' && item.pageId !== filter.pageId) {
      return false;
    }
    if (filter.category !== 'All' && item.category !== filter.category) {
      return false;
    }
    if (filter.severity !== 'All' && item.severity !== filter.severity) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${item.title} ${item.issue} ${item.recommendation} ${item.impact} ${item.category} ${item.severity}`.toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function computeChecklistProgress(items: ChecklistItem[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = items.length;
  const completed = items.filter((item) => item.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
}

export function formatDeadlineCountdown(
  deadlineIso: string,
  nowMs: number
): { label: string; isPast: boolean } {
  const targetMs = new Date(deadlineIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { label: '9 Dec, 7:00 PM', isPast: false };
  }
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { label: 'Deadline passed', isPast: true };
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return { label: `${days}d ${hours}h remaining`, isPast: false };
  }
  if (hours > 0) {
    return { label: `${hours}h ${minutes}m remaining`, isPast: false };
  }
  return { label: `${minutes}m remaining`, isPast: false };
}

export function buildLinkedinSummaryPost(params: {
  organizationName: string;
  websiteUrl: string;
  totalPages: number;
  totalFindings: number;
  highPriorityCount: number;
  topHighlights: string[];
}): string {
  const bullets = params.topHighlights
    .slice(0, 3)
    .map((line) => `- ${line}`)
    .join('\n');

  return [
    `Just completed Task 2: Website Improvement Analysis for @${params.organizationName} (${params.websiteUrl}).`,
    '',
    `Reviewed ${params.totalPages} key website sections and documented ${params.totalFindings} actionable UX, content, layout, and conversion improvements (${params.highPriorityCount} high-priority quick wins):`,
    bullets,
    '',
    'Conducting this structured screenshot audit sharpened my eye for visual hierarchy, donor conversion clarity, and accessible web design.',
    '',
    `Grateful to @${params.organizationName} for this practical learning task.`,
    '#InAmigosFoundation #UXAnalysis #WebsiteAudit #UserExperience #WebDesign #InternshipTask',
  ].join('\n');
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
