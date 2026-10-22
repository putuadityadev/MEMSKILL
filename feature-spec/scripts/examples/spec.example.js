// Example: full Feature Spec for "Tenant-Isolated Credentials" (the reference-quality document).
// Run: node examples/spec.example.js <out.docx> <imgDir>
// Generate the images first with examples/diagrams.example.js into the same <imgDir>.
const path = require('path');
const kit = require('../lib/docx-kit');

const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'FeatureSpec-Example.docx'));
const IMG = path.resolve(process.argv[3] || path.join(__dirname, '..', 'out', 'img'));

const k = kit.create({ title: 'Tenant-Isolated Credentials', version: '1.0', imgDir: IMG });
const {
  THEME, add, P, H1, H2, H3, Bullets, Numbered, Checks, Tbl, Callout, Code, Figure,
  cover, toc, scopeTable, storyHeader, AC, TC, pageBreak,
} = k;

// ---------- Cover ----------
add(cover({
  heading: 'Tenant-Isolated Credentials',
  subtitle: 'Google OAuth (Web & Android) dan Firebase Cloud Messaging per tenant, dikelola dari Extranet',
  meta: [
    ['Status', 'Ready for Review'], ['Versi', '1.0'],
    ['Owner', 'Adit (Lead)'], ['Tanggal', '22 Oktober 2026'],
    ['Pelaksana', '1 Fullstack Developer'], ['Estimasi', '~9-10 hari kerja (3 story)'],
    ['Repo', '`membership-api` (Laravel 12), `membership-vue` (Vue 3)'], ['Epic', 'TIC - Tenant-Isolated Credentials'],
  ],
}));
add(Callout('gray', 'Dokumen ini menggantikan', ['`docs/TenantIsolatedOauth.md` (draft lama). File lama dihapus karena berisi secret dan beberapa asumsi yang tidak sesuai dengan kode saat ini.']));
add(H3('Cara membaca dokumen ini'));
add(Tbl(['Peran', 'Wajib baca', 'Opsional'], [
  ['**Lead / reviewer**', 'Bagian 1-4, 9, 11', 'Lainnya'],
  ['**Developer**', 'Semua; mulai dari **Bagian 8 (Instruksi Dev)** lalu story yang dikerjakan', '-'],
  ['**QA**', 'Bagian 1, 3, 7, 10', 'Bagian 6 (diagram alur)'],
], [22, 55, 23]));
add(toc(['TL;DR', 'Latar belakang, tujuan & metrik', 'Scope', 'Keputusan yang sudah disepakati', 'Kondisi sekarang vs target', 'Desain solusi', 'Edge cases & aturan', 'Instruksi untuk Developer', 'Epic & Story breakdown', 'QA test cases per story', 'Rollout, rollback & monitoring', 'Risiko & open questions', 'Lampiran: checklist onboarding tenant']));
add(pageBreak());

// ---------- 1 TL;DR ----------
add(H1('TL;DR'));
add(Callout('note', null, [
  'Saat ini Google OAuth dan FCM memakai **satu credential global di `.env`**, sehingga semua tenant terpaksa berbagi satu GCP project dan satu Firebase project.',
  'Kita pindahkan credential ke tabel **`tenant_credentials` di DB central (terenkripsi)** yang dikelola root admin dari menu baru **Extranet > Credentials**. Runtime membaca credential per tenant lewat **`TenantCredentialResolver`** dengan **fallback ke `.env`**, sehingga tenant yang belum diset tetap berjalan seperti sekarang.',
  'Desainnya berbasis **provider registry**: credential jenis berikutnya (Apple, Facebook, SMTP, payment, dll.) cukup ditambah dengan **satu class provider**, tanpa tabel dan UI baru.',
]));
add(Figure('d1-asis-tobe.png', 'Gambar 1 - Kondisi sekarang vs target'));

// ---------- 2 Background ----------
add(H1('Latar belakang, tujuan & metrik'));
add(H2('Masalah'));
add(Bullets([
  'Semua tenant dipaksa memakai **1 OAuth client Google** dan **1 Firebase project** dari `.env`. Tenant yang APK-nya dibuild dengan Firebase project lain (contoh: jeevawasa memakai `membership-711bd`) tidak bisa menerima push dengan credential global.',
  'Mengganti credential berarti **edit `.env` + deploy ulang**, dan berdampak ke semua tenant sekaligus.',
  'Tidak ada jejak siapa mengubah credential apa dan kapan.',
]));
add(H2('Tujuan'));
add(Tbl(['#', 'Tujuan'], [
  ['G1', 'Setiap tenant bisa memakai **Google OAuth client sendiri** untuk login web dan Android.'],
  ['G2', 'Setiap tenant bisa memakai **Firebase project sendiri** untuk push notification.'],
  ['G3', 'Credential dikelola **dari Extranet tanpa deploy**, dengan audit log.'],
  ['G4', 'Fondasi **scalable** untuk credential jenis lain di masa depan.'],
], [8, 92]));
add(H2('Metrik keberhasilan'));
add(Tbl(['Metrik', 'Target'], [
  ['Tenant dengan credential sendiri berhasil login Google (web & Android)', '100% tenant yang dikonfigurasi'],
  ['Push FCM terkirim memakai Firebase project tenant', 'Delivery rate >= baseline sekarang'],
  ['Waktu onboarding credential tenant baru', '< 10 menit, **tanpa deploy**'],
  ['Downtime saat rilis', '**0** (semua tenant default ke `.env`)'],
  ['Secret tampil plaintext di API / UI / log / audit', '**0 kejadian**'],
], [62, 38]));

