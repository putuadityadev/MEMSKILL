---
name: prd-tdd-writer
description: Menulis Product Requirements Document (PRD) dan Technical Design Document (TDD) untuk fitur baru sebelum masuk sprint development. WAJIB digunakan setiap kali user minta dibuatkan PRD, TDD, "dokumen requirement", "dokumen teknikal", atau minta "dokumentasikan fitur ini sebelum develop" — bahkan kalau user cuma bilang "buatin PRD buat fitur X" tanpa detail lain. Skill ini akan menganalisis codebase terlebih dahulu sebelum menulis apapun, dan tidak boleh berasumsi — semua ketidakpastian harus divalidasi lewat analisis kode dulu, baru tanya ke user kalau masih ambigu setelah dianalisis.
---

# PRD & TDD Writer

Skill ini punya SATU tujuan: menghasilkan PRD dan TDD yang berkualitas, akurat terhadap codebase yang sebenarnya, dan terpisah rapi antara "apa yang mau dibangun" (PRD) dan "bagaimana cara membangunnya" (TDD).

## Aturan Non-Negosiabel

1. **Codebase dulu, tulis dokumen kemudian.** Sebelum menulis satu baris pun di PRD atau TDD, WAJIB eksplorasi codebase yang relevan terlebih dahulu (lihat bagian "Proses Analisis Codebase" di bawah). Jangan pernah menulis dokumen hanya berdasarkan deskripsi permintaan user saja.
2. **Jangan pernah berasumsi.** Kalau ada keputusan yang tidak jelas — nama tabel, pattern yang dipakai, konvensi penamaan, arsitektur existing, dependency yang tersedia — cari jawabannya di codebase dulu dengan teliti. Assumption HANYA boleh ditulis eksplisit di section "Assumptions" TDD jika benar-benar tidak bisa diverifikasi dari kode, dan harus ditandai jelas sebagai assumption, bukan fakta.
3. **Tanya ke user HANYA sebagai jalan terakhir.** Kalau setelah dianalisis codebase-nya masih bingung/ambigu (misal: keputusan bisnis yang memang tidak ada di kode, atau ada dua pattern yang saling bertentangan dan tidak jelas mana yang harus diikuti), baru tanyakan ke user. Jangan tanya hal yang sebenarnya bisa dijawab dengan baca kode.
4. **PRD tidak boleh berisi konten teknikal.** Tidak ada nama tabel, endpoint, skema database, pseudocode, nama file/class/function, atau detail implementasi apapun di PRD. Kalau ada constraint teknikal yang mempengaruhi keputusan produk (misal: "butuh integrasi payment gateway pihak ketiga"), tulis di level bisnis, bukan level implementasi. Detail implementasi selalu masuk ke TDD.
5. **PRD dan TDD adalah dua dokumen terpisah**, meski dihasilkan dari satu permintaan yang sama. PRD selesai dan divalidasi secara produk dulu, baru TDD ditulis merujuk ke PRD.

## Proses Analisis Codebase

Sebelum menulis draft apapun, lakukan ini secara berurutan:

1. **Petakan struktur project.** Lihat struktur folder, tech stack (framework, bahasa, database, package manager), dan konvensi arsitektur yang sudah ada (misal: MVC, layered, feature-based folder).
2. **Cari fitur yang mirip/berdekatan.** Jika fitur baru menyentuh domain yang sudah ada (misal: fitur booking baru di sistem booking existing), telusuri implementasi fitur sejenis untuk memahami pattern yang dipakai: naming convention, struktur API, cara handle auth, cara handle error, cara testing.
3. **Cek data model yang relevan.** Lihat schema/migration/model yang berkaitan dengan domain fitur ini, supaya TDD nanti akurat terhadap struktur data yang benar-benar ada, bukan reka-reka.
4. **Cek dependency & constraint existing.** Library apa yang sudah dipakai, ada service/integration pihak ketiga apa saja, ada rate limit atau constraint infra yang perlu diperhitungkan.
5. **Catat temuan sebelum mulai menulis.** Ringkas hasil eksplorasi (pattern yang ditemukan, keputusan yang diambil berdasarkan pattern tsb, dan hal yang masih ambigu) sebagai catatan kerja internal. Ini yang jadi basis TDD nanti.
6. **Kalau masih ada yang ambigu setelah langkah 1-4**, baru ajukan pertanyaan spesifik ke user — jangan pertanyaan umum, tapi pertanyaan yang menunjukkan sudah dianalisis (contoh: "Di codebase ada dua pattern auth: middleware A dipakai di module X, middleware B dipakai di module Y. Fitur ini masuk domain mana yang harus diikuti?").

