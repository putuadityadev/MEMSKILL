# Code Review & Audit — seperti senior yang ditelepon kalau ini rusak

> Diadaptasi dari `ponytail-review` dan `ponytail-audit` ([ponytail](https://github.com/DietrichGebert/ponytail), MIT, © Dietrich Gebert) plus aturan khusus codebase membership. Lihat `THIRD_PARTY_NOTICES.md`.

Dipakai untuk dua hal:
- **Review**: user minta review perubahan (diff, commit, branch, PR, file tertentu).
- **Audit**: user minta audit satu folder/modul atau seluruh repo.
- **Self-review**: Fase 4 di `SKILL.md` — kamu me-review diff-mu sendiri sebelum lapor (pakai bagian 2 dan 3 saja, tanpa format laporan penuh).

Urutan kepentingan: **benar → aman → tahan beban nyata → ter-test → cepat → ramping.**
Review dan audit adalah laporan yang diminta user — berikan lengkap, dan **jangan ubah kode** kecuali user minta ("fix 1 dan 3").

## 1. Pahami dulu

**Review**
- Target: yang disebut user. Tidak disebut → perubahan yang belum di-commit; kalau tidak ada, commit terakhir.
- Baca diff, lalu kode yang disentuhnya: caller setiap fungsi yang berubah (`graphify explain "<fungsi>"` atau `rg`), fungsi yang dipanggilnya, test terkait.
- Perubahan bisa merusak kode yang **tidak** disentuh. Kalau signature, nilai return, bentuk response API, atau nama event berubah → cari semua consumer, termasuk di `membership-vue` (store Vuex yang membaca response itu).

**Audit**
- Petakan dulu: `graphify-out/GRAPH_REPORT.md` (god nodes, communities), route (`routes/tenant.php`, `routes/api.php`), `EventServiceProvider`, `app/Jobs`, `config/tenancy.php`, test yang ada.
- Telusuri alur utama end-to-end: data masuk dari mana, disimpan di mana, keluar ke mana. Baca penuh jalur yang paling mahal kalau salah: input user, poin/uang, auth, write data, job background, apapun yang dibagi antar-tenant/proses.
- Repo besar: masuk dalam di tempat yang paling mahal kalau salah, bukan file per file. Sebutkan bagian yang tidak dibaca.

**Beban yang diasumsikan** (sebutkan di laporan): sistem multi-tenant production, banyak member per tenant, transaksi masuk bersamaan dari POS/integrasi, job background di Horizon. Tabel besar: `transactions`, `members`, `member_vouchers`, `voucher_redeems`, tabel poin.

## 2. Yang dicari

1. **Bug**: hasil salah, crash, edge case terlewat (list kosong, nol, item terakhir, pembulatan poin, timezone tenant), caller yang rusak karena perubahan, fix di satu caller sementara fungsi bersamanya tetap salah.
2. **Risiko keamanan & data**
   - Query tanpa scope tenant, atau route tenant yang menyentuh koneksi central.
   - Endpoint baru tanpa `abilities` / `check.permission` / Policy, atau level aksesnya beda dari endpoint sejenis.
   - Input user tanpa validasi di Validator; mass assignment field sensitif (contoh di `Member::$fillable`: `point_balance`, `corporate_id`) dari input user.
   - SQL mentah dengan string concat; secret/credential di kode.
   - Write multi-langkah tanpa `DB::beginTransaction()`; error di-catch lalu ditelan; perubahan data penting tanpa event `ChangeLogs`.
3. **Skala**
   - N+1: relasi dipakai di loop/resource tanpa `with([...])`.
   - Race condition check-then-write pada poin, stok voucher, kuota redeem (perlu `lockForUpdate()` / atomic update).
   - Query builder `update()`/`delete()` massal yang **melewati** `$dispatchesEvents` model → listener poin/tier/cache dashboard tidak jalan.
   - Kolom `where`/`orderBy` di tabel besar tanpa index; `->get()` tanpa pagination pada list yang terus tumbuh.
   - Job yang di-dispatch dari konteks central tanpa `tenantId` + `tenancy()->initialize()`.
   - Cache yang tidak di-invalidate setelah data berubah (lihat `DashboardCacheInvalidationListener`).
4. **Test yang hilang**: logika berisiko (branch, perhitungan poin/tier/uang, keamanan, write data, bug fix) tanpa test yang akan gagal kalau logikanya rusak. Satu test bagus, bukan coverage.
5. **Kecepatan**: perlambatan besar adalah masalah; optimasi kecil hanya saran.
6. **Ramping** (pakai `lean-ladder.md`)
   - hapus: dead code, opsi/flag/config yang tidak dipakai, fitur spekulatif.
   - reuse: helper/Domain/komponen `OmnihControl` yang sudah ada (sebutkan path-nya).
   - native: Laravel/Vue/browser sudah menyediakan; dependency untuk beberapa baris.
   - yagni: interface dengan satu implementasi, wrapper yang cuma meneruskan panggilan.
   - gabung: duplikat yang harus selalu berubah bersamaan.
   - pecah: satu fungsi mengerjakan beberapa tugas tak terkait. Pecah per tugas, bukan per jumlah baris.
7. **Standar codebase**: format response bukan `JsonResponse`, error code tidak mengikuti `ENTITY.ACTION.LAYER.EXCEPTION`, axios di-import langsung di komponen, warna brand di-hardcode, komentar berbahasa Indonesia atau noisy, pola utang dari `tech-debt-notes.md` ditiru untuk kode baru.

## 3. Cek sebelum melapor

- Setiap temuan butuh **kasus konkret**: "input/situasi ini → hasil salah ini". Tidak ada kasus = bukan temuan.
- Baca ulang barisnya dan pastikan: caller-nya benar-benar ada, nilainya memang bisa kosong, kodenya memang tidak dipakai. Sebelum bilang "tidak dipakai", cari di seluruh tree termasuk test, config, route, dan referensi string/dinamis (nama event di `EventServiceProvider`, nama action Vuex di `dispatch('...')`).
- Komentar `shortcut:` yang menyebut batasnya adalah **keputusan**, bukan temuan — kecuali beban yang diasumsikan sudah melewati batas itu.
- Usulkan fix terkecil yang bekerja; utamakan fix yang menghapus kode. Jangan pernah tambah layer, framework, atau config yang tidak dibutuhkan masalahnya.
- Tidak ada selera gaya, tidak ada "pertimbangkan", tidak ada kekhawatiran samar.

## 4. Format laporan

Bahasa Indonesia sederhana, kalimat pendek. Istilah teknis dijelaskan saat pertama kali muncul — pembacanya mungkin belum pernah lihat kode ini.

Mulai dengan:
- Review: `Apa yang dilakukan perubahan ini:` dua-tiga kalimat.
- Audit: `Apa yang dilakukan modul/repo ini:` dua-tiga kalimat + beban yang diasumsikan.

Lalu temuan dalam tiga grup (lewati grup yang kosong), **nomor berlanjut lintas grup** supaya user bisa bilang "fix 2 dan 5". Audit: maksimal 20 temuan; sebutkan berapa yang tidak ditampilkan.

- **Wajib fix**: bug, keamanan, kebocoran tenant, data hilang, rusak di beban yang diasumsikan.
- **Sebaiknya fix**: kode berisiko tanpa test, lambat nyata, duplikasi, fungsi campur tugas, kode yang tidak perlu ada, pelanggaran standar codebase.
- **Bagus kalau ada**: percepatan kecil, bentuk yang lebih pendek.

Setiap temuan punya empat bagian, masing-masing satu-dua kalimat pendek. Contoh format (ilustrasi, bukan temuan nyata di codebase):

```
2. **Poin terpotong dua kali saat redeem bersamaan** (`membership-api/app/Domains/VoucherRedeemDomain.php:L120-138`)
   - **Ini apa:** Fungsi ini mengecek saldo poin member, lalu membuat redeem dan memotong poin.
   - **Masalah:** Cek saldo dan potong poin terjadi di dua query terpisah tanpa lock. Dua request redeem
     yang masuk bersamaan sama-sama lolos cek, sehingga saldo bisa minus.
   - **Fix:** Ambil member dengan `lockForUpdate()` di dalam transaksi yang sudah ada, sebelum cek saldo.
     Satu baris, alur lain tidak berubah.
   - **Kalau dilewati:** Member bisa redeem melebihi saldo; finance harus koreksi manual.
```

Tutup dengan:
- `Verdict: Ship.` atau `Verdict: fix 1 dan 3 dulu.` (audit: sehat, atau apa yang harus diperbaiki pertama)
- `Ramping: -<N> baris mungkin.` kalau ada temuan ramping.
- `Tidak dicek:` satu baris — bagian yang tidak dibaca atau tidak bisa dijalankan.

Tidak ada temuan → kalimat pembuka, lalu `Kelihatan aman. Ship.` dan satu baris tentang apa saja yang dicek.
