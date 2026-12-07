---
name: membership-sprint-planning
description: Orchestrator untuk Sprint Planning (Senin), Grooming & Backlog/Bug Capture (Kamis/Jumat), breakdown tiket Jira (Atlassian MCP), serta sinkronisasi matriks man-hours & status harian ke Google Spreadsheet Sprint Planning (gsheets CLI). WAJIB dipakai setiap kali user meminta sprint planning, grooming backlog, catat isu/bug baru, breakdown task Jira, update status/jam kerja sprint di sheet/Jira, atau sinkronisasi progress harian.
---

# Membership Sprint Planning & Sync Orchestrator

Skill ini menyatukan **Atlassian Jira MCP** (`MEM` project) dan **Google Sheets CLI (`gsheets`)** menjadi satu alur kerja tanpa double/triple entry untuk tim developer Membership (`Adit`, `Angga`, `Galang`).

**Referensi wajib:**
- Standar tiket Jira, rumus Story Points, template Markdown, & parameter Atlassian MCP: `references/jira-standards.md`
- Skema 25 kolom Google Spreadsheet Sprint Planning, palet warna Epic & styling, serta resep CLI `gsheets`: `references/gsheets-sprint-schema.md`

**Tooling yang dipakai:**
- **Jira**: `atlassian-mcp-server` (`createJiraIssue`, `editJiraIssue`, `transitionJiraIssue`, `addOrEditJiraIssueComment`, `searchJiraIssuesUsingJql`, `getJiraIssue`, `discover` + `executeRead` / `executeWrite`).
- **Google Sheets**: CLI `gsheets` (`readonly` dan `mutate`) — selalu pastikan prasyarat format native Google Sheets di `references/gsheets-sprint-schema.md`.
- **Feature Spec** (jika fitur butuh dokumen analisis mendalam): handoff ke `../feature-spec/SKILL.md` (`lean-feature-spec`).

---

## Pilih Mode Kerja

| Sinyal di Prompt | Mode | Target Utama |
|---|---|---|
| Catat hasil rapat Kamis/Jumat, tempel chat WA request/bug, hotfix mendadak | **Mode 1: Grooming & Backlog / Bug Capture** | Jira Backlog/Bug + baris `BACKLOG` di Google Sheet |
| Susun sprint Senin pagi, alokasi jam 2 mingguan, tarik task overlap + backlog | **Mode 2: Monday Sprint Planning** | Draft matriks chat → konfirmasi → Jira Sprint + blok Sprint baru di Google Sheet |
| Breakdown fitur/spec jadi Epic/Story/Sub-task Jira, estimasi jam & SP | **Mode 3: Jira Task Breakdown** | Epic → Story → Sub-task / Bug di Jira (`MEM`) |
| Mulai kerjakan tiket, selesai dev/test, minta commit & update progres harian | **Mode 4: Daily Dev Sync & Auto-Ship** | Git commit + Jira transition/comment + update status & jam hari ini di Google Sheet |

---

## Mode 1 — Grooming & Backlog / Bug Capture (Kamis/Jumat atau Temuan Mendadak)

Pakai mode ini ketika user menempel catatan meeting, request stakeholder (Jeevawasa, CTO, COO, CS, QA), atau bug mendadak di tengah sprint.

1. **Parse Input**:
   - Klasifikasikan tipe item: **Story / Feature Request** atau **Bug**.
   - Catat **Requester** (`Jeevawasa`, `CTO`, `COO`, `QA`, `CS`, `DEV`, `Onboarding`, `BD`) dan **Priority** (`High`, `Medium`, `Low`).
2. **Estimasi Cepat Berbasis Codebase**:
   - Kalau butuh cek kompleksitas teknis, jalankan `graphify query` singkat dari root workspace (jangan membaca seluruh file jika tidak perlu).
   - Hitung perkiraan jam (`Original Estimate`) dan konversi ke **Story Points** (`≤ 2h = 1 SP`, `> 2h..8h = 2 SP`, `> 8h..24h = 5 SP`; jika `> 24h` sarankan pecah Story).
3. **Buat Tiket Jira**:
   - Ikuti format Markdown dan field wajib di `references/jira-standards.md`.
   - Untuk temuan bug di luar Epic, buat **Bug standalone** tanpa `parent`. Catat `MEM-xxxx` yang terbuat.
