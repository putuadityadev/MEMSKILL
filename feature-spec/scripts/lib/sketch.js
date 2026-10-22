// Excalidraw-style diagram engine: roughjs shapes + Virgil font, rendered to PNG via resvg.
// See scripts/README.md for the API overview and examples/diagrams.example.js for real usage.
const rough = require('roughjs');
const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const path = require('path');

const C = {
  blue: '#a5d8ff', green: '#b2f2bb', yellow: '#ffec99', red: '#ffc9c9',
  violet: '#d0bfff', orange: '#ffd8a8', gray: '#e9ecef', teal: '#96f2d7', pink: '#fcc2d7', white: '#ffffff',
};
const INK = '#1e1e1e';
const FONT = process.env.SKETCH_FONT || path.join(__dirname, '..', 'fonts', 'Virgil.ttf');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

class Sketch {
  constructor(w, h, seed = 7) {
    this.w = w; this.h = h; this.g = rough.generator(); this.seed = seed;
    this.layers = { bg: [], fg: [], txt: [] };
  }
  _o(opts = {}) {
    return {
      seed: this.seed++, roughness: opts.roughness ?? 1.1, bowing: 1, stroke: opts.stroke || INK,
      strokeWidth: opts.sw ?? 1.8, fill: opts.fill, fillStyle: opts.fillStyle || 'hachure',
      hachureGap: opts.gap ?? 7, fillWeight: opts.fw ?? 1.4, hachureAngle: -41,
    };
  }
  _push(d, opts = {}, layer = 'fg') {
    for (const p of this.g.toPaths(d)) {
      const dash = opts.dash && p.fill === 'none' && p.stroke === (opts.stroke || INK) ? ' stroke-dasharray="9 7"' : '';
      this.layers[layer].push(`<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round"${dash}/>`);
    }
  }
  text(x, y, lines, o = {}) {
    lines = Array.isArray(lines) ? lines : String(lines).split('\n');
    const size = o.size || 18, lh = size * (o.lh || 1.3), anchor = o.anchor || 'middle';
    const color = o.color || INK;
    const y0 = o.valign === 'top' ? y + size : y - ((lines.length - 1) * lh) / 2 + size * 0.35;
    const bold = o.bold ? ` stroke="${color}" stroke-width="${size / 28}"` : '';
    lines.forEach((ln, i) => {
      const s = o.mono ? 0.95 : 1;
      this.layers.txt.push(`<text x="${x}" y="${y0 + i * lh}" font-family="Virgil" font-size="${size * s}" fill="${color}" text-anchor="${anchor}"${bold}>${esc(ln)}</text>`);
    });
  }
  tw(str, size = 18) { return String(str).length * size * 0.57; }
  _shapeText(cx, cy, label, o) {
    if (label == null) return;
    const lines = Array.isArray(label) ? label : String(label).split('\n');
    if (o.title) {
      const size = o.size || 18;
      this.text(cx, cy - ((lines.length - 1) * size * 1.3) / 2 - 2, [lines[0]], { size: size * 1.12, bold: true, color: o.textColor });
      if (lines.length > 1) this.text(cx, cy + (size * 1.3) / 2 + 2, lines.slice(1), { size: size * 0.9, color: o.textColor || '#343a40' });
    } else this.text(cx, cy, lines, { size: o.size || 18, color: o.textColor, bold: o.bold });
  }
  rect(x, y, w, h, o = {}) {
    const r = o.r ?? 14;
    const d = `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;
    this._push(this.g.path(d, this._o(o)), o, o.layer || 'fg');
    this._shapeText(x + w / 2, y + h / 2, o.label, { title: o.title !== false && Array.isArray(o.label) && o.label.length > 1, ...o });
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, t: [x + w / 2, y], b: [x + w / 2, y + h], l: [x, y + h / 2], r: [x + w, y + h / 2] };
  }
  plainRect(x, y, w, h, fill = '#fff', layer = 'fg') {
    this.layers[layer].push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`);
  }
  ellipse(cx, cy, w, h, o = {}) {
    this._push(this.g.ellipse(cx, cy, w, h, this._o(o)), o);
    this._shapeText(cx, cy, o.label, { title: Array.isArray(o.label) && o.label.length > 1, ...o });
    return { cx, cy, t: [cx, cy - h / 2], b: [cx, cy + h / 2], l: [cx - w / 2, cy], r: [cx + w / 2, cy] };
  }
  diamond(cx, cy, w, h, o = {}) {
    this._push(this.g.polygon([[cx, cy - h / 2], [cx + w / 2, cy], [cx, cy + h / 2], [cx - w / 2, cy]], this._o(o)), o);
    this._shapeText(cx, cy, o.label, { ...o, title: false });
    return { cx, cy, t: [cx, cy - h / 2], b: [cx, cy + h / 2], l: [cx - w / 2, cy], r: [cx + w / 2, cy] };
  }
  cylinder(x, y, w, h, o = {}) {
    const e = Math.min(26, h * 0.25);
    const body = `M${x} ${y + e / 2} L${x} ${y + h - e / 2} A${w / 2} ${e / 2} 0 0 0 ${x + w} ${y + h - e / 2} L${x + w} ${y + e / 2}`;
    this._push(this.g.path(`${body} A${w / 2} ${e / 2} 0 0 0 ${x} ${y + e / 2} Z`, { ...this._o(o), stroke: 'none' }), { ...o });
    this._push(this.g.path(body, this._o({ ...o, fill: undefined })), o);
    this._push(this.g.ellipse(x + w / 2, y + e / 2, w, e, this._o({ ...o, fill: '#ffffff', fillStyle: 'solid' })), o);
    this._shapeText(x + w / 2, y + h / 2 + e / 3, o.label, { title: Array.isArray(o.label) && o.label.length > 1, ...o });
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, t: [x + w / 2, y], b: [x + w / 2, y + h], l: [x, y + h / 2], r: [x + w, y + h / 2] };
  }
  arrow(pts, o = {}) {
    const op = this._o({ ...o, roughness: o.roughness ?? 0.9, sw: o.sw ?? 1.7 });
    this._push(this.g.linearPath(pts, op), o);
    const head = (a, b) => {
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 15, s = 0.42;
      this._push(this.g.linearPath([[b[0] - L * Math.cos(ang - s), b[1] - L * Math.sin(ang - s)], b, [b[0] - L * Math.cos(ang + s), b[1] - L * Math.sin(ang + s)]], { ...op, seed: this.seed++ }), {});
    };
    if (o.head !== false) head(pts[pts.length - 2], pts[pts.length - 1]);
    if (o.both) head(pts[1], pts[0]);
    if (o.label) {
      const seg = o.seg ?? Math.floor((pts.length - 1) / 2);
      const a = pts[seg], b = pts[seg + 1];
      const mx = (a[0] + b[0]) / 2 + (o.dx || 0), my = (a[1] + b[1]) / 2 + (o.dy || 0);
      const lines = String(o.label).split('\n'), size = o.size || 15;
      const w = Math.max(...lines.map((l) => this.tw(l, size))) + 12, h = lines.length * size * 1.3 + 6;
      this.layers.txt.push(`<rect x="${mx - w / 2}" y="${my - h / 2}" width="${w}" height="${h}" fill="#ffffff" opacity="0.92" rx="4"/>`);
      this.text(mx, my, lines, { size, color: o.labelColor || '#495057' });
    }
  }
  line(pts, o = {}) { this.arrow(pts, { ...o, head: false }); }
  person(cx, cy, label, o = {}) {
    this._push(this.g.circle(cx, cy - 34, 22, this._o(o)), o);
    this._push(this.g.linearPath([[cx, cy - 23], [cx, cy + 6]], this._o()), {});
    this._push(this.g.linearPath([[cx - 16, cy - 12], [cx, cy - 16], [cx + 16, cy - 12]], this._o()), {});
    this._push(this.g.linearPath([[cx - 13, cy + 26], [cx, cy + 6], [cx + 13, cy + 26]], this._o()), {});
    if (label) this.text(cx, cy + 46, label, { size: 16 });
    return { cx, cy, r: [cx + 22, cy - 10], l: [cx - 22, cy - 10], b: [cx, cy + 56] };
  }
  svg() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}"><rect width="100%" height="100%" fill="#ffffff"/>${this.layers.bg.join('')}${this.layers.fg.join('')}${this.layers.txt.join('')}</svg>`;
  }
  save(file, scale = 2) {
    fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    const r = new Resvg(this.svg(), { font: { fontFiles: [FONT], loadSystemFonts: false, defaultFontFamily: 'Virgil' }, fitTo: { mode: 'zoom', value: scale } });
    fs.writeFileSync(file, r.render().asPng());
    return { file, w: this.w, h: this.h };
  }
}

