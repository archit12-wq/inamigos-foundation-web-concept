import type { Annotation, AuditPage, AuditProject, Severity } from '../types/audit';
import { computeAuditSummary, escapeHtml, getPageAnnotationNumbers } from './auditLogic';

const SEVERITY_COLORS: Record<Severity, { stroke: string; fill: string; badge: string }> = {
  High: { stroke: '#DC2626', fill: 'rgba(220, 38, 38, 0.14)', badge: '#DC2626' },
  Medium: { stroke: '#D97706', fill: 'rgba(217, 119, 6, 0.14)', badge: '#B45309' },
  Low: { stroke: '#0284C7', fill: 'rgba(2, 132, 199, 0.14)', badge: '#0369A1' },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Renders a screenshot with numbered highlight boxes baked into a high-resolution PNG data URL.
 */
export async function renderAnnotatedImageDataUrl(
  page: AuditPage,
  pageAnnotations: Annotation[]
): Promise<string> {
  const img = await loadImage(page.imageSrc);
  const width = img.naturalWidth || 1440;
  const height = img.naturalHeight || 900;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return page.imageSrc;

  ctx.drawImage(img, 0, 0, width, height);

  const scale = Math.max(1, width / 1200);
  const lineWidth = Math.round(3 * scale);
  const badgeRadius = Math.round(15 * scale);
  const fontSize = Math.round(14 * scale);

  pageAnnotations.forEach((ann, idx) => {
    const colors = SEVERITY_COLORS[ann.severity];
    const rx = (ann.box.x / 100) * width;
    const ry = (ann.box.y / 100) * height;
    const rw = (ann.box.w / 100) * width;
    const rh = (ann.box.h / 100) * height;

    // Translucent highlight fill + crisp border
    ctx.fillStyle = colors.fill;
    ctx.fillRect(rx, ry, rw, rh);

    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = colors.stroke;
    ctx.strokeRect(rx, ry, rw, rh);

    // Number badge positioned cleanly at top-left corner of box
    const bx = Math.max(badgeRadius + 4, Math.min(width - badgeRadius - 4, rx));
    const by = Math.max(badgeRadius + 4, Math.min(height - badgeRadius - 4, ry));

    ctx.beginPath();
    ctx.arc(bx, by, badgeRadius, 0, Math.PI * 2);
    ctx.fillStyle = colors.badge;
    ctx.fill();
    ctx.lineWidth = Math.round(2 * scale);
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), bx, by + 1);
  });

  return canvas.toDataURL('image/png');
}