// ---------- 3 Scope ----------
add(H1('Scope'));
add(scopeTable({
  inScope: [
    'Menu **Extranet > Credentials**: list tenant, detail, set/edit, nonaktif, reset, test connection, audit log',
    'Provider **google_oauth**: web client ID/secret, Android client IDs, iOS client ID (opsional)',
    'Provider **fcm**: service account JSON',
    'Runtime per tenant: Google web (Socialite), Google native `verify-token` + OAuth v2 member Google, FCM push',
    'Enkripsi dengan key khusus, cache Redis, fallback `.env`',
    'Hapus `docs/TenantIsolatedOauth.md`',
  ],
  out: [
    'Hardening verifikasi token native & OAuth `state`',
    'Rotasi secret yang ter-commit',
    'Hardening login extranet',
    'Bug fallback tenant di `SendPushNotificationJob`',
    'Perubahan proses build mobile (`google-services.json` tetap di-bake saat build)',
    'Uji E2E iOS / APNs; Facebook, LinkedIn, Apple per tenant',
  ],
  later: [
    'Provider lain lewat registry (Apple Sign-In, Facebook, SMTP, payment gateway)',
    'Pindah penyimpanan ke Secrets Manager / Vault lewat interface yang sama',
    'Self-service: properti mengelola credential sendiri (role selain root)',
    'Pengingat kedaluwarsa credential',
  ],
}));
add(Callout('warn', 'Jaga scope', ['Isu security di kolom OUT sudah dicatat dan dikerjakan sebagai **tiket terpisah**. Jika menemukan isu baru saat coding, catat di bagian Open Questions / buat tiket. **Jangan dikerjakan di epic ini.**']));

// ---------- 4 Decisions ----------
add(H1('Keputusan yang sudah disepakati'));
add(Tbl(['#', 'Keputusan', 'Alasan'], [
  ['D1', 'Simpan di **DB central**, tabel generik `tenant_credentials`', 'Extranet berjalan di central; credential dibutuhkan sebelum DB tenant aktif (callback OAuth); tanpa deploy.'],
  ['D2', '**Fallback ke `.env`** bila credential tenant kosong atau nonaktif', 'Tidak ada downtime; tenant lama tetap jalan.'],
  ['D3', 'Credential dibuat tim kita per tenant (**assist**); siap untuk properti self-managed nanti', 'Kontrol kualitas setup GCP/Firebase di awal.'],
  ['D4', '**Redirect URI per domain tenant**: `https://{domain}/api/auth/login/google/callback`', 'Bersih dan terisolasi; callback sudah melewati host frontend tenant.'],
  ['D5', 'iOS client ID: **field opsional**, tidak diuji fase ini', 'Siap dipakai tanpa memperbesar scope QA.'],
  ['D6', '**Semua user root** extranet boleh mengelola, dengan audit log', 'Sesuai model akses extranet sekarang.'],
  ['D7', 'Isu security menjadi **tiket terpisah**', 'Menjaga scope epic.'],
  ['D8', 'Google Web + Android = **1 provider `google_oauth`**', 'Token Android memakai web client ID sebagai `aud`, jadi keduanya harus satu GCP project. Kalau dipisah, data terduplikasi dan rawan tidak sinkron.'],
  ['D9', 'Enkripsi memakai **`CREDENTIALS_KEY`** khusus, bukan `APP_KEY`', 'Dump DB saja tidak cukup untuk membaca secret; rotasi `APP_KEY` tidak merusak data.'],
  ['D10', 'Jenis provider **didefinisikan di kode** (registry); UI hanya CRUD nilainya', 'Setiap provider butuh kode konsumen di runtime.'],
  ['D11', '**Tidak** menambah kolom di tabel `tenants`', '`Tenant::getCustomColumns()` + VirtualColumn stancl akan membuang kolom baru secara diam-diam.'],
], [7, 43, 50]));

// ---------- 5 As-Is ----------
add(H1('Kondisi sekarang vs target'));
add(P('Ringkasan hasil analisis codebase (per 22 Okt 2026). Gunakan sebagai **peta titik perubahan**.'));
add(Tbl(['Area', 'Kondisi sekarang', 'Titik kode'], [
  ['Google Web', '`config(\'services.google\')` global. Code ditukar ke token **sebelum** tenant diketahui.', '`app/Domains/AuthDomain.php` `redirectToGoogle` (~812-872), `handleGoogleCallback` (~1274), `getGoogleUserFromRequest` (~1387)'],
  ['Google Native', 'Cek `aud` terhadap 3 client ID global (hardening token = tiket terpisah).', '`app/Http/Controllers/GoogleAuthController.php` `validateToken` (~123-153)'],
  ['OAuth v2 Google', '`Google_Client::verifyIdToken` dengan `client_id` global.', '`app/Domains/OAuth/OAuthMemberAuthDomain.php` (~302-322)'],
  ['FCM', 'Service account dari `config/firebase.php`, disimpan di **static singleton** (worker Horizon terkunci 1 project).', '`app/Domains/PushNotificationDomain.php` (:28, ~418-460)'],
  ['Mobile', 'Client ID & `google-services.json` **di-bake saat build** per tenant.', '`membership-vue/mobile-configs/`, `scripts/build-android.sh`'],
  ['Extranet FE', 'Menu hardcoded; route di bawah `/extranet`; pola CRUD: Corporate.', '`src/layouts/ExtranetLayout.vue`, `src/router/index.js` (~1279-1403), `src/views/extranet/ExtranetCorporate.vue` & `ExtranetCorporateForm.vue`'],
  ['Extranet BE', 'Route didaftarkan **dua kali**; auth `extranet.auth`; contoh setting per tenant di central: feature flags.', '`routes/api.php` (~1213-1336), `routes/tenant.php` (~1438-1561), `app/Models/TenantFeatureFlag.php`'],
], [15, 45, 40], { size: 17 }));
add(Callout('danger', 'Penting: credential di Extranet hanya mengatur sisi backend', [
  'APK tetap membawa `serverClientId` dan `google-services.json` dari build. Credential di Extranet **harus konsisten** dengan build APK tenant:',
  '- `web_client_id` di Extranet = `GOOGLE_WEB_CLIENT_ID` di `mobile-configs/configs/<tenant>.conf`',
  '- `project_id` service account FCM = project di `mobile-configs/google-services/<tenant>.google-services.json`',
]));

// ---------- 6 Design ----------
add(H1('Desain solusi'));
add(H2('Arsitektur'));
add(Figure('d2-arsitektur.png', 'Gambar 2 - Komponen dan alur data', 600));
add(Tbl(['Komponen (baru)', 'Tanggung jawab', 'Lokasi usulan'], [
  ['`TenantCredential` + `TenantCredentialAuditLog`', 'Model central (`$connection = \'mysql\'`), cast enkripsi untuk `secrets`', '`app/Models/`'],
  ['`CredentialCipher`', 'Encrypter AES-256 dengan `CREDENTIALS_KEY`', '`app/Services/Credentials/`'],
  ['`CredentialProvider` (interface)', '`key()`, `schema()`, `validate()`, `test()`, `fromEnv()`', '`app/Services/Credentials/Providers/`'],
  ['`GoogleOAuthProvider`, `FcmProvider`', 'Implementasi provider fase ini', '`app/Services/Credentials/Providers/`'],
  ['`ProviderRegistry` + `config/credentials.php`', 'Daftar provider aktif, TTL cache, key', '`app/Services/Credentials/`, `config/`'],
  ['`TenantCredentialResolver`', '`for($tenantId, $provider)` -> cache -> DB -> fallback `.env`', '`app/Services/Credentials/`'],
  ['`FcmMessagingFactory`', 'Instance Messaging per tenant + version (pengganti static singleton)', '`app/Services/Credentials/`'],
  ['`ExtranetCredentialController`', 'Endpoint CRUD/test/audit untuk Extranet', '`app/Http/Controllers/Extranet/`'],
  ['FE: list, detail, store', '`ExtranetCredentials.vue`, `ExtranetCredentialDetail.vue`, `store/extranetCredential.js`', '`membership-vue/src/`'],
], [30, 42, 28], { size: 17 }));

add(H2('Alur pengguna di Extranet'));
add(Figure('d3-flow-extranet.png', 'Gambar 3 - Alur root admin mengelola credential'));
add(H2('Wireframe'));
add(Figure('d4-wireframe.png', 'Gambar 4 - Layar list (tanpa tenant selector) dan detail tenant'));
add(H3('Aturan UI'));
add(Bullets([
  'Menu **Credentials** berada di grup atas sidebar (sejajar Dashboard / Corporate), **tidak butuh tenant terpilih** dan **tidak mengirim `X-Tenant-Domain`**.',
  'Badge status: **Custom** (aktif & test OK/belum dites), **Default** (belum ada baris, pakai `.env`), **Test gagal**, **Nonaktif**.',
  'Field secret bersifat **write-only**: tampil `•••• 4f2a` (4 karakter terakhir). Field kosong saat edit = **tidak berubah**.',
  'Form dirender dari `schema()` provider. Provider baru otomatis punya kartu sendiri **tanpa kode UI baru**.',
  'Kartu Google menampilkan daftar **Redirect URI** untuk setiap domain tenant (dari tabel `domains`) lengkap dengan tombol salin.',
  'Kartu FCM menerima **upload file `.json`**, lalu menampilkan `project_id` dan `client_email` hasil parsing, plus peringatan kecocokan dengan `google-services.json`.',
  'Nonaktifkan / Reset memakai **modal konfirmasi** (`OModal` / `OWarningBox`).',
]));

add(H2('Model data'));
add(Figure('d5-erd.png', 'Gambar 5 - ERD (DB central)', 620));
add(Code([
  "// config: data non-rahasia (boleh tampil)          secrets: terenkripsi (tidak pernah tampil)",
  "google_oauth.config  = { web_client_id, android_client_ids: [], ios_client_id }",
  "google_oauth.secrets = { web_client_secret }",
  "fcm.config           = { project_id, client_email }            // hasil parse JSON",
  "fcm.secrets          = { service_account: {...JSON lengkap...} }",
]));

add(H2('Kontrak provider & schema'));
add(Code([
  'interface CredentialProvider {',
  '    public function key(): string;       // "google_oauth"',
  '    public function label(): string;     // "Google Sign-In"',
  '    public function schema(): array;     // key, label, type, secret, required, rules, hint',
  '    public function validate(array $config, array $secrets): void;  // ValidationException',
  '    public function test(ResolvedCredential $c): TestResult;        // ok|failed + pesan',
  '    public function fromEnv(): ?ResolvedCredential;                 // fallback .env',
  '}',
]));
add(Tbl(['Provider', 'Field', 'Tipe', 'Aturan'], [
  ['google_oauth', '`web_client_id`', 'config', 'wajib; akhiran `.apps.googleusercontent.com`'],
  ['', '`web_client_secret`', 'secret', 'wajib saat create; kosong saat edit = tidak berubah'],
  ['', '`android_client_ids`', 'config (array)', 'opsional; format sama'],
  ['', '`ios_client_id`', 'config', 'opsional; **tidak diuji fase ini**'],
  ['', 'redirect URI', 'turunan (read-only)', '`https://{domain}/api/auth/login/google/callback` per domain'],
  ['fcm', '`service_account`', 'secret (file JSON)', 'wajib; `type = service_account`, ada `project_id`, `private_key`, `client_email`; maks 20 KB'],
  ['', '`project_id`, `client_email`', 'config (turunan)', 'diisi otomatis dari JSON'],
], [16, 24, 18, 42], { size: 17 }));
add(H3('Test connection'));
add(Bullets([
  '**google_oauth**: POST ke `https://oauth2.googleapis.com/token` dengan `grant_type=authorization_code` dan code dummy. Respons `invalid_grant` = **client valid**; `invalid_client` = **ID/secret salah**.',
  '**fcm**: kirim pesan **`validate_only`** ke topic dummy (`credential-test`) via kreait. Sukses = service account valid dan FCM API aktif.',
  'Timeout 10 detik. Hasil disimpan di `last_tested_at`, `last_test_status`, `last_test_message` dan tercatat di audit (`tested`).',
]));

