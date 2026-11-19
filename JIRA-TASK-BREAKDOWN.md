---
name: jira-task-breakdown
description: Standar breakdown task Jira, aturan pemetaan Story Points (SP) dari estimasi jam, penggunaan Atlassian MCP, serta format penulisan tiket yang rapi dan profesional untuk proyek Membership (`MEM`). WAJIB dipakai setiap kali user meminta breakdown task Jira, pembuatan tiket Jira (Epic, Story, Bug, Sub-task), estimasi jam/SP, atau integrasi tiket sprint.
---

# Standar Breakdown Task Jira & Penggunaan Atlassian MCP

Dokumen ini adalah standar operasional dan panduan teknis bagi agent dan engineer untuk membuat, menstrukturkan, mengestimasi, dan mengelola tiket Jira (Epic, Story, Bug, Sub-task) di Jira Cloud proyek Membership (`omnih-membership.atlassian.net`, Project Key: `MEM`).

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

## 2. Parameter Teknis & Konfigurasi Jira MCP

Ketika menggunakan Atlassian MCP (atau script helper integrasi Jira), gunakan parameter konfigurasi berikut:

### Identitas Proyek & Cloud
- **Jira Host**: `omnih-membership.atlassian.net`
- **Project Key**: `MEM`
- **Cloud ID**: `7a398cfd-53cc-4bc9-b9a5-28ba2312583d` (dapat divalidasi via tool `getAccessibleAtlassianResources`).

### Issue Type IDs (`MEM` Project)
- **Epic**: `10000`
- **Story**: `10001`
- **Bug**: `10004`
- **Sub-task**: `10003`

### Custom Fields Penting
- **Story Points Field**: `customfield_10016` (Tipe: `number`, misal: `1`, `2`, `5`).
- **Time Tracking**:
  - Format string: `timetracking: { originalEstimate: "<X>h" }` (contoh: `"8h"`).
  - Format detik (bila via direct API): `originalEstimateSeconds: <X> * 3600` (contoh: `28800` untuk 8h).
- **Assignee**:
  - Format payload: `assignee: { accountId: "<ACCOUNT_ID>" }`.
  - **Aturan**: Selalu lookup Account ID PIC menggunakan tool `lookupJiraAccountId` sebelum membuat tiket. Jangan menebak string Account ID.
- **Relasi Hierarki (Parent)**:
  - Story di bawah Epic: `parent: { key: "<EPIC_KEY>" }` (atau `{ id: "<EPIC_ID>" }`).
  - Sub-task di bawah Story: `parent: { key: "<STORY_KEY>" }` (atau `{ id: "<STORY_ID>" }`).

---

## 3. Format Penulisan Tiket yang Rapi & Terstruktur

Setiap tiket harus ditulis dalam format **Standard Markdown** (`contentFormat: "markdown"`). DILARANG menggunakan sintaks lama Jira Textile (`h2.`, `*bold*`, dll) karena Jira Cloud modern merender format tersebut sebagai teks mentah biasa. Gunakan format standar: `## Heading 2`, `### Heading 3`, `**bold**`, `* bullet`, `- [ ] checklist`.

### A. Template Deskripsi: Epic

```markdown
## Overview & Objective
Ringkasan 2-3 kalimat mengenai inisiatif atau kapabilitas baru yang akan dicapai oleh Epic ini serta nilai bisnis utamanya.

## Business Value & Goals
* **Goal 1**: Menjelaskan target pencapaian spesifik.
* **Goal 2**: Metrik keberhasilan yang terukur.

## Scope of Work & Deliverables
* Implementasi alur/fitur utama di sisi backend (`membership-api`).
* Penyediaan UI/UX di sisi frontend (`membership-vue`).
* Pengujian fungsional dan verifikasi multi-tenant.

## High-Level Acceptance Criteria
- [ ] Seluruh story turunan telah selesai diimplementasikan dan lolos uji QA.
- [ ] Tidak menimbulkan regresi pada fitur eksisting yang beririsan.
```

---

### B. Template Deskripsi: Story

```markdown
## User Story
**As a** <Tipe User / Role, misal: Corporate Admin / Member>  
**I want to** <Aksi / Kapabilitas yang diinginkan>  
**So that** <Manfaat atau nilai bisnis yang diperoleh>

## Background & Context
Penjelasan singkat latar belakang kebutuhan ini, batasan sistem saat ini, serta alasan kenapa penyesuaian ini diperlukan.

## Scope of Work / Technical Implementation
* **Backend (`membership-api`)**:
  * Endpoint, Validator, atau Domain logic yang perlu dibuat/disesuaikan.
  * Penanganan tenant-scoping / permission bila relevan.
* **Frontend (`membership-vue`)**:
  * View/komponen atau Vuex module yang perlu diubah.
* **Database / Event / Queue**:
  * Skema migrasi, model, event, atau listener terkait (jika ada).

## Acceptance Criteria
- [ ] **Given** kondisi awal user/sistem, **When** user melakukan aksi X, **Then** sistem mengembalikan response Y.
- [ ] Validasi input berjalan dengan benar dan memberikan pesan error yang informatif.
- [ ] Data tersimpan secara konsisten di database dengan tenant context yang sesuai.
- [ ] Kompatibel dengan alur kerja fitur terkait tanpa memicu error N+1 atau kebocoran data antar tenant.
```

