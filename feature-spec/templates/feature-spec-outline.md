# Feature Spec Outline — isi sebelum menulis script dokumen

Salin file ini ke folder kerja, isi setiap poin (singkat, boleh bullet), lalu pindahkan ke `spec.js`. Poin yang tidak relevan untuk ukuran fitur (S/M/L) boleh dihapus — lihat `references/engineering-principles.md`.

---

## Meta
- Judul fitur:
- Subjudul (1 kalimat, apa & di mana):
- Status / Versi / Tanggal:
- Owner / Pelaksana:
- Estimasi total:
- Repo:
- Kode epic:
- Dokumen yang digantikan (jika ada):

## 1. TL;DR (3 paragraf)
- Masalah sekarang:
- Solusi:
- Kenapa scalable / aman:
- Diagram: As-Is vs To-Be → kotak apa saja?

## 2. Latar belakang
- Masalah (2–4 bullet):
- Tujuan G1..Gn:
- Metrik | Target:

## 3. Scope
- IN:
- OUT (tiket terpisah):
- LATER:

## 4. Decision log (D1..Dn)
| # | Keputusan | Alasan | Sumber (jawaban user / desain AI) |

## 5. Kondisi sekarang
| Area | Kondisi | path + fungsi + ~baris |
- Callout Penting (insight non-obvious):

## 6. Desain
- 6.1 Komponen baru | tanggung jawab | lokasi:
- 6.2 Flow pengguna (langkah + cabang):
- 6.3 Wireframe (layar, elemen) + aturan UI:
- 6.4 Tabel & kolom (existing vs baru), unique, relasi:
- 6.5 Kontrak/interface + schema field + cara test:
- 6.6 Logika inti (pseudo-code) + aturan cache/fallback:
- 6.7 Sequence per story (langkah bernomor; mana yang berubah):
- 6.8 Endpoint (method, path, fungsi) + contoh respons:
- 6.9 Aturan keamanan:

## 7. Edge cases (Kondisi → Perilaku), 10–15 baris

## 8. Instruksi dev
- DoR checklist:
- Lakukan | Hindari:
- DoD checklist:

## 9. Epic & story
- Epic (1 kalimat + total estimasi):
- Per story: kode, judul, estimasi, dependensi, user story, tasks per area, AC (Given/When/Then)

## 10. QA
- Persiapan (lingkungan, device, akses, prioritas):
- Per story: ID | Skenario | Langkah | Expected | Prio (akhiri dengan regresi)

## 11. Rollout / rollback / monitoring

## 12. Risiko | Dampak | Mitigasi — Open questions | Owner | Batas

## 13. Lampiran (checklist operasional)