add(H2('Resolver, cache & fallback'));
add(Code([
  'public function for(string $tenantId, string $provider): ResolvedCredential',
  '{',
  '    $key = "tcred:{$tenantId}:{$provider}";',
  '    $row = Cache::store(\'redis\')->remember($key, 3600, fn () =>',
  '        TenantCredential::on(\'mysql\')',
  '            ->where(\'tenant_id\', $tenantId)->where(\'provider\', $provider)',
  '            ->first()?->toCachePayload());          // payload masih terenkripsi',
  '',
  '    if ($row && $row[\'is_active\']) {',
  '        return ResolvedCredential::fromTenant($row, $this->cipher);  // source=tenant',
  '    }',
  '    return $this->registry->get($provider)->fromEnv();             // source=env',
  '}',
  '// Setiap write (save/activate/deactivate/delete): version++ lalu forget($key)',
]));
add(Bullets([
  'Pakai **`Cache::store(\'redis\')`** secara eksplisit. Cache default ter-tag oleh `CacheTenancyBootstrapper`, dan driver `file` di staging tidak mendukung tag.',
  'Cache menyimpan **payload terenkripsi**; dekripsi hanya di memori proses.',
  'Redis down -> baca DB langsung. Dekripsi gagal -> log `critical` + fallback `.env`.',
  'Log setiap resolve: `credential.resolved {tenant, provider, source, version}`, **tanpa nilai**.',
]));

add(H2('Alur runtime per story'));
add(H3('Story 1 - Google OAuth Website'));
add(Figure('d6-seq-google-web.png', 'Gambar 6 - Login Google web per tenant', 620));
add(Callout('info', 'Catatan implementasi', [
  '- Pakai `Socialite::buildProvider(GoogleProvider::class, $config)` untuk setiap request. **Jangan** `config([...])` + `driver(\'google\')` karena Socialite meng-cache driver.',
  '- Di callback, panggil `parseStateData()` + resolve tenant **sebelum** `->user()`. Urutan sekarang terbalik (lihat `handleGoogleCallback`).',
  '- `redirect_uri` saat redirect dan saat tukar code **harus identik**, yaitu domain dari `state.domain`.',
]));
add(H3('Story 2 - Google OAuth Android'));
add(Figure('d7-seq-google-android.png', 'Gambar 7 - Verifikasi ID token native per tenant', 620));
add(H3('Story 3 - Firebase Cloud Messaging'));
add(Figure('d8-seq-fcm.png', 'Gambar 8 - Pengiriman push per tenant', 620));

add(H2('Kontrak API Extranet'));
add(P('Semua endpoint di bawah prefix `/api/extranet`, middleware `extranet.auth`, berjalan di **DB central**, dan didaftarkan di **`routes/api.php` dan `routes/tenant.php`** (mengikuti pola route extranet yang ada).'));
add(Tbl(['Method', 'Endpoint', 'Fungsi'], [
  ['GET', '`/credentials/providers`', 'Daftar provider + schema (untuk render form)'],
  ['GET', '`/credentials?search=&status=&page=`', 'List tenant + status per provider'],
  ['GET', '`/credentials/{tenantId}`', 'Detail per provider (secret ter-mask) + domain + redirect URI'],
  ['PUT', '`/credentials/{tenantId}/{provider}`', 'Create/update (upsert). Field secret kosong = tidak berubah'],
  ['POST', '`/credentials/{tenantId}/{provider}/test`', 'Test connection'],
  ['PATCH', '`/credentials/{tenantId}/{provider}/status`', '`{ is_active: bool }`'],
  ['DELETE', '`/credentials/{tenantId}/{provider}`', 'Reset: hapus baris -> kembali ke `.env`'],
  ['GET', '`/credentials/{tenantId}/audit-logs`', 'Riwayat perubahan (paginated)'],
], [11, 41, 48], { size: 17 }));
add(H3('Contoh respons detail'));
add(Code([
  'GET /api/extranet/credentials/tenant_jeevawasa',
  '{',
  '  "tenant": { "id": "tenant_jeevawasa", "name": "Jeevawasa",',
  '              "domains": ["member.jeevawasa.com"] },',
  '  "providers": [{',
  '    "key": "google_oauth", "label": "Google Sign-In",',
  '    "source": "tenant", "is_active": true, "version": 3,',
  '    "config": {',
  '      "web_client_id": "1234-abc.apps.googleusercontent.com",',
  '      "android_client_ids": [], "ios_client_id": null',
  '    },',
  '    "secrets": { "web_client_secret": { "is_set": true, "masked": "••••4f2a" } },',
  '    "redirect_uris": [',
  '      "https://member.jeevawasa.com/api/auth/login/google/callback"',
  '    ],',
  '    "last_test": { "status": "ok", "at": "2026-10-21T14:02:00Z", "message": null }',
  '  }, {',
  '    "key": "fcm", "label": "Firebase Cloud Messaging", "source": "env", "is_active": null',
  '  }]',
  '}',
]));
add(H2('Aturan keamanan (dalam scope)'));
add(Bullets([
  'Secret **tidak pernah** muncul di response, log, audit, pesan exception, maupun Sentry. Gunakan helper `mask()`.',
  '`CREDENTIALS_KEY` (32 byte, base64) disimpan di `.env` setiap environment dan **password manager tim**. Tambahkan ke `.env.example` **tanpa nilai**.',
  'Audit log hanya mencatat **nama field** yang berubah, aktor (email), IP, dan waktu.',
  'Akses dibatasi middleware `extranet.auth` yang sudah ada (user level root).',
]));

