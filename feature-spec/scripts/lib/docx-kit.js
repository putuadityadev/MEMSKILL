// Feature Spec document kit: opinionated docx-js components with a consistent visual system.
// Usage: const k = require('./docx-kit').create({ title: 'My Feature', version: '1.0' });
//        k.add(k.H1('TL;DR'), k.Callout('note', null, ['...'])); await k.save('out.docx');
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType,
  BorderStyle, ShadingType, ImageRun, Header, Footer, PageNumber, LevelFormat, PageBreak, VerticalAlign,
  TableLayoutType, LineRuleType,
} = require('docx');

const THEME = {
  font: 'Segoe UI', mono: 'Consolas',
  ink: '1E1E2E', muted: '6C757D', accent: '5B3FD1', accentLight: 'EFEBFF', line: 'DAD4F5', headText: '3B2A8F',
  codeText: 'A61E4D', codeBg: 'F8F0FC', zebra: 'FAFAFD',
  tones: {
    info: { bar: '1971C2', bg: 'E7F5FF' }, ok: { bar: '2B8A3E', bg: 'EBFBEE' }, warn: { bar: 'E8590C', bg: 'FFF4E6' },
    danger: { bar: 'C92A2A', bg: 'FFF5F5' }, note: { bar: '5B3FD1', bg: 'EFEBFF' }, gray: { bar: '868E96', bg: 'F1F3F5' },
  },
};
// A4 width minus 0.75in margins on both sides, in DXA.
const CW = 9746;
const AUTO = LineRuleType.AUTO;

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), data: b };
}

