// Starter showing every sketch.js primitive once. Copy into scripts/work/<feature-slug>/diagrams.js,
// replace with real components, then: node work/<slug>/diagrams.js work/<slug>/img
// Full real-world usage: examples/diagrams.example.js. Style rules: references/visual-style-guide.md
const path = require('path');
const { Sketch, C, sequence } = require(process.env.SKETCH_LIB || path.resolve(__dirname, '../../lib/sketch'));

const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'img'));

// ---------- Boxes, cylinder, diamond, person, arrows ----------
{
  const s = new Sketch(1200, 520, 11);                                   // width, height, seed
  s.text(600, 34, 'Arsitektur TODO', { size: 26, bold: true });
  const user = s.person(70, 160, 'Admin');
  const ui = s.rect(150, 110, 230, 95, { fill: C.violet, label: ['Admin UI', '/route'] }); // first line = title
  s.arrow([user.r, [ui.x, user.r[1]]]);
  const api = s.rect(470, 110, 260, 95, { fill: C.violet, label: ['API', '/api/resource'] });
  s.arrow([ui.r, api.l], { label: 'JSON' });
  const db = s.cylinder(470, 290, 260, 120, { fill: C.blue, label: ['table_name', 'central DB'] });
  s.arrow([api.b, db.t], { both: true, label: 'read / write' });
  const gate = s.diamond(960, 160, 190, 110, { fill: C.yellow, label: 'Valid?' });
  s.arrow([api.r, gate.l]);
  s.arrow([gate.b, [960, 350]], { dash: true, label: 'tidak' });            // dashed = fallback/optional
  s.rect(860, 350, 200, 70, { fill: C.red, label: ['Error 422', 'per field'], size: 16 });
  s.save(`${OUT}/d-architecture.png`);
}

// ---------- Sequence diagram ----------
{
  const s = new Sketch(1200, 800, 21);
  const end = sequence(s, [
    { key: 'c', label: 'Client', x: 140, color: C.gray },
    { key: 'api', label: 'API', x: 520, color: C.violet },
    { key: 'svc', label: 'Service', x: 900, color: C.green },
  ], [
    { from: 'c', to: 'api', text: 'POST /api/resource', n: 1 },
    { from: 'api', to: 'svc', text: 'doWork()', n: 2, hl: '#fff3bf' },            // yellow = changed
    { from: 'svc', self: true, text: 'important reorder\nhappens here', n: 3, hl: '#ffd8a8' }, // orange = key fix
    { from: 'svc', to: 'api', text: 'result', ret: true, n: 4 },                    // ret = dashed return
    { from: 'api', to: 'c', text: '200 OK', ret: true, n: 5 },
    { note: 'Out of scope: TODO (tiket terpisah)', over: ['c', 'svc'], color: C.red },
  ], { top: 20, bw: 200 });
  s.h = end + 10;                                                          // fit canvas to content
  s.save(`${OUT}/d-sequence.png`);
}

console.log(`diagrams -> ${OUT}`);
