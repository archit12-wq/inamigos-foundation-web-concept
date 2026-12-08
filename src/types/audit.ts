export type AuditCategory =
  | 'Design'
  | 'Content'
  | 'Layout'
  | 'UX'
  | 'Accessibility'
  | 'Conversion';

export type Severity = 'High' | 'Medium' | 'Low';

export type WorkspaceTab = 'studio' | 'matrix' | 'report' | 'submission';

export interface NormalizedBox {
  /** Percentage from left edge (0 - 100) */
  x: number;
  /** Percentage from top edge (0 - 100) */
  y: number;
  /** Width in percentage of screenshot width (2 - 100) */
  w: number;
  /** Height in percentage of screenshot height (2 - 100) */
  h: number;
}

export interface Annotation {
  id: string;
  pageId: string;
  title: string;
  category: AuditCategory;
  severity: Severity;
  issue: string;
  recommendation: string;
  impact: string;
  box: NormalizedBox;
}

export interface AuditPage {
  id: string;
  name: string;
  url: string;
  viewport: string;
  capturedAt: string;
  imageSrc: string;
  notes: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
  completed: boolean;
}

export interface AuditProject {
  reportTitle: string;
  organizationName: string;
  websiteUrl: string;
  analystName: string;
  analystRole: string;
  deadlineIso: string;
  executiveSummary: string;
  pages: AuditPage[];
  annotations: Annotation[];
  checklist: ChecklistItem[];
  linkedinDraft: string;
}
