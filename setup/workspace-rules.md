# Membership Workspace — AI Agent Rules

> **MANDATORY untuk semua AI agent (Claude Code, Antigravity, Cursor, Codex, Copilot, dll):**
> Sebelum membaca, menulis, mereview, atau mendiskusikan kode apapun di workspace ini (`membership-api`, `membership-vue`), baca dan jalankan **`MEMSKILL/SKILL.md`** (skill `membership-fullstack-standards`). File itu adalah orchestrator yang menentukan alurnya: Navigate (knowledge graph graphify) → Decide (lean ladder) → Build (standar arsitektur) → Verify (system impact checklist) → Report.
>
> Berlaku otomatis walaupun user tidak menyebut skill ini. Kalau user tag `@MEMSKILL/SKILL.md`, ikuti pipeline-nya secara penuh.

Ringkasan non-negotiable (detail di `MEMSKILL/SKILL.md`):
- Cari dulu, baca belakangan: `graphify query/explain/path` dari root workspace (fallback `rg`), dengan nama simbol berbahasa Inggris.
- Semua perintah `graphify` (termasuk `graphify update .`) **hanya dijalankan dari root workspace** — jangan dari dalam `membership-api/` atau `membership-vue/`, karena itu membuat graph duplikat di dalam repo.
- Solusi terkecil yang lengkap; tidak ada abstraksi/kolom/endpoint spekulatif. Struktur Controller → Validator → Domain → Model tetap dipertahankan.
- Tenant safety, otorisasi endpoint, transaksi DB, audit log `ChangeLogs`, `JsonResponse` + error code `ENTITY.ACTION.LAYER.EXCEPTION` — tidak pernah dipotong.
- Frontend: Vuex `request/success/error`, API hanya lewat `helpers/api.js`, komponen `OmnihControl`, warna brand via CSS variable.
- Komentar kode hanya bahasa Inggris, hanya untuk *why*.
- Jalankan `MEMSKILL/references/system-impact-checklist.md` sebelum menyatakan selesai.