4. **Catat ke Google Spreadsheet**:
   - Append item ke bagian `BACKLOG` (atau jika masuk sprint berjalan atas persetujuan user, masukkan ke blok sprint aktif sesuai `references/gsheets-sprint-schema.md`).
   - Sertakan `[MEM-xxxx]` agar tiket Jira dan baris Spreadsheet selalu tertaut.
5. **Konfirmasi Singkat**: Laporkan `MEM-xxxx`, estimasi/SP, dan lokasi baris di Google Sheets.

---

## Mode 2 — Monday Sprint Planning (Penyusunan Sprint 2 Mingguan)

Pakai mode ini setiap awal siklus sprint 2 minggu (10 hari kerja: Senin–Jumat minggu 1 & minggu 2).

### Langkah 1 — Audit Carry-over (`Overlap`)
1. Baca blok sprint terakhir di Google Spreadsheet via `gsheets readonly read` (lihat `references/gsheets-sprint-schema.md`).
2. Ambil issue di sprint aktif/terakhir di Jira via `searchJiraIssuesUsingJql` (filter `project = MEM` dan sprint aktif / status belum `Done`).
3. Kumpulkan seluruh task yang statusnya masih `Todo`, `In Progress`, `QA`, `Review`, atau ditandai `Overlap` — hitung sisa jam realistisnya (bukan menebak ulang jam awal secara buta).

### Langkah 2 — Tarik Top Backlog & Bugs
1. Baca daftar `BACKLOG` / `Bug List` dari Google Spreadsheet dan backlog prioritas di Jira (`project = MEM AND sprint is EMPTY AND status != Done ORDER BY priority DESC`).
2. Gabungkan dengan request mendesak yang disebutkan user untuk sprint ini.

### Langkah 3 — Susun Draft Matriks Sprint per PIC (Gate Wajib)
1. **PIC tetap**: `Adit`, `Kadek Angga` (`Angga`), `Galang`.
2. **Kapasitas & Granularitas Estimasi**:
   - 9 hari eksekusi (setelah Senin `"P"`) × 8 jam = 72 jam kotor; **target kapasitas realistis ~60h per PIC** (kurangi `8h` untuk setiap hari `Libur` atau `C` cuti).
   - **Estimasi (`Col J`)**: Kelipatan setengah hari (`4h`) dan 1 hari (`8h`) untuk dev stories (`4h`, `8h`, `12h`, `16h`, ...), dan **1 Story dedicated `QA Testing & Reviews` per Epic dengan rumus `(Jam dev story yang wajib QA) / 2`** (mengalokasikan QA testing, QA review, sekaligus buffer revisi dev; dev stories tetap melalui `In Progress -> Review` untuk technical code review oleh Lead `-> Done`).
   - **Estimasi realistis, bukan optimis** (estimasi ketat sering bikin overdue): pakai sisa kapasitas sampai ~60h untuk melonggarkan task berisiko, bukan untuk menambah task baru. Naikkan satu tingkat (`4h → 8h`, `8h → 12h`) untuk task yang menyentuh multi-tenant/queue, data poin/uang (replay, migrasi), atau ≥4 file lintas BE+FE. Bug tanpa estimasi di Jira minimal `8h`. Samakan `timetracking` + SP di Jira dengan angka di sheet.
   - **Jalur QA vs Verifikasi mandiri** (sejak Sprint II DEC 2026): tidak semua story butuh QA. **Wajib QA**: alur yang dipakai user, poin/uang/voucher, data antar-tenant, API partner. **Verifikasi mandiri** (tanpa jam QA): config/infra, dokumentasi, log internal, dan perbaikan teknis yang tidak terlihat user. Developer melampirkan bukti (unit test/screenshot/log) dan tetap lewat code review Lead. Tandai `Verifikasi mandiri` di `Col H`. Kalau seluruh story di Epic masuk verifikasi mandiri, Story QA diganti Story `Self-Verification: <Nama Epic>` (dikerjakan PIC sendiri, estimasi kecil ~`4h`), jangan tetap berjudul `QA Testing & Reviews`. Detail di `references/jira-standards.md`.
   - **Bug standalone** (tanpa parent Epic) dikelompokkan di sheet sebagai `Bug Fixes (Standalone)` per PIC, bukan dibungkus Epic tematik gabungan. Grup ini **tidak punya Story `QA Testing & Reviews`**: tiap bug masuk QA sendiri lewat status tiketnya, dan waktu QA/revisi sudah termasuk di estimasi bug.
   - **Arti `Overlap` (`Col H`)**: Hanya diberikan pada task yang secara estimasi **tidak muat selesai di sprint berjalan** (sebagai acuan sprint berikutnya). Task yang muat di sprint aktif **tidak** ditandai `Overlap`.
