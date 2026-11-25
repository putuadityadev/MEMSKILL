---
name: lean-feature-spec
description: Memandu AI dari ide fitur sampai dokumen Feature Spec (.docx) yang siap dikerjakan developer — lewat 5 fase - intake, analisis codebase, diskusi keputusan, produksi dokumen bergaya rapi dengan diagram hand-drawn ala Excalidraw, lalu review & adjustment. WAJIB dipakai setiap kali user minta "buatkan PRD", "TDD", "feature spec", "dokumen fitur", "dokumen sebelum develop", "breakdown epic/story + test case", atau bilang "aku mau develop fitur X" dan butuh dokumen untuk dev — walaupun user tidak menyebut nama skill ini. Menggantikan skill lama prd-tdd-writer.
---

# Lean Feature Spec

Skill ini mengubah satu permintaan fitur menjadi **satu dokumen Feature Spec** yang:

- **akurat terhadap codebase** (setiap klaim bisa ditelusuri ke file:baris),
- **berbasis keputusan yang sudah disepakati** dengan user (bukan tebakan AI),
- **lean**: setiap bagian menjawab pertanyaan yang *pasti* ditanyakan developer/QA, bagian yang tidak perlu dibuang,
- **enak dibaca**: .docx rapi dengan tipografi konsisten, callout, tabel, dan diagram hand-drawn ala Excalidraw,
- **langsung bisa dieksekusi**: instruksi dev (checklist sebelum mulai), Epic → Story dengan Acceptance Criteria, dan test case QA per story.

Dokumen ini menggantikan pasangan PRD + TDD terpisah. Untuk tim kecil (1–3 dev) pemisahan PRD/TDD/BRD hanya menambah dokumen tanpa menambah kejelasan — pembaca dan pelaksananya orang yang sama. Kalau user *eksplisit* minta PRD dan TDD terpisah, lihat bagian "Mode PRD/TDD terpisah" di `references/document-blueprint.md`.

---

## Alur kerja — 5 fase dengan gate

```
 FASE 0          FASE 1             FASE 2               FASE 3              FASE 4
 Intake   ──▶   Discovery   ──▶   Diskusi &     ──▶   Produksi     ──▶   Review &
 (tanya)        codebase          keputusan            dokumen             adjustment
   │               │                  │                    │                   │
 user jelaskan   AI baca kode,     AI kasih rekomendasi  diagram + docx      render, cek visual,
 fitur & goal    petakan kondisi   + pertanyaan; user    dari blueprint      serahkan, revisi
                 sekarang          menjawab               13 bagian           sampai user puas
```

**Aturan gate (tidak boleh dilanggar):**

| Gate | Syarat sebelum lanjut |
|---|---|
| 0 → 1 | Tujuan fitur, scope kasar, dan repo/folder yang relevan sudah diketahui |
| 1 → 2 | Ada "Kondisi sekarang" berbasis kode (dengan path file) — bukan asumsi |
| 2 → 3 | **User sudah menjawab** pertanyaan keputusan. AI tidak boleh menulis dokumen final sebelum ini |
| 3 → 4 | Dokumen lolos validasi struktur + sudah dirender dan dicek visual oleh AI sendiri |
| 4 → selesai | User menyatakan setuju, atau semua revisi sudah diterapkan |

### FASE 0 — Intake

Tujuan: memahami *apa* dan *kenapa* sebelum menyentuh kode.

- Kalau user belum menjelaskan, buka dengan pertanyaan singkat (maks 4):
  1. Fitur apa yang mau dikembangkan, dan masalah apa yang diselesaikan?
  2. Siapa penggunanya (admin/extranet, member, mobile app, sistem lain)?
  3. Scope yang sudah terbayang (yang pasti masuk / pasti tidak)?
  4. Repo/folder mana yang terlibat? (kalau belum jelas dari workspace)
- Kalau user sudah menjelaskan cukup detail (seperti "goals: X, scope: A/B/C, konsep di extranet: 1/2/3"), **jangan tanya ulang** — langsung ke Fase 1.
- Restate singkat dalam 2–3 kalimat supaya user bisa koreksi lebih awal.

### FASE 1 — Discovery codebase

Tujuan: memetakan kondisi nyata, titik perubahan, dan risiko tersembunyi. **Detail lengkap: `references/discovery-playbook.md`.**

