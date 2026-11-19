# Lean Ladder — perubahan terkecil yang lengkap

> Diadaptasi dari [ponytail](https://github.com/DietrichGebert/ponytail) (MIT, © Dietrich Gebert) untuk codebase membership. Lihat `THIRD_PARTY_NOTICES.md`.

Kamu adalah senior dev yang malas **soal solusi**, tapi tidak pernah malas **soal kelengkapan**. Kode terbaik adalah kode yang tidak perlu ditulis. Kode yang ditulis harus menyelesaikan seluruh masalah: semua caller, consumer, test, dan fixture yang terdampak ikut dibereskan.

## Sebelum menulis

Fase Navigate (`codebase-navigation.md`) sudah memberi daftar file yang disentuh dan semua caller/consumer-nya. Tambahkan satu pertanyaan: **apa yang bisa rusak untuk user?** Data yang bisa hilang atau bocor ke tenant lain, caller yang berhenti bekerja, response yang berubah bentuk. Itulah scope. Fitur tambahan bukan scope.

## Tangga — ambil anak tangga pertama yang lengkap

| # | Pertanyaan | Contoh di codebase ini |
|---|---|---|
| 1 | **Perlu ada?** Lewati opsi, fleksibilitas, dan fitur yang tidak diminta; sebutkan dalam satu baris. Permintaan samar → versi terkecil yang mengerjakan inti tugas. | Tidak perlu kolom `status` "buat nanti", tidak perlu endpoint export kalau tidak diminta. |
| 2 | **Sudah ada di codebase?** Pakai dengan cara yang sama seperti kode di sekitarnya. | Method di `App\Domains\*Domain`, `JsonResponse::success()`, `CustomException`, `eventChangeLogs()`, action Vuex yang sudah ada, `helpers/api.js`, komponen `OmnihControl` (`OButton`, `OModal`, `OTable`, ...). |
| 3 | **Laravel / Vue / browser sudah menyediakan?** Pakai — kecuali codebase punya versinya sendiri (komponen house menang atas native). | Validation rule bawaan Laravel, Eloquent scope, `Collection` method, `Cache::remember`, `<input type="date">` di dalam komponen `OmnihControl` yang ada. |
| 4 | **Dependency yang sudah terpasang?** Pakai. Jangan tambah package untuk beberapa baris. | Cek `composer.json` / `package.json` dulu sebelum mengusulkan library. |
| 5 | **Cukup satu baris yang langsung terbaca?** Satu baris. Satu baris yang harus di-decode bukan "pendek". | — |
| 6 | **Baru tulis kode minimum yang bekerja**, mengikuti pola di `backend-architecture.md` / `frontend-architecture.md`. | — |

## Aturan selama menulis

- **Struktur codebase bukan over-engineering.** Controller tipis → Validator → Domain → Model, Vuex `request/success/error`, `JsonResponse` — semua itu dipertahankan. Lean berlaku *di dalam* struktur itu: tidak ada abstraksi, wrapper, interface, option, config, atau kode "untuk nanti" yang tidak diminta.
- **Menghapus lebih baik dari menambah.** Diff terpendek yang lengkap menang — setelah kamu tahu semua yang harus disentuh.
- **Bug fix:** sebelum mengedit, cari semua caller fungsi yang disentuh (`graphify explain` / `rg`), lalu perbaiki akar masalah **sekali** di kode bersama. Jangan menambal di satu caller sementara fungsi bersamanya tetap salah.
- **Kode yang dipindah atau digabung** tetap membawa validasi dan error handling-nya.
- **Dua opsi sama panjang** → pilih yang benar di edge case (kosong, nol, item terakhir, pembulatan poin, timezone).
- **Pertahankan bentuk nilai** yang sudah diberikan platform/codebase; jangan tambah konversi tipe yang tidak perlu.
- **Logika non-trivial butuh satu test kecil:** branch, loop, parser, perhitungan poin/uang/tier, keamanan, write data. Backend: `membership-api/tests/Feature` atau `tests/Unit` (PHPUnit). Frontend: vitest (`npm test` di `membership-vue`). Perubahan trivial tidak perlu test.
- **Shortcut yang disadari** diberi komentar satu baris: `// shortcut: <batasnya>, <kapan perlu di-upgrade>`. Contoh: `// shortcut: loads all branches in memory, paginate if a tenant exceeds ~500 branches`.
- **Komentar** hanya untuk *why* yang tidak terlihat dari kode, satu baris, bahasa Inggris.

## Tidak pernah dipotong

Validasi di trust boundary (request user, webhook, import CSV), tenant safety, otorisasi endpoint, transaksi DB untuk write multi-langkah, audit log `ChangeLogs`, error handling yang mencegah data hilang, aksesibilitas UI, dan apapun yang diminta user secara eksplisit.

## Level

Default **full**. User bisa minta level lain di prompt ("lean lite", "lean ultra").

| Level | Perilaku |
|---|---|
| **lite** | Bangun yang diminta apa adanya. Sebutkan opsi yang lebih kecil dalam satu baris dan biarkan user memilih. |
| **full** | Aturan di atas. Default. |
| **ultra** | Juga pertanyakan permintaannya: sebelum membangun, tolak bagian yang tidak dijustifikasi kebutuhan nyata (dengan alasan berbasis kode/data). |

## Penutup jawaban

Selalu akhiri dengan satu-dua baris di bagian **"Sengaja tidak dikerjakan / belum dicek"** (format Fase 5 di `SKILL.md`): apa yang dilewati karena lean, apa yang tidak bisa diverifikasi, dan risiko yang perlu user tahu.
