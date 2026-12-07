# Skema Google Spreadsheet Sprint Planning & Panduan `gsheets` CLI

Dokumen ini mendefinisikan struktur tabel Sprint Planning yang dipakai tim Membership dan cara aman membaca/menulisnya lewat plugin `gsheets`.

---

## 1. Identitas Dokumen & Struktur Multi-Tab

- **Nama Spreadsheet**: `Membership Sprint Planning`
- **URL**: `https://docs.google.com/spreadsheets/d/18xK3voUIloqXp7EFAUAq3vm8g98fChDr1iNzzHYXr8I/edit?gid=1887082570#gid=1887082570`
- **Spreadsheet ID**: `18xK3voUIloqXp7EFAUAq3vm8g98fChDr1iNzzHYXr8I`
- **Format**: Native Google Sheets (terverifikasi baca langsung via `gsheets` CLI tanpa error).

### Arsitektur Tab Aktif (Total 30 Tab)
- **`Backlog`** (`sheetId: 814185891`): Master backlog lintas sprint dengan 3 kolom utama:
  - `Col A`: `Requester` (`Jeevawasa`, `CTO`, `COO`, `QA`, `QA / PO`, `BD`, `Dev`, `Onboarding Team`)
  - `Col B`: `Detail Request`
  - `Col C`: `Status` (`Todo`, `In Sprint`, `Done`)
- **Tab Sprint 2 Mingguan** (29 tab): Satu tab per sprint dengan pola penamaan `<I/II/III> <BULAN> <TAHUN>` (contoh terbaru: `I NOV 2026` `sheetId: 1004014648`, dan `II NOV 2026` `sheetId: 1887082570`).
- **Membuat Tab Sprint Baru**: Untuk sprint berikutnya, buat tab baru dengan pola `<I/II> <BULAN> <TAHUN>` (misal lewat `gsheets mutate add-sheet 18xK3voUIloqXp7EFAUAq3vm8g98fChDr1iNzzHYXr8I --title "<NAMA_TAB>"` atau duplikasi tab terakhir via `raw-batch` `duplicateSheet` agar styling header & freeze 2 baris ikut terbawa).

---

## 2. Tata Letak 25 Kolom (`Col A..Y`) — Standar Tab Sprint (`III NOV 2026+`)

*(Catatan: tab lama `II NOV 2026` memakai 20 kolom. Mulai `III NOV 2026`, standar terbaru memakai 25 kolom: tambahan kolom `Jira` di `Col D`, `SP` di `Col I`, `Total H` di `Col U`, `Total SP` di `Col V`, dan checklist `Kelengkapan` berbasis checkbox di `Col W..Y` (`Spec`, `Jira Task`, `Kesiapan PIC`), serta kotak `Man Hours` berlatar putih `#FFFFFF`)*:

