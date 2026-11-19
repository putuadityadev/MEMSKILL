# System Impact Checklist — wajib sebelum bilang "selesai"

Checklist ini menjawab satu pertanyaan: **siapa lagi yang kena perubahan ini?** Bug Fix → jalankan bagian yang relevan dengan area yang disentuh. Feature → jalankan semua bagian yang berlaku. Hasilnya dilaporkan di baris **"Dampak ke bagian lain"** (Fase 5 `SKILL.md`).

Alat bantu: `graphify explain "<Nama>" --all` untuk daftar consumer, lalu konfirmasi dengan membaca file. Ingat titik buta graph (`codebase-navigation.md` bagian 5): wiring event dan middleware route harus dibaca langsung.

## 1. Pola yang sama di tempat lain (selalu)

- [ ] Bug/pola yang diperbaiki juga ada di Domain/Controller/store lain? (`rg` pola kodenya, bukan cuma nama fungsinya.) Perbaiki di kode bersama, atau laporkan lokasi lainnya ke user kalau di luar scope.

## 2. Model, skema, dan migration

- [ ] Migration di folder yang benar: `database/migrations/tenant/` (data per tenant) vs `database/migrations/` (central).
- [ ] Kolom baru: nullable/default yang aman untuk **data lama** di semua tenant; migration bisa di-rollback.
- [ ] Kolom yang dipakai `where`/`orderBy` di tabel besar (`transactions`, `members`, `member_vouchers`, `voucher_redeems`, `point_expirations`) diberi index.
- [ ] `$fillable` / `$casts` / `$hidden` model ikut diperbarui; field sensitif (`point_balance`, `corporate_id`) tidak bisa di-mass-assign dari input user.
- [ ] Rename/hapus kolom → cari semua pemakai: Domain, Resource/response, report/export, Job, dan **store Vuex + komponen** di `membership-vue` yang membaca field itu.

## 3. Event, Listener, dan efek samping

Model berikut memicu event otomatis lewat `$dispatchesEvents`: `Transaction`, `Member`, `VoucherRedeem`. Wiring lengkap ada di `app/Providers/EventServiceProvider.php`. Ringkasan saat checklist ini ditulis (selalu konfirmasi ulang ke file aslinya):

| Event | Listener |
|---|---|
| `TransactionCreated` | `MemberPointCalculation`, `DashboardCacheInvalidationListener` |
| `TransactionUpdated` / `TransactionDeleted` | `MemberPointUpdate`, `DashboardCacheInvalidationListener` |
| `VoucherRedeemCreated` | `MemberPointDeducted`, `VoucherStockDeducted`, `DashboardCacheInvalidationListener` |
| `VoucherRedeemUpdated` | `MemberPointInducted`, `DashboardCacheInvalidationListener` |
| `MemberCreated` / `MemberDeleted` | `DashboardCacheInvalidationListener` |
| `MemberTiering` | `CalculateTiering`, `DashboardCacheInvalidationListener` |
| `MemberTierChange` | `SendMemberTierChangeEmail`, `DashboardCacheInvalidationListener` |
| `RecalculateTier` | `CalculateManyMemberTier` |
| `PointExpiredEvent` | `DeductExpiredPointsListener` |
| `ChangeLogs` | `ChangeLogListener` (audit log) |

- [ ] Mengubah create/update/delete pada model di atas → listener poin, stok voucher, tier, dan cache dashboard ikut terpengaruh. Apakah hasilnya masih benar?
- [ ] Query builder massal (`Model::where(...)->update()` / `->delete()`) dan `saveQuietly()` / `withoutEvents()` **tidak** memicu event model. Kalau listener di atas harus jalan, pakai operasi per-model atau dispatch event secara eksplisit.
- [ ] Data penting berubah → event `ChangeLogs` dengan `before`/`after` sudah dipicu (pola `eventChangeLogs()` di Domain lain).
- [ ] Menambah listener/event baru → didaftarkan di `EventServiceProvider`; listener berat implements `ShouldQueue`.

## 4. Queue, Job, dan tenant context

