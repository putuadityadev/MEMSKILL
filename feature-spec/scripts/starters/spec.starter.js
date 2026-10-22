// Starter for a new Feature Spec. Copy into scripts/work/<feature-slug>/spec.js, fill every TODO, then:
//   node work/<slug>/spec.js ../../docs/FeatureSpec-<Name>.docx work/<slug>/img
// Section order and required content: references/document-blueprint.md
const path = require('path');
const kit = require(process.env.SPEC_LIB || path.resolve(__dirname, '../../lib/docx-kit'));

const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'FeatureSpec.docx'));
const IMG = path.resolve(process.argv[3] || path.join(__dirname, 'img'));

const k = kit.create({ title: 'TODO Feature Name', version: '1.0', imgDir: IMG });
const {
  THEME, add, P, H1, H2, H3, Bullets, Numbered, Checks, Tbl, Callout, Code, Figure,
  cover, toc, scopeTable, storyHeader, AC, TC, pageBreak,
} = k;

// ---------- Cover ----------
add(cover({
  heading: 'TODO Feature Name',
  subtitle: 'TODO one sentence: what and where',
  meta: [
    ['Status', 'Ready for Review'], ['Versi', '1.0'],
    ['Owner', 'TODO'], ['Tanggal', 'TODO'],
    ['Pelaksana', 'TODO'], ['Estimasi', 'TODO'],
    ['Repo', 'TODO'], ['Epic', 'TODO'],
  ],
}));
add(H3('Cara membaca dokumen ini'));
add(Tbl(['Peran', 'Wajib baca', 'Opsional'], [
  ['**Lead / reviewer**', 'Bagian 1-4, 9, 11', 'Lainnya'],
  ['**Developer**', 'Semua; mulai dari **Bagian 8 (Instruksi Dev)** lalu story yang dikerjakan', '-'],
  ['**QA**', 'Bagian 1, 3, 7, 10', 'Bagian 6 (diagram alur)'],
], [22, 55, 23]));
add(toc(['TL;DR', 'Latar belakang, tujuan & metrik', 'Scope', 'Keputusan yang sudah disepakati', 'Kondisi sekarang vs target', 'Desain solusi', 'Edge cases & aturan', 'Instruksi untuk Developer', 'Epic & Story breakdown', 'QA test cases per story', 'Rollout, rollback & monitoring', 'Risiko & open questions', 'Lampiran']));
add(pageBreak());

// ---------- 1 TL;DR ----------
add(H1('TL;DR'));
add(Callout('note', null, ['TODO masalah sekarang.', 'TODO solusi.', 'TODO kenapa scalable/aman.']));
// add(Figure('d1-asis-tobe.png', 'Gambar 1 - Kondisi sekarang vs target'));

// ---------- 2 Background ----------
add(H1('Latar belakang, tujuan & metrik'));
add(H2('Masalah'));
add(Bullets(['TODO']));
add(H2('Tujuan'));
add(Tbl(['#', 'Tujuan'], [['G1', 'TODO']], [8, 92]));
add(H2('Metrik keberhasilan'));
add(Tbl(['Metrik', 'Target'], [['TODO', 'TODO']], [62, 38]));

// ---------- 3 Scope ----------
add(H1('Scope'));
add(scopeTable({ inScope: ['TODO'], out: ['TODO'], later: ['TODO'] }));
add(Callout('warn', 'Jaga scope', ['Temuan di kolom OUT dikerjakan sebagai **tiket terpisah**. **Jangan dikerjakan di epic ini.**']));

// ---------- 4 Decisions ----------
add(H1('Keputusan yang sudah disepakati'));
add(Tbl(['#', 'Keputusan', 'Alasan'], [['D1', 'TODO', 'TODO']], [7, 43, 50]));

