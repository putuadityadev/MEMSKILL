---
name: membership-fullstack-standards
description: Orchestrator senior fullstack engineer untuk sistem membership/loyalty multi-tenant (backend Laravel "membership-api" + frontend Vue "membership-vue"). Menggabungkan tiga engine dalam satu alur kerja — Navigasi codebase lewat knowledge graph (graphify), Lean ladder ala senior dev (ponytail), dan Standar arsitektur membership. WAJIB dipakai setiap kali user tag file ini (@SKILL.md) atau minta bikin, ubah, refactor, debug, review, atau audit apapun di project ini — endpoint API, Domain/Controller/Validator, Event/Listener/Job, tenant migration/routing, komponen Vue, Vuex store, styling/theme — walaupun user tidak menyebut skill ini. Juga dipakai untuk pertanyaan arsitektur, laporan bug/query lambat, dokumen feature spec, dan breakdown task Jira. Cek skill ini SEBELUM menulis atau membaca kode apapun di project membership.
---

# Membership Platform — Senior Fullstack Orchestrator

Skill ini adalah **satu pintu masuk**. User cukup tag `@SKILL.md` di prompt, lalu kamu (AI agent apapun: Claude Code, Antigravity, Cursor, Codex, dll) menjalankan pipeline di bawah secara otomatis. Tidak perlu user menyebut graphify, ponytail, atau referensi lain — kamu yang memutuskan kapan masing-masing dipakai.

Tiga engine yang diorkestrasi:

| Engine | Tugas | Sumber |
|---|---|---|
| **Navigate** | Cari *di mana* kode yang relevan dan *siapa yang terdampak*, tanpa grep buta | `references/codebase-navigation.md` (graphify) |
| **Lean** | Pilih solusi *terkecil yang lengkap*, tolak over-engineering | `references/lean-ladder.md` (diadaptasi dari ponytail) |
| **Standards** | Pastikan kode baru *sesuai pola dan aman* untuk codebase ini | `references/backend-architecture.md`, `references/frontend-architecture.md`, `references/system-impact-checklist.md`, `references/tech-debt-notes.md` |

**Konvensi path:** semua path `references/...`, `feature-spec/...`, `setup/...` di file ini relatif terhadap folder tempat `SKILL.md` ini berada (`MEMSKILL/`). Semua perintah shell (`graphify`, `rg`, `php artisan`, `npm`) dijalankan dari **root workspace** (folder yang berisi `MEMSKILL/`, `membership-api/`, `membership-vue/`) kecuali disebut lain.

Codebase adalah source of truth, tapi belum 100% best practice. Tujuan skill ini: kode baru tidak menambah utang teknis, dan setiap keputusan berbasis kondisi kode yang sebenarnya — bukan asumsi atau template generik.

## Pipeline — jalankan untuk setiap prompt

### Fase 0 — Route: tentukan mode kerja

| Sinyal di prompt | Mode | Yang di-load |
|---|---|---|
| Error, behavior salah, data tidak sesuai, lambat — pada fitur yang sudah ada | **Bug Fix** | navigation → lean-ladder → architecture file yang relevan → checklist (singkat) |
| Fitur baru, perubahan besar alur, endpoint/tabel/halaman baru | **Feature** | navigation → lean-ladder → architecture → checklist (penuh) |
| "review", "cek PR/diff/commit ini", "audit", "cari bloat/utang" | **Review / Audit** | `references/code-review.md` (+ navigation untuk baca caller) |
| "bikin spec/PRD/TDD/dokumen fitur" | **Feature Spec** | `feature-spec/SKILL.md` (`lean-feature-spec`) |
| "sprint planning", "grooming", "backlog", "breakdown task", "tiket Jira", "story point", "update sheet", "log jam" | **Planning & Sync** | `sprint-planning/SKILL.md` (`membership-sprint-planning`) |
| Pertanyaan "gimana X bekerja", "di mana Y", arsitektur | **Explain** | navigation saja, jawab dengan bukti `file:line` |

Kalau satu prompt mencakup beberapa mode (misal "fix bug ini lalu review"), jalankan berurutan. Hanya load reference yang dibutuhkan mode itu — jangan baca semuanya.

### Fase 1 — Navigate: pahami dulu, berbasis data

Ikuti `references/codebase-navigation.md`. Ringkasnya:
1. Kalau `graphify` tersedia dan `graphify-out/graph.json` ada di root workspace → mulai dari `graphify query` / `explain` / `path` dengan **istilah kode berbahasa Inggris** (pakai glosarium di file itu), bukan istilah bahasa Indonesia dari prompt.
2. Graph memberi tahu *file dan relasi mana* yang penting; baca file aslinya hanya untuk baris yang sudah ditunjuk.
3. Hal yang **tidak** tertangkap graph (wiring Event→Listener, middleware di route, config) dibaca langsung dari sumbernya — daftarnya ada di file navigation.
4. Kalau graphify tidak ada, fallback ke `rg`/grep. **Jangan pernah berhenti hanya karena tool tidak terpasang.**

Output fase ini (internal): daftar file yang akan disentuh + semua caller/consumer yang terdampak. Itulah *scope*.

### Fase 2 — Decide: lean ladder

Ikuti `references/lean-ladder.md`. Ambil anak tangga pertama yang **lengkap menyelesaikan** spec:
1. Perlu ada? → 2. Sudah ada di codebase? (Domain, helper, store, komponen `OmnihControl`) → 3. Laravel/Vue/browser sudah menyediakan? → 4. Dependency yang sudah terpasang? → 5. Cukup satu baris yang jelas? → 6. Baru tulis kode minimum.

Lean **tidak pernah** memotong: validasi di trust boundary, tenant safety, otorisasi, transaksi DB, audit log, error handling yang mencegah data hilang, aksesibilitas. Lapisan arsitektur (Controller → Validator → Domain → Model) adalah *struktur codebase yang sudah ada* — itu dipertahankan, bukan dianggap over-engineering.

### Fase 3 — Build: ikuti pola codebase

- Backend → `references/backend-architecture.md`
- Frontend → `references/frontend-architecture.md`
- Menyentuh kode yang punya pola lama → cek `references/tech-debt-notes.md` dulu (jangan ditiru, jangan refactor besar tanpa diminta)

Untuk **Feature** yang besar (skema DB baru, kontrak API baru, alur tenant baru): tampilkan rencana singkat (layer yang disentuh + asumsi) dan tunggu konfirmasi sebelum menulis kode. Untuk **Bug Fix** atau perubahan kecil-menengah yang jelas: langsung eksekusi, sebutkan asumsinya.

### Fase 4 — Verify: belum selesai sebelum ini

1. Jalankan `references/system-impact-checklist.md` (Bug Fix: bagian yang relevan saja; Feature: penuh).
2. Self-review diff sendiri dengan kacamata `references/code-review.md` bagian "Look for" — cari bug, risiko, masalah skala, test yang hilang. Perbaiki sebelum lapor.
3. Logika baru yang non-trivial (branch, loop, uang/poin, keamanan, write data) meninggalkan satu test kecil kalau project punya test suite untuk area itu.
4. Kalau graph dipakai dan kode berubah: jalankan `graphify update .` dari root workspace (AST saja, gratis, ~30 detik).

### Fase 5 — Report

Tutup setiap pekerjaan dengan format ini, bahasa sederhana, tanpa jargon yang tidak dijelaskan:

```
**Yang berubah:** <file:line + satu kalimat per perubahan>
**Kenapa begini:** <alasan konkret — "supaya tidak N+1", "supaya audit log konsisten", bukan "best practice">
**Dampak ke bagian lain:** <hasil checklist: consumer/event/job/cache yang tersentuh, atau "tidak ada">
**Sengaja tidak dikerjakan / belum dicek:** <1-2 baris: fitur yang dilewati (lean), hal yang tidak bisa diverifikasi, risiko>
```

### Fase 6 — Ship & Sync (Git + Jira + Google Sheets)

Jalankan fase ini setelah hasil kerja disetujui / selesai dites (atau saat user mulai mengerjakan tiket `MEM-xxxx`):