function create(opts = {}) {
  const T = { ...THEME, ...(opts.theme || {}) };
  const title = opts.title || 'Feature Spec';
  const version = opts.version || '1.0';
  const imgDir = opts.imgDir || process.cwd();
  const body = [];
  const numRefs = [];
  let h1n = 0, h2n = 0, numCount = 0;

  const add = (...xs) => xs.forEach((x) => (Array.isArray(x) ? body.push(...x) : body.push(x)));

  // Inline markup: **bold**, `code`, and **`bold code`**. Avoid '*' inside backticks.
  function runs(text, o = {}) {
    const codeRun = (t, bold) => new TextRun({ text: t, bold, font: T.mono, size: (o.size || 20) - 2, color: T.codeText, shading: { type: ShadingType.CLEAR, fill: T.codeBg, color: 'auto' } });
    return String(text).split(/(\*\*[^*]+\*\*|`[^`*]+`)/g).filter(Boolean).flatMap((p) => {
      if (p.startsWith('**')) {
        return p.slice(2, -2).split(/(`[^`]+`)/g).filter(Boolean).map((q) => (q.startsWith('`')
          ? codeRun(q.slice(1, -1), true)
          : new TextRun({ text: q, bold: true, size: o.size, color: o.color || T.ink, font: T.font })));
      }
      if (p.startsWith('`')) return codeRun(p.slice(1, -1), false);
      return new TextRun({ text: p, size: o.size, color: o.color || T.ink, bold: o.bold, italics: o.italics, font: T.font });
    });
  }

  const P = (text, o = {}) => new Paragraph({ children: runs(text, o), spacing: { after: o.after ?? 120, before: o.before ?? 0, line: 276, lineRule: AUTO }, alignment: o.align, keepNext: o.keepNext });
  const Small = (text, o = {}) => P(text, { size: 17, color: T.muted, ...o });
  const spacer = (after = 120) => new Paragraph({ spacing: { after, before: 0 }, children: [] });
  const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

  const H1 = (text) => {
    h1n++; h2n = 0;
    return new Paragraph({
      heading: HeadingLevel.HEADING_1, keepNext: true, spacing: { before: 360, after: 160 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: T.accent, space: 6 } },
      children: [new TextRun({ text: `${h1n}  `, color: T.accent, bold: true, size: 34, font: T.font }), new TextRun({ text, bold: true, size: 34, color: T.ink, font: T.font })],
    });
  };
  const H2 = (text) => {
    h2n++;
    return new Paragraph({
      heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 260, after: 100 },
      children: [new TextRun({ text: `${h1n}.${h2n}  `, color: T.accent, bold: true, size: 25, font: T.font }), new TextRun({ text, bold: true, size: 25, color: T.ink, font: T.font })],
    });
  };
  const H3 = (text, color = T.ink) => new Paragraph({ keepNext: true, spacing: { before: 180, after: 80 }, children: [new TextRun({ text, bold: true, size: 22, color, font: T.font })] });

  const Bullets = (items, o = {}) => items.map((t) => new Paragraph({ numbering: { reference: 'bul', level: o.level || 0 }, children: runs(t, { size: o.size }), spacing: { after: 60, line: 264, lineRule: AUTO } }));
  const Numbered = (items, o = {}) => {
    const ref = `num${numCount++}`;
    numRefs.push(ref);
    return items.map((t) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t, { size: o.size }), spacing: { after: 70, line: 264, lineRule: AUTO } }));
  };
  const Checks = (items, o = {}) => items.map((t) => new Paragraph({
    indent: { left: 400, hanging: 340 }, spacing: { after: 70, line: 264, lineRule: AUTO },
    children: [new TextRun({ text: '☐  ', font: 'Segoe UI Symbol', size: 22, color: T.accent }), ...runs(t, { size: o.size })],
  }));

  const border = (c = T.line, s = 4) => ({ style: BorderStyle.SINGLE, size: s, color: c });
  const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE };

  function cell(content, w, o = {}) {
    const paras = (Array.isArray(content) ? content : [content]).map((c) => (c instanceof Paragraph || c instanceof Table ? c
      : new Paragraph({ children: runs(c, { size: o.size || 18, bold: o.bold, color: o.color }), spacing: { after: 30, line: 252, lineRule: AUTO }, alignment: o.align })));
    return new TableCell({
      width: { size: w, type: WidthType.DXA }, children: paras, verticalAlign: o.valign || VerticalAlign.TOP,
      shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
      margins: { top: 70, bottom: 70, left: 110, right: 110 },
      borders: o.borders || { top: border(), bottom: border(), left: border(), right: border() },
    });
  }

  // Full-width table. widths are relative weights; headers may be null.
  function Tbl(headers, rows, widths, o = {}) {
    const total = widths.reduce((a, b) => a + b, 0);
    const sc = widths.map((w) => Math.round((w / total) * CW));
    sc[sc.length - 1] += CW - sc.reduce((a, b) => a + b, 0);
    const trs = [];
    if (headers) trs.push(new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, sc[i], { bold: true, fill: T.accentLight, size: 18, color: T.headText })) }));
    rows.forEach((r, ri) => trs.push(new TableRow({
      cantSplit: true,
      children: r.map((c, i) => cell(c, sc[i], { fill: o.zebra !== false && ri % 2 === 1 ? T.zebra : (o.firstColFill && i === 0 ? o.firstColFill : undefined), size: o.size || 18 })),
    })));
    return [new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: sc, rows: trs, layout: TableLayoutType.FIXED }), spacer(80)];
  }

  function box(children, { fill, borders, margins }) {
    return new Table({
      width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], layout: TableLayoutType.FIXED,
      rows: [new TableRow({ children: [new TableCell({ width: { size: CW, type: WidthType.DXA }, children, shading: { type: ShadingType.CLEAR, fill, color: 'auto' }, margins, borders })] })],
    });
  }

  // tone: note | info | warn | danger | ok | gray. Body lines starting with '- ' become bullets.
  function Callout(tone, heading, lines) {
    const t = T.tones[tone];
    const kids = [];
    if (heading) kids.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: heading, bold: true, color: t.bar, size: 20, font: T.font })] }));
    (Array.isArray(lines) ? lines : [lines]).forEach((b) => {
      if (b instanceof Paragraph) kids.push(b);
      else if (b.startsWith('- ')) kids.push(new Paragraph({ numbering: { reference: 'bul', level: 0 }, children: runs(b.slice(2), { size: 19 }), spacing: { after: 40 } }));
      else kids.push(new Paragraph({ children: runs(b, { size: 19 }), spacing: { after: 60, line: 264, lineRule: AUTO } }));
    });
    return [box(kids, { fill: t.bg, margins: { top: 120, bottom: 100, left: 220, right: 200 }, borders: { left: { style: BorderStyle.SINGLE, size: 36, color: t.bar }, top: NONE, bottom: NONE, right: NONE } }), spacer(140)];
  }

  // Keep lines <= ~90 chars; long lines wrap awkwardly.
  function Code(lines) {
    const kids = lines.map((l) => new Paragraph({ spacing: { after: 0, line: 250, lineRule: AUTO }, children: [new TextRun({ text: l || ' ', font: T.mono, size: 15, color: '343A40' })] }));
    const b = border('E3E5E8');
    return [box(kids, { fill: 'F4F5F7', margins: { top: 120, bottom: 120, left: 200, right: 200 }, borders: { top: b, bottom: b, left: b, right: b } }), spacer(140)];
  }

  // file: absolute path or relative to imgDir. widthPx max ~648 for full content width.
  function Figure(file, caption, widthPx = 648) {
    const f = path.isAbsolute(file) ? file : path.join(imgDir, file);
    const { w, h, data } = pngSize(f);
    return [
      new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 80, after: 40, line: 240, lineRule: AUTO }, children: [new ImageRun({ type: 'png', data, transformation: { width: widthPx, height: Math.round((widthPx * h) / w) }, altText: { title: caption, description: caption, name: path.basename(f) } })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: caption, italics: true, size: 17, color: T.muted, font: T.font })] }),
    ];
  }

  // meta: array of [label, value]; rendered two pairs per row.
  function cover({ eyebrow = 'FEATURE SPEC', heading, subtitle, meta = [] }) {
    const rows = [];
    for (let i = 0; i < meta.length; i += 2) {
      const a = meta[i], b = meta[i + 1] || ['', ''];
      rows.push([`**${a[0]}**`, a[1], b[0] ? `**${b[0]}**` : '', b[1]]);
    }
    return [
      new Paragraph({ spacing: { before: 360, after: 120 }, children: [new TextRun({ text: eyebrow, bold: true, size: 22, color: T.accent, font: T.font, characterSpacing: 60 })] }),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: heading, bold: true, size: 60, color: T.ink, font: T.font })] }),
      new Paragraph({ spacing: { after: 360, line: 276, lineRule: AUTO }, children: [new TextRun({ text: subtitle, size: 26, color: T.muted, font: T.font })] }),
      ...Tbl(null, rows, [14, 38, 14, 34], { zebra: false }),
      spacer(80),
    ];
  }

  function toc(items) {
    const tocP = (t, i) => new Paragraph({ spacing: { after: 50 }, children: [new TextRun({ text: `${i + 1}   `, bold: true, color: T.accent, size: 20, font: T.font }), new TextRun({ text: t, size: 20, font: T.font })] });
    const half = Math.ceil(items.length / 2);
    const col = (list, offset) => new TableCell({ width: { size: CW / 2, type: WidthType.DXA }, borders: NO_BORDERS, children: list.map((t, i) => tocP(t, i + offset)) });
    return [H3('Daftar isi'), new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW / 2, CW / 2], layout: TableLayoutType.FIXED, rows: [new TableRow({ children: [col(items.slice(0, half), 0), col(items.slice(half), half)] })] })];
  }

  // IN / OUT / LATER columns; each item rendered as "- item".
  function scopeTable({ inScope = [], out = [], later = [] }, headings = ['IN (dikerjakan)', 'OUT (tidak / tiket terpisah)', 'LATER (berikutnya)']) {
    const col = (items) => items.map((t, i) => P(`- ${t}`, { size: 18, after: i === items.length - 1 ? 0 : 50 }));
    return Tbl(headings, [[col(inScope), col(out), col(later)]], [36, 36, 28], { zebra: false });
  }

  // tone: info (story 1), ok (story 2), warn (story 3), note, danger.
  function storyHeader(code, heading, tone, estimate, dependency) {
    const t = T.tones[tone];
    const kids = [
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: code, bold: true, color: t.bar, size: 20, font: T.font }), new TextRun({ text: `   ${heading}`, bold: true, size: 26, color: T.ink, font: T.font })] }),
      new Paragraph({ spacing: { after: 0 }, children: [
        new TextRun({ text: 'Estimasi: ', size: 18, color: T.muted, font: T.font }), new TextRun({ text: estimate, bold: true, size: 18, font: T.font }),
        new TextRun({ text: '     Dependensi: ', size: 18, color: T.muted, font: T.font }), new TextRun({ text: dependency, bold: true, size: 18, font: T.font }),
      ] }),
    ];
    return [box(kids, { fill: t.bg, margins: { top: 140, bottom: 140, left: 240, right: 200 }, borders: { top: { style: BorderStyle.SINGLE, size: 24, color: t.bar }, left: NONE, right: NONE, bottom: NONE } }), spacer(100)];
  }

  const AC = (rows) => Tbl(['#', 'Given', 'When', 'Then'], rows, [6, 30, 28, 36]);
  const TC = (rows) => Tbl(['ID', 'Skenario', 'Langkah', 'Expected', 'Prio'], rows, [10, 22, 32, 30, 7], { size: 17 });

  async function save(outFile, meta = {}) {
    const doc = new Document({
      creator: meta.creator || 'Feature Spec', title, description: meta.description || title,
      styles: {
        default: { document: { run: { font: T.font, size: 20, color: T.ink }, paragraph: { spacing: { line: 276, lineRule: AUTO } } } },
        paragraphStyles: [
          { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 34, bold: true, font: T.font }, paragraph: { outlineLevel: 0 } },
          { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 25, bold: true, font: T.font }, paragraph: { outlineLevel: 1 } },
        ],
      },
      numbering: {
        config: [
          { reference: 'bul', levels: [
            { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } }, run: { color: T.accent } } },
            { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 800, hanging: 260 } } } },
          ] },
          ...numRefs.map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 320 } }, run: { bold: true, color: T.accent } } }] })),
        ],
      },
      sections: [{
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1080, bottom: 1000, left: 1080, right: 1080, header: 500, footer: 500 } } },
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: T.line, space: 4 } }, children: [
          new TextRun({ text: 'Feature Spec  ·  ', size: 16, color: T.muted, font: T.font }), new TextRun({ text: title, size: 16, bold: true, color: T.accent, font: T.font }), new TextRun({ text: `  ·  v${version}`, size: 16, color: T.muted, font: T.font }),
        ] })] }) },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
          new TextRun({ text: 'Hal. ', size: 16, color: T.muted, font: T.font }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: T.muted, font: T.font }),
          new TextRun({ text: ' / ', size: 16, color: T.muted, font: T.font }), new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: T.muted, font: T.font }),
        ] })] }) },
        children: body,
      }],
    });
    const buf = await Packer.toBuffer(doc);
    fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
    fs.writeFileSync(outFile, buf);
    return { file: outFile, bytes: buf.length };
  }

  return {
    THEME: T, add, runs, P, Small, spacer, pageBreak, H1, H2, H3, Bullets, Numbered, Checks, Tbl, Callout, Code, Figure,
    cover, toc, scopeTable, storyHeader, AC, TC, save,
  };
}

module.exports = { create, THEME, CW };
