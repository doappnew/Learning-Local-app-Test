'use strict';
// PDF of one lesson: everything the virtual teacher taught in a unit, in order. Uses bundled DejaVu fonts (Latin, Greek, Cyrillic).
// Characters the font does not have (for example Chinese characters) are replaced by a question mark placeholder, never a crash.
const path = require('path');
const PDFDocument = require('pdfkit');

const FONT = (n) => path.join(__dirname, '..', 'fonts', n);
const ok = /[\u0000-ɏ̀-ͯͰ-ϿЀ-ӿḀ-ỿ -⁯₠-⃏←-⇿∀-⋿─-◿☀-⛿ -ÿ]/;
const clean = (t) => Array.from(String(t)).map((ch) => (ok.test(ch) || ch === '\n' ? ch : '?')).join('').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

function buildLessonPdf({ title, courseTitle, teacher, lang, items, generatedOn }) {
  const fr = lang === 'fr';
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 56, bottom: 56, left: 54, right: 54 }, info: { Title: clean(title), Author: 'Learning Local' } });
    const chunks = []; doc.on('data', (c) => chunks.push(c)); doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject);
    doc.registerFont('r', FONT('DejaVuSans.ttf')); doc.registerFont('b', FONT('DejaVuSans-Bold.ttf')); doc.registerFont('m', FONT('DejaVuSansMono.ttf'));
    const BLUE = '#0b6fd6'; const INK = '#12231f';
    doc.rect(0, 0, doc.page.width, 92).fill(BLUE);
    doc.fillColor('#fff').font('b').fontSize(11).text('Learning Local', 54, 24);
    doc.font('b').fontSize(18).text(clean(title), 54, 42, { width: doc.page.width - 108 });
    doc.fillColor(INK); doc.y = 110;
    doc.font('r').fontSize(10).fillColor('#51606f')
      .text(clean(`${courseTitle} · ${fr ? 'Enseignant virtuel (IA)' : 'Virtual teacher (AI)'}: ${teacher} · ${generatedOn}`), 54, doc.y, { width: doc.page.width - 108 });
    doc.moveDown(1).fillColor(INK);

    const inline = (text, base) => { // **bold** segments
      const parts = clean(text).split(/(\*\*[^*]+\*\*)/g).filter((x) => x !== '');
      parts.forEach((p, i) => {
        const bold = /^\*\*[^*]+\*\*$/.test(p);
        doc.font(bold ? 'b' : base).text(bold ? p.slice(2, -2) : p.replace(/[*_`]/g, ''), { continued: i < parts.length - 1, lineGap: 3 });
      });
      if (!parts.length) doc.text('');
    };
    items.forEach((content, idx) => {
      if (idx > 0) { doc.moveDown(.6); doc.moveTo(54, doc.y).lineTo(doc.page.width - 54, doc.y).strokeColor('#cfe6ff').lineWidth(1).stroke(); doc.moveDown(.8); }
      const blocks = String(content).split(/```([a-zA-Z]*)\n?([\s\S]*?)```/g);
      for (let i = 0; i < blocks.length; i += 3) {
        const text = blocks[i] || '';
        text.split('\n').forEach((line) => {
          const l = line.trimEnd();
          if (!l.trim()) { doc.moveDown(.35); return; }
          const h = /^#{1,4}\s+(.*)$/.exec(l);
          if (h) { doc.moveDown(.3).font('b').fontSize(13).fillColor(BLUE).text(clean(h[1].replace(/[*_`]/g, '')), { lineGap: 3 }).fillColor(INK).fontSize(11); return; }
          if (/^-{3,}$/.test(l.trim())) { doc.moveDown(.3); return; }
          doc.fontSize(11).fillColor(INK);
          const b = /^\s*[-*•]\s+(.*)$/.exec(l); const n = /^\s*(\d+)[.)]\s+(.*)$/.exec(l);
          if (b) { doc.font('r').text('•  ', { continued: true }); inline(b[1], 'r'); }
          else if (n) { doc.font('b').text(`${n[1]}.  `, { continued: true }); inline(n[2], 'r'); }
          else inline(l, 'r');
        });
        if (i + 2 < blocks.length) {
          const lang2 = (blocks[i + 1] || '').toLowerCase(); const code = blocks[i + 2] || '';
          if (/svg|xml/.test(lang2) || /^\s*<svg/i.test(code)) {
            doc.moveDown(.3).font('r').fontSize(10).fillColor('#51606f').text(fr ? '[Schéma ou dessin : à voir dans l\'application]' : '[Drawing: see it in the app]').fillColor(INK).fontSize(11);
          } else {
            doc.moveDown(.3).font('m').fontSize(9).fillColor('#0f172a').text(clean(code.trimEnd()), { lineGap: 2 }).font('r').fontSize(11).fillColor(INK); doc.moveDown(.3);
          }
        }
      }
    });
    doc.moveDown(1.5).font('r').fontSize(8.5).fillColor('#51606f')
      .text(fr ? 'Ce document a été rédigé par un enseignant virtuel (intelligence artificielle) et peut contenir des erreurs : vérifiez les informations importantes auprès d\'une source fiable.'
        : 'This document was written by a virtual teacher (artificial intelligence) and may contain mistakes: check important facts with a reliable source.', { width: doc.page.width - 108 });
    doc.end();
  });
}
module.exports = { buildLessonPdf };