- [ ] Job/listener queued yang di-dispatch dari **konteks central** (scheduler, artisan command, loop lintas tenant) menyimpan `tenantId` dan memanggil `tenancy()->initialize($tenantId)` di awal `handle()` (pola `app/Jobs/CalculateTieringJob.php`). Dari request tenant, `QueueTenancyBootstrapper` sudah membawa tenant otomatis.
- [ ] Payload job tetap kompatibel dengan job yang **sudah ada di antrean** saat deploy (mengubah constructor job bisa membuat job lama gagal di-unserialize).
- [ ] Job idempotent atau aman di-retry (tidak memotong/menambah poin dua kali kalau di-retry Horizon).

## 5. Cache

- [ ] Data yang tampil di dashboard berubah → cache dashboard ter-invalidate (`DashboardCacheInvalidationListener`, `DashboardAnalyticsDomain`, `ExtranetDashboardDomain`).
- [ ] Cache baru memakai store/tag yang ter-scope tenant (`CacheTenancyBootstrapper`), dan ada jalur invalidasinya.

## 6. Kontrak API

- [ ] Bentuk response tetap: `JsonResponse::success()` / `::error()`, error code `ENTITY.ACTION.LAYER.EXCEPTION`. Key yang dibaca frontend tidak berubah nama/tipe tanpa mengupdate semua consumer.
- [ ] Consumer API dicek: store Vuex di `membership-vue/src/store/` (termasuk `store/client/`), app mobile (Capacitor) yang mungkin masih versi lama di HP user, dan integrasi pihak ketiga (route `ApiPublic`, `OAuth`, `AppConnection`, custom token).
- [ ] Endpoint baru di route group yang benar (`routes/tenant.php` vs `routes/api.php`) dengan middleware otorisasi yang dicontek dari endpoint sejenis.
- [ ] `check.permission` **di-bypass untuk level `root` dan `member`** (`app/Http/Middleware/CheckUserPermissions.php`). Endpoint admin yang tidak boleh diakses member butuh pembatas tambahan (`abilities` / Policy) — jangan andalkan `check.permission` saja.
- [ ] Endpoint yang dipakai token integrasi (branch-scoped / merchant-scoped custom token) — perilaku scoped token di `CheckUserPermissions` masih benar untuk endpoint ini?
- [ ] Modul/permission baru untuk `check.permission` → perlu baris di tabel `modules` / seeder (`ModulesTableSeeder`, `UsersPermissionsTableSeeder`) untuk tenant yang sudah ada.
- [ ] Fitur di balik feature flag → cek `TenantFeatureFlag` (+ `FeatureFlagSeeder`) dan sisi frontend (`store/feature-flag.js`, `feature-upsell`).

## 7. Frontend

- [ ] Komponen `OmnihControl` / komponen shared yang diubah → cari semua pemakainya (`graphify explain "<Komponen>" --all` atau `rg "<Komponen>" membership-vue/src`). Props baru opsional dengan default yang mempertahankan perilaku lama.
- [ ] Action/mutation/getter Vuex yang diubah → semua `dispatch('module/action')` dan `mapGetters` pemakainya ikut dicek.
- [ ] Semua call API lewat `helpers/api.js` (header tenant `X-Tenant-Domain` untuk native + token) — tidak ada axios langsung.
- [ ] Warna brand pakai `var(--primary-color, #fallback)` dan tetap terbaca di semua tema corporate (`ThemeCorporate`).
- [ ] Tampilan mobile (Capacitor, layar kecil, offline via `OfflineBanner`) masih benar untuk halaman yang dipakai member.
- [ ] Route/guard baru di `src/router/` mengikuti layout split yang sudah ada.

## 8. Verifikasi

- [ ] Test yang relevan dijalankan: `php artisan test --filter=<Nama>` di `membership-api`, `npm test` di `membership-vue`. Kalau tidak bisa dijalankan di environment ini, katakan di laporan.
- [ ] Logika berisiko baru punya satu test kecil (`lean-ladder.md`).
- [ ] `graphify update .` dijalankan setelah kode berubah (kalau graph dipakai).
