# MEMSKILL — Senior Fullstack Orchestrator untuk Membership Platform

Satu skill yang membuat AI agent apapun (Claude Code, Antigravity, Cursor, Codex, Copilot) bekerja seperti senior engineer di codebase membership (`membership-api` Laravel + `membership-vue` Vue). Tag `@MEMSKILL/SKILL.md` di prompt, dan agent otomatis menjalankan:

```
Route  →  Navigate        →  Decide         →  Build        →  Verify           →  Report  →  Ship & Sync
mode      knowledge graph    lean ladder       pola arsitektur  impact checklist    format     git + Jira +
          (graphify)         (ponytail)        codebase         + self-review       standar    Google Sheet
```

| Skill / Engine | Apa yang dilakukan | File |
|---|---|---|
| Navigate | Cari kode relevan & semua consumer lewat knowledge graph, bukan grep buta | `references/codebase-navigation.md` |
| Lean | Solusi terkecil yang lengkap; tolak abstraksi/kolom/endpoint spekulatif | `references/lean-ladder.md` |
| Standards | Pola Controller → Validator → Domain → Model, Vuex, OmnihControl, tenant safety | `references/backend-architecture.md`, `references/frontend-architecture.md` |
| Verify | Event/listener, job, cache, kontrak API, consumer frontend | `references/system-impact-checklist.md` |
| Review | Review diff / audit repo dengan temuan bernomor & bukti konkret | `references/code-review.md` |
| Feature Spec | Discovery codebase → diskusi keputusan → dokumen `.docx` + diagram di `docs/specs/` | `feature-spec/SKILL.md` |
| Sprint & Sync | Grooming backlog/bug, Sprint Planning Senin, Jira breakdown (`MEM`), & sync Google Sheets (`gsheets`) | `sprint-planning/SKILL.md` |

## Setup (sekali per laptop)

Struktur workspace yang diharapkan — semua repo sejajar:

```
workspace/
├── MEMSKILL/          ← repo ini
├── membership-api/
└── membership-vue/
```

Lalu dari folder `workspace/`:

```bash
bash MEMSKILL/setup/setup.sh                       # Claude Code + Antigravity (default)
bash MEMSKILL/setup/setup.sh --agents claude       # hanya Claude Code
bash MEMSKILL/setup/setup.sh --no-graph            # lewati install/build graphify
```

Yang dilakukan script (aman dijalankan ulang kapan saja):
1. Mendaftarkan skill lewat symlink: `.claude/skills/` (Claude Code) dan `.agents/skills/` (Antigravity & tool Agent-Skills lain).
2. Menulis blok rules always-on ke `AGENTS.md`, `GEMINI.md`, `CLAUDE.md` di root workspace. Isi lain di file itu tidak disentuh; backup `.bak` dibuat saat pertama kali.
3. Memasang `graphify` (via `uv` atau `pipx`, butuh Python 3.10+), membuat `.graphifyignore` yang meng-exclude kredensial/`vendor`/`node_modules`, lalu membangun graph (`graphify-out/`) — lokal, tanpa LLM, tanpa biaya.
4. Untuk Claude Code: memasang hook graphify yang mengarahkan agent ke graph sebelum grep/read.
5. Menampilkan perintah opsional untuk plugin ponytail (lean ladder sudah tertanam di MEMSKILL, plugin hanya menambah band biaya/token dan slash command `/ponytail-*`).

Agent lain (Cursor, Codex, Copilot, Windsurf) membaca `AGENTS.md` di root workspace, jadi cukup jalankan script dengan default.

## Cara pakai sehari-hari

Buka **root workspace** di agent, lalu:

```
@MEMSKILL/SKILL.md tambah filter tanggal di list voucher redeem (backend + frontend)
@MEMSKILL/SKILL.md poin member dobel kalau transaksi di-update dua kali, tolong fix
@MEMSKILL/SKILL.md review perubahan yang belum di-commit di membership-api
@MEMSKILL/SKILL.md audit modul tiering, apa yang harus dibereskan dulu?
@MEMSKILL/SKILL.md gimana alur poin dari transaksi sampai tier naik?
@MEMSKILL/feature-spec/SKILL.md bikin feature spec untuk referral program
@MEMSKILL/sprint-planning/SKILL.md susun sprint planning Senin depan dari backlog + task overlap
@MEMSKILL/sprint-planning/SKILL.md catat bug/request dari chat ini ke Jira dan backlog sheet
@MEMSKILL/SKILL.md oke aman, commit lalu update status Jira & log jam hari ini di sheet
```

Tingkat "lean" bisa diatur di prompt: `lean lite` (bangun apa adanya, cuma kasih saran versi lebih kecil), default `full`, atau `lean ultra` (agent juga mempertanyakan bagian permintaan yang tidak perlu).

Setelah `git pull` di `membership-api`/`membership-vue`, segarkan graph: `graphify update .` dari root workspace (~30 detik). Setelah `git pull` di MEMSKILL tidak perlu apa-apa — skill ter-link langsung (kecuali script bilang "copied", maka jalankan ulang script).

## Mengubah standar

- Aturan perilaku agent → `SKILL.md` dan `references/*.md`.
- Teks rules always-on di root workspace → `setup/workspace-rules.md`, lalu jalankan ulang `setup.sh`.
- Pola secret yang tidak boleh masuk graph → `setup/graphifyignore.template`. Jaga polanya sempit: glob lebar seperti `*password*` ikut membuang file kode asli (`ResetPassword.vue`).

## Lisensi pihak ketiga

`references/lean-ladder.md` dan `references/code-review.md` diadaptasi dari [ponytail](https://github.com/DietrichGebert/ponytail) (MIT). Navigasi memakai CLI [graphify](https://github.com/Graphify-Labs/graphify) (Apache-2.0) yang di-install terpisah. Detail: `THIRD_PARTY_NOTICES.md`.
