# Standar Breakdown Task Jira & Estimasi Sprint — Membership Platform

Dokumen ini adalah standar operasional resmi di `MEMSKILL` untuk memecah (*break down*) kebutuhan fitur/PRD/TDD menjadi **Epic**, **Story**, dan **Subtask** di Jira serta format ekspor Spreadsheet yang siap pakai.

---

## 1. Prinsip Utama Pemecahan Story & Subtask

1. **Clean & Concise Naming**:
   - Judul Story dan Subtask **TIDAK BOLEH** menggunakan kode prefix internal redundant seperti `[AUTH-01]` atau `[MEM-01]`.
   - Gunakan format judul yang langsung menjelaskan kapabilitas fungsional (misal: *Setup Laravel Passport & Tenant-Scoped Database Infrastructure*).
2. **Vertical Slice per Story**:
   - Setiap Story harus berupa unit kerja independen yang dapat diuji dan bernilai (*valuable & testable*).
3. **Kategorisasi Subtask Terfokus & Fleksibel (Tidak Kaku)**:
   - Subtask dibagi ke dalam 3 kategori standar sesuai kebutuhan riil:
     - `Backend: [Deskripsi Pekerjaan]` (Domain, Controller, Migration, Validator, Middleware).
     - `Frontend: [Deskripsi Pekerjaan]` (Komponen Vue, Vuex Store, Styling, Modal — **HANYA jika ada kebutuhan UI**).
     - `QA Testing dan Reviews: [Deskripsi Pengujian]` (Test API, negative cases, code review — **HANYA jika bisa diuji**).
   - Jangan memaksakan membuat subtask Frontend atau QA jika story tersebut bersifat murni background task/script internal yang tidak relevan.

---

## 2. Aturan Standar Estimasi Jam & Story Points

### 2.1 Aturan Estimasi Jam (Time Tracking Subtask)
* Estimasi jam pada setiap subtask **WAJIB berupa bilangan bulat** (Contoh: `1h`, `2h`, `3h`, `4h`, `5h`, `6h`).
* **DILARANG KERAS** menggunakan format pecahan / desimal (misal: `1.5h`, `2.5h`, `3.5h`).
* Total akumulasi jam per Sprint / Epic disesuaikan dengan target kapasitas sprint (standar: **60 Jam pas**, maksimal batas atas **64 Jam**).

### 2.2 Rumus Mapping Story Points (Maksimal 5 Points per Story)
Story Point ditentukan berdasarkan total estimasi jam kerja dari seluruh subtask di dalam Story tersebut:

| Total Waktu Story | Story Points | Keterangan |
|---|---|---|
| **$\le 2$ Jam** | **`1 Point`** | Task sangat kecil / minor tweak |
| **$\le 1$ Hari (3 s/d 8 Jam)** | **`2 Point`** | Task standar harian (1 hari kerja developer) |
| **$> 1$ Hari (> 8 Jam)** | **`5 Point`** | Fitur kompleks / multi-layer (Maksimal 5 points) |

> ⚠️ **Catatan**: Jika sebuah story diperkirakan melebihi 12-16 jam, pertimbangkan untuk memecahnya menjadi 2 Story terpisah agar tetap terkelola dengan baik.

---

## 3. Format Deskripsi Jira Story yang Standar

Setiap Story di Jira wajib memiliki format deskripsi terstruktur:

```markdown
## 📚 Dokumentasi Confluence
* 📑 **PRD:** [Link ke Halaman PRD di Confluence]
* 📐 **TDD:** [Link ke Halaman TDD di Confluence]

---

### Overview
[Penjelasan 1-2 kalimat ringkas mengenai tujuan story ini]

### Technical Scope
- [Daftar file / domain / endpoint / migration yang akan dibuat/diubah]
- [Layer arsitektur yang tersentuh]

### Acceptance Criteria
- [ ] [Kriteria penerimaan 1]
- [ ] [Kriteria penerimaan 2]
- [ ] [Kriteria penerimaan negatif/error case]
```

---

## 4. Standar Format Ekspor Spreadsheet (Google Sheets / Excel)

Ketika menyajikan list task untuk dipindahkan ke Spreadsheet manajemen proyek / tracker, gunakan format standar 8 kolom:

### 4.1 Definisi Kolom
1. `Story`: Nama Story (Hanya diisi pada baris pertama story, baris subtask berikutnya dikosongkan untuk kebutuhan *merge cell*).
2. `Feature`: Nama modul / fitur (Bisa dikosongkan jika tidak diminta).
3. `Task`: Judul lengkap Subtask (`Backend: ...`, `Frontend: ...`, `QA Testing dan Reviews: ...`).
4. `Status`: Dikosongkan (untuk diisi status Kanban saat sprint berjalan).
5. `Priority`: `Highest` / `High` / `Medium` / `Low`.
6. `PIC`: Nama penanggung jawab (Default: `Adit`).
7. `Note`: Dikosongkan (untuk catatan review/impediment).
8. `Estimate`: Format jam bulat (Contoh: `5h`, `2h`, `4h`).

### 4.2 Template Tabel Markdown

| Story | Feature | Task | Status | Priority | PIC | Note | Estimate |
|---|---|---|---|---|---|---|---|
| [Nama Story 1] | | Backend: [Deskripsi Task] | | High | Adit | | 5h |
| | | QA Testing dan Reviews: [Deskripsi Test] | | High | Adit | | 2h |
| [Nama Story 2] | | Backend: [Deskripsi Task] | | High | Adit | | 4h |
| | | QA Testing dan Reviews: [Deskripsi Test] | | High | Adit | | 1h |

### 4.3 Template TSV (Tab-Separated Values untuk 1-Click Copy-Paste)

```tsv
Story	Feature	Task	Status	Priority	PIC	Note	Estimate
[Nama Story 1]		Backend: [Deskripsi Task]		High	Adit		5h
		QA Testing dan Reviews: [Deskripsi Test]		High	Adit		2h
[Nama Story 2]		Backend: [Deskripsi Task]		High	Adit		4h
		QA Testing dan Reviews: [Deskripsi Test]		High	Adit		1h
```

---

## 5. SOP Sinkronisasi Confluence & Jira MCP

1. **Publikasi Dokumen ke Confluence**:
   - Buat halaman PRD & TDD di Confluence Space `Membership` (`MEM`).
   - Sertakan tabel, code blocks, dan diagram visual Mermaid.
2. **Koneksi Link ke Jira**:
   - Tambahkan link Confluence PRD & TDD ke dalam deskripsi Epic.
   - Cantumkan link tersebut di bagian atas deskripsi setiap Story anak.
3. **Eksekusi Jira via MCP**:
   - Create Epic / Story / Subtask via MCP Tool `createJiraIssue`.
   - Set Story Points via `customfield_10016`.
   - Set Time Tracking via `timetracking: {"originalEstimate": "Nh", "remainingEstimate": "Nh"}`.
