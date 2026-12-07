# Standar Breakdown Task Jira & Penggunaan Atlassian MCP

Dokumen ini adalah standar operasional untuk membuat, menstrukturkan, mengestimasi, dan mengelola tiket Jira (`Epic`, `Story`, `Bug`, `Sub-task`) di Jira Cloud proyek Membership (`omnih-membership.atlassian.net`, Project Key: `MEM`), sekaligus menautkannya ke Google Spreadsheet Sprint Planning.

---

## 1. Aturan Pemetaan Story Points (SP) & Estimasi Jam

Setiap **Story** dan **Bug** WAJIB memiliki:
1. **Original Estimate** (estimasi jam kerja riil).
2. **Story Points (SP)** (kalkulasi bobot kompleksitas berdasarkan jam).

### Rumus Pemetaan Jam ke Story Points

| Estimasi Waktu | Story Points (SP) | Klasifikasi & Karakteristik Pekerjaan |
|---|:---:|---|
| **≤ 2 Jam** | **1 Point** | Perbaikan minor, update text/copy, penyesuaian config/env, styling CSS kecil, revisi field label. |
| **> 2 Jam s/d ≤ 8 Jam**<br>*(≤ 1 Hari Kerja)* | **2 Points** | Implementasi 1 endpoint CRUD standar, 1 komponen UI/Vuex baru, bugfix tingkat menengah, validasi form. |
| **> 8 Jam** *(12h, 18h, 24h)*<br>*(> 1 Hari Kerja)* | **5 Points** | Fitur menyeluruh (backend + frontend), alur multi-tenant, refactor domain/logika bisnis, skema database baru, integrasi third-party, QA testing & security review menyeluruh. |
| **> 24 Jam** *(> 3 Hari)* | **Pecah Tiket!** | **Code smell / Task terlalu besar.** Story harus dipecah (*split*) menjadi 2 atau lebih Story yang lebih terisolasi sebelum dimasukkan ke sprint. |

### Aturan Khusus Tiket Bug
- Tiket **Bug** tetap **WAJIB diisi Story Points** dan **Original Estimate** sesuai rumus di atas.
- Jika user meminta perbaikan bug tanpa Epic (*"gausah isi epic jadi buatkan tiket bug aja"*), buat tiket tipe **Bug** secara standalone langsung di level project (tanpa `parent`).

---

## 2. Parameter Teknis & Konfigurasi Atlassian MCP

Gunakan parameter berikut saat memanggil tool `atlassian-mcp-server`:

### Identitas Proyek & Cloud
- **Jira Host**: `omnih-membership.atlassian.net`
- **Project Key**: `MEM`
- **Cloud ID**: `7a398cfd-53cc-4bc9-b9a5-28ba2312583d` (validasi dengan `getAccessibleAtlassianResources` jika perlu).

### Issue Type (`MEM` Project)
- Pada tool `createJiraIssue`, field `issueType` menerima nama: `"Epic"`, `"Story"`, `"Bug"`, `"Subtask"` (perhatikan: **`"Subtask"` tanpa tanda hubung**, bukan `"Sub-task"`).
- Issue Type IDs referensi (`MEM` Project):
  - **Epic**: `10000`
  - **Story**: `10018` *(atau sesuai project metadata; cek via `listJiraProjectIssueTypesMetadata` jika ragu)*
  - **Bug**: `10015`
  - **Subtask**: `10019`

### Custom Fields & Parameter Penting (`createJiraIssue` / `editJiraIssue`)
- **Story Points Field**: `additional_fields: { "customfield_10016": <1|2|3|5|8> }` (atau skala `1|2|5` sesuai kebutuhan Story).
- **Epic Color Field**: `additional_fields: { "customfield_10017": "<color_name>" }` (`blue`, `teal`, `orange`, `purple`, `green`, `dark_orange`, `yellow`, `grey`, `dark_blue`, `dark_teal`, `dark_purple`, `dark_green`, `dark_yellow`, `dark_grey` — catatan: Jira Cloud tidak menerima `"red"`, gunakan `"dark_orange"` untuk pasangan warna `Soft Coral #FADAD8`) — **wajib disamakan** dengan warna pastel Epic di Google Sheets Sprint Planning.
- **Start Date & Due Date**:
  - `customfield_10015`: `"YYYY-MM-DD"` (Start date).
  - `duedate`: `"YYYY-MM-DD"` (Due date).