---

### C. Template Deskripsi: Bug

```markdown
## Bug Description
Penjelasan ringkas dan jelas mengenai anomali atau kegagalan sistem yang ditemukan.

## Steps to Reproduce
1. Akses menu atau endpoint <Nama Endpoint / Halaman>.
2. Lakukan aksi <Langkah input / interaksi>.
3. Amati respon atau tampilan sistem.

## Expected Behavior
Perilaku atau hasil yang seharusnya terjadi sesuai spesifikasi bisnis.

## Actual Behavior
Perilaku atau hasil nyata yang saat ini terjadi (contoh: error response, tampilan tidak sesuai, session hang).

## Suspected Root Cause & Technical Notes
* **Log / Error**: Indikasi error atau query/state yang bermasalah.
* **Affected Area**: Modul, Domain, Controller, atau Komponen terkait.

## Acceptance Criteria / Definition of Done
- [ ] Masalah teratasi dan tidak dapat direproduksi lagi dengan langkah di atas.
- [ ] Menambahkan penanganan error/fallback atau validasi yang tepat.
- [ ] Tidak berdampak negatif pada alur transaksi atau data tenant lain.
```

---

### D. Standar Breakdown Sub-task

Setiap **Story WAJIB dipecah menjadi minimal 2 sampai 4 Sub-task teknis**. Sub-task tidak boleh dibuat generik tanpa konteks, melainkan harus spesifik terhadap domain Story tersebut.

**Pola Breakdown Standar:**
1. **Sub-task 1: Backend Implementation & API Contract**
   - Pembuatan/update Controller, Validator, Domain, Migration, Event/Job.
   - Porsi estimasi jam: disesuaikan dengan bobot backend (misal: 4h - 10h).
2. **Sub-task 2: Frontend UI & State Integration**
   - Pembuatan/update Komponen Vue, Vuex store action, integrasi form & table, handling loading/error state.
   - Porsi estimasi jam: disesuaikan dengan bobot frontend (misal: 4h - 10h).
3. **Sub-task 3: Testing, Review & Verification**
   - Unit test, integration test, verifikasi alur multi-tenant, testing edge cases, code review.
   - Porsi estimasi jam: 2h - 4h.

---

## 4. Alur Kerja Eksekusi (Step-by-Step)

Ketika menerima permintaan breakdown Jira dari user:

1. **Analisis Permintaan & Ruang Lingkup**:
   - Tentukan apakah input berupa Epic + kumpulan Story, Bug standalone, atau Task operasional.
   - Hitung estimasi jam per item dan konversikan ke **Story Points (SP)** sesuai rumus.
2. **Lookup Akun PIC (Assignee)**:
   - Cari `accountId` via tool `lookupJiraAccountId` untuk PIC yang ditugaskan (contoh: Galang, Adit, dll).
3. **Penyusunan Konten Tiket**:
   - Susun judul (Summary) yang ringkas dan deskriptif.
   - Susun Description menggunakan format rapi di atas (h2 headings, bullet points, checklists).
4. **Eksekusi Pembuatan Tiket via MCP**:
   - **Langkah 4.1**: Jika ada Epic, buat Epic terlebih dahulu (`issueTypeId: "10000"`). Catat `key` Epic yang dihasilkan.
   - **Langkah 4.2**: Buat Story (`issueTypeId: "10001"`), hubungkan ke Epic via field `parent: { key: "<EPIC_KEY>" }`. Set `customfield_10016` (SP), `timetracking` (jam), dan `assignee`.
   - **Langkah 4.3**: Buat Sub-task (`issueTypeId: "10003"`), hubungkan ke Story via field `parent: { key: "<STORY_KEY>" }`. Set `timetracking` dan `assignee`.
   - **Langkah 4.4**: Jika tiket berupa Bug, buat dengan `issueTypeId: "10004"`. Jika standalone, jangan isi `parent`. Isi `customfield_10016` (SP), `timetracking` (jam), dan `assignee`.
5. **Validasi & Pelaporan ke User**:
   - Pastikan tidak ada tiket yang tertinggal Story Points atau estimasi jamnya.
   - Tampilkan rekapitulasi akhir dalam bentuk tabel Markdown yang rapi (Jira Key, Summary, Issue Type, Priority, PIC, Estimate, Story Points, dan Link).