// Sequence diagram helper
function sequence(sk, parts, msgs, o = {}) {
  const top = o.top ?? 30, bw = o.bw ?? 190, bh = 64;
  const X = {};
  parts.forEach((p) => {
    X[p.key] = p.x;
    sk.rect(p.x - bw / 2, top, bw, bh, { fill: p.color || C.gray, label: p.label, size: 16 });
  });
  let y = top + bh + 40;
  const startY = top + bh;
  const rows = [];
  msgs.forEach((m, i) => {
    if (m.note) {
      const xs = m.over.map((k) => X[k]);
      const lines = String(m.note).split('\n');
      let x1 = Math.min(...xs) - (m.pad ?? 80), x2 = Math.max(...xs) + (m.pad ?? 80);
      const need = Math.max(...lines.map((l) => sk.tw(l, 15))) + 40;
      if (x2 - x1 < need) { const c = (x1 + x2) / 2; x1 = c - need / 2; x2 = c + need / 2; }
      if (x1 < 10) { x2 += 10 - x1; x1 = 10; }
      if (x2 > sk.w - 10) { x1 -= x2 - (sk.w - 10); x2 = sk.w - 10; }
      const h = lines.length * 20 + 18;
      const ny = y;
      rows.push(() => sk.rect(x1, ny - 14, x2 - x1, h, { fill: m.color || C.yellow, label: lines, title: false, size: 15, r: 6, fillStyle: m.fillStyle || 'hachure' }));
      y += h + 22;
      return;
    }
    const lines = String(m.text).split('\n');
    const lh = lines.length * 19;
    if (m.self) {
      const x = X[m.from];
      y += lh - 8;
      const pts = [[x + 6, y - 8], [x + 60, y - 8], [x + 60, y + 22], [x + 8, y + 22]];
      const yy = y;
      rows.push(() => {
        if (m.hl) sk.rect(x + 66, yy - 18 - lh + 10, Math.max(...lines.map((l) => sk.tw(l, 15))) + 20, lh + 30, { fill: m.hl, fillStyle: 'solid', stroke: 'none', r: 8, layer: 'bg' });
        sk.arrow(pts, { sw: 1.5 });
        sk.text(x + 76, yy + 7 - (lines.length - 1) * 9.5, lines, { size: 15, anchor: 'start', color: m.hl ? INK : '#343a40' });
        sk.text(x - 8, yy - 6, `${m.n ?? ''}`, { size: 14, anchor: 'end', color: '#868e96' });
      });
      y += 52;
      return;
    }
    y += lh - 6;
    const x1 = X[m.from], x2 = X[m.to], yy = y;
    rows.push(() => {
      const dir = x2 > x1 ? 1 : -1;
      const mid = (x1 + x2) / 2;
      if (m.hl) sk.rect(Math.min(x1, x2) + 12, yy - lh - 8, Math.abs(x2 - x1) - 24, lh + 18, { fill: m.hl, fillStyle: 'solid', stroke: 'none', r: 8, layer: 'bg' });
      sk.arrow([[x1 + dir * 4, yy], [x2 - dir * 6, yy]], { dash: m.ret, sw: 1.6, roughness: 0.6 });
      sk.text(mid, yy - 12 - (lines.length - 1) * 19, lines, { size: 15, color: m.ret ? '#495057' : INK, lh: 1.25 });
      if (m.n) sk.text(Math.min(x1, x2) + (dir > 0 ? 18 : Math.abs(x2 - x1) - 18), yy + 18, `${m.n}`, { size: 13, color: '#868e96' });
    });
    y += 34;
  });
  const endY = y + 10;
  parts.forEach((p) => sk.line([[p.x, startY], [p.x, endY]], { dash: true, sw: 1.2, stroke: '#868e96', roughness: 0.4 }));
  rows.forEach((f) => f());
  return endY;
}

module.exports = { Sketch, C, INK, sequence };
