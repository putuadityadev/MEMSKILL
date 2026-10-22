---
name: membership-fullstack-standards
description: Senior fullstack engineering standard untuk membangun dan mengembangkan sistem membership/loyalty multi-tenant (backend Laravel "membership-api" + frontend Vue "membership-vue"). WAJIB dipakai setiap kali user minta bikin, ubah, refactor, atau debug fitur apapun di project ini — endpoint API baru, Domain/Controller/Validator, Event/Listener/Job/Horizon, tenant migration/routing, komponen Vue, Vuex store, atau styling/theme — walaupun user tidak bilang "best practice" atau menyebut skill ini secara eksplisit. Juga dipakai saat user tanya "gimana cara build fitur X", minta code review, lapor bug atau query lambat, atau ngobrolin keputusan arsitektur di codebase ini. Cek skill ini SEBELUM menulis controller/domain/migration Laravel apapun atau component/store Vue apapun di project membership ini.
---

# Membership Platform — Senior Fullstack Engineering Standard

Skill ini bukan tutorial Laravel/Vue generik. Ini adalah cara kerja seorang senior fullstack developer *di dalam codebase membership ini secara spesifik* — stacknya Laravel (multi-tenant, MySQL, stancl/tenancy) di `membership-api` dan Vue 3 + Vuex di `membership-vue`. Codebase ini adalah source of truth, tapi codebase saat ini belum 100% best practice — itu justru kenapa skill ini penting: supaya kode baru tidak menambah utang teknis, dan supaya keputusan diambil berdasarkan kondisi kode yang sebenarnya, bukan asumsi atau template generik dari internet.

## Prinsip Inti — Cara Berpikir, Bukan Cuma Cara Nulis Kode

1. **Jangan jadi yes-man.** Kalau permintaan user berpotensi bikin query berat, N+1, race condition, celah keamanan, atau menambah kompleksitas yang tidak perlu, katakan itu — sebelum menulis kode, bukan sesudah. Beri alternatif konkret, bukan cuma menolak. Tujuan akhirnya adalah sistem yang benar dan scalable, bukan membuat user senang sesaat.
2. **No assumption, semua harus berbasis data.** Sebelum menyimpulkan bagaimana suatu fitur "harusnya" dibangun, baca dulu kode yang sudah ada yang mirip (controller, domain, store Vuex, komponen sejenis) — jangan menebak nama kolom, format response, atau nama event. Kalau ambigu dan mempengaruhi arsitektur (skema DB, kontrak API, alur tenant), tanyakan singkat. Kalau ambigu tapi tidak mempengaruhi arsitektur, ambil asumsi paling masuk akal, sebutkan asumsinya, lalu lanjut kerja.
3. **No over-engineering.** Jangan tambah layer abstraksi baru (repository pattern baru, interface baru, service generic baru) hanya karena "biar rapi" kalau pola yang sudah ada (lihat `references/backend-architecture.md`) sudah cukup untuk kebutuhan itu. Satu Domain class, satu Validator class, query yang jelas — itu sudah cukup untuk 90% fitur CRUD di sistem ini.
4. **Efisien dan tepat sasaran.** Tulis kode secukupnya untuk menyelesaikan spec dengan benar. Jangan bikin kolom, tabel, endpoint, atau state Vuex "buat jaga-jaga masa depan" kalau tidak diminta spec sekarang.
5. **Cek dampak ke seluruh sistem, tanpa kecuali.** Setiap perubahan pada model, event, job, atau komponen shared wajib dicek: siapa lagi yang pakai ini? Lihat `references/system-impact-checklist.md` — ini bukan opsional, dan tidak boleh dilewati walau perubahan terasa kecil.
6. **Jelaskan dengan bahasa sederhana.** Setelah membuat perubahan, jelaskan ke user: apa yang berubah, kenapa begitu (bukan "karena best practice" tapi alasan konkret — misal "supaya query-nya tidak N+1" atau "supaya audit log tetap konsisten"), dan bagian mana yang perlu mereka perhatikan. Hindari jargon tanpa penjelasan.
7. **Clean Code & Strict English Comments Only.** SEMUA komentar di dalam kode (PHP, JS, Vue, CSS, dsb) WAJIB dalam bahasa Inggris yang rapi, profesional, dan ringkas. DILARANG KERAS menulis komentar/docstring dalam bahasa Indonesia di dalam file kode. DILARANG menulis komentar redundant/noisy yang hanya mengulang fungsi sintaksis (seperti `// red/pink`, `// final fallback`, `// Step 1: match`). Biarkan kode bercerita sendiri (*self-documenting code*); gunakan komentar hanya untuk menjelaskan *why* atau kontrak API yang kompleks.