| Kolom | Index (0-based) | Nama Header | Isi & Aturan Pengisian |
|:---:|:---:|---|---|
| **A** | `0` | `Epic` | Judul Epic dalam **Bahasa Inggris** (sesuai Jira, di-merge vertikal per Epic). **Styling wajib:** background warna **pastel unik yang clean & kontras**, font **hitam (`#000000`) bold**. Warna Epic ini disinkronkan dengan `customfield_10017` (`Issue color`) di Jira. |
| **B** | `1` | `Story / Task` | Judul Story / Task / Bug dalam **Bahasa Inggris** (ringkas sesuai Jira, **tanpa** menuliskan `MEM-xxxx`). Header `Story / Task` dipakai agar fleksibel menampung Story, Bug fixing, maupun tipe Task lain di dalam satu Epic. |
| **C** | `2` | `Goals` | Daftar poin singkat dalam **Bahasa Indonesia** format bullet list (`- ...`), langsung ke inti (tidak deskriptif panjang), **tanpa** menuliskan issue key `MEM-xxxx`. |
| **D** | `3` | `Jira` | Daftar tiket Jira (`MEM-xxxx`) di level **Story** (atau Bug standalone) dengan **format Bold** dan **embedded clickable hyperlink** langsung ke `https://omnih-membership.atlassian.net/browse/MEM-xxxx`. **Aturan wajib:** setiap baris sprint harus mengarah ke **Story-level (atau Bug)** — jangan menaruh/memecah key Subtask sebagai baris terpisah di sheet. Jika belum punya tiket, isi `Belum ada tiket`. |
| **E** | `4` | `Status` | Dropdown chip strict, sama dengan status Jira: `Todo`, `In Progress`, `Review`, `QA`, `Hold`, `Done`. |
| **F** | `5` | `Priority` | Dropdown valid: `High`, `Medium`, `Low`. |
| **G** | `6` | `PIC` | Nama developer sprint: `Adit`, `Kadek Angga` (atau `Angga`), `Galang`. **Catatan wajib:** `Angga` / `Kadek Angga` pada kolom PIC Sprint selalu merujuk ke developer **Kadek Angga** (`712020:bbf66e4c-6ee7-45b9-a606-91da3012f0e3`), **bukan** CTO **Anggha Sanjaya Tantosa** (`62cfde7310fcc6f7ae3ec60c`). Untuk tiket milik CTO (di tab `Bugs` / `Backlog`), tulis eksplisit `"Anggha (CTO)"`. |
| **H** | `7` | `Note` | Catatan konteks singkat (`Overlap`, `Parrarel`, `Review`, `QA / Deploy`, `Req Jeevawasa`, `Req COO`, `Req CS`, `Bug DEV`, dll.) — **tanpa** issue key. **Arti `Overlap`:** HANYA dipasang pada task yang secara estimasi **tidak muat selesai di sprint berjalan** sehingga menjadi acuan carry-over untuk sprint depan. Jika task muat di slot 9 hari sprint aktif, **jangan** diberi label `Overlap`. |
| **I** | `8` | `SP` | Story Points per Story (angka `1`, `2`, `3`, `5`, atau `8`). |
| **J** | `9` | `Estimate` | Estimasi total task (umumnya kelipatan `4h`/`8h`; untuk dedicated QA story = `Dev wajib QA / 2`, story `Verifikasi mandiri` tidak dihitung — lihat `jira-standards.md`). |
| **K** | `10` | `Man Hours` | Header `K1:T1` di-merge untuk `Man Hours`. Kolom `K` adalah hari Senin pertama (Sprint Planning Day): sub-header tanggal di `K2`, dan semua baris task di `K3+` diisi penanda `"P"` (Planning — **bukan** jam eksekusi). Sel `K..T` yang belum dialokasikan berlatar **putih bersih (`#FFFFFF`)**. |
| **L..T** | `11..19` | *(9 Hari Eksekusi)* | Sel jam kerja harian untuk 9 hari eksekusi (Selasa M1 s/d Jumat M2): angka jam (`8`, `6`, `4`, `2`, dst.), `C` (Cuti), atau `Libur`. **Styling wajib:** sel yang terisi jam eksekusi **WAJIB memakai background color yang sama persis dengan warna Epic baris tersebut** dan **teks hitam (`#000000`)**; sel kosong tetap putih `#FFFFFF`. **WAJIB mengikuti aturan Sequential 8h/Day Bin-Packing** (lihat Bagian 3B). Target kapasitas ideal per PIC adalah **~60h**. |
| **U** | `20` | `Total SP` | Total Story Points per blok PIC (merged vertikal per PIC, tepat sebelum `Total H` agar sejajar/align dengan urutan `SP` & `Estimate`) menggunakan formula `=SUM(I_start:I_end)`. |
| **V** | `21` | `Total H` | Total jam sprint per blok PIC (merged vertikal per PIC) menggunakan formula `=SUM(L_start:T_end)`. |
| **W** | `22` | `Kelengkapan → Spec` | Header `W1:Y1` di-merge sebagai `Kelengkapan`, sub-header `W2 = Spec`. Berisi **Checkbox (`BOOLEAN`)** untuk menandai apakah Feature Spec / PRD sudah siap. |
| **X** | `23` | `Kelengkapan → Jira Task` | Sub-header `X2 = Jira Task`. Berisi **Checkbox (`BOOLEAN`)** untuk menandai apakah tiket Jira (`MEM-xxxx`) & subtask-nya sudah terbuat. |
| **Y** | `24` | `Kelengkapan → Kesiapan PIC` | Sub-header `Y2 = Kesiapan PIC`. Berisi **Checkbox (`BOOLEAN`)** untuk konfirmasi kesiapan PIC sebelum eksekusi sprint dimulai. |

---

## 3. Struktur Baris & Aturan Distribusi Jam Harian

Susunan baris di dalam satu tab sprint:

1. **Row 1 (Header Kolom)** & **Row 2 (Sub-Header 10 Tanggal + Sub-Header `Spec / Jira Task / Kesiapan PIC`)** — di-freeze (`frozenRowCount: 2`).
2. **Blok Task per PIC** (berurutan `Adit` → `Kadek Angga` → `Galang`):
   - Tiap kelompok PIC diakhiri 1 baris pemisah kapital yang di-merge penuh (`A..Y`) dengan warna abu `#CCCCCC`: `"ADIT"`, `"ANGGA"`, `"GALANG"`.
3. **Border & Warna Penuh**: **Seluruh cell pada semua baris & kolom (`A1:Y...`) wajib memiliki solid border penuh (`top, bottom, left, right`)** agar tidak ada cell yang terpotong/kosong garis.
4. **Palet Warna Pastel Epic (`Col A` ↔ `Man Hours Col L..T` ↔ Jira `customfield_10017`)**:
   - Gunakan warna pastel clean yang kontras dengan teks **hitam (`#000000`)** (Epic di `Col A` **hitam bold**; angka jam di `L..T` **hitam**):
     - `Soft Blue` (`#D9E8FB`) ↔ Jira `blue`
     - `Soft Teal` (`#D5F0EA`) ↔ Jira `teal`
     - `Soft Peach` (`#FDE8D0`) ↔ Jira `orange`
     - `Soft Lavender` (`#E8DFF5`) ↔ Jira `purple`
     - `Soft Sage Green` (`#DCEFD8`) ↔ Jira `green`
     - `Soft Coral` (`#FADAD8`) ↔ Jira `dark_orange` *(catatan: Jira `customfield_10017` tidak memiliki enum `red`, gunakan `dark_orange`)*
     - `Soft Butter Yellow` (`#FDF2C6`) ↔ Jira `yellow`
5. **Legenda `Story Point:`** di bagian bawah (`Col B`):
   - `- 2 Jam : 1 Point`, `1 Hari : 2 Point`, `> 1 Hari : 5 Point` (daftar Backlog & Bug sudah dipisah ke tab `Backlog` dan `Bugs`, tidak perlu diulang di tab sprint).

### 3B. Aturan Distribusi Jam Harian — Sequential 8h/Day Bin-Packing (WAJIB!)

Saat mengisi atau mengubah matriks `Man Hours` (`Col L..T`, 9 hari kerja aktif setelah `"P"` di `Col K`) untuk setiap PIC:
1. **Estimasi kelipatan `4h` / `8h`, QA = `Dev wajib QA / 2`, & kapasitas ~60h**: Gunakan kelipatan setengah hari (`4h`) dan 1 hari (`8h`) pada story dev (dengan dedicated Story `QA Testing & Reviews = Jam dev wajib QA / 2`; story `Verifikasi mandiri` tidak dihitung). Target kapasitas realistis **~60h per PIC** (task yang melebihi kapasitas sprint ditandai **`Overlap`** di kolom `Note` sebagai acuan sprint berikutnya).
2. **Isi berurutan per hari sampai genap `8` jam** sebelum berpindah ke kolom tanggal berikutnya — **TIDAK BOLEH** ada hari di tengah jadwal yang totalnya `< 8` kecuali hari terakhir (tail day) atau hari `C`/`Libur`.
3. **Carry-over sisa slot harian ke Story berikutnya**: Jika Story A menghabiskan `4h` di Hari 1 (tersisa slot `4h`), maka `4h` pertama dari Story B **WAJIB ditaruh di Hari 1** (sehingga total Hari 1 = `4 + 4 = 8h`), lalu sisa jam Story B dilanjutkan ke Hari 2, 3, dst. dengan potongan `8, 8, ...` sampai habis.
4. **Wajib Repack saat ada perubahan**: Setiap kali menambah Story baru, menghapus Story yang sudah `Done`, atau mengubah `Estimate` di tengah planning, **hitung ulang dan repack seluruh kolom `L..T` milik PIC tersebut** dari baris paling atas hingga bawah agar tidak menyisakan hari bolong (`< 8h`), dan pastikan background warna jam aktif mengikuti warna Epic barisnya.
5. **Cek konsistensi wajib sebelum selesai**:
   - Jumlah setiap baris (`SUM(L_row:T_row)`) == nilai `Estimate` di `Col J`.
   - Jumlah setiap kolom harian (`SUM(Col_day)`) per PIC == **`8`** untuk semua hari aktif sebelum tail day (dan `0` pada hari `C`/`Libur`).
   - Rumus `Total SP` (`Col U`, `=SUM(I_start:I_end)`) == jumlah seluruh `SP` PIC tersebut, dan `Total H` (`Col V`, `=SUM(L_start:T_end)`) == jumlah seluruh `Estimate` PIC tersebut.

### 3C. Standar Alignment, Typography, Border & Row Height per Kolom (WAJIB!)

Semua baris task di tab sprint (`III NOV 2026+`) **WAJIB** mengikuti matriks format persis per kolom berikut:

| Kolom | Nama Header | Horizontal Align | Vertical Align | Wrap Strategy | Font & Style | Warna & Catatan Format |
|:---:|---|:---:|:---:|:---:|---|---|
| **A** | `Epic` | `LEFT` | `TOP` | `WRAP` | `Calibri 11 Bold` | Teks `#000000`, background pastel Epic (merged vertikal per Epic). Epic & Goals wajib rata atas, jangan di tengah/bawah |
| **B** | `Story / Task` | `LEFT` | `MIDDLE` | `WRAP` | `Calibri 11 Regular` | Background `#FFFFFF` |
| **C** | `Goals` | `LEFT` | `TOP` | `WRAP` | `Calibri 11 Regular` | Background `#FFFFFF` (merged vertikal per Epic) |
| **D** | `Jira` | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 10 Bold Underline` | Link biru `#1155CC` (`LINKED`), background `#FFFFFF` |
| **E** | `Status` | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 11 Regular` | Dropdown chip (`ONE_OF_LIST` `strict: true`: `Todo`, `In Progress`, `Review`, `QA`, `Hold`, `Done`; lihat 3D) |
| **F** | `Priority` | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 11 Regular` | Dropdown chip (`ONE_OF_LIST` `strict: true`: `Low`, `Medium`, `High`; lihat 3D) |
| **G** | `PIC` | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 11 Regular` | Background `#FFFFFF` |
| **H** | `Note` | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 11 Regular` (non-italic) | Background `#FFFFFF` |
| **I** | `SP` | `CENTER` | `MIDDLE` | `OVERFLOW_CELL` | `Calibri 11 Regular` | Angka Story Points, background `#FFFFFF` |
| **J** | `Estimate` | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 11 Regular` | Format `<N>h`, background `#FFFFFF` |
| **K** | `Man Hours` *(Planning)* | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 11 Regular` | Nilai `"P"`, background `#FFFFFF` |
| **L..T** | `Man Hours` *(9 Hari Eksekusi)* | `CENTER` | `MIDDLE` | `WRAP` | `Calibri 11 Bold` (isi jam) / `Regular` (kosong) | Background pastel Epic jika terisi jam, `#FFFFFF` jika kosong; teks `#000000` |
| **U** | `Total SP` | `CENTER` | `MIDDLE` | `OVERFLOW_CELL` | `Calibri 11 Bold` | Background `#FFFFFF` (merged vertikal per PIC) |
| **V** | `Total H` | `CENTER` | `MIDDLE` | `OVERFLOW_CELL` | `Calibri 11 Bold` | Background `#FFFFFF` (merged vertikal per PIC) |
| **W..Y** | `Kelengkapan` *(Spec, Jira Task, Kesiapan PIC)* | `CENTER` | `MIDDLE` | `OVERFLOW_CELL` | `Calibri 11 Regular` | Checkbox (`BOOLEAN`), background `#FFFFFF` |

**Standar Row Height & Anti-Clipping:**
- Baris story pada Epic multi-baris (`Rows 3–9`, `11–18`, dst.): set `pixelSize: 42` agar judul 2 baris di `Col B` dan seluruh poin `Goals` pada sel merged `Col C` tidak terpotong vertikal.
- Single-row Epic (`Goals` 3–4 poin dalam 1 baris): set `pixelSize: 84–96` sesuai jumlah baris wrap (`84px` untuk 3 poin, `96px` untuk 4 poin).
- **Jangan ubah** tinggi baris header (`Row 1–2`) maupun baris divider PIC (`ADIT`, `ANGGA`, `GALANG`).

**Protokol Anti-Regresi Format (WAJIB sebelum `raw-batch`):**
- Sebelum menulis `updateCells` untuk baris baru atau replan, **WAJIB** jalankan `gsheets readonly inspect-cell` pada 1 baris referensi (`Row 3` atau `Row 11`) dan samakan semua `horizontalAlignment`, `verticalAlignment`, `wrapStrategy`, `fontFamily`, `fontSize`, `bold`, `italic` — dilarang keras menebak alignment (khususnya `Col D`, `G`, `H` yang wajib `CENTER`, bukan `LEFT`).
- Jika hanya memperbaiki format, gunakan `repeatCell` dengan `fields` spesifik (misalnya `"userEnteredFormat.horizontalAlignment"`) agar value, hyperlink, formula, dan dropdown tetap utuh.

### 3D. Dropdown Chip, Blok Unplanned & Sinkron Jira → Sheet (WAJIB — pelajaran dari kesalahan sebelumnya)

1. **Dropdown `Status` (`Col E`) dan `Priority` (`Col F`) harus `strict: true` + `showCustomUi: true`.** Itulah yang membuat tampilannya chip berwarna. Rule tanpa `strict` tampil sebagai dropdown polos dan chip hilang.
   - **Dilarang** memakai `setDataValidation` tanpa `"strict": true`, dan jangan menimpa rule di baris yang sudah benar tanpa perlu.
   - Untuk baris baru, **salin rule dari baris yang sudah benar**: `copyPaste` dengan `pasteType: PASTE_DATA_VALIDATION` dari 1 sel `Col E`/`Col F` di blok utama. Rule itu menyalin tampilan chip persis (warna chip tidak bisa diatur lewat API).
   - Nilai `Status` yang valid mengikuti status Jira: `Todo`, `In Progress`, `Review`, `QA`, `Hold`, `Done`. Kalau menambah nilai, sertakan `"strict": true` pada rule baru di seluruh `E3:E<akhir blok>`.
2. **Angka wajib `numberValue`**, bukan `stringValue`: `SP` (`Col I`) dan jam harian (`L..T`). `stringValue` membuat `=SUM(...)` mengabaikan sel itu. Setelah menulis, cek `inspect-cell` memberi `effectiveValue.numberValue` dan Total SP/Total H sesuai hitungan manual.
3. **Task yang epic-nya sudah ada di blok sprint tidak boleh masuk blok `ADDITIONAL / UNPLANNED`.** Tempatkan di bawah epic yang sama (sisipkan baris di dalam grup epic, lalu gabung ulang merge `Col A`/`Col C` dan Total `U`/`V` di blok PIC itu). Blok `UNPLANNED` hanya untuk hotfix/request yang epic-nya tidak ada di sprint.
   - Task Done yang ada di sprint Jira tapi belum di sheet (carry-over dari sprint sebelumnya): isi `Note` = `Carry-over Sprint <nama>`, `Col K` = `P`, kolom jam `L..T` dikosongkan (jam dikerjakan di sprint lama, jangan menambah `Total H`).