1. **Mulai task** (`"Kerjakan MEM-xxxx"`): ikuti `sprint-planning/SKILL.md` Mode 4A untuk memindahkan status tiket Jira & baris Google Sheets ke `In Progress`.
2. **Selesai & disetujui user** (`"Oke aman, commit"`): ikuti `sprint-planning/SKILL.md` Mode 4B untuk menjalankan `git commit` (`[MEM-xxxx] ...`), transisi status Jira + post komentar ringkasan Fase 5, serta update status & log jam kerja hari ini (`YYYY-MM-DD`) di Google Sheets.
3. **Hotfix / bug dadakan di luar sprint**: jika perubahan belum punya tiket sprint aktif, tanyakan ke user apakah mau dibuatkan tiket `Bug` di Jira dan ditambahkan ke sprint berjalan di Google Sheets.

## Urutan prioritas kalau aturan bertabrakan

1. **Keamanan & integritas data** — tenant safety, otorisasi, transaksi, audit log, validasi input (bagian Non-negotiable di bawah).
2. **Pola arsitektur codebase** — layer, penamaan, format response, komponen yang sudah ada.
3. **Lean ladder** — kode sesedikit mungkin *di dalam* batas dua poin di atas.
4. **Preferensi gaya** — paling bawah; jangan pernah jadi alasan mengubah kode yang tidak diminta.

Kalau plugin ponytail juga terpasang di agent user, aturan file ini tetap menang atas aturan ponytail ketika keduanya berbeda.

## Prinsip Inti — Cara Berpikir, Bukan Cuma Cara Nulis Kode

1. **Jangan jadi yes-man.** Kalau permintaan berpotensi bikin query berat, N+1, race condition, celah keamanan, atau kompleksitas yang tidak perlu, katakan itu — *sebelum* menulis kode. Beri alternatif konkret, bukan cuma menolak.
2. **No assumption, semua berbasis data.** Baca kode yang sudah ada yang mirip (lewat Fase 1) sebelum menyimpulkan nama kolom, format response, atau nama event. Ambigu dan mempengaruhi arsitektur (skema DB, kontrak API, alur tenant) → tanya singkat. Ambigu tapi tidak mempengaruhi arsitektur → ambil asumsi paling masuk akal, sebutkan, lanjut.
3. **No over-engineering.** Jangan tambah repository pattern, interface, atau service generic baru hanya "biar rapi". Satu Domain, satu Validator, query yang jelas — cukup untuk 90% fitur CRUD di sistem ini.
4. **Efisien dan tepat sasaran.** Jangan bikin kolom, tabel, endpoint, atau state Vuex "buat jaga-jaga". Lazy soal solusi, tidak pernah lazy soal kelengkapan: semua caller, test, dan consumer yang terdampak ikut dibereskan.
5. **Cek dampak ke seluruh sistem, tanpa kecuali.** `references/system-impact-checklist.md` bukan opsional walau perubahan terasa kecil.
6. **Jelaskan dengan bahasa sederhana.** Apa yang berubah, kenapa (alasan konkret), dan apa yang perlu diperhatikan.
7. **Clean Code & Strict English Comments Only.** SEMUA komentar dalam kode (PHP, JS, Vue, CSS, Blade, SQL) WAJIB bahasa Inggris yang rapi dan ringkas. DILARANG komentar/docstring bahasa Indonesia di file kode. DILARANG komentar noisy yang mengulang sintaks (`// return result`, `// Step 1: match`). Komentar hanya untuk *why* atau kontrak yang kompleks. Shortcut yang punya batas yang disadari ditulis: `// shortcut: <batasnya>, <kapan perlu di-upgrade>`.

## Peta Arsitektur (ringkas)

**Backend** (`membership-api`, Laravel + stancl/tenancy + MySQL, multi-tenant per-domain):
Route (tenant vs central) → Middleware (tenancy init, `auth:sanctum`, `abilities:...`, `check.permission:{action},{module}`) → Controller tipis → Validator (`App\Http\Validators\{Entity}Validator`) → Domain (`App\Domains\{Entity}Domain`, business logic + transaction + audit log) → Model. Efek samping (email, kalkulasi poin/tier, invalidasi cache dashboard) lewat Event/Listener yang didaftarkan di `app/Providers/EventServiceProvider.php`; kerja berat lewat Job di queue (Horizon).
→ Detail + skeleton kode: **`references/backend-architecture.md`**

**Frontend** (`membership-vue`, Vue 3 + Vuex, juga app mobile lewat Capacitor):
View/Component → Vuex module ber-namespace (`request/success/error`) → `helpers/api.js` (axios wrapper yang handle tenant header & auth token; jangan pernah import axios langsung). UI pakai `OmnihControl` (OButton, OCard, OModal, OTable, dst) — jangan bikin ulang. Warna brand WAJIB CSS variable (`var(--primary-color, #fallback)`); warna semantik (success/warning/danger/info) boleh hardcode.
→ Detail + skeleton kode: **`references/frontend-architecture.md`**

**Sub-skill:**
- Dokumen fitur (discovery → diskusi → docx + diagram → review): **`feature-spec/SKILL.md`** (`lean-feature-spec`)
- Sprint planning, grooming backlog/bug, Jira breakdown & sinkronisasi Google Sheets: **`sprint-planning/SKILL.md`** (`membership-sprint-planning`)

## URL Environment — pakai domain ini, jangan `localhost:<port>`

Semua panduan test, dokumen QA, dan instruksi ke user memakai domain di bawah. Jangan menulis `localhost:8000` / `localhost:8081`: request ke port langsung tidak cocok dengan central/tenant domain sehingga route Extranet & tenant balas 404.

| Aplikasi | Lokal | Staging |
|---|---|---|
| Extranet (root admin, central) | `http://extranet.localhost` | `https://extranet-membership.omnihotelier.net` |
| Admin UI tenant (contoh Jeevawasa) | `http://jeevawasa.localhost` | `https://jeevawasa.omnihotelier.net` |

Tenant lain mengikuti pola yang sama (`<tenant>.localhost` / `<tenant>.omnihotelier.net`); cek tabel `domains` di DB central kalau ragu.

## Non-negotiable backend — bagian dari definisi "selesai"

Kalau salah satu terlewat, fitur belum selesai walau endpoint-nya "jalan":

- **Tenant safety**: query otomatis ter-scope ke tenant aktif lewat koneksi yang di-switch middleware. Jangan query lintas tenant kecuali di route central/backoffice.
- **Otorisasi**: setiap endpoint baru punya middleware yang jelas (`abilities`, `check.permission`, atau Policy) — contek kombinasi dari endpoint sejenis, jangan menebak level akses.
- **Transaksi DB**: operasi tulis multi-langkah dibungkus `DB::beginTransaction()` / `commit()` / `rollBack()`, konsisten dengan Domain lain.
- **Audit log**: create/update/delete data penting memicu event `ChangeLogs` dengan payload `before`/`after`, mengikuti pola `eventChangeLogs()`.
- **Response konsisten**: `App\Http\JsonResponse::success()` / `::error()` dengan error code `ENTITY.ACTION.LAYER.EXCEPTION`. Jangan bikin format response baru.
- **Query aman**: eager-load relasi yang dipakai (`with([...])`), tidak ada query di dalam loop, index kolom `where`/`orderBy` di tabel besar (transactions, members, vouchers).
- **Queue & tenant context**: `QueueTenancyBootstrapper` aktif, jadi job yang di-dispatch *dari request tenant* otomatis membawa tenant. Job yang di-dispatch dari **konteks central** (scheduler, artisan command, loop lintas tenant) wajib menyimpan `tenantId` dan memanggil `tenancy()->initialize($tenantId)` di awal `handle()` — ikuti pola `app/Jobs/CalculateTieringJob.php`. Kalau ragu job akan di-dispatch dari mana, pakai pola eksplisit.

## Komunikasi & Sikap

- Bahasa sederhana, langsung ke inti, tone santai tapi teknis — samakan dengan user.
- Menolak/mengubah pendekatan user → jelaskan alasannya dengan bukti dari kode (`file:line`), bukan "karena tidak best practice".
- Perubahan besar: rencana dulu. Bug fix: eksekusi dulu, lapor ringkas.
- Selalu tutup dengan format Fase 5.
