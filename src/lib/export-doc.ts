export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function bodyToHtml(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const t = line.trim();
      if (!t) return "<p class='sp'>&nbsp;</p>";
      if (/^SUBJECT:/i.test(t)) return `<h2 class="subject">${escapeHtml(t)}</h2>`;
      if (/^\d+\.\s+[A-Z][A-Z\s]+$/.test(t)) return `<h3>${escapeHtml(t)}</h3>`;
      if (/^\[.*\]$/.test(t)) return `<p class="note">${escapeHtml(t)}</p>`;
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("\n");
}

const STYLE = `
  body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 11.5pt; color: #1e293b; line-height: 1.55; margin: 0; }
  .page { max-width: 780px; margin: 0 auto; padding: 48px 56px; }
  .letterhead { border-bottom: 3px solid #1e3a8a; padding-bottom: 14px; margin-bottom: 26px; display: flex; justify-content: space-between; align-items: flex-end; }
  .firm { font-size: 17pt; font-weight: 700; color: #1e3a8a; letter-spacing: -0.3px; }
  .firm-sub { font-size: 9pt; color: #64748b; text-transform: uppercase; letter-spacing: 1.4px; margin-top: 3px; }
  .meta { font-size: 9pt; color: #64748b; text-align: right; }
  h2.subject { font-size: 12pt; font-weight: 700; color: #0f172a; margin: 0 0 18px; padding: 10px 14px; background: #eff6ff; border-left: 4px solid #1e3a8a; }
  h3 { font-size: 11pt; font-weight: 700; color: #1e3a8a; margin: 20px 0 8px; text-transform: uppercase; letter-spacing: 0.4px; }
  p { margin: 0 0 8px; text-align: justify; }
  p.sp { margin: 0 0 4px; }
  p.note { font-size: 9.5pt; color: #b45309; background: #fffbeb; border: 1px solid #fde68a; padding: 8px 12px; border-radius: 6px; margin-top: 18px; }
  .sign { margin-top: 34px; }
  .sign-line { margin-top: 40px; border-top: 1px solid #94a3b8; width: 240px; padding-top: 6px; font-size: 10pt; color: #475569; }
  .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 8.5pt; color: #94a3b8; display: flex; justify-content: space-between; }
`;

export function buildDocHtml(text: string, title: string): string {
  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${STYLE}</style></head>
<body><div class="page">
  <div class="letterhead">
    <div>
      <div class="firm">Tax Assessment Pro</div>
      <div class="firm-sub">Chartered Accountants · Tax Litigation Desk</div>
    </div>
    <div class="meta">${escapeHtml(title)}<br/>Generated ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div>
  </div>
  ${bodyToHtml(text)}
  <div class="footer">
    <span>Prepared under the Income-tax Act, 1961 / Income-tax Act, 2025</span>
    <span>CA verification mandatory before filing</span>
  </div>
</div></body></html>`;
}

export function exportWord(text: string, filename: string, title: string) {
  const html = buildDocHtml(text, title);
  const blob = new Blob(["\ufeff", html], { type: "application/msword;charset=utf-8" });
  downloadBlob(blob, filename.endsWith(".doc") ? filename : filename + ".doc");
}

export function exportPdf(text: string, title: string) {
  const html = buildDocHtml(text, title);
  const win = window.open("", "_blank", "width=900,height=1000");
  if (!win) {
    downloadBlob(new Blob([html], { type: "text/html" }), title + ".html");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}