// ---------- 7 Edge cases ----------
add(H1('Edge cases & aturan'));
add(Tbl(['Kondisi', 'Perilaku sistem'], [
  ['Tenant belum punya credential', 'Pakai `.env`; badge **Default**'],
  ['Credential nonaktif', 'Pakai `.env`; badge **Nonaktif**'],
  ['Edit dengan field secret kosong', 'Nilai secret lama dipertahankan'],
  ['Create tanpa secret wajib', '422, error per field'],
  ['Upload JSON FCM tidak valid / bukan service account', '422, tidak ada yang tersimpan'],
  ['`project_id` FCM berbeda dengan `google-services.json` APK', 'Test bisa sukses tetapi device tidak menerima (SenderId mismatch). Mitigasi: peringatan di UI + checklist onboarding'],
  ['Credential diubah saat ada job di queue', 'Job berikutnya memakai versi baru (key cache memakai `version`); job yang sedang berjalan selesai dengan versi lama'],
  ['Dekripsi gagal (key salah/hilang)', 'Log `critical`, fallback `.env`, status **Error** di list'],
  ['Redis tidak tersedia', 'Resolver membaca DB langsung'],
  ['Tenant punya lebih dari 1 domain', 'Semua redirect URI ditampilkan dan harus didaftarkan di GCP; callback memakai domain asal (`state.domain`)'],
  ['Token Android dengan `aud` milik tenant lain', '401 `Invalid token audience`'],
  ['Credential Google tenant dinonaktifkan, padahal APK dibuild dengan client tenant', 'Login APK **gagal 401** (audience kembali ke `.env`). Ini perilaku yang benar; tampilkan peringatan di modal konfirmasi'],
  ['Dua admin mengedit bersamaan', 'Last-write-wins, `version++`, keduanya tercatat di audit'],
  ['Test connection timeout', 'Gagal setelah 10 detik dengan pesan "timeout"'],
], [42, 58]));

// ---------- 8 Dev instructions ----------
add(H1('Instruksi untuk Developer'));
add(Callout('note', 'Baca ini dulu sebelum menulis satu baris kode', ['Tujuannya agar kamu tidak terhambat di tengah jalan. Jika ada satu item yang belum bisa dicentang, **kabari Lead dulu**. Jangan berasumsi.']));
add(H2('Checklist sebelum mulai (Definition of Ready)'));
add(Checks([
  'Sudah membaca Bagian 1-7, ditambah story yang akan dikerjakan di Bagian 9-10.',
  'Pull `main` terbaru di **kedua repo**, lalu buat branch `feature/TIC-S{n}-{slug}`.',
  'Lokal berjalan: login root di `extranet.localhost`, dan minimal **2 tenant** lokal aktif (mis. omni-hotelier & jeevawasa).',
  'Credential test siap dari Lead: **2 OAuth client Web berbeda** dan **2 service account Firebase berbeda**. **Jangan pakai credential production.**',
  'Generate `CREDENTIALS_KEY` lokal: `php -r "echo base64_encode(random_bytes(32));"`',
  'Sudah membuka file kunci di tabel Bagian 5 dan paham alurnya.',
  'Jika ada AC yang ambigu, sudah ditanyakan ke Lead dan jawabannya dicatat di tiket.',
]));
add(H2('Aturan main selama coding'));
add(Tbl(['Lakukan', 'Hindari'], [
  ['Query credential lewat koneksi `mysql` (central), lalu kembalikan koneksi tenant (pola `TenantFeatureFlag`)', 'Menambah kolom ke tabel `tenants`'],
  ['`Cache::store(\'redis\')` untuk cache credential', '`Cache::remember` default (ter-tag, gagal di driver file)'],
  ['Selalu sediakan fallback `.env` di setiap titik konsumsi', 'Melempar error bila credential tenant kosong'],
  ['Daftarkan route extranet di `api.php` **dan** `tenant.php`', 'Mengirim `X-Tenant-Domain` dari halaman Credentials'],
  ['Pakai `mask()` di semua output; feature test bahwa secret tidak bocor', '`Log::info($credential)` atau `dd()` yang ikut ter-commit'],
  ['1 PR per story + screenshot UI + hasil test case QA', 'Mencampur fix security (tiket terpisah) ke PR ini'],
], [55, 45]));
add(H2('Definition of Done'));
add(Checks([
  'Semua Acceptance Criteria story lulus dan test case QA (Bagian 10) **Pass di staging**.',
  'Feature/unit test (PHPUnit) untuk resolver, endpoint, dan masking hijau.',
  'Migration punya `down()` yang benar.',
  '`.env.example` diupdate (`CREDENTIALS_KEY=` tanpa nilai). CHANGELOG di kedua repo diupdate.',
  '`grep` log staging: tidak ada nilai secret.',
  'Demo 10 menit ke Lead.',
]));

// ---------- 9 Epic & stories ----------
add(H1('Epic & Story breakdown'));
add(Figure('d9-epic-timeline.png', 'Gambar 9 - Epic, dependensi, dan rencana waktu'));
add(Tbl(null, [['**EPIC TIC**', '**Tenant-Isolated Credentials.** Google OAuth (Web & Android) dan FCM per tenant, dikelola dari Extranet dengan fallback `.env`. Total estimasi ~9-10 hari kerja termasuk QA dan rollout.']], [18, 82], { zebra: false, firstColFill: THEME.accentLight }));

// Story 1
add(storyHeader('STORY 1', 'Google OAuth Website  (+ fondasi)', 'info', '4-5 hari', 'tidak ada'));
add(P('**Sebagai** root admin, **saya ingin** mengatur Google OAuth client per tenant dari Extranet, **agar** member setiap tenant login Google di web memakai OAuth client milik tenant tersebut.', { italics: false }));
add(H3('Tasks'));
add(Tbl(['Area', 'Task'], [
  ['BE - Fondasi', 'Migration central `tenant_credentials` & `tenant_credential_audit_logs`; model + cast enkripsi; `CredentialCipher`; `config/credentials.php`; interface `CredentialProvider`; `ProviderRegistry`; `TenantCredentialResolver` (cache + fallback + log)'],
  ['BE - Provider', '`GoogleOAuthProvider` (field web, `validate()`, `test()`, `fromEnv()`)'],
  ['BE - API', '`ExtranetCredentialController` + 8 endpoint (Bagian 6.8) + audit log; route di `api.php` & `tenant.php`'],
  ['BE - Runtime', '`AuthDomain::redirectToGoogle`: `buildProvider` dengan config tenant + redirect URI per domain. `handleGoogleCallback`: resolve tenant dari `state` **sebelum** `->user()`. Penyesuaian kecil: `OAuthController` (google tester) & `OAuthPropertyContextDomain` (`google_sso`)'],
  ['FE', 'Route `/extranet/credentials` & `/extranet/credentials/:tenantId`; menu + breadcrumb + `isActive` di `ExtranetLayout.vue`; store `extranetCredential.js`; halaman list (pola `ExtranetCorporate.vue`); halaman detail (kartu dinamis dari schema); modal audit log'],
  ['Ops', 'Daftarkan redirect URI per domain tenant di GCP; hapus `docs/TenantIsolatedOauth.md`'],
], [18, 82], { size: 17 }));
add(H3('Acceptance Criteria'));
add(AC([
  ['1', 'Root login Extranet', 'Membuka menu Credentials', 'List semua tenant + status per provider tampil **tanpa memilih tenant**'],
  ['2', 'Tenant A belum punya credential', 'Member login Google web di domain A', 'Login berhasil memakai `.env` (perilaku sama seperti sekarang)'],
  ['3', 'Admin menyimpan `google_oauth` tenant A (aktif)', 'Member login Google web di domain A', 'URL consent memakai `client_id` A dan `redirect_uri` `https://{domainA}/api/auth/login/google/callback`; login berhasil'],
  ['4', 'Tenant A dan B punya client berbeda', 'Login di keduanya bergantian', 'Masing-masing memakai client sendiri, tidak tertukar'],
  ['5', 'Secret sudah tersimpan', 'Admin membuka detail / memanggil API', 'Secret tidak pernah tampil (hanya mask 4 karakter terakhir); simpan dengan secret kosong tidak mengubah nilai'],
  ['6', 'Credential A aktif', 'Admin menonaktifkan atau reset', 'Tenant A kembali memakai `.env` dalam <= 5 detik'],
  ['7', 'Aksi apa pun pada credential', 'Create/update/activate/deactivate/delete/test', 'Tercatat di audit log tanpa nilai secret'],
  ['8', 'Credential tersimpan', 'Admin klik Test connection', 'Status Berhasil/Gagal + pesan tampil dan tersimpan'],
]));

// Story 2
add(pageBreak());
add(storyHeader('STORY 2', 'Google OAuth Android', 'ok', '1.5-2 hari', 'Story 1 (fondasi)'));
add(P('**Sebagai** member pengguna APK tenant, **saya ingin** login Google dengan OAuth client milik tenant saya, **agar** login berhasil walaupun tenant memakai GCP project sendiri.'));
add(H3('Tasks'));
add(Tbl(['Area', 'Task'], [
  ['BE - Provider', 'Tambah field `android_client_ids` (array) & `ios_client_id` (opsional) di `GoogleOAuthProvider`'],
  ['BE - Resolver', 'Helper `allowedAudiences($tenantId)` = web + android[] + ios (tanpa nilai kosong); fallback `.env`'],
  ['BE - Runtime', '`GoogleAuthController::validateToken` memakai `allowedAudiences`. `OAuthMemberAuthDomain::processGoogleLogin`: audience dari tenant, bukan `config(\'services.google.client_id\')`'],
  ['FE', 'Field Android/iOS tampil otomatis dari schema; tambah hint "harus sama dengan `GOOGLE_WEB_CLIENT_ID` di `mobile-configs/<tenant>.conf`"'],
  ['Ops', 'Checklist onboarding APK (Lampiran): `.conf` sinkron, SHA-1 keystore terdaftar di Android client pada GCP project yang sama'],
], [18, 82], { size: 17 }));
add(H3('Acceptance Criteria'));
add(AC([
  ['1', 'APK tenant A (`serverClientId` = web client A), credential A aktif', 'Member login Google', '200 + token Sanctum'],
  ['2', 'ID token dengan `aud` milik tenant B', 'Dikirim dengan `X-Tenant-Domain` A', '401 `Invalid token audience`'],
  ['3', 'Tenant tanpa credential', 'Login dari APK', 'Perilaku sama seperti sekarang (cek ke `.env`)'],
  ['4', 'Credential A aktif', 'Login via `POST /api/v2/oauth/member/google`', 'Aturan audience yang sama diterapkan'],
  ['5', 'Admin mengisi iOS client ID', 'Simpan', 'Tersimpan dan ikut daftar audience (tidak diuji E2E)'],
]));

