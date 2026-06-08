import { jsPDF } from "jspdf";

export interface ReportBlock {
  heading?: string;
  lines: string[];
}

export interface ReportDoc {
  title: string;
  subtitle?: string;
  blocks: ReportBlock[];
}

/** Build a plain-text version of the report, suitable for pasting into an EMR. */
export function buildReportText(doc: ReportDoc): string {
  let out = doc.title + "\n";
  if (doc.subtitle) out += doc.subtitle + "\n";
  out += "=".repeat(64) + "\n\n";
  for (const block of doc.blocks) {
    if (block.heading) {
      out += block.heading.toUpperCase() + "\n";
      out += "-".repeat(Math.min(block.heading.length, 40)) + "\n";
    }
    for (const line of block.lines) {
      out += line + "\n";
    }
    out += "\n";
  }
  return out.replace(/\n+$/, "\n");
}

/** Generate a multi-page PDF Blob from a structured report. */
export function generateReportPdf(doc: ReportDoc): Blob {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      pdf.addPage();
      y = margin;
    }
  };

  const writeText = (
    text: string,
    size: number,
    style: "normal" | "bold",
    color: [number, number, number],
    indent = 0,
  ) => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
    pdf.setTextColor(color[0], color[1], color[2]);
    const wrapped = pdf.splitTextToSize(text, contentWidth - indent) as string[];
    const lineHeight = size * 1.4;
    for (const w of wrapped) {
      ensureSpace(lineHeight);
      pdf.text(w, margin + indent, y);
      y += lineHeight;
    }
  };

  writeText(doc.title, 16, "bold", [17, 24, 39]);
  if (doc.subtitle) {
    y += 2;
    writeText(doc.subtitle, 10, "normal", [100, 116, 139]);
  }
  y += 8;
  ensureSpace(12);
  pdf.setDrawColor(203, 213, 225);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 18;

  for (const block of doc.blocks) {
    if (block.heading) {
      y += 4;
      writeText(block.heading, 11, "bold", [37, 99, 135]);
      y += 2;
    }
    for (const line of block.lines) {
      const isBullet = /^\s*[-•]/.test(line);
      writeText(line, 10, "normal", [31, 41, 55], isBullet ? 12 : 0);
    }
    y += 10;
  }

  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(148, 163, 184);
    pdf.text(
      `Generated ${new Date().toLocaleString("en-IE")}  ·  Page ${i} of ${pageCount}`,
      margin,
      pageHeight - 24,
    );
  }

  return pdf.output("blob");
}

/** Trigger a browser download of a Blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Open the user's default mail client with a pre-filled draft. */
export function openMailDraft(opts: { to?: string; subject: string; body: string }): void {
  // Keep the draft well under common mailto URL limits (~2000 chars in some
  // clients). The full report travels in the attached PDF, so the body is only
  // a short cover note; truncate defensively if a caller passes a long one.
  const MAX_BODY = 1500;
  let body = opts.body;
  if (body.length > MAX_BODY) {
    body = body.slice(0, MAX_BODY) + "\n\n[Truncated — see the attached PDF for the full report.]";
  }
  const params: string[] = [];
  if (opts.subject) params.push(`subject=${encodeURIComponent(opts.subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  const to = opts.to ?? "";
  window.location.href = `mailto:${to}${params.length ? `?${params.join("&")}` : ""}`;
}

/** Copy text to the clipboard, with a legacy fallback. Returns true on success. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Generate a PDF, download it, then open an email draft instructing the user to
 * attach it. mailto: cannot carry attachments, so the PDF is downloaded locally
 * first and the draft body references it by filename.
 */
export function emailReportWithPdf(opts: {
  doc: ReportDoc;
  filename: string;
  to?: string;
  subject: string;
  body: string;
}): void {
  const blob = generateReportPdf(opts.doc);
  downloadBlob(blob, opts.filename);
  setTimeout(() => {
    openMailDraft({ to: opts.to, subject: opts.subject, body: opts.body });
  }, 600);
}