3. **Breakdown Task, Story Points (`Col I`), & Struktur Lean Spec**: Pecah tiap fitur/request menjadi Story yang jelas DoD-nya + Subtask todo-list ringkas. Full Lean Spec ditaruh di deskripsi **Epic** (set `customfield_10017` warna Jira sesuai palet sheet; tutup Epic ke `Done` jika semua child stories sudah `Done`). Di sheet, tiap baris mengarah ke tiket level **Story/Bug** (bukan Subtask), isi `SP` (`Col I`), `Total SP` (`Col U`), `Total H` (`Col V`), dan checklist `Kelengkapan` (`Col W..Y`: `Spec`, `Jira Task`, `Kesiapan PIC`), dengan background pastel unik per Epic (`Col A` bold hitam + sel jam aktif `L..T` senada, key Jira **bold**, dan full solid borders).
4. **Alokasi Harian (`K..T`) — Aturan Sequential 8h/Day Bin-Packing**:
   - Kolom `K` (Senin hari pertama) diisi `"P"` (Planning).
   - Kolom `L..T` (9 hari eksekusi) diisi secara **berurutan (waterfall bin-packing) genap `8` jam per hari** sebelum lanjut ke hari berikutnya (skip hari `C` cuti / `Libur`). Jika Story A selesai di jam ke-4 suatu hari, `4h` pertama dari Story B **wajib mengisi sisa slot hari yang sama** (sehingga total hari itu `4 + 4 = 8`), lalu sisa Story B dilanjutkan `8, 8, ...` ke hari-hari berikutnya.
   - Setiap kali ada penambahan, penghapusan, atau perubahan estimasi task pada suatu PIC, **wajib repack ulang seluruh `L..T` milik PIC tersebut** dan verifikasi bahwa tidak ada hari di tengah jadwal yang `< 8h` maupun `> 8h` (detail aturan di `references/gsheets-sprint-schema.md` Bagian 3B).
5. **Tampilkan Draft ke User & Tunggu Persetujuan**:
   - Jangan langsung menulis ke Jira atau Google Sheets sebelum user menyetujui draft!
   - Tampilkan ringkasan per PIC:
     - Daftar Epic → Story → Task, Status awal (`Todo`/`In Progress`), Priority, Estimate (`Xh`), Story Points (`SP`), dan distribusi jam harian (`YYYY-MM-DD`).
     - Total jam sprint per PIC (flag kalau ada yang over-capacity > 72h atau under-allocated).
     - Daftar item yang butuh Feature Spec (`Kelengkapan: PRD`).

### Langkah 4 — Eksekusi Paralel Setelah User Setuju
1. **Jira (`MEM`)**:
   - Lookup `accountId` tiap PIC via `discover` + `executeRead` (`listJiraIssueAssignableUsers`) — jangan mengarang `accountId`.
   - Buat Epic (jika baru), Story (`parent: <EPIC_KEY>`), Bug, dan Sub-task (`parent: <STORY_KEY>`) lengkap dengan `customfield_10016` (SP), `timetracking`, dan `assignToSprint`.
   - Simpan mapping `Story/Task -> MEM-xxxx`.
2. **Google Sheets (`gsheets`)**:
   - Tambahkan blok tabel sprint baru di bawah blok sprint terakhir menggunakan `gsheets mutate raw-batch` (header 25 kolom `A..Y`, baris sub-header 10 tanggal + `Spec/Jira Task/Kesiapan PIC`, grup PIC dengan baris pemisah `ADIT`, `ANGGA`, `GALANG`, warna pastel unik per Epic pada `Col A` dan sel jam `L..T`, `Jira` bold + link, full border, rumus `=SUM(...)` di `Total SP` & `Total H`, serta legenda `Story Point:`).
   - Pastikan `[MEM-xxxx]` tertulis di kolom `Jira` (`Col D`) dengan hyperlink dan checklist `Kelengkapan` terupdate.
3. **Tawarkan Feature Spec**:
   - Untuk Story baru dengan `Kelengkapan: PRD`, tawarkan langsung menjalankan `../feature-spec/SKILL.md` (`lean-feature-spec`).

---

## Mode 3 — Jira Task Breakdown (Standalone)

