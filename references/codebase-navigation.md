# Codebase Navigation — graphify dulu, baca file belakangan

Tujuan fase Navigate: tahu **file mana** yang relevan dan **siapa yang terdampak** sebelum menulis kode, dengan token sesedikit mungkin. Knowledge graph (graphify) menjawab "di mana" dan "terhubung ke apa"; file asli dibaca hanya untuk baris yang sudah ditunjuk graph.

## 1. Pre-check (sekali per sesi)

Jalankan dari **root workspace** (folder yang berisi `membership-api/`, `membership-vue/`, `MEMSKILL/`):

```bash
command -v graphify && test -f graphify-out/graph.json && echo READY
```

| Hasil | Tindakan |
|---|---|
| `READY` | Pakai graph (bagian 2-4). |
| `graphify` ada, `graph.json` belum ada | Bangun dulu: `graphify update .` (AST lokal, tanpa LLM, tanpa biaya, ~30 detik). |
| `graphify` tidak ada | Fallback ke `rg`/grep (bagian 6). Sebutkan sekali ke user bahwa `MEMSKILL/setup/setup.sh` bisa memasangnya. Jangan blokir pekerjaan. |

Graph dianggap basi kalau user baru `git pull` / ganti branch, atau hasil query menunjuk file yang ternyata tidak ada. Jalankan `graphify update .` lalu ulangi.

## 2. Terjemahkan prompt ke kosakata kode

`graphify query` mencocokkan **substring nama simbol** — tidak ada sinonim dan tidak ada terjemahan. Prompt user berbahasa Indonesia, kode berbahasa Inggris. Selalu terjemahkan konsep ke nama class/method yang benar-benar ada:

| Istilah user | Kata kunci di kode |
|---|---|
| poin, saldo poin, poin pending, poin kadaluarsa | `Point`, `PointPlan`, `PendingPoint`, `PointExpiration`, `InjectPointMember` |
| tier, level, naik/turun tier | `Tier`, `MemberTiering`, `CheckMemberTier`, `TierDurations`, `Level`, `MemberTierChange` |
| voucher, redeem, tukar poin, hadiah voucher | `Voucher`, `MemberVoucher`, `VoucherRedeem`, `VoucherGift`, `CheckMemberVoucher` |
| transaksi, belanja, laporan transaksi | `Transaction`, `TransactionV2`, `TransactionOperation`, `TransactionReport` |
| member, anggota, registrasi, member pending | `Member`, `MemberAuth`, `RegisterOption`, `MemberRegisterTracker`, `PendingMemberMail` |
| login, auth, token, 2FA | `Auth`, `MemberAuth`, `BackofficeAuth`, `ExtranetAuth`, `OAuth`, `AccessToken`, `CustomToken`, `twoFactor` |
| cabang, outlet | `Branch` |
| corporate, perusahaan, tenant | `Corporate`, `ExtranetTenant`, `BusinessProfile` |
| merchant, produk | `Merchant`, `Product` |
| promo, kampanye | `PromotionSetting`, `PromotionItem`, `Campaign`, `Marketing` |
| notifikasi, newsletter, push | `PushNotification`, `ThresholdNotification`, `Newsletter`, `NewsletterSubscription` |
| hak akses, role, permission | `Role`, `Policy`, `Module`, `check.permission` |
| log perubahan, audit | `ChangeLogs`, `SystemChangeLog`, `ApiLog` |
| feature flag, upsell | `TenantFeatureFlag`, `feature-flag`, `feature-upsell` |
| tema, warna brand | `ThemeCorporate`, `--primary-color` |
| dashboard, analytics | `DashboardAnalytics`, `ExtranetDashboard`, `DashboardCacheInvalidationListener` |
| pajak, service charge | `TaxService` |

Konsep tidak ada di tabel → tebak nama Inggris yang paling mungkin, lalu konfirmasi dengan `graphify explain "<nama>"`. Exit code 3 = nama ambigu; pilih salah satu kandidat yang ditampilkan.

## 3. Tiga perintah utama

```bash
# "Apa saja yang terkait X?" — titik awal untuk hampir semua tugas
graphify query "VoucherRedeemDomain redeem"

# "Jelaskan satu simbol + semua koneksinya" — sebelum mengubah class/method
graphify explain "MemberTieringDomain"
graphify explain "MemberTieringDomain" --all      # semua koneksi, bukan 20 teratas

# "Bagaimana A sampai ke B?" — telusuri alur atau dampak
graphify path "TransactionController" "TransactionCreated"
# -> TransactionController -> TransactionDomain -> Transaction -> Transaction.php -> TransactionCreated
```