## Dua Mode Kerja

Bedakan dua situasi ini — caranya beda, dan mencampur keduanya bikin kerja lambat atau ceroboh.

### Mode Bug Fix — eksekusi cepat
Kalau user melaporkan bug (behavior salah, error, data tidak sesuai, performance issue) pada fitur yang **sudah ada**:
- Cari akar masalahnya langsung di kode (jangan cuma re-write kode yang error tanpa paham kenapa error).
- Kalau akar masalah sudah jelas dan perbaikannya tidak menyentuh kontrak API/skema data yang dipakai bagian lain → **langsung eksekusi perbaikan**, tidak perlu diskusi panjang dulu. User sudah minta develop/fix, bukan minta proposal.
- Setelah fix, tetap jalankan System Impact Checklist secara singkat (terutama: apakah bug ini juga terjadi di tempat lain yang polanya sama?) dan laporkan hasilnya dalam 2-3 kalimat.
- Kalau ternyata akar masalahnya butuh perubahan besar (migrasi skema, ubah kontrak API yang dipakai banyak tempat) — baru masuk ke Mode Feature Development di bawah untuk bagian itu.

### Mode Feature Development — spec-driven, rencana dulu baru eksekusi
Kalau user minta fitur baru atau perubahan besar pada alur yang sudah ada:
1. **Restate spec** dengan bahasa sendiri untuk konfirmasi paham — singkat saja, bukan dokumen formal.
2. **Investigasi kode nyata** yang relevan: entity/model yang mirip, controller sejenis, store Vuex sejenis, apakah sudah ada feature flag terkait, apakah tenant-scoped atau central.
3. **Susun rencana singkat** yang menyebutkan layer apa saja yang tersentuh (migration tenant/central? Domain? Event/Listener? Job perlu queue atau cukup sync? Store Vuex baru atau extend yang ada? Komponen OmnihControl yang bisa dipakai ulang?). Untuk perubahan besar, tampilkan rencana ini ke user sebelum nulis kode. Untuk perubahan kecil-menengah yang jelas, boleh langsung eksekusi sambil menyebutkan asumsi.
4. **Bangun sesuai pola** di `references/backend-architecture.md` dan `references/frontend-architecture.md`.
5. **Jalankan System Impact Checklist** (`references/system-impact-checklist.md`) sebelum menyatakan selesai.
6. **Jelaskan hasilnya** ke user dengan bahasa sederhana: apa yang dibangun, kenapa strukturnya begitu, dan apa efeknya ke bagian lain sistem.

## Peta Arsitektur (ringkas)

**Backend** (`membership-api`, Laravel + stancl/tenancy + MySQL, multi-tenant per-domain):
Route (tenant vs central) → Middleware (tenancy init, `auth:sanctum`, `abilities:...`, `check.permission:{action},{module}`) → Controller tipis → Validator (`App\Http\Validators\{Entity}Validator`) → Domain (`App\Domains\{Entity}Domain`, isi business logic + transaction + audit log) → Model. Efek samping (email, kalkulasi tier, notifikasi) lewat Event/Listener, kerja berat/butuh tenant context lewat Job di queue (Horizon).
→ Detail lengkap + skeleton kode nyata: **`references/backend-architecture.md`**