- **Time Tracking**:
  - Format string di `additional_fields` / `fields`: `{ "timetracking": { "originalEstimate": "<X>h", "remainingEstimate": "<X>h" } }` (selalu kirim keduanya pada `editJiraIssue` agar `remainingEstimate` tidak stale).
  - Format detik (jika via REST API langsung): `originalEstimateSeconds: <X> * 3600` (contoh: `28800` untuk `8h`).
- **Sprint Assignment**:
  - Pada `createJiraIssue`, gunakan `assignToSprint: "active"` atau numeric Sprint ID (mis. `"3538"`).
  - Untuk memindahkan tiket yang sudah ada ke sprint/backlog, gunakan `transitionJiraIssue` dengan `sprintId` atau `assignToBacklog: true`.
- **Issue Links (`Blocks` / `Relates`)**:
  - Gunakan `executeWrite` (`createJiraIssueLink`) dengan `inputs: { linkType: "Blocks" | "Relates", inwardIssue: "<SRC>", outwardIssue: "<TARGET>" }`. Dengan `linkType: "Blocks"`, `inwardIssue` mem-block `outwardIssue` (contoh: dev stories mem-block dedicated QA story).
- **Rate Limit Safe Batching**:
  - Batasi panggilan MCP Atlassian paralel maksimal **6–8 calls per turn** untuk menghindari `Too many requests`.
- **Assignee**:
  - `assignee` pada `createJiraIssue` menerima string `accountId`; pada `editJiraIssue`, kirim object `{ "accountId": "<id>" }` di dalam `fields`.
  - **Aturan**: Jangan menebak string `accountId` dan jangan mencampuradukkan **`kadek Angga`** (Developer Membership) dengan **`Anggha Sanjaya Tantosa`** (CTO). Gunakan tabel referensi di bawah atau validasi via `listJiraIssueAssignableUsers`.

### Daftar Akun Jira Tim & Role (`MEM` Project — Wajib Dibedakan!)

| Nama Panggilan / PIC Sheet | Jira Display Name | Role | `accountId` |
|---|---|---|---|
| **Adit** | `I Putu Aditya Satriawan` | Lead / Dev Membership | `712020:919d0e6b-e6b1-4b92-8e5c-1fd7afff3720` |
| **Kadek Angga** *(atau `Angga` di Sprint Sheet)* | `kadek Angga` | Dev Membership (Web & Mobile) | `712020:bbf66e4c-6ee7-45b9-a606-91da3012f0e3` |
| **Galang** | `galangsevanaomni` | Dev Membership | `712020:416a7ded-a338-4a92-9fd9-54f4795c58ce` |
| **Anggha (CTO)** | `Anggha Sanjaya Tantosa` | **CTO** *(bukan PIC Dev Sprint!)* | `62cfde7310fcc6f7ae3ec60c` |

> **Peringatan Keras:** Saat menarik tiket Jira ke Sprint Planning atau meng-assign tiket dev, **`Anggha Sanjaya Tantosa`** adalah **CTO** (mis. tiket `MEM-1529..1533` adalah pekerjaan CTO, bukan jatah sprint **Kadek Angga** kecuali diminta eksplisit). Selalu pisahkan nama `"Kadek Angga"` vs `"Anggha (CTO)"`.
- **Relasi Hierarki (`parent`)**:
  - Pada `createJiraIssue`, `parent` bertipe string issue key:
    - Story di bawah Epic: `parent: "<EPIC_KEY>"`
    - Sub-task di bawah Story: `parent: "<STORY_KEY>"`
- **Transisi Status & Komentar**:
  - Untuk mencari ID transisi status tiket yang valid di board `MEM`, panggil `discover` (`query: "list jira issue transitions"`) → `executeRead`, lalu panggil `transitionJiraIssue` dengan `transitionId` atau `transitionName`.
  - Komentar **wajib** dikirim via `addOrEditJiraIssueComment` (jangan titipkan di `transitionJiraIssue.update`).

---

## 3. Format Penulisan Tiket (HTML + Native Jira Checkboxes & SDLC Lean Spec)