4. **Sisipkan baris** dengan `insertDimension` (`inheritFromBefore: false` kalau baris di atasnya adalah divider abu), lalu `copyPaste` `PASTE_FORMAT` + `PASTE_DATA_VALIDATION` dari baris acuan (per rentang kolom `A..T` dan `W..Y`, **jangan** `U..V` karena merge). Reset `L..T` ke putih sebelum mewarnai sel jam.
5. **Saat menulis satu baris penuh dengan `updateCells`, jangan sertakan `U`/`V` sebagai `{}`.** Dengan `fields: userEnteredValue` sel kosong itu menghapus rumus Total. Tulis rentang `A..T` dan `W..Y` terpisah, atau tulis ulang rumus `U`/`V` sesudahnya.
6. **Re-anchor merge Total** (`U`/`V`) bila baris disisipkan di awal blok PIC: unmerge, merge ulang dari baris pertama blok, tulis rumus `=SUM(I<awal>:I<akhir>)` dan `=SUM(L<awal>:T<akhir>)`, lalu `PASTE_FORMAT` dari sel Total lain agar tetap bold 11.
7. **Sinkron status Jira → sheet**: ambil sprint aktif dengan `searchJiraIssuesUsingJql` (`project = MEM AND sprint in openSprints()`), bandingkan per `MEM-xxxx` dengan `Col E`, lalu tulis hanya sel yang berbeda dengan `updateCells` `fields: userEnteredValue` (rule dropdown tetap utuh). Tampilkan daftar selisih ke user sebelum menulis.
8. **Verifikasi setelah tulis (WAJIB):** baca ulang rentang yang berubah; `inspect-cell` 1 sel baru di `Col D` (hyperlink), `E`/`F` (`strict: true`), `I` (`numberValue`), `U`/`V` (bold, nilai benar); pastikan tidak ada merge terputus.

---

## 4. Resep Perintah `gsheets` CLI yang Aman

> **Aturan**: Jalankan bare `gsheets` di command (bukan path script). Jika belum pernah di-init pada mesin baru, jalankan sekali:
> `/home/busin/.gemini/config/plugins/gsheets/skills/gsheets/scripts/gsheets --version`

### A. Inspeksi Tab `Backlog`, `Bugs` & Tab Sprint Aktif
```bash
SPREADSHEET_ID="18xK3voUIloqXp7EFAUAq3vm8g98fChDr1iNzzHYXr8I"

# Cek daftar seluruh tab (Backlog + Bugs + tab sprint)
gsheets readonly list-sheets "$SPREADSHEET_ID" --json

# Baca tab Backlog & Bugs
gsheets readonly read "$SPREADSHEET_ID" "'Backlog'!A1:D100" --json
gsheets readonly read "$SPREADSHEET_ID" "'Bugs'!A1:F120" --json

# Baca tab sprint aktif beserta formula
gsheets readonly read "$SPREADSHEET_ID" "'III NOV 2026'!A1:U42" --value-render-option FORMULA --json
```

### B. Update Status & Jam Kerja Harian (Targeted Write)
Selalu update **hanya sel yang berubah** agar merge, embedded link, dan formula `=SUM(...)` tetap utuh:
```bash
# 1. Update Status (Col E) pada baris ke-N
gsheets mutate write 18xK3voUIloqXp7EFAUAq3vm8g98fChDr1iNzzHYXr8I "'III NOV 2026'!E<ROW>" "Done"

# 2. Log jam kerja hari ini (sesuaikan kolom tanggal dari Row 2) pada baris ke-N
gsheets mutate write 18xK3voUIloqXp7EFAUAq3vm8g98fChDr1iNzzHYXr8I "'III NOV 2026'!K<ROW>" "8"
```
*(Bila harus update status + jam sekaligus, gunakan `gsheets mutate batch` dengan file JSON sementara berkey `"data"` — bukan `"values"`).*

### C. Menambah Item ke Tab `Backlog` atau Membuat Tab Sprint Baru
- Untuk menambah item backlog baru hasil grooming: gunakan `gsheets mutate append 18xK3voUIloqXp7EFAUAq3vm8g98fChDr1iNzzHYXr8I "'Backlog'!A1" ...` (atau `batch` write tepat di baris kosong setelah item terakhir).
- Untuk menyusun sprint baru: buat tab baru `<I/II> <BULAN> <TAHUN>` lalu tulis blok sprint dengan `gsheets mutate batch` + format header memakai `gsheets mutate format` (`--bold`, `--bg-color`, `--wrap`). Jangan pernah mengubah tab sprint masa lalu.