Jangan skip langkah ini walau user merasa requestnya sederhana. Analisis boleh singkat untuk fitur kecil, tapi tetap harus dilakukan.

## Alur Kerja

1. Terima permintaan fitur dari user.
2. Jalankan Proses Analisis Codebase di atas.
3. Jika ada ambiguitas yang tidak terjawab oleh kode → tanyakan ke user, tunggu jawaban.
4. Tulis **PRD** menggunakan template di bawah. Tidak ada konten teknikal.
5. Setelah PRD selesai, tulis **TDD** menggunakan template di bawah, merujuk ke temuan codebase dari langkah 2 — bukan reka-reka.
6. Simpan sebagai dua file terpisah: `PRD-<nama-fitur>.md` dan `TDD-<nama-fitur>.md`.

## Template PRD

Tidak ada elemen teknikal di dokumen ini (tanpa nama tabel/endpoint/kode/skema).

```markdown
# PRD: <Nama Fitur>

## 1. Overview
Ringkasan 2-3 kalimat: fitur ini apa dan masalah apa yang diselesaikan.

## 2. Background & Context
Kenapa fitur ini penting sekarang. Data, feedback user, atau kondisi bisnis yang melatarbelakangi.

## 3. Goals & Success Metrics
- Tujuan fitur
- Metrik keberhasilan yang terukur (angka/target, bukan "lebih baik")

## 4. User Stories / Use Cases
Format: "Sebagai [role], saya ingin [aksi], supaya [manfaat]."

## 5. Scope
### In Scope
- ...
### Out of Scope
- ... (eksplisit apa yang SENGAJA tidak dikerjakan dulu)

## 6. Functional Requirements
Perilaku fitur dari sudut pandang user/bisnis: apa yang terjadi di setiap kondisi, termasuk edge case dari sisi pengguna (bukan edge case teknis).

## 7. UX Notes
Flow pengguna, wireframe/link desain kalau ada. Tanpa detail komponen teknis.

## 8. Business Constraints & Dependencies
Constraint level bisnis yang mempengaruhi keputusan produk (misal: "butuh approval kepatuhan", "bergantung pada partner X"). Bukan detail implementasi.

## 9. Timeline / Milestone
Target rilis, pembagian fase kalau perlu.

## 10. Open Questions
Hal yang masih perlu divalidasi/didiskusikan.
```

## Template TDD

Dokumen ini merujuk ke PRD dan berisi SEMUA detail teknikal. Wajib akurat terhadap codebase — setiap keputusan arsitektur harus bisa ditelusuri ke pattern yang benar-benar ada di kode, atau ditandai eksplisit sebagai assumption baru.

```markdown
# TDD: <Nama Fitur>
Referensi: PRD-<nama-fitur>.md

## 1. Technical Summary
Ringkasan pendekatan teknis secara keseluruhan.

## 2. Codebase Findings
Ringkasan hasil analisis codebase: pattern existing yang relevan, module/service yang akan disentuh, konvensi yang diikuti. Ini bukti bahwa desain di bawah bukan tebakan.

## 3. Architecture & Design
Bagaimana fitur ini dibangun: komponen yang terlibat, alur data, integrasi dengan sistem existing. Diagram (teks/mermaid) kalau membantu.

## 4. Data Model Changes
Skema/tabel/field baru atau yang berubah, relasi, migration yang dibutuhkan.

## 5. API / Interface Design
Endpoint, request/response contract, atau interface antar-module yang dibutuhkan.

## 6. Edge Cases & Error Handling
Kondisi teknis yang perlu ditangani: race condition, retry, validasi, failure mode.

## 7. Dependencies & Integration Points
Library/service pihak ketiga yang dipakai, kenapa dipilih (kalau bukan yang sudah ada di codebase).

## 8. Testing Strategy
Jenis test yang dibutuhkan (unit/integration/e2e) dan skenario kritis yang wajib dicover.

## 9. Assumptions
Daftar eksplisit semua asumsi yang TERPAKSA dibuat karena tidak bisa diverifikasi dari codebase maupun dari user. Kalau list ini kosong, itu bagus — berarti semua sudah tervalidasi.

## 10. Rollout Plan
Feature flag, migration plan, urutan deploy kalau ada dependency antar-perubahan.

## 11. Risks
Risiko teknis dan mitigasinya.
```

## Larangan

- Jangan isi PRD dengan istilah teknis apapun — kalau ragu suatu poin itu teknis atau bukan, pindahkan ke TDD.
- Jangan menulis TDD sebelum PRD selesai/divalidasi.
- Jangan menebak struktur data, nama komponen, atau pattern arsitektur — selalu verifikasi dari kode yang benar-benar ada.
- Jangan langsung tanya user di awal proses sebelum coba analisis codebase.