// ---------- 5 As-Is ----------
add(H1('Kondisi sekarang vs target'));
add(Tbl(['Area', 'Kondisi sekarang', 'Titik kode'], [['TODO', 'TODO', '`path/to/File.php` `method` (~10-20)']], [15, 45, 40], { size: 17 }));
add(Callout('danger', 'Penting: TODO insight non-obvious', ['TODO']));

// ---------- 6 Design ----------
add(H1('Desain solusi'));
add(H2('Arsitektur'));
add(Tbl(['Komponen (baru)', 'Tanggung jawab', 'Lokasi usulan'], [['`TODO`', 'TODO', '`TODO/`']], [30, 42, 28], { size: 17 }));
add(H2('Alur pengguna'));
add(H2('Wireframe'));
add(H2('Model data'));
add(H2('Kontrak & schema'));
add(H2('Logika inti'));
add(Code(['// TODO pseudo-code, keep lines <= 90 chars']));
add(H2('Alur runtime per story'));
add(H2('Kontrak API'));
add(Tbl(['Method', 'Endpoint', 'Fungsi'], [['GET', '`/TODO`', 'TODO']], [11, 41, 48], { size: 17 }));
add(H2('Aturan keamanan'));
add(Bullets(['TODO']));

// ---------- 7 Edge cases ----------
add(H1('Edge cases & aturan'));
add(Tbl(['Kondisi', 'Perilaku sistem'], [['TODO', 'TODO']], [42, 58]));

// ---------- 8 Dev instructions ----------
add(H1('Instruksi untuk Developer'));
add(Callout('note', 'Baca ini dulu sebelum menulis satu baris kode', ['Jika ada item yang belum bisa dicentang, **kabari Lead dulu**.']));
add(H2('Checklist sebelum mulai (Definition of Ready)'));
add(Checks(['TODO']));
add(H2('Aturan main selama coding'));
add(Tbl(['Lakukan', 'Hindari'], [['TODO', 'TODO']], [55, 45]));
add(H2('Definition of Done'));
add(Checks(['TODO']));

// ---------- 9 Epic & stories ----------
add(H1('Epic & Story breakdown'));
// add(Figure('d9-epic-timeline.png', 'Gambar 9 - Epic, dependensi, dan rencana waktu'));
add(storyHeader('STORY 1', 'TODO', 'info', 'TODO hari', 'tidak ada'));
add(P('**Sebagai** TODO, **saya ingin** TODO, **agar** TODO.'));
add(H3('Tasks'));
add(Tbl(['Area', 'Task'], [['BE', 'TODO'], ['FE', 'TODO']], [18, 82], { size: 17 }));
add(H3('Acceptance Criteria'));
add(AC([['1', 'TODO', 'TODO', 'TODO']]));
// add(pageBreak()); add(storyHeader('STORY 2', ...)) for every next story

// ---------- 10 QA ----------
add(pageBreak());
add(H1('QA test cases per story'));
add(Callout('info', 'Persiapan QA', ['- Lingkungan: TODO', '- Prioritas: **P1** = blocker rilis, **P2** = wajib sebelum rollout berikutnya, **P3** = nice to have.']));
add(H2('Story 1 - TODO'));
add(TC([['S1-01', 'TODO', 'TODO', 'TODO', 'P1']]));

// ---------- 11 Rollout ----------
add(H1('Rollout, rollback & monitoring'));
add(Numbered(['TODO']));

// ---------- 12 Risks & OQ ----------
add(H1('Risiko & open questions'));
add(Tbl(['Risiko', 'Dampak', 'Mitigasi'], [['TODO', 'TODO', 'TODO']], [32, 24, 44]));
add(Tbl(['#', 'Pertanyaan', 'Owner', 'Batas'], [['Q1', 'TODO', 'TODO', 'TODO']], [6, 60, 12, 22]));

// ---------- 13 Appendix ----------
add(H1('Lampiran'));
add(Checks(['TODO']));

k.save(OUT).then((r) => console.log(`wrote ${r.file} (${r.bytes} bytes)`));