Setiap tiket yang memiliki checklist **WAJIB** menggunakan `contentFormat: "html"` (mengikuti referensi resmi `getContentFormatGuide`).
- **Native Interactive Checkboxes (WAJIB)**: Gunakan HTML Task List Jira:
  ```html
  <ul data-type="task-list">
    <li data-type="task-item"><input type="checkbox"> Item belum selesai</li>
    <li data-type="task-item"><input type="checkbox" checked> Item sudah Done</li>
  </ul>
  ```
- **DILARANG**:
  - Memakai `* [ ]` dalam `contentFormat: "markdown"` (Jira Cloud meng-escape karakter `[ ]` menjadi teks mentah `* \[ \]`).
  - Memakai sintaks lama Jira Textile (`h2.`, `*bold*`, `[]`).
  - Memakai layout kolom Confluence (`<section data-type="layout-*">` atau `<div data-type="column">`) — ditolak / mengosongkan body di Jira.
- **SDLC Precision (Lean Spec)**: Seluruh klaim teknis, target file, root cause, dan guardrail wajib berdasar verifikasi codebase (`file:line`), tanpa asumsi spekulatif.

### A. Template Deskripsi: Epic (Full Lean Spec)

Seluruh **Lean Spec** teknis berbasis verifikasi codebase (Overview, Goal, Root Cause / Arsitektur `file:line`, Guardrails, Story Breakdown, dan Acceptance Criteria menyeluruh) **wajib diletakkan di deskripsi Epic**, sementara Story dan Subtask di bawahnya tetap fokus & ringkas.

```html
<h2>1. Overview &amp; Business Goals (SDLC Lean Spec)</h2>
<p>Ringkasan 2–3 kalimat mengenai inisiatif/request stakeholder, masalah yang diselesaikan, dan nilai bisnis utamanya.</p>
<ul>
  <li><p><strong>Goal 1:</strong> Target pencapaian spesifik.</p></li>
  <li><p><strong>Goal 2:</strong> Metrik/hasil keberhasilan yang terukur.</p></li>
</ul>

<h2>2. Codebase Analysis &amp; Files Touched (Verified Facts)</h2>
<ul>
  <li><p><strong>Backend (<code>membership-api</code>):</strong> daftar file (<code>file:line</code>), Domain/Controller/Blade/Migration dan logika kuncinya.</p></li>
  <li><p><strong>Frontend (<code>membership-vue</code>):</strong> komponen/store/routing/native files (<code>file:line</code>) terkait.</p></li>
</ul>

<h2>3. Technical Decisions &amp; Guardrails</h2>
<ul>
  <li><p>Keputusan desain utama, kompatibilitas tenant/platform, dan non-obvious risk yang wajib dijaga.</p></li>
</ul>

<h2>4. Story Breakdown &amp; Estimation Formula</h2>
<ul>
  <li><p>Daftar Story/Bug dev berdasar item request/fitur (<code>Xh</code>).</p></li>
  <li><p>Dedicated Story <strong><code>QA Testing &amp; Reviews</code></strong>: <code>(Jam dev story wajib QA) / 2</code>. Story jalur verifikasi mandiri tidak dihitung.</p></li>
</ul>

<h2>5. High-Level Acceptance Criteria</h2>
<ul data-type="task-list">
  <li data-type="task-item"><input type="checkbox"> Seluruh story turunan dan dedicated QA story telah lolos DoD.</li>
  <li data-type="task-item"><input type="checkbox"> Tidak menimbulkan regresi pada fitur eksisting yang beririsan.</li>
</ul>
```

> **Lifecycle & Kebersihan Epic**: Apabila seluruh Story turunan di dalam suatu Epic sudah berstatus `Done`, wajib transisikan **Epic-nya ke `Done`** agar board dan daftar Epic aktif tetap bersih.

### B. Template Deskripsi: Story (Focused Scope & DoD)

Deskripsi Story **tidak perlu mengulang Full Spec panjang**. Fokus pada scope teknis spesifik Story tersebut (plus `file:line` target & verifikasi codebase yang relevan) dan **Definition of Done (DoD)** memakai native HTML checkboxes (`<ul data-type="task-list">`) agar workflow dev jelas (**`To Do -> In Progress -> Review -> Done`**, di mana status `Review` pada tiap Story tetap dipakai untuk **technical code review oleh Tech Lead sebelum masuk production**, sedangkan pengujian QA dipusatkan di Story QA khusus):