Pakai mode ini jika user hanya meminta breakdown fitur, dokumen spec, atau tiket Jira tanpa menyusun matriks 2 mingguan di Google Sheets:
1. Baca spec / kode terkait (pakai `graphify` jika menyentuh codebase).
2. Pecah menjadi Epic → Story → Sub-task (minimal 2–4 sub-task teknis: Backend, Frontend, Testing/Review) atau standalone Bug.
3. Hitung `Original Estimate` dan `Story Points` sesuai `references/jira-standards.md`.
4. Eksekusi via Atlassian MCP dan laporkan tabel rekap `Key | Summary | Type | Priority | PIC | Estimate | SP | Link`.

---

## Mode 4 — Daily Dev Sync & Auto-Ship (Integrasi Fase 6 Execution)

Mode ini dipanggil saat mulai mengerjakan tiket atau di akhir pengerjaan kode (**Fase 6** pada `../SKILL.md`):

### A. Saat Mulai Mengerjakan Task (`"Kerjakan MEM-xxxx"` / mulai fitur sprint)
1. Transisikan tiket/sub-task Jira ke `In Progress` (`discover`/`executeRead` `listJiraIssueTransitions` → `transitionJiraIssue`).
2. Update sel `Status` pada baris terkait di Google Sheets menjadi `In Progress`.

### B. Saat Selesai Test & Disetujui User (`"Oke aman, commit"` / selesai task)
1. **Git Commit**: Jika ada perubahan kode yang belum di-commit dan user meminta/menyetujui commit, buat commit dengan format `[MEM-xxxx] <ringkasan singkat>` (jangan pernah commit file `.env`/secret atau push tanpa persetujuan).
2. **Update Jira**:
   - Transisikan Sub-task ke `Done` (dan jika seluruh sub-task dev selesai, transisikan parent Story ke status review/QA sesuai workflow board `MEM`).
   - Tambahkan komentar ringkas pada tiket Jira via `addOrEditJiraIssueComment` berisi: file yang berubah, ringkasan verifikasi (hasil checklist/test), dan hash commit.
3. **Update Google Sheets**:
   - Ubah kolom `Status` (`Col E`) ke `Review` / `QA` / `Done`.
   - **Catat jam kerja hari ini** di kolom tanggal yang sesuai dengan hari eksekusi (cocokkan header tanggal di baris sub-header blok sprint aktif, lalu update sel `Col L..T` tanpa menimpa sel lain).
4. **Cek Unplanned Hotfix**:
   - Jika pekerjaan yang baru selesai adalah hotfix/bug di luar daftar sprint aktif (belum punya `MEM-xxxx`), **tanyakan ke user**:
     *"Perubahan ini belum tercatat di sprint aktif. Mau langsung saya buatkan tiket Bug di Jira (`MEM`) dan tambahkan ke baris sprint hari ini di Google Sheets?"*
   - Jika user menjawab ya, jalankan Mode 1 + isi jam hari ini di blok sprint aktif.

### C. Sinkron Status Jira → Google Sheet (`"cek Jira, update sheet"`)
1. Baca sprint aktif via `searchJiraIssuesUsingJql` (`project = MEM AND sprint in openSprints()`; hasil besar tersimpan ke file, olah dengan `python3`/`jq`).
2. Bandingkan `Status` dan daftar key dengan tab sprint aktif. Tampilkan selisih ke user, lalu update hanya sel `Status` yang berbeda.
3. Task Done di Jira yang belum ada di sheet: **jika epic-nya sudah ada di sprint, masukkan ke grup epic itu** (bukan blok `UNPLANNED`); jika tidak, masukkan ke blok `ADDITIONAL / UNPLANNED`.
4. **Ikuti 3D di `references/gsheets-sprint-schema.md`** sebelum menulis: dropdown `strict: true` (chip), `SP` dan jam sebagai angka, jangan hapus rumus Total, lalu verifikasi dengan `inspect-cell`.

---

## Aturan Keamanan & Anti-Bloat

- **Jangan pernah menimpa blok sprint lama**: operasi `mutate write` hanya menarget sel spesifik atau append baris baru di akhir sheet.
- **Jangan pernah jalankan `mutate delete-sheet` / `clear` massal** tanpa instruksi eksplisit user.
- **Selalu gate konfirmasi sebelum membuat banyak tiket sekaligus** di Mode 2 (Monday Sprint Planning).
- **Spreadsheet harus native Google Sheets** sebelum `gsheets` CLI bisa menulis — jika mendeteksi error `failedPrecondition: The document must not be an Office file`, hentikan penulisan ke sheet dan beri tahu user langkah konversi (`File -> Save as Google Sheets`).