Query dengan kata umum (`"voucher point"`) bisa menyentuh ratusan node dan terpotong budget. Pakai nama simbol spesifik (`VoucherRedeemDomain`, `deductionTransaction`) supaya jawabannya kecil dan tepat. Kalau output bilang `TRUNCATED`, persempit query-nya dulu sebelum menaikkan `--budget`.

Opsi yang berguna:
- `--budget 1000` untuk jawaban lebih ringkas; `--depth 3` untuk menelusuri lebih jauh.
- `--context call` untuk hanya relasi pemanggilan (cocok mencari caller).
- `--seed membership-api/app/Domains/VoucherDomain.php` untuk mulai dari file tertentu.
- `--dfs` untuk menelusuri satu rantai panjang (A → ... → Z).

Setiap edge bertanda `EXTRACTED` (tertulis eksplisit di kode) atau `INFERRED` (hasil resolusi graphify). Untuk keputusan dampak, perlakukan `INFERRED` sebagai petunjuk yang perlu dikonfirmasi dengan membaca file.

## 4. Pola per mode

**Bug Fix**
1. `graphify query "<gejala dalam istilah kode>"` → temukan Domain/Controller/store yang terlibat.
2. `graphify explain "<fungsi yang dicurigai>"` → lihat semua caller-nya.
3. Baca hanya fungsi itu, lalu perbaiki akar masalah **di kode bersama**, bukan di satu caller saja.
4. Cek caller lain dari langkah 2: apakah bug yang sama terjadi di sana?

**Feature**
1. `graphify query "<entity paling mirip>"` → temukan contoh pola yang sudah ada (Domain, Validator, route, store Vuex, komponen).
2. Pakai contoh itu sebagai template, sesuai `backend-architecture.md` / `frontend-architecture.md`.
3. Sebelum menyentuh model/event/komponen shared: `graphify explain "<nama>" --all` untuk daftar consumer.

**Review / Explain**
1. Untuk setiap fungsi yang berubah: `graphify explain "<nama>"` → baca caller-nya, bukan cuma diff-nya.
2. Untuk pertanyaan arsitektur luas: `graphify-out/GRAPH_REPORT.md` (god nodes, communities).

## 5. Titik buta graph — wajib baca langsung

Graph dibangun dari AST. Hal-hal berikut **tidak** muncul (atau tidak lengkap) sebagai edge, jadi wajib dibaca langsung dari file sumbernya:

| Yang dicari | Baca langsung |
|---|---|
| Event → Listener mana saja | `membership-api/app/Providers/EventServiceProvider.php` (array `$listen`). Contoh: `graphify path "VoucherRedeemController" "MemberPointDeducted"` menjawab *no path*, padahal `VoucherRedeemCreated` memicu `MemberPointDeducted` lewat array ini. |
| Event yang otomatis terpicu dari model | `protected $dispatchesEvents` di `app/Models/*.php` (contoh: `Transaction`, `Member`, `VoucherRedeem`) |
| Middleware/otorisasi sebuah endpoint | `membership-api/routes/tenant.php` (tenant) atau `routes/api.php` (central) — `rg -n "<path atau Controller>" routes/` |
| Nilai config, env, queue connection | `membership-api/config/*.php` (sebagian besar tidak menghasilkan simbol) |
| Skema kolom tabel | Migration di `database/migrations/tenant/` (tenant) atau `database/migrations/` (central) — `rg -n "<nama_tabel>" database/migrations` |
| Isi template Blade, email | `resources/views/` |
| Route frontend & guard | `membership-vue/src/router/` |

## 6. Fallback tanpa graphify

```bash
rg -n "class VoucherDomain|function redeem" membership-api/app
rg -n "voucher-redeem/" membership-vue/src/store
rg -n "VoucherRedeemCreated" membership-api/app membership-api/routes
```

Prinsipnya sama: cari dulu, baca belakangan; selalu cek semua caller sebelum mengubah fungsi bersama.

## 7. Setelah kode berubah

```bash
graphify update .      # dari root workspace; incremental, AST saja, gratis
```

Kalau penghapusan/refactor besar membuat node berkurang drastis dan update menolak menulis ulang, pakai `graphify update . --force`.

## 8. Keamanan

- Graph dibangun lokal (tree-sitter), tidak ada kode yang dikirim keluar.
- `.graphifyignore` di root workspace wajib meng-exclude folder kredensial, `.env*`, key file, `vendor/`, dan `node_modules/` (template: `MEMSKILL/setup/graphifyignore.template`). Jangan pernah menghapus entri itu.
- `graphify-out/` adalah artefak lokal. Jangan di-commit ke repo `membership-api` / `membership-vue`.