```html
<h2>Scope</h2>
<p>Penjelasan singkat scope spesifik yang dikerjakan pada Story ini (mengacu ke Lean Spec pada parent Epic).</p>

<h2>Technical Target</h2>
<ul>
  <li><p>File / endpoint / komponen (<code>file:line</code>) yang disentuh pada Story ini.</p></li>
</ul>

<h2>Definition of Done (DoD)</h2>
<ul data-type="task-list">
  <li data-type="task-item"><input type="checkbox"> Kondisi terpenuhi &amp; teruji sesuai ekspektasi bisnis.</li>
  <li data-type="task-item"><input type="checkbox"> Edge cases dan kompatibilitas fitur terkait terjaga.</li>
  <li data-type="task-item"><input type="checkbox"> Lolos code review teknis oleh Lead sebelum masuk production.</li>
</ul>
```

#### Aturan Khusus Story `QA Testing & Reviews` (`Dev wajib QA / 2`)
- Setiap Epic yang berisi dev stories memiliki **1 Story dedicated `QA Testing & Reviews: <Nama Epic>`**.
- **Bug standalone (tanpa parent) tidak dibuatkan Story QA.** Tiap bug masuk QA sendiri lewat status tiketnya; waktu QA dan revisi sudah termasuk di estimasi bug.
- **Pilah dulu jalurnya per story** (sejak Sprint II DEC 2026):
  - **Wajib QA (tim QA)**: alur yang dipakai user, poin/uang/voucher, data antar-tenant, API partner.
  - **Verifikasi mandiri (tanpa jam QA)**: config/infra, dokumentasi, log internal, perbaikan teknis yang tidak terlihat user. Developer melampirkan bukti verifikasi (unit test/screenshot/log) di tiket dan tetap lewat code review Lead (`Review`). Di sheet ditandai `Verifikasi mandiri` pada `Col H`.
- **Alokasi & Rumus Estimasi**: `Estimate QA Story = (Jumlah Jam Story Development yang wajib QA di Epic) / 2` — mencakup **eksekusi QA testing, QA review, sekaligus alokasi waktu revisi/bugfix developer** dari temuan QA.
  - Contoh: Dev wajib QA = `20h`, dokumentasi `4h` → `QA Testing & Reviews = 10h` (dokumentasi tidak dihitung).
  - Jika seluruh story di Epic masuk verifikasi mandiri (mis. hardening akun/log), Story QA diganti **`Self-Verification: <Nama Epic>`** yang dikerjakan PIC sendiri dengan estimasi kecil (~`4h`). Jangan tetap memakai judul `QA Testing & Reviews`.
- Story dev tetap melalui `In Progress -> Review` (technical review Lead) `-> Done`, sementara fase QA & revisi temuan QA ditrack lewat Story QA khusus ini.

### C. Template Deskripsi: Bug

```html
<h2>Bug Description</h2>
<p>Penjelasan ringkas dan jelas mengenai anomali atau kegagalan sistem yang ditemukan.</p>

<h2>Steps to Reproduce</h2>
<ol>
  <li><p>Akses menu atau endpoint &lt;Nama Endpoint / Halaman&gt;.</p></li>
  <li><p>Lakukan aksi &lt;Langkah input / interaksi&gt;.</p></li>
  <li><p>Amati respon atau tampilan sistem.</p></li>
</ol>

<h2>Expected vs Actual Behavior</h2>
<ul>
  <li><p><strong>Expected:</strong> Perilaku sesuai spesifikasi bisnis.</p></li>
  <li><p><strong>Actual:</strong> Perilaku nyata yang terjadi saat ini.</p></li>
</ul>

<h2>Verified Codebase Root Cause (<code>file:line</code>) &amp; Technical Fix Plan</h2>
<ul>
  <li><p><strong>Root Cause:</strong> Modul, Domain, Controller, atau Komponen (<code>file:line</code>) yang bermasalah.</p></li>
  <li><p><strong>Fix Plan:</strong> Perubahan minimal yang terarah + guardrail.</p></li>
</ul>

<h2>Definition of Done (DoD)</h2>
<ul data-type="task-list">
  <li data-type="task-item"><input type="checkbox"> Masalah teratasi dan tidak dapat direproduksi lagi dengan langkah di atas.</li>
  <li data-type="task-item"><input type="checkbox"> Menambahkan penanganan error/fallback atau validasi yang tepat tanpa regresi tenant/platform lain.</li>
  <li data-type="task-item"><input type="checkbox"> Lolos code review teknis oleh Lead sebelum masuk production.</li>
</ul>
```