export async function downloadAnnotatedPng(
  page: AuditPage,
  annotations: Annotation[]
): Promise<void> {
  const pageAnns = annotations.filter((a) => a.pageId === page.id);
  const dataUrl = await renderAnnotatedImageDataUrl(page, pageAnns);
  const slug = page.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `annotated-${slug || 'screenshot'}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Compiles the full UX audit project (cover details, executive summary, summary table,
 * annotated screenshots with baked boxes, and detailed improvement tables) into a
 * Microsoft Word-compatible .doc file and triggers download.
 */
export async function exportWordDocument(project: AuditProject): Promise<void> {
  const summary = computeAuditSummary(project.pages, project.annotations);

  // Bake annotated screenshots as embedded data URLs so the Word doc is self-contained
  const renderedImages = new Map<string, string>();
  for (const page of project.pages) {
    const pageAnns = project.annotations.filter((a) => a.pageId === page.id);
    try {
      const dataUrl = await renderAnnotatedImageDataUrl(page, pageAnns);
      renderedImages.set(page.id, dataUrl);
    } catch {
      renderedImages.set(page.id, '');
    }
  }

  const pageSectionsHtml = project.pages
    .map((page, pageIdx) => {
      const pageAnns = project.annotations.filter((a) => a.pageId === page.id);
      const numbers = getPageAnnotationNumbers(project.annotations, page.id);
      const imgData = renderedImages.get(page.id);

      const rowsHtml =
        pageAnns.length === 0
          ? `<tr><td colspan="5" style="padding:10px;border:1px solid #cbd5e1;color:#64748b;">No annotations added for this screenshot yet.</td></tr>`
          : pageAnns
              .map((ann) => {
                const num = numbers.get(ann.id) ?? 1;
                const sevColor =
                  ann.severity === 'High'
                    ? '#b91c1c'
                    : ann.severity === 'Medium'
                      ? '#b45309'
                      : '#0369a1';
                return `
                  <tr>
                    <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;width:36px;">#${num}</td>
                    <td style="padding:8px;border:1px solid #cbd5e1;width:130px;">
                      <div style="font-weight:bold;color:#0f172a;">${escapeHtml(ann.title)}</div>
                      <div style="font-size:11px;color:${sevColor};margin-top:3px;">${escapeHtml(ann.severity)} Priority · ${escapeHtml(ann.category)}</div>
                    </td>
                    <td style="padding:8px;border:1px solid #cbd5e1;color:#334155;">${escapeHtml(ann.issue)}</td>
                    <td style="padding:8px;border:1px solid #cbd5e1;color:#0f172a;">${escapeHtml(ann.recommendation)}</td>
                    <td style="padding:8px;border:1px solid #cbd5e1;color:#1b4d3e;">${escapeHtml(ann.impact)}</td>
                  </tr>
                `;
              })
              .join('');

      return `
        <div style="page-break-before:${pageIdx === 0 ? 'auto' : 'always'};margin-top:24px;">
          <h2 style="font-size:16pt;color:#1b4d3e;border-bottom:2px solid #1b4d3e;padding-bottom:6px;margin-bottom:8px;">
            ${pageIdx + 1}. ${escapeHtml(page.name)}
          </h2>
          <p style="font-size:10pt;color:#475569;margin-top:0;margin-bottom:10px;">
            <strong>URL:</strong> ${escapeHtml(page.url)} &nbsp;|&nbsp;
            <strong>Viewport:</strong> ${escapeHtml(page.viewport)} &nbsp;|&nbsp;
            <strong>Captured:</strong> ${escapeHtml(page.capturedAt)}
          </p>
          ${page.notes ? `<p style="font-size:10.5pt;color:#334155;margin-bottom:12px;">${escapeHtml(page.notes)}</p>` : ''}
          ${
            imgData
              ? `<div style="margin:12px 0 16px 0;text-align:center;">
                  <img src="${imgData}" width="640" style="max-width:100%;border:1px solid #cbd5e1;" alt="${escapeHtml(page.name)}" />
                </div>`
              : ''
          }
          <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-top:8px;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">Pin</th>
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Area &amp; Priority</th>
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Current Observation</th>
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Recommended Improvement</th>
                <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Expected UX Impact</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      `;
    })
    .join('');

  const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(project.reportTitle)}</title>
  <style>
    body { font-family: Calibri, Arial, sans-serif; color: #0f172a; line-height: 1.45; }
    h1 { font-size: 22pt; color: #1b4d3e; margin-bottom: 4px; }
    h2 { font-size: 15pt; color: #1b4d3e; }
    table { border-collapse: collapse; width: 100%; }
  </style>
</head>
<body>
  <div style="border-bottom:3px solid #1b4d3e;padding-bottom:14px;margin-bottom:18px;">
    <div style="font-size:10pt;color:#475569;font-weight:bold;">TASK 2 · WEBSITE IMPROVEMENT ANALYSIS REPORT</div>
    <h1>${escapeHtml(project.reportTitle)}</h1>
    <p style="font-size:10.5pt;color:#334155;margin:6px 0 0 0;">
      <strong>Organization:</strong> ${escapeHtml(project.organizationName)} &nbsp;|&nbsp;
      <strong>Website:</strong> ${escapeHtml(project.websiteUrl)}<br/>
      <strong>Prepared by:</strong> ${escapeHtml(project.analystName)} (${escapeHtml(project.analystRole)}) &nbsp;|&nbsp;
      <strong>Submission Deadline:</strong> 9 December, 7:00 PM
    </p>
  </div>

  <h2>Executive Summary</h2>
  <p style="font-size:10.5pt;color:#1e293b;">${escapeHtml(project.executiveSummary)}</p>

  <table style="margin:14px 0 20px 0;font-size:10pt;">
    <tr style="background:#f8fafc;">
      <td style="padding:10px;border:1px solid #cbd5e1;"><strong>Pages Audited:</strong> ${summary.totalPages}</td>
      <td style="padding:10px;border:1px solid #cbd5e1;"><strong>Total Findings:</strong> ${summary.totalFindings}</td>
      <td style="padding:10px;border:1px solid #cbd5e1;color:#b91c1c;"><strong>High Priority:</strong> ${summary.bySeverity.High}</td>
      <td style="padding:10px;border:1px solid #cbd5e1;color:#b45309;"><strong>Medium:</strong> ${summary.bySeverity.Medium}</td>
      <td style="padding:10px;border:1px solid #cbd5e1;color:#0369a1;"><strong>Low:</strong> ${summary.bySeverity.Low}</td>
    </tr>
  </table>

  ${pageSectionsHtml}
</body>
</html>`;

  const blob = new Blob(['\ufeff', htmlDoc], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'InAmigos-Foundation-Website-Improvement-Analysis.doc';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
