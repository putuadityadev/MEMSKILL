# Membership Workspace — AI Agent Rules

> **MANDATORY untuk semua AI agent (Claude Code, Antigravity, Cursor, Codex, Copilot, dll):**
> Workspace ini punya 3 skill modular di dalam `MEMSKILL/`:
> 1. **`MEMSKILL/SKILL.md`** (`membership-fullstack-standards`) — Eksekusi coding harian (Navigate via `graphify` → Decide lean ladder → Build standar arsitektur → Verify checklist → Report → Ship & Sync).
> 2. **`MEMSKILL/feature-spec/SKILL.md`** (`lean-feature-spec`) — Pembuatan dokumen Feature Spec (.docx + diagram) ke `docs/specs/`.
> 3. **`MEMSKILL/sprint-planning/SKILL.md`** (`membership-sprint-planning`) — Grooming backlog/bug, Sprint Planning Senin, breakdown Jira (`MEM`), dan sinkronisasi Google Sheets.
>
> Berlaku otomatis walaupun user tidak menyebut nama skill-nya. Kalau user tag `@MEMSKILL/SKILL.md`, ikuti pipeline-nya secara penuh.

Ringkasan non-negotiable (detail di `MEMSKILL/SKILL.md`):
- Cari dulu, baca belakangan: `graphify query/explain/path` dari root workspace (fallback `rg`), dengan nama simbol berbahasa Inggris.
- Semua perintah `graphify` (termasuk `graphify update .`) **hanya dijalankan dari root workspace** — jangan dari dalam `membership-api/` atau `membership-vue/`, karena itu membuat graph duplikat di dalam repo.
- Solusi terkecil yang lengkap; tidak ada abstraksi/kolom/endpoint spekulatif. Struktur Controller → Validator → Domain → Model tetap dipertahankan.
- Tenant safety, otorisasi endpoint, transaksi DB, audit log `ChangeLogs`, `JsonResponse` + error code `ENTITY.ACTION.LAYER.EXCEPTION` — tidak pernah dipotong.
- Frontend: Vuex `request/success/error`, API hanya lewat `helpers/api.js`, komponen `OmnihControl`, warna brand via CSS variable.
- Komentar kode hanya bahasa Inggris, hanya untuk *why*.
- Jalankan `MEMSKILL/references/system-impact-checklist.md` sebelum menyatakan selesai.