### D. Standar Breakdown Subtask (Action Title + Native Checklist Only)

Setiap Story/Bug dipecah menjadi **2 sampai 4 Subtask teknis** (`issueType: "Subtask"`):
- **DILARANG keras menaruh prefix `"Todo: "` pada judul (summary) Subtask!** Gunakan judul tindakan teknis yang langsung & ringkas diawali kata kerja imperatif (contoh: `Consolidate Android window insets in MainActivity.java`).
- Deskripsi Subtask **tanpa mengulang breakdown user story panjang**, langsung berisi daftar checklist todo-list memakai **native Jira HTML checkboxes** (`<ul data-type="task-list">`):

```html
<ul data-type="task-list">
  <li data-type="task-item"><input type="checkbox"> Langkah teknis konkret 1 (target <code>file:line</code> / method spesifik)</li>
  <li data-type="task-item"><input type="checkbox"> Langkah teknis konkret 2 (edge case / verifikasi singkat)</li>
</ul>
```

---

## 4. Sinkronisasi Jira ↔ Google Sheets & Daily Commit (Fase 6)

1. **Tautan Key (`[MEM-xxxx]`)**:
   - Setiap Story/Task/Backlog yang disinkronkan ke Google Sheets wajib mencantumkan `[MEM-xxxx]` pada kolom `Note` (atau prefix di `Goals`/`Story`) agar agent dapat melakukan lookup persis tanpa salah baris.
2. **Format Commit Git**:
   - Gunakan prefix key tiket: `[MEM-xxxx] <ringkasan perubahan>`.
3. **Format Komentar Otomatis di Jira (`addOrEditJiraIssueComment`)**:
   ```markdown
   ### Ship & Sync Update
   * **Commit**: `<commit_hash>` — `<pesan commit>`
   * **Perubahan Utama**: <file:line ringkas>
   * **Verifikasi**: <hasil test / system-impact-checklist>
   * **Logged Hours**: `<X>h` (tersinkron ke Google Sheet tanggal `YYYY-MM-DD`)
   ```

---

## 5. Alur Kerja Eksekusi (Step-by-Step)

1. **Analisis Permintaan & Ruang Lingkup**: Tentukan Epic/Story/Bug/Sub-task, hitung jam per item, dan konversi ke Story Points (`1 / 2 / 5`).
2. **Lookup Akun PIC (Assignee)**: Cari `accountId` tiap PIC via Atlassian MCP (`listJiraIssueAssignableUsers` / `lookupJiraAccountId`).
3. **Susun Konten Tiket**: Summary ringkas + Description sesuai template HTML & SDLC Lean Spec di atas (`contentFormat: "html"`).
4. **Eksekusi Pembuatan Tiket via MCP** (maksimal 6–8 call per batch):
   - Epic (`"Epic"`) → catat `EPIC_KEY`.
   - Story (`"Story"`, `parent: EPIC_KEY`, `customfield_10016`, `timetracking`, `assignee`, `assignToSprint`, `contentFormat: "html"`).
   - Subtask (`"Subtask"`, `parent: STORY_KEY`, `timetracking`, `assignee`, `contentFormat: "html"` — tanpa prefix `"Todo: "`).
   - Bug standalone (`"Bug"`, tanpa `parent`, `customfield_10016`, `timetracking`, `assignee`, `contentFormat: "html"`).
5. **Validasi & Rekap ke User**: Pastikan tidak ada Story/Bug tanpa Story Points atau Original Estimate, lalu tampilkan tabel Markdown: `Key | Summary | Type | Priority | PIC | Estimate | SP | Link`.