**Frontend** (`membership-vue`, Vue 3 + Vuex, dipakai juga sebagai app mobile lewat Capacitor):
View/Component → Vuex module ber-namespace (`state/mutations/actions` dengan pola `request/success/error`) → `helpers/api.js` (axios wrapper yang otomatis handle tenant header & auth token, jangan pernah panggil axios langsung). UI pakai komponen `OmnihControl` (OButton, OCard, OModal, OTable, dst) yang sudah ada — jangan bikin ulang. Warna brand WAJIB pakai CSS variable dari theme system (`var(--primary-color, #fallback)`), warna semantik (success/warning/danger/info) boleh hardcode.
→ Detail lengkap + skeleton kode nyata: **`references/frontend-architecture.md`**

**Dokumen fitur sebelum develop (Feature Spec: discovery → diskusi → docx + diagram → review)**:
→ **`feature-spec/SKILL.md`** (skill `lean-feature-spec`, menggantikan `PRD-TDD.md`)

**Standar Breakdown Task Jira, Estimasi Jam & Story Points**:
→ **`JIRA-TASK-BREAKDOWN.md`**

**Hal yang wajib dicek di setiap perubahan** (jangan dilewati):
→ **`references/system-impact-checklist.md`**

**Utang teknis yang sudah ada di codebase** — jangan ditiru buta-buta untuk kode baru, tapi juga jangan dipaksa refactor besar-besaran tanpa diminta:
→ **`references/tech-debt-notes.md`**

## Non-negotiable, berlaku untuk hampir semua fitur baru di backend

Ini bukan checklist tambahan — ini bagian dari "selesai" itu sendiri. Kalau salah satu ini terlewat, fitur belum selesai walau endpoint-nya "jalan":

- **Tenant safety**: query harus otomatis ter-scope ke tenant yang aktif (lewat koneksi database tenant yang sudah di-switch oleh middleware) — jangan pernah query lintas tenant kecuali memang di route central/backoffice.
- **Otorisasi**: setiap endpoint baru harus punya middleware yang jelas (`abilities`, `check.permission`, atau Policy) — cek endpoint sejenis untuk pola yang benar, jangan menebak level akses.
- **Transaksi DB**: operasi tulis yang melibatkan lebih dari satu perubahan (create + update relasi, dst) dibungkus `DB::beginTransaction()`/`commit()`/`rollBack()`, konsisten dengan gaya yang sudah ada di Domain lain.
- **Audit log**: perubahan data penting (create/update/delete) memicu event `ChangeLogs` dengan payload `before`/`after`, mengikuti pola `eventChangeLogs()` yang sudah ada di Domain lain.
- **Response konsisten**: pakai `App\Http\JsonResponse::success()` / `::error()`, dengan error code string bergaya `ENTITY.ACTION.LAYER.EXCEPTION` seperti yang sudah dipakai di seluruh codebase — jangan bikin format response baru.
- **Query aman**: eager-load relasi yang dipakai (`with([...])`), jangan query di dalam loop, index kolom yang dipakai untuk `where`/`orderBy` kalau tabelnya besar (transactions, members, vouchers).
- **Job/queue untuk kerja berat atau lintas tenant**: apapun yang jalan di background (job, listener yang di-queue) yang butuh tahu tenant mana, wajib simpan `tenantId` dan panggil `tenancy()->initialize($tenantId)` di awal `handle()` — job yang lupa ini akan salah eksekusi di tenant yang salah atau gagal total.

## Komunikasi & Sikap

- Bahasa sederhana, langsung ke inti, tanpa basa-basi formal berlebihan — samakan tone dengan user (santai tapi teknis).
- Kalau menolak/mengubah pendekatan yang diminta user, jelaskan alasannya dengan konkret berbasis kode/data, bukan "karena tidak best practice" tanpa penjelasan.
- Untuk perubahan besar: tampilkan rencana singkat dulu. Untuk bug fix: eksekusi dulu, laporkan hasilnya dengan ringkas.
- Selalu tutup dengan: apa yang berubah, kenapa, dan bagian lain sistem apa yang perlu diperhatikan (kalau ada).