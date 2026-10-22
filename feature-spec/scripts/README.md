# Feature Spec Tooling

Tooling untuk Fase 3–4 skill `lean-feature-spec`: diagram hand-drawn ala Excalidraw + dokumen .docx bergaya konsisten + render check visual.

```
scripts/
├── setup.sh                 install dependency, cek font, renderer, rasterizer
├── render_check.sh          docx -> pdf -> contact sheet PNG (4 halaman per gambar)
├── contact_sheet.py
├── lib/sketch.js            engine diagram
├── lib/docx-kit.js          komponen dokumen
├── starters/                kerangka kosong untuk fitur baru
├── examples/                contoh lengkap (referensi kualitas)
├── fonts/Virgil.ttf         font Excalidraw (SIL OFL 1.1)
├── work/                    (gitignored) folder kerja per fitur
└── out/                     (gitignored) hasil contoh
```

## 1. Setup (sekali)

Butuh Node.js ≥ 18 dan Python 3. LibreOffice opsional tapi sangat dianjurkan untuk review visual.

```bash
cd feature-spec/scripts
./setup.sh
npm run example          # 9 diagram + dokumen contoh -> out/
npm run render           # -> out/render/sheet1.png …
```

LibreOffice tidak terpasang dan tidak bisa `apt install`? Pakai versi portable:
```bash
curl -L -o lo.AppImage https://appimages.libreitalia.org/LibreOffice-24.2.1.2.basic-x86_64.AppImage
chmod +x lo.AppImage && ./lo.AppImage --appimage-extract
export SOFFICE=$PWD/squashfs-root/opt/libreoffice24.2/program/soffice
```

## 2. Alur membuat spec baru

```bash
SLUG=tenant-credentials
DOCS=/path/to/project/docs            # folder dokumentasi project
mkdir -p work/$SLUG
cp starters/diagrams.starter.js work/$SLUG/diagrams.js
cp starters/spec.starter.js     work/$SLUG/spec.js

# 1) gambar diagram, lalu BUKA setiap PNG dan periksa
node work/$SLUG/diagrams.js work/$SLUG/img

# 2) isi konten spec.js (ikuti references/document-blueprint.md), build
node work/$SLUG/spec.js $DOCS/FeatureSpec-Tenant-Credentials.docx work/$SLUG/img

# 3) render & review setiap halaman, perbaiki, ulangi
./render_check.sh $DOCS/FeatureSpec-Tenant-Credentials.docx work/$SLUG/render
```

Starter memuat library lewat path relatif `../../lib`. Kalau file kerja diletakkan di tempat lain, set `SPEC_LIB=/abs/path/scripts/lib/docx-kit` dan `SKETCH_LIB=/abs/path/scripts/lib/sketch`. Dependency npm tetap di-resolve dari folder `scripts/`.

## 3. API `lib/sketch.js` (diagram)

```js
const { Sketch, C, INK, sequence } = require('./lib/sketch');
const s = new Sketch(width, height, seed);   // seed membuat goresan deterministik
```

| Method | Return | Catatan |
|---|---|---|
| `rect(x, y, w, h, { fill, label, size, dash, r, stroke, fillStyle, title, textColor })` | `{x,y,w,h,cx,cy,t,b,l,r}` | `label` array → baris pertama jadi judul bold. `fillStyle: 'solid'` untuk badge/tombol |
| `ellipse(cx, cy, w, h, opts)` | anchor `t,b,l,r` | Start/end flowchart |
| `diamond(cx, cy, w, h, opts)` | anchor | Keputusan |
| `cylinder(x, y, w, h, opts)` | anchor | Database / cache |
| `person(cx, cy, label)` | anchor `l,r,b` | Aktor |
| `arrow(points, { label, dash, both, head, seg, dx, dy, size })` | – | `points` = array `[x,y]`; elbow = >2 titik. `seg` memilih segmen untuk label |
| `line(points, opts)` | – | Arrow tanpa kepala |
| `text(x, y, lines, { size, anchor, bold, color, valign })` | – | ASCII saja |
| `save(file, scale = 2)` | `{file,w,h}` | PNG 2× |
| `s.h = n` | – | Ubah tinggi kanvas sebelum `save` (dipakai setelah `sequence`) |

Anchor (`t` top, `b` bottom, `l` left, `r` right) dipakai untuk menyambung panah: `s.arrow([a.r, b.l])`.

**`sequence(s, participants, messages, { top, bw })`** → mengembalikan `endY`.
- participant: `{ key, label, x, color }`
- message: `{ from, to, text, n, ret, hl }` · self-call: `{ from, self: true, text, hl }` · note: `{ note, over: [keyA, keyB], color, pad }`
- `hl: '#fff3bf'` (kuning = berubah), `'#ffd8a8'` (oranye = perubahan kunci)

Palet `C`: `blue, green, yellow, red, violet, orange, gray, teal, pink, white` — makna warna di `references/visual-style-guide.md`.

## 4. API `lib/docx-kit.js` (dokumen)

```js
const k = require('./lib/docx-kit').create({ title, version, imgDir, theme });
k.add(k.H1('Judul'), k.P('Teks dengan **bold** dan `code`'));
await k.save('out.docx', { creator: 'Nama' });
```

| Komponen | Signature | Kegunaan |
|---|---|---|
| `cover` | `({ eyebrow, heading, subtitle, meta: [[label, value], …] })` | Halaman depan + tabel meta (2 pasang per baris) |
| `toc` | `(items[])` | Daftar isi 2 kolom |
| `H1` / `H2` / `H3` | `(text)` | H1/H2 dinomori otomatis (`1`, `1.1`) |
| `P` / `Small` | `(text, { size, color, italics, after })` | Paragraf dengan markup inline |
| `Bullets` / `Numbered` / `Checks` | `(items[])` | List; `Checks` = checkbox ☐ |
| `Tbl` | `(headers \| null, rows, widths, { size, zebra, firstColFill })` | `widths` = bobot relatif; sel boleh string atau array `Paragraph` |
| `Callout` | `(tone, heading \| null, lines[])` | tone `note/info/warn/danger/ok/gray`; baris diawali `- ` jadi bullet |
| `Code` | `(lines[])` | Baris ≤ ~90 karakter |
| `Figure` | `(file, caption, widthPx = 648)` | PNG relatif `imgDir`; tinggi dihitung dari header PNG |
| `scopeTable` | `({ inScope, out, later })` | Tabel IN/OUT/LATER |
| `storyHeader` | `(code, heading, tone, estimate, dependency)` | Kartu story |
| `AC` | `(rows)` | Tabel `# / Given / When / Then` |
| `TC` | `(rows)` | Tabel `ID / Skenario / Langkah / Expected / Prio` |
| `pageBreak` / `spacer` | `()` | Kontrol layout |

Markup inline: `**bold**`, `` `code` ``, `` **`bold code`** ``. Jangan taruh `*` di dalam backtick.

Tema: `create({ theme: { accent: '1971C2', accentLight: 'E7F5FF' } })` untuk mengganti warna brand.

## 5. Troubleshooting

| Gejala | Penyebab | Solusi |
|---|---|---|
| Gambar di docx hanya irisan tipis | Line spacing *exact* | Pakai `Figure` dari kit (sudah `lineRule: auto`); jangan buat paragraf gambar manual |
| Teks diagram tampil kotak/tofu | Karakter non-ASCII (→, ✓) | Ganti dengan `->`, `ok`, `x` |
| Label diagram menimpa garis/kotak | Posisi default di tengah segmen | Atur `seg`, `dx`, `dy` atau geser kotak |
| Note sequence terpotong | Kanvas terlalu pendek | `s.h = end + 10` sebelum `save` |
| `render_check.sh` exit 2 | LibreOffice tidak ditemukan | Set `SOFFICE` (lihat bagian 1) |
| Hanya PDF, tanpa sheet PNG | pymupdf belum terpasang | `./setup.sh` |
| Font dokumen berbeda di Mac | Segoe UI tidak ada | Normal; atau ganti `theme.font` |

## Lisensi aset

`fonts/Virgil.ttf` adalah font Virgil dari proyek Excalidraw (SIL Open Font License 1.1), dikonversi dari woff2 ke TTF tanpa perubahan glyph.
