import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLinkedinSummaryPost,
  computeAuditSummary,
  computeChecklistProgress,
  escapeHtml,
  filterAnnotations,
  formatDeadlineCountdown,
  getPageAnnotationNumbers,
  normalizeDragBox,
} from './auditLogic';
import type { Annotation, AuditPage, ChecklistItem } from '../types/audit';

const samplePages: AuditPage[] = [
  {
    id: 'p1',
    name: 'Homepage Hero',
    url: 'https://inamigosfoundation.org.in/',
    viewport: '1440 x 900',
    capturedAt: '2026-12-08',
    imageSrc: '/src/assets/captures/inamigos-hero.png',
    notes: 'Hero test',
  },
  {
    id: 'p2',
    name: 'Donate Page',
    url: 'https://inamigosfoundation.org.in/donate',
    viewport: '1440 x 900',
    capturedAt: '2026-12-08',
    imageSrc: '/src/assets/captures/inamigos-donate.png',
    notes: 'Donate test',
  },
];

const sampleAnnotations: Annotation[] = [
  {
    id: 'a1',
    pageId: 'p1',
    title: 'Mismatched programme count',
    category: 'Content',
    severity: 'High',
    issue: 'Overview says 7 programmes while 6 cards render.',
    recommendation: 'Align programme count with displayed causes.',
    impact: 'Prevents visitor confusion.',
    box: { x: 40, y: 70, w: 18, h: 10 },
  },
  {
    id: 'a2',
    pageId: 'p1',
    title: 'Hero controls overlap subject',
    category: 'UX',
    severity: 'Medium',
    issue: 'Carousel bar covers subject chin.',
    recommendation: 'Dock carousel controls left-aligned.',
    impact: 'Cleaner visual framing.',
    box: { x: 42, y: 59, w: 15, h: 8 },
  },
  {
    id: 'a3',
    pageId: 'p2',
    title: 'Missing 80G tax badge near amount selector',
    category: 'Conversion',
    severity: 'High',
    issue: 'No 80G benefit shown next to rupee amounts.',
    recommendation: 'Show 80G tax-exemption note inside donation card.',
    impact: 'Higher donor trust.',
    box: { x: 31, y: 64, w: 31, h: 14 },
  },
];

test('normalizeDragBox clamps coordinates and handles reverse drags', () => {
  const box = normalizeDragBox(80, 60, 20, 15);
  assert.deepEqual(box, { x: 20, y: 15, w: 60, h: 45 });

  const tinyClick = normalizeDragBox(50, 50, 50.5, 50.5, 6);
  assert.equal(tinyClick.w, 6);
  assert.equal(tinyClick.h, 6);
  assert.equal(tinyClick.x, 47);
  assert.equal(tinyClick.y, 47);

  const clampedEdge = normalizeDragBox(-10, -5, 115, 105);
  assert.deepEqual(clampedEdge, { x: 0, y: 0, w: 100, h: 100 });
});

test('computeAuditSummary counts severities and categories accurately', () => {
  const summary = computeAuditSummary(samplePages, sampleAnnotations);
  assert.equal(summary.totalPages, 2);
  assert.equal(summary.totalFindings, 3);
  assert.equal(summary.bySeverity.High, 2);
  assert.equal(summary.bySeverity.Medium, 1);
  assert.equal(summary.bySeverity.Low, 0);
  assert.equal(summary.byCategory.Content, 1);
  assert.equal(summary.byCategory.Conversion, 1);
});

test('filterAnnotations filters by severity, category, page, and search query', () => {
  const highOnly = filterAnnotations(sampleAnnotations, {
    search: '',
    category: 'All',
    severity: 'High',
    pageId: 'All',
  });
  assert.equal(highOnly.length, 2);

  const search80G = filterAnnotations(sampleAnnotations, {
    search: '80g',
    category: 'All',
    severity: 'All',
    pageId: 'All',
  });
  assert.equal(search80G.length, 1);
  assert.equal(search80G[0].id, 'a3');
});

test('getPageAnnotationNumbers assigns sequential 1-based numbers per page', () => {
  const p1Map = getPageAnnotationNumbers(sampleAnnotations, 'p1');
  assert.equal(p1Map.get('a1'), 1);
  assert.equal(p1Map.get('a2'), 2);
  assert.equal(p1Map.has('a3'), false);
});

test('computeChecklistProgress calculates completion ratio', () => {
  const items: ChecklistItem[] = [
    { id: '1', label: 'A', detail: '', completed: true },
    { id: '2', label: 'B', detail: '', completed: true },
    { id: '3', label: 'C', detail: '', completed: false },
    { id: '4', label: 'D', detail: '', completed: false },
  ];
  assert.deepEqual(computeChecklistProgress(items), {
    completed: 2,
    total: 4,
    percent: 50,
  });
});

test('formatDeadlineCountdown computes remaining hours and past state', () => {
  const target = '2026-12-09T19:00:00+05:30';
  const targetMs = new Date(target).getTime();

  const future = formatDeadlineCountdown(target, targetMs - 1000 * 60 * 60 * 5);
  assert.equal(future.isPast, false);
  assert.equal(future.label, '5h 0m remaining');

  const past = formatDeadlineCountdown(target, targetMs + 60000);
  assert.equal(past.isPast, true);
  assert.equal(past.label, 'Deadline passed');
});

test('buildLinkedinSummaryPost includes organization tag and highlights', () => {
  const post = buildLinkedinSummaryPost({
    organizationName: 'InAmigos Foundation',
    websiteUrl: 'https://inamigosfoundation.org.in',
    totalPages: 4,
    totalFindings: 15,
    highPriorityCount: 6,
    topHighlights: ['Align 7 programmes count with 6 cards', 'Remove test option from Donate dropdown'],
  });
  assert.ok(post.includes('@InAmigos Foundation'));
  assert.ok(post.includes('15 actionable'));
  assert.ok(post.includes('- Align 7 programmes count with 6 cards'));
});

test('escapeHtml sanitizes HTML characters for Word export', () => {
  assert.equal(escapeHtml('<script>"a & b"</script>'), '&lt;script&gt;&quot;a &amp; b&quot;&lt;/script&gt;');
});
