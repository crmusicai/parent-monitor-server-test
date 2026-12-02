/* Minimal dependency-free PDF writer (Helvetica, text layout only).
   Used for the Part D exports: Call List / SMS / Contacts → PDF file.
   Produces a real multi-page A4 PDF Blob entirely client-side. */
'use strict';

function pdfEscape(s) {
  return String(s ?? '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ''); // base-14 Helvetica is Latin-1-ish; strip the rest
}

/* rows: array of string arrays (columns). colX: x start per column.
   Returns a Blob of type application/pdf. */
function makePdf({ title, subtitle, headers, rows, colX, colW }) {
  const PAGE_W = 595, PAGE_H = 842, MARGIN = 42, LINE = 15;
  const pages = [];
  let cur = null, y = 0;
  const newPage = () => { cur = []; pages.push(cur); y = PAGE_H - MARGIN; };
  const text = (x, yy, s, size, bold, gray) => {
    cur.push({ x, y: yy, s: String(s), size, bold: !!bold, gray: gray || 0 });
  };
  const wrap = (s, maxChars) => {
    s = String(s ?? '');
    const out = [];
    while (s.length > maxChars) {
      let cut = s.lastIndexOf(' ', maxChars);
      if (cut < 8) cut = maxChars;
      out.push(s.slice(0, cut)); s = s.slice(cut).trim();
    }
    out.push(s);
    return out;
  };
  newPage();
  text(MARGIN, y, title, 17, true); y -= 20;
  if (subtitle) { text(MARGIN, y, subtitle, 10, false, 0.35); y -= 22; }
  const drawHeaders = () => {
    headers.forEach((h, i) => text(colX[i], y, h, 9.5, true, 0.3));
    y -= 6;
    cur.push({ rule: y }); y -= LINE;
  };
  drawHeaders();
  for (const row of rows) {
    // wrap each cell to its column width (approx 2.05 px per char at 9.5pt)
    const cells = row.map((c, i) => wrap(pdfEscape(c), Math.max(8, Math.floor((colW[i] || 90) / 5.4))));
    const lines = Math.max(...cells.map(c => c.length));
    if (y - lines * LINE < MARGIN) { newPage(); drawHeaders(); }
    for (let li = 0; li < lines; li++) {
      cells.forEach((c, i) => { if (c[li]) text(colX[i], y, c[li], 9.5, false); });
      y -= LINE;
    }
    y -= 3;
  }

  // ---- assemble the PDF ----
  const objects = [];
  const fontR = 3, fontB = 4; // object numbers (1=pages, 2=catalog filled later)
  let nextObj = 5;
  const pageObjs = [];
  for (const lines of pages) {
    let content = '';
    for (const it of lines) {
      if (it.rule !== undefined) {
        content += `0.75 g 0.8 w ${MARGIN} ${it.rule} m ${PAGE_W - MARGIN} ${it.rule} l S\n`;
        continue;
      }
      const font = it.bold ? fontB : fontR;
      content += `BT /F${font === fontB ? 'B' : 'R'} ${it.size} Tf ${it.gray} g ` +
        `1 0 0 1 ${it.x} ${it.y} Tm (${pdfEscape(it.s)}) Tj ET\n`;
    }
    const contentObj = nextObj++;
    objects[contentObj] = `<< /Length ${content.length} >>\nstream\n${content}endstream`;
    const pageObj = nextObj++;
    objects[pageObj] = `<< /Type /Page /Parent 1 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /FR ${fontR} 0 R /FB ${fontB} 0 R >> >> /Contents ${contentObj} 0 R >>`;
    pageObjs.push(pageObj);
  }
  objects[fontR] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  objects[fontB] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';
  objects[1] = `<< /Type /Pages /Kids [${pageObjs.map(p => p + ' 0 R').join(' ')}] /Count ${pageObjs.length} >>`;
  objects[2] = '<< /Type /Catalog /Pages 1 0 R >>';

  let out = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 1; i < nextObj; i++) {
    offsets[i] = out.length;
    out += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefAt = out.length;
  out += `xref\n0 ${nextObj}\n0000000000 65535 f \n`;
  for (let i = 1; i < nextObj; i++) {
    out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  out += `trailer\n<< /Size ${nextObj} /Root 2 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}
