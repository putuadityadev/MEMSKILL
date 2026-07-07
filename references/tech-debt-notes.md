# Utang Teknis yang Sudah Ada — Jangan Ditiru Buta, Jangan Dipaksa Refactor Besar

Codebase ini sudah production dan jadi source of truth, tapi bukan berarti semua pola di dalamnya ideal. Beberapa hal berikut ini teridentifikasi sebagai kompromi masa lalu — sikap yang benar adalah **jangan perbanyak polanya untuk kode baru**, tapi juga **jangan buang waktu untuk refactor besar-besaran kalau tidak diminta**. Kalau sedang menyentuh kode yang punya pola ini karena alasan lain (bug fix, extend fitur), boleh dibereskan sekalian selama scope-nya kecil dan tidak menambah resiko — tapi jangan jadikan alasan untuk memperlebar scope pekerjaan yang diminta user.

## 1. `JsonResponse::readSuccess()` dengan whitelist key yang terus bertambah

`App\Http\JsonResponse::readSuccess()` punya daftar `isset($data["xxx"])` yang terus bertambah setiap ada fitur baru yang butuh key khusus di response (`data_res`, `meta`, `filter`, `points`, `point_expiration`, `member_profile`, `branch_images`, `summary`, ...). Ini smell klasik "growing conditional" — makin lama makin panjang dan makin gampang lupa nambah key baru di sini.

**Untuk fitur baru**: kalau cuma butuh `data` + `meta` standar, pakai `JsonResponse::success()` biasa dengan `$data` array yang sudah berisi struktur lengkap (`['data' => ..., 'meta' => ...]`) daripada nambah key baru lagi ke `readSuccess()`. Kalau memang harus nambah key baru ke `readSuccess()` karena keterbatasan cara halaman frontend sudah baca response (backward compatibility), boleh, tapi sadari ini menambah utang — bukan pola untuk dicontoh terus-menerus ke fitur berikutnya.

## 2. Exception object dipassing sebagai `$message` string

Beberapa Domain lama menulis `throw new CustomException($ex, 'CODE')` — pass objek `Exception` langsung sebagai argumen `$message`, bukan `$ex->getMessage()`. Ini kebetulan tidak error karena PHP mengizinkan objek dengan `__toString()` dipakai di context string, tapi ini bukan pola yang jelas maksudnya dan gampang membingungkan saat debug (message di response API bisa jadi string exception mentah, bukan pesan yang jelas).

**Untuk kode baru**: selalu pass `$ex->getMessage()` (string eksplisit) sebagai `$message`, bukan objek exception itu sendiri.

## 3. Tiga pola validator yang hidup berdampingan

Ada minimal tiga cara validasi input di codebase ini:
- Class validator custom di dalam file Controller yang sama (pola paling lama, misal ada class terpisah bernama `EntityValidator` di file yang sama dengan `EntityController`).
- Class validator terpisah di `App\Http\Validators\{Entity}Validator` (pola yang lebih rapi, dipakai fitur-fitur lebih baru seperti Promotion Setting).
- Laravel `FormRequest` native di `App\Http\Requests\{Group}\{Entity}Request`.

**Untuk fitur baru**: pakai pola `App\Http\Validators\{Entity}Validator` (lihat `backend-architecture.md`) kecuali entity yang di-extend sudah pakai pola lain — dalam hal itu, ikuti pola yang sudah dipakai entity tersebut supaya konsisten, jangan ganti pola di tengah jalan untuk satu entity yang sama.

## 4. Interface `Domain`/`Repository` yang kosong (marker interface tanpa kontrak)

`App\Interfaces\Domain` dan `App\Interfaces\Repository` cuma interface kosong tanpa method — jadi `implements Domain` tidak benar-benar memaksa kontrak apapun, sifatnya lebih ke penanda/dokumentasi ("class ini termasuk kategori Domain").

**Untuk kode baru**: tetap `implements Domain` di Domain class baru untuk konsistensi kategori/dokumentasi, tapi jangan mengira ini memberi jaminan kontrak method — dan jangan tergoda menambahkan method ke interface ini sekarang juga tanpa audit semua Domain yang sudah ada (bisa breaking banyak class sekaligus). Ini juga alasan kenapa skill ini tidak menyarankan bikin "repository pattern" penuh di atas Eloquent — akan menambah layer tanpa manfaat nyata untuk skala project ini sekarang (lihat prinsip no-over-engineering di `SKILL.md`).

## 5. Middleware otorisasi berlapis tanpa dokumentasi sentral

Kombinasi `abilities` (Sanctum) + `check.permission` (custom RBAC) + Policy dipakai bergantian tergantung entity, dan tidak ada satu tempat yang mendaftar "endpoint jenis X pakai kombinasi middleware Y". Cara amannya tetap: cari endpoint untuk entity yang levelnya mirip (misal sama-sama di bawah corporate, atau sama-sama untuk member-facing) dan contek kombinasinya persis.

**Jangan** menciptakan mekanisme otorisasi keempat untuk kebutuhan baru kecuali benar-benar tidak ada kombinasi yang ada yang bisa dipakai — dan kalau itu terjadi, ini kandidat kuat untuk didiskusikan dulu dengan user sebagai keputusan arsitektur (masuk Mode Feature Development, bukan langsung dieksekusi).