// Story 3
add(pageBreak());
add(storyHeader('STORY 3', 'Firebase Cloud Messaging', 'warn', '2-3 hari', 'Story 1 (fondasi)'));
add(P('**Sebagai** root admin, **saya ingin** mengatur Firebase service account per tenant, **agar** push notification terkirim ke APK tenant yang memakai Firebase project masing-masing.'));
add(H3('Tasks'));
add(Tbl(['Area', 'Task'], [
  ['BE - Provider', '`FcmProvider`: upload JSON service account, validasi struktur, `project_id`/`client_email` turunan, `test()` dengan `validate_only`'],
  ['BE - Runtime', '`FcmMessagingFactory` (cache instance per `tenant + version`, fallback `.env`); `PushNotificationDomain::getFirebaseMessaging` memakai factory dan **menghapus static singleton**'],
  ['BE - Job', 'Pastikan `SendPushNotificationJob` resolve tenant sebelum mengambil messaging; log `credential_source` & `project_id`. `DeviceTokenController::testPushNotification` memakai jalur yang sama'],
  ['FE', 'Kartu FCM: upload `.json`, tampilkan `project_id` & `client_email`, peringatan kecocokan `google-services.json`'],
], [18, 82], { size: 17 }));
add(H3('Acceptance Criteria'));
add(AC([
  ['1', 'Credential FCM tenant A aktif', 'Transaksi member A memicu push', 'Terkirim via project A (log `source=tenant`, `project_id` A); notifikasi diterima di device'],
  ['2', 'Tenant A & B dengan project berbeda', 'Diproses berurutan oleh worker Horizon yang sama', 'Masing-masing memakai project sendiri, tidak tertukar'],
  ['3', 'Tenant tanpa credential FCM', 'Push dipicu', 'Memakai `.env` seperti sekarang'],
  ['4', 'Admin upload JSON tidak valid', 'Simpan', '422 dengan pesan jelas; tidak ada yang tersimpan'],
  ['5', 'Credential A diupdate', 'Push berikutnya dipicu', 'Memakai credential baru **tanpa restart worker**'],
  ['6', 'JSON valid / key sudah dicabut', 'Test connection', 'Berhasil / Gagal dengan pesan'],
]));

// ---------- 10 QA ----------
add(pageBreak());
add(H1('QA test cases per story'));
add(Callout('info', 'Persiapan QA', [
  '- Lingkungan: **staging**, minimal 2 tenant (A = credential custom, B = default `.env`).',
  '- Device Android dengan APK tenant A (dibuild dari `.conf` + `google-services.json` A).',
  '- Akses: akun root Extranet, Postman (untuk kasus negatif), akses baca DB central & log.',
  '- Prioritas: **P1** = blocker rilis, **P2** = wajib sebelum tenant berikutnya, **P3** = nice to have.',
]));
add(H2('Story 1 - Google OAuth Website'));
add(TC([
  ['S1-01', 'Menu tanpa tenant', 'Login root > klik Credentials tanpa memilih tenant', 'List tampil; request tanpa header `X-Tenant-Domain`', 'P1'],
  ['S1-02', 'Status default', 'Lihat tenant yang belum diset', 'Badge Default di Google & FCM', 'P2'],
  ['S1-03', 'Create valid', 'Detail tenant A > isi web client ID & secret > Simpan', 'Badge Custom; audit `created`', 'P1'],
  ['S1-04', 'Validasi form', 'Client ID format salah / secret kosong saat create', 'Error per field; tidak tersimpan', 'P2'],
  ['S1-05', 'Secret ter-mask', 'Buka detail; cek tab Network', 'Hanya `••••xxxx`; tidak ada secret di JSON', 'P1'],
  ['S1-06', 'Edit tanpa secret', 'Ubah client ID saja, secret dikosongkan > Simpan', 'Secret lama tetap; login masih berhasil', 'P1'],
  ['S1-07', 'Login web tenant A', 'Domain A > Login with Google', 'URL consent berisi `client_id` A & redirect domain A; login sukses', 'P1'],
  ['S1-08', 'Login web tenant B', 'Domain B (default) > Login with Google', 'Memakai client `.env`; login sukses', 'P1'],
  ['S1-09', 'Isolasi A/B', 'Login A dan B bergantian di 2 browser', 'Masing-masing memakai client sendiri', 'P1'],
  ['S1-10', 'Nonaktifkan', 'Nonaktifkan A > login di domain A', 'Memakai `.env` dalam <= 5 detik; audit `deactivated`', 'P1'],
  ['S1-11', 'Reset', 'Reset A > konfirmasi', 'Baris terhapus, badge Default, audit `deleted`', 'P2'],
  ['S1-12', 'Test connection', 'Test dengan secret benar, lalu secret salah', 'Berhasil; lalu Gagal `invalid_client`', 'P2'],
  ['S1-13', 'Otorisasi', 'Panggil endpoint tanpa token / token non-root', '401/403', 'P1'],
  ['S1-14', 'Audit bersih', 'Cek `tenant_credential_audit_logs` di DB', 'Hanya nama field, tanpa nilai', 'P1'],
  ['S1-15', 'Redirect URI', 'Tenant dengan 2 domain', '2 redirect URI tampil + tombol salin', 'P3'],
  ['S1-16', 'Regresi', 'Login Google member portal & dashboard backoffice', 'Tetap berfungsi', 'P1'],
]));
add(H2('Story 2 - Google OAuth Android'));
add(TC([
  ['S2-01', 'Login APK tenant A', 'APK A > Login Google', 'Sukses, masuk dashboard member', 'P1'],
  ['S2-02', 'Audience salah', 'Postman: token `aud` tenant B + header domain A', '401 `Invalid token audience`', 'P1'],
  ['S2-03', 'Tenant default', 'APK yang memakai client `.env`', 'Login sukses', 'P1'],
  ['S2-04', 'Tambah Android client', 'Isi `android_client_ids` > Simpan', 'Tersimpan, tampil, audit `updated`', 'P2'],
  ['S2-05', 'OAuth v2', '`POST /api/v2/oauth/member/google` token A, lalu aud lain', 'Sukses; lalu gagal', 'P2'],
  ['S2-06', 'Nonaktif vs APK', 'Nonaktifkan Google A > login APK A', '401 (perilaku benar; peringatan muncul di modal)', 'P2'],
  ['S2-07', 'iOS opsional', 'Simpan dengan iOS client ID kosong lalu terisi', 'Keduanya valid', 'P3'],
  ['S2-08', 'Regresi', 'Login email/OTP & Apple di APK', 'Tidak terpengaruh', 'P1'],
]));
add(H2('Story 3 - Firebase Cloud Messaging'));
add(TC([
  ['S3-01', 'Upload valid', 'Upload service account JSON tenant A', '`project_id` & `client_email` tampil; badge Custom', 'P1'],
  ['S3-02', 'Upload invalid', 'File bukan JSON / `type` salah / `private_key` hilang', '422; tidak tersimpan', 'P2'],
  ['S3-03', 'Test connection', 'Klik Test (valid)', 'Berhasil', 'P2'],
  ['S3-04', 'Push tenant A', 'Transaksi member A (APK A)', 'Notifikasi diterima; log `source=tenant`', 'P1'],
  ['S3-05', 'Push tenant default', 'Transaksi member B', 'Notifikasi via `.env` diterima', 'P1'],
  ['S3-06', 'Worker bergantian', 'Picu push A lalu B lalu A dalam 1 menit', 'Semua diterima; `project_id` di log sesuai', 'P1'],
  ['S3-07', 'Update tanpa restart', 'Ganti JSON A > picu push', 'Memakai credential baru tanpa restart Horizon', 'P1'],
  ['S3-08', 'Project mismatch', 'Isi JSON project lain dari APK A > push', 'Gagal & error tercatat; peringatan UI tampil', 'P2'],
  ['S3-09', 'Token invalid', 'Device token kedaluwarsa', 'Token dinonaktifkan (perilaku lama)', 'P2'],
  ['S3-10', 'Log bersih', '`grep` private key di `laravel.log` & Horizon', 'Tidak ditemukan', 'P1'],
  ['S3-11', 'Regresi', 'Push newsletter & voucher', 'Tetap terkirim', 'P1'],
]));

// ---------- 11 Rollout ----------
add(H1('Rollout, rollback & monitoring'));
add(H2('Langkah rollout'));
add(Numbered([
  'Set `CREDENTIALS_KEY` di staging & production (simpan juga di password manager tim).',
  'Deploy Story 1 (migration additive). Semua tenant **Default**, jadi perilaku identik dengan sebelumnya.',
  'Staging: isi credential tenant pilot, lalu jalankan test case QA.',
  'Production: isi credential **1 tenant pilot**, monitor 24 jam.',
  'Lanjut ke tenant lain. Ulangi untuk Story 2 & 3.',
]));
add(H2('Rollback'));
add(Bullets([
  '**Cepat (detik):** nonaktifkan credential tenant di Extranet, tenant kembali ke `.env`.',
  '**Penuh:** revert deploy. Tabel baru dibiarkan (additive, tidak memengaruhi kode lama).',
]));
add(H2('Monitoring'));
add(Bullets([
  'Log `credential.resolved {tenant, provider, source, version}`: pastikan tenant pilot `source=tenant`.',
  'Laju error login Google & `redirect_uri_mismatch` per tenant (Sentry).',
  'Error FCM per `project_id` (`SenderId mismatch`, `invalid_grant`).',
  'Alert untuk log `critical` dekripsi gagal.',
]));

// ---------- 12 Risks & OQ ----------
add(H1('Risiko & open questions'));
add(Tbl(['Risiko', 'Dampak', 'Mitigasi'], [
  ['Firebase project tidak cocok dengan APK', 'Push tidak sampai', 'Peringatan UI + checklist onboarding + uji push ke device'],
  ['Redirect URI belum didaftarkan di GCP', '`redirect_uri_mismatch`', 'URI siap salin di UI + checklist onboarding'],
  ['`CREDENTIALS_KEY` hilang / berubah', 'Semua credential tak terbaca', 'Fallback `.env` + alert; key di password manager'],
  ['Worker memakai instance lama', 'Credential baru tidak terpakai', 'Key cache & factory memakai `version`'],
  ['Scope creep (fix security)', 'Jadwal mundur', 'Tiket terpisah (Bagian 3)'],
], [32, 24, 44]));
add(H2('Open questions (tidak blocking)'));
add(Tbl(['#', 'Pertanyaan', 'Owner', 'Batas'], [
  ['Q1', 'Siapa yang memegang akses GCP/Firebase console untuk membuat OAuth client & service account per tenant?', 'Lead', 'Sebelum rollout prod S1'],
  ['Q2', 'Perlu notifikasi (email/Slack) saat credential diubah? Default: tidak, cukup audit log.', 'Lead', 'Sebelum S1 selesai'],
  ['Q3', 'Tenant pilot production: jeevawasa (punya Firebase project sendiri)?', 'Lead', 'Sebelum rollout S3'],
], [6, 60, 12, 22]));

// ---------- Appendix ----------
add(H1('Lampiran: checklist onboarding tenant'));
add(P('Dipakai tim (assist) setiap kali menyiapkan credential tenant baru. Target **< 10 menit** jika project GCP/Firebase sudah ada.'));
add(Checks([
  'GCP project tenant: buat **OAuth client Web**, lalu tambahkan **semua redirect URI** dari Extranet.',
  'GCP project yang sama: buat **OAuth client Android** (package name + SHA-1 keystore rilis).',
  'Firebase: tambah app Android, unduh `google-services.json`, simpan ke `mobile-configs/google-services/<tenant>.google-services.json`.',
  'Firebase: buat **service account** (Firebase Admin SDK) dan unduh JSON-nya.',
  'Extranet > Credentials > tenant: isi Google Sign-In & FCM, lalu klik **Test connection** sampai Berhasil.',
  'Update `mobile-configs/configs/<tenant>.conf`: `GOOGLE_WEB_CLIENT_ID` dan `FIREBASE_PROJECT_ID` **sama** dengan Extranet.',
  'Build APK tenant, lalu uji **login Google** dan **push** di device.',
  'Hapus file JSON service account dari laptop setelah diupload.',
]));


k.save(OUT, { creator: 'Adit' }).then((r) => console.log(`wrote ${r.file} (${r.bytes} bytes)`));