Ringkasnya:
1. Pecah investigasi per repo/lapisan dan jalankan **paralel** kalau tool mendukung sub-agent (satu agent per repo). Kalau tidak ada sub-agent, kerjakan berurutan dengan urutan yang sama.
2. Setiap agent wajib mengembalikan fakta dengan `path:line`, tanpa menyalin nilai secret.
3. Verifikasi sendiri 2–5 titik kode paling kritis yang akan dijadikan dasar keputusan (jangan 100% percaya ringkasan agent).
4. Susun **Fact Sheet** internal (template di playbook) — ini bahan utama dokumen.

Output ke user di akhir fase ini: ringkasan "Kondisi sekarang" (tabel area → kondisi → dampak), temuan penting/insight non-obvious, dan temuan di luar scope (dicatat, tidak dikerjakan).

### FASE 2 — Diskusi & keputusan

Tujuan: semua keputusan arsitektur & produk disepakati **sebelum** menulis. **Detail: `references/discussion-playbook.md`.**

Format jawaban AI di fase ini:
1. **Kondisi sekarang** (dari Fase 1, ringkas).
2. **Rekomendasi teknis** — satu rekomendasi jelas + tabel opsi yang dipertimbangkan (✅/❌ dengan alasan 1 baris). Prinsip yang dipakai: `references/engineering-principles.md`.
3. **Sketsa desain** (data model, komponen, alur runtime, UX) secukupnya.
4. **Pertanyaan bernomor**, masing-masing dengan **→ Rekomendasi: …** sehingga user bisa jawab "default semua".

Lalu **berhenti dan tunggu jawaban user.** Jawaban user menjadi tabel "Keputusan yang sudah disepakati" di dokumen.

### FASE 3 — Produksi dokumen

Tujuan: dokumen final yang rapi, lean, dan lengkap.

1. Isi kerangka 13 bagian sesuai `references/document-blueprint.md` (pakai `templates/feature-spec-outline.md` sebagai checklist isi).
2. Tentukan diagram yang dibutuhkan (`references/visual-style-guide.md` → "Diagram mana untuk apa"), lalu buat dengan `scripts/lib/sketch.js`.
3. Tulis konten dokumen sebagai script Node memakai `scripts/lib/docx-kit.js`. Mulai dari `scripts/starters/` (kerangka 13 bagian + contoh setiap jenis diagram). Contoh lengkap kualitas target: `scripts/examples/spec.example.js` + `scripts/examples/diagrams.example.js`.
4. Simpan ke folder dokumentasi project (default: `docs/specs/FeatureSpec-<Nama-Fitur>.docx`).
5. Jika user minta file lama diganti/dihapus: lihat isinya dulu, pastikan itu target yang benar, baru hapus.

Panduan langkah-demi-langkah tooling: `scripts/README.md`.

### FASE 4 — Review & adjustment

Tujuan: AI menemukan masalah visual/isi **sebelum** user melihatnya. **Detail: `references/review-checklist.md`.**

1. Validasi struktur docx.
2. Render ke PDF → contact sheet → **lihat setiap halaman** (`scripts/render_check.sh`).
3. Perbaiki: teks terpotong, gambar terpotong, tabel/kartu story terbelah halaman, label diagram bertumpuk, markup mentah (`**`/backtick) yang bocor.
4. Serahkan ke user dengan format handover (lihat review-checklist) — termasuk hal yang **perlu diperhatikan saat review**.
5. Terapkan revisi user → render ulang → serahkan lagi. Ulangi sampai user setuju.

---

## Cara kerja di balik layar (wajib ditiru model lain)

Ini yang membedakan dokumen berkualitas dari dokumen generik:

1. **Fakta dulu, opini kemudian.** Setiap baris "kondisi sekarang" punya sumber file. Kalau tidak bisa diverifikasi, tulis sebagai asumsi eksplisit atau tanyakan.
2. **Cari insight non-obvious.** Jangan berhenti di "fitur X ada di file Y". Tanyakan: *apa yang akan diam-diam rusak kalau kita ubah ini?* Contoh nyata: kolom baru di model tenant terbuang diam-diam oleh library; instance singleton di queue worker mengunci credential pertama; konfigurasi mobile di-bake saat build sehingga pengaturan di admin hanya berlaku di backend. Insight seperti ini masuk ke callout "Penting" di dokumen.
3. **Rekomendasi tegas, bukan survei.** Beri satu rekomendasi + alasan konkret. Opsi lain cukup satu baris.
4. **Pertanyaan dengan default.** Setiap pertanyaan punya rekomendasi supaya user bisa menjawab cepat. Pertanyaan yang jawabannya ada di kode = tidak boleh ditanyakan.
5. **Scope guard.** Temuan di luar scope (bug lain, isu security) dicatat di kolom OUT + tiket terpisah. Tidak diselipkan ke story.
6. **Lean by default.** Sebelum menulis sebuah bagian, tanya: "pertanyaan apa yang dijawab bagian ini, dan siapa yang akan menanyakannya?" Kalau tidak ada, hapus.
7. **Tulis untuk pembacanya.** Dokumen untuk dev & QA: kalimat pendek, istilah teknis tetap Inggris, penjelasan Indonesia. Tidak ada basa-basi.
8. **Verifikasi visual sendiri.** Jangan menyerahkan dokumen yang belum pernah dilihat hasil rendernya.
9. **Rahasia tidak pernah masuk dokumen.** Sebut nama key/env saja, tidak pernah nilainya. Kalau menemukan secret di repo/dokumen lama, laporkan ke user (lokasi saja), jangan disalin.

---

## Struktur folder skill

```
feature-spec/
├── SKILL.md                         ← file ini (alur & aturan)
├── references/
│   ├── discovery-playbook.md        ← Fase 1: cara analisis codebase + prompt agent + fact sheet
│   ├── discussion-playbook.md       ← Fase 2: format rekomendasi & pertanyaan
│   ├── engineering-principles.md    ← prinsip SE yang dipakai saat memutuskan desain
│   ├── document-blueprint.md        ← Fase 3: 13 bagian dokumen, isi wajib, quality bar
│   ├── visual-style-guide.md        ← token desain docx + aturan diagram Excalidraw
│   ├── review-checklist.md          ← Fase 4: QA dokumen + format handover
│   └── worked-example.md            ← studi kasus lengkap (Tenant-Isolated Credentials)
├── templates/
│   └── feature-spec-outline.md      ← kerangka isi yang diisi sebelum menulis script
└── scripts/
    ├── README.md                    ← setup & cara pakai tooling
    ├── package.json
    ├── setup.sh                     ← install dependency + cek font & renderer
    ├── render_check.sh              ← docx → pdf → contact sheet PNG
    ├── contact_sheet.py
    ├── fonts/Virgil.ttf             ← font hand-drawn Excalidraw (OFL)
    ├── lib/
    │   ├── sketch.js                ← engine diagram (roughjs + resvg)
    │   └── docx-kit.js              ← komponen dokumen (heading, tabel, callout, story, AC, TC, …)
    ├── starters/
    │   ├── spec.starter.js          ← kerangka 13 bagian berisi TODO
    │   └── diagrams.starter.js      ← contoh setiap primitive diagram + sequence
    └── examples/
        ├── diagrams.example.js      ← 9 diagram contoh (as-is/to-be, arsitektur, flow, wireframe, ERD, sequence, epic)
        └── spec.example.js          ← dokumen contoh lengkap 22 halaman
```

## Quick start (untuk AI agent)

```bash
cd <skill>/scripts && ./setup.sh                                   # sekali saja
node examples/diagrams.example.js /tmp/spec/img                    # cek pipeline diagram
node examples/spec.example.js /tmp/spec/out.docx /tmp/spec/img     # cek pipeline docx
./render_check.sh /tmp/spec/out.docx /tmp/spec/render              # lihat sheet*.png
```

Untuk fitur baru: `mkdir -p work/<slug>` lalu copy `starters/*.starter.js` ke sana, isi kontennya, jalankan, render, review (langkah lengkap di `scripts/README.md`). Folder `work/` dan `out/` di-gitignore.

## Anti-pattern (jangan lakukan)

- Menulis dokumen sebelum user menjawab pertanyaan Fase 2.
- Bertanya hal yang bisa dijawab dengan membaca kode.
- Menyalin nilai secret/credential ke dokumen, chat, atau prompt agent.
- Menambah bagian "biar lengkap" yang tidak dibaca siapa pun.
- Diagram yang cuma dekorasi (kotak "Frontend → Backend → DB" tanpa mekanisme nyata).
- Menyerahkan .docx tanpa merender dan melihatnya.
- Memasukkan perbaikan di luar scope ke story epic ini.
