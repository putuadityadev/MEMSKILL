// Example: the 9 diagrams of the Tenant-Isolated Credentials spec.
// Run: node examples/diagrams.example.js <outDir>
const { Sketch, C, INK, sequence } = require('../lib/sketch');
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'img'));
fs.mkdirSync(OUT, { recursive: true });
const out = {};

// ---------- D1: As-Is vs To-Be ----------
{
  const s = new Sketch(1400, 620, 11);
  s.rect(25, 75, 650, 525, { dash: true, sw: 1.3, stroke: '#868e96', r: 20 });
  s.rect(725, 75, 650, 525, { dash: true, sw: 1.3, stroke: '#868e96', r: 20 });
  s.text(350, 42, 'SEKARANG (As-Is)', { size: 28, bold: true, color: '#c92a2a' });
  s.text(1050, 42, 'TARGET (To-Be)', { size: 28, bold: true, color: '#2b8a3e' });

  const env = s.rect(215, 110, 270, 90, { fill: C.yellow, label: ['.env global', '1 Google client + 1 Firebase'] });
  const tx = [55, 250, 445];
  tx.forEach((x, i) => {
    const t = s.rect(x, 300, 180, 90, { fill: C.gray, label: [`Tenant ${'ABC'[i]}`, 'Google: global', 'FCM: global'], size: 16 });
    s.arrow([env.b, t.t]);
  });
  s.rect(55, 445, 570, 120, { fill: C.red, title: false, size: 17, label: ['Masalah:', '- semua tenant dipaksa pakai 1 OAuth client & 1 Firebase', '- APK tenant lain (project Firebase beda) gagal push/login', '- ganti credential = edit .env + deploy ulang'] });

  const ex = s.rect(755, 110, 190, 90, { fill: C.violet, label: ['Extranet', 'menu Credentials'] });
  const db = s.cylinder(1000, 100, 230, 115, { fill: C.blue, label: ['tenant_credentials', 'central DB, terenkripsi'], size: 16 });
  s.arrow([ex.r, [db.x, ex.cy]], { label: 'CRUD', dy: -20 });
  const rs = s.rect(1000, 255, 230, 75, { fill: C.green, label: ['CredentialResolver', 'per tenant + cache'], size: 16 });
  s.arrow([db.b, rs.t]);
  const fb = s.rect(1262, 262, 95, 62, { fill: C.yellow, label: ['.env', 'fallback'], size: 15 });
  s.arrow([fb.l, rs.r], { dash: true });
  const tt = [[750, 'Tenant A', 'Google: milik A', 'FCM: milik A', C.blue], [957, 'Tenant B', 'Google: milik B', 'FCM: milik B', C.blue], [1164, 'Tenant C', 'belum diset', '-> pakai .env', C.yellow]];
  tt.forEach(([x, a, b, c, f]) => {
    const t = s.rect(x, 395, 190, 92, { fill: f, label: [a, b, c], size: 16 });
    s.arrow([rs.b, t.t]);
  });
  s.rect(750, 515, 604, 62, { fill: C.green, title: false, size: 17, label: ['Diatur dari Extranet tanpa deploy.', 'Kosong / nonaktif = otomatis fallback .env (zero downtime)'] });
  out.asis = s.save(`${OUT}/d1-asis-tobe.png`);
}

// ---------- D2: Architecture ----------
{
  const s = new Sketch(1240, 815, 21);
  s.text(620, 30, 'Arsitektur Credential per Tenant', { size: 26, bold: true });
  const admin = s.person(70, 140, 'Root admin');
  const fe = s.rect(150, 90, 230, 95, { fill: C.violet, label: ['Extranet (Vue)', '/extranet/credentials'] });
  s.arrow([admin.r, [fe.x, admin.r[1]]]);
  const api = s.rect(470, 90, 280, 95, { fill: C.violet, label: ['Extranet API', '/api/extranet/credentials', 'central - extranet.auth'], size: 16 });
  s.arrow([fe.r, api.l]);
  s.text(425, 220, ['JSON', '(secret masked)'], { size: 14, color: '#495057' });
  const reg = s.rect(860, 70, 300, 135, { fill: C.orange, label: ['ProviderRegistry', 'google_oauth  |  fcm', '+ provider berikutnya', 'schema / validate / test'], size: 16 });
  s.arrow([api.r, reg.l], { label: 'schema &\nvalidasi', size: 14 });

  const db = s.cylinder(470, 290, 280, 135, { fill: C.blue, label: ['tenant_credentials', '+ audit_logs', 'secrets: AES-256', '(key khusus)'], size: 16 });
  s.arrow([api.b, db.t], { both: true, label: 'simpan / baca' });
  const redis = s.cylinder(900, 305, 210, 105, { fill: C.red, label: ['Redis cache', 'payload terenkripsi'], size: 16 });

  const rs = s.rect(470, 505, 280, 95, { fill: C.green, label: ['TenantCredentialResolver', 'for(tenant, provider)'], size: 17 });
  s.arrow([db.b, rs.t], { both: true });
  s.arrow([rs.r, [905, 552], [1005, 552], [1005, redis.y + redis.h]], { both: true, label: 'cache', seg: 1 });
  const env = s.rect(70, 515, 230, 75, { fill: C.yellow, label: ['.env (fallback)', 'jika kosong / nonaktif'], size: 16 });
  s.arrow([rs.l, env.r], { dash: true });

  const cons = [[95, 'Google Web Login', 'Socialite per tenant', C.blue], [470, 'Google Android Login', 'verify-token (aud)', C.green], [845, 'FCM Push', 'Messaging per tenant', C.orange]];
  s.text(620, 790, 'pemakai runtime (dalam konteks tenant)', { size: 15, color: '#868e96' });
  cons.forEach(([x, a, b, f]) => {
    const r = s.rect(x, 680, 280, 85, { fill: f, label: [a, b], size: 16 });
    s.arrow([r.t, [rs.cx + (r.cx - rs.cx) * 0.25, rs.y + rs.h]]);
  });
  out.arch = s.save(`${OUT}/d2-arsitektur.png`);
}

// ---------- D3: Extranet flow ----------
{
  const s = new Sketch(1420, 840, 31);
  const n1 = s.ellipse(115, 90, 200, 90, { fill: C.green, label: ['Root login', 'Extranet'], size: 17 });
  const n2 = s.rect(255, 50, 200, 80, { fill: C.gray, label: ['Klik menu', 'Credentials'], size: 17 });
  const n3 = s.rect(505, 50, 230, 80, { fill: C.gray, label: ['List tenant +', 'status per provider'], size: 17 });
  const n4 = s.rect(785, 50, 170, 80, { fill: C.gray, label: ['Pilih tenant', '(Kelola)'], size: 17 });
  const n5 = s.rect(1005, 40, 230, 100, { fill: C.blue, label: ['Detail tenant', 'kartu Google Sign-In', '& kartu FCM'], size: 17 });
  s.arrow([n1.r, n2.l]); s.arrow([n2.r, n3.l]); s.arrow([n3.r, n4.l]); s.arrow([n4.r, n5.l]);
  const n6 = s.diamond(1120, 270, 200, 120, { fill: C.yellow, label: 'Aksi?', size: 20 });
  s.arrow([n5.b, n6.t]);
  const n7 = s.rect(700, 225, 240, 90, { fill: C.gray, label: ['Isi / ubah form', 'secret = write-only'], size: 17 });
  s.arrow([n6.l, n7.r], { label: 'Set / Edit' });
  const n8 = s.diamond(470, 270, 180, 120, { fill: C.yellow, label: 'Valid?', size: 19 });
  s.arrow([n7.l, n8.r]);
  s.arrow([[470, 210], [470, 180], [820, 180], [820, 225]], { label: 'tidak: tampilkan error per field', seg: 1, size: 14 });
  const n9 = s.rect(330, 410, 280, 100, { fill: C.blue, label: ['Simpan', 'enkripsi + audit log', '+ hapus cache'], size: 17 });
  s.arrow([n8.b, n9.t], { label: 'ya' });
  const n10 = s.rect(40, 415, 220, 90, { fill: C.gray, label: ['Test connection', '(otomatis/manual)'], size: 17 });
  s.arrow([n9.l, n10.r]);
  const n11 = s.diamond(150, 610, 170, 110, { fill: C.yellow, label: 'Berhasil?', size: 18 });
  s.arrow([n10.b, n11.t]);
  const n12 = s.ellipse(420, 610, 230, 86, { fill: C.green, label: ['Status: Aktif', 'dipakai runtime'], size: 17 });
  s.arrow([n11.r, n12.l], { label: 'ya' });
  const n13 = s.rect(40, 720, 330, 95, { fill: C.red, label: ['Status: Test gagal', 'tersimpan; admin perbaiki', 'atau nonaktifkan'], size: 16 });
  s.arrow([n11.b, [n11.b[0], n13.y]], { label: 'tidak', dx: 30 });

  const n14 = s.rect(1010, 430, 220, 80, { fill: C.gray, label: ['Nonaktifkan / Reset', 'konfirmasi modal'], size: 16 });
  s.arrow([n6.b, n14.t], { label: 'Nonaktif' });
  const n15 = s.rect(990, 580, 260, 90, { fill: C.yellow, label: ['Tenant kembali', 'pakai .env (fallback)'], size: 17 });
  s.arrow([n14.b, n15.t]);
  const n16 = s.rect(1255, 420, 150, 110, { fill: C.violet, label: ['Audit log', 'siapa, kapan,', 'field apa'], size: 16 });
  s.arrow([n6.r, [1330, 270], [1330, n16.y]], { label: 'Riwayat', seg: 0, dy: -16 });
  out.flow = s.save(`${OUT}/d3-flow-extranet.png`);
}

// ---------- D4: Wireframes ----------
{
  const s = new Sketch(1440, 760, 41);
  // Screen 1 list
  s.text(345, 28, 'Layar 1: /extranet/credentials', { size: 22, bold: true });
  s.rect(20, 50, 650, 690, { fill: '#ffffff', fillStyle: 'solid', r: 12 });
  s.rect(20, 50, 130, 690, { fill: C.gray, r: 12, gap: 10 });
  ['Dashboard', 'Corporate', 'System Log', 'API Log'].forEach((m, i) => s.text(36, 95 + i * 42, m, { size: 15, anchor: 'start' }));
  s.rect(28, 255, 114, 36, { fill: C.violet, fillStyle: 'solid', label: 'Credentials', size: 15, r: 8 });
  s.text(170, 82, 'Extranet / Credentials', { size: 15, anchor: 'start', color: '#868e96' });
  s.rect(470, 64, 185, 34, { dash: true, label: 'tanpa tenant selector', size: 13, r: 6, stroke: '#c92a2a', textColor: '#c92a2a' });
  s.text(170, 132, 'Credentials per Tenant', { size: 22, anchor: 'start', bold: true });
  s.rect(170, 155, 300, 38, { label: 'Cari tenant / domain...', size: 15, textColor: '#868e96', r: 8 });
  s.rect(485, 155, 170, 38, { label: 'Status: semua v', size: 15, r: 8 });
  const cols = [170, 300, 410, 520, 600];
  ['Tenant', 'Google', 'FCM', 'Diubah', ''].forEach((h, i) => s.text(cols[i] + 6, 228, h, { size: 15, anchor: 'start', bold: true }));
  s.line([[170, 244], [655, 244]], { sw: 1.4 });
  const badge = (x, y, t, f) => s.rect(x, y - 15, 98, 30, { fill: f, fillStyle: 'solid', label: t, size: 13, r: 14, sw: 1.2 });
  const rows = [['Omni Hotelier', 'Custom', C.green, 'Custom', C.green, '2h lalu'], ['Jeevawasa', 'Custom', C.green, 'Test gagal', C.red, 'kemarin'], ['Hotel C', 'Default', C.yellow, 'Default', C.yellow, '-'], ['Hotel D', 'Default', C.yellow, 'Nonaktif', C.gray, '3 hr']];
  rows.forEach((r, i) => {
    const y = 280 + i * 62;
    s.text(cols[0] + 6, y - 6, r[0], { size: 15, anchor: 'start' });
    s.text(cols[0] + 6, y + 14, 'domain.tld', { size: 12, anchor: 'start', color: '#868e96' });
    badge(cols[1], y, r[1], r[2]); badge(cols[2], y, r[3], r[4]);
    s.text(cols[3] + 6, y + 4, r[5], { size: 13, anchor: 'start', color: '#495057' });
    s.rect(cols[4], y - 16, 58, 32, { label: 'Kelola', size: 13, r: 8, fill: C.blue, fillStyle: 'solid' });
    s.line([[170, y + 31], [655, y + 31]], { sw: 0.8, stroke: '#ced4da' });
  });
  s.text(170, 560, 'Legenda:', { size: 14, anchor: 'start', bold: true });
  badge(250, 560, 'Custom', C.green); badge(355, 560, 'Default', C.yellow); badge(460, 560, 'Test gagal', C.red); badge(565, 560, 'Nonaktif', C.gray);
  s.text(170, 610, ['Default = belum ada credential tenant,', 'runtime pakai .env (tetap jalan).'], { size: 14, anchor: 'start', color: '#495057', valign: 'top' });
  s.text(410, 700, '< 1 2 3 >', { size: 16, color: '#495057' });

  // Screen 2 detail
  const X = 720;
  s.text(X + 350, 28, 'Layar 2: /extranet/credentials/:tenantId', { size: 22, bold: true });
  s.rect(X, 50, 700, 690, { fill: '#ffffff', fillStyle: 'solid', r: 12 });
  s.text(X + 20, 82, '< Credentials / Jeevawasa', { size: 15, anchor: 'start', color: '#868e96' });
  s.text(X + 680, 82, 'Audit log ->', { size: 15, anchor: 'end', color: '#1971c2' });
  // card google
  s.rect(X + 20, 100, 660, 335, { fill: C.blue, gap: 12, fw: 0.8, r: 12 });
  s.rect(X + 30, 110, 640, 315, { fill: '#ffffff', fillStyle: 'solid', stroke: 'none', r: 10 });
  s.text(X + 40, 135, 'Google Sign-In', { size: 20, anchor: 'start', bold: true });
  s.rect(X + 560, 118, 100, 30, { fill: C.green, fillStyle: 'solid', label: 'Aktif', size: 13, r: 14, sw: 1.2 });
  const field = (y, lab, val, hint, w = 600) => {
    s.text(X + 40, y, lab, { size: 14, anchor: 'start', color: '#495057' });
    s.rect(X + 40, y + 8, w, 32, { label: val, size: 14, r: 6, sw: 1.2, textColor: '#343a40' });
    if (hint) s.text(X + 40 + w + 8, y + 28, hint, { size: 12, anchor: 'start', color: '#868e96' });
  };
  field(168, 'Web Client ID *', 'xxxx.apps.googleusercontent.com');
  field(222, 'Web Client Secret *  (kosongkan = tidak berubah)', '************ 4f2a');
  field(276, 'Android Client IDs (opsional, multi)', 'xxxx-android.apps...  +');
  field(330, 'iOS Client ID (opsional - belum diuji fase ini)', '');
  s.text(X + 40, 398, 'Redirect URI (daftarkan di GCP): https://{domain}/api/auth/login/google/callback  [salin]', { size: 12.5, anchor: 'start', color: '#1971c2' });
  // buttons
  s.rect(X + 340, 440 - 2, 100, 0.1, { stroke: 'none' });
  // card fcm
  s.rect(X + 20, 450, 660, 215, { fill: C.orange, gap: 12, fw: 0.8, r: 12 });
  s.rect(X + 30, 460, 640, 195, { fill: '#ffffff', fillStyle: 'solid', stroke: 'none', r: 10 });
  s.text(X + 40, 485, 'Firebase Cloud Messaging', { size: 20, anchor: 'start', bold: true });
  s.rect(X + 560, 468, 100, 30, { fill: C.red, fillStyle: 'solid', label: 'Test gagal', size: 13, r: 14, sw: 1.2 });
  s.text(X + 40, 520, 'Service account JSON *', { size: 14, anchor: 'start', color: '#495057' });
  s.rect(X + 40, 528, 300, 34, { label: 'Upload .json  (ter-set)', size: 14, r: 6, sw: 1.2, dash: true });
  s.text(X + 360, 550, 'project_id: membership-711bd (auto)', { size: 14, anchor: 'start', color: '#2b8a3e' });
  s.text(X + 40, 590, '! harus sama dengan project di google-services.json APK tenant', { size: 13, anchor: 'start', color: '#c92a2a' });
  s.text(X + 40, 615, 'Test terakhir: 21 Okt 14:02 - "invalid_grant" ', { size: 13, anchor: 'start', color: '#868e96' });
  // shared buttons
  const btn = (x, t, f) => s.rect(X + x, 685, 150, 38, { fill: f, fillStyle: 'solid', label: t, size: 15, r: 8 });
  btn(20, 'Test connection', C.gray); btn(185, 'Simpan', C.blue); btn(350, 'Nonaktifkan', C.yellow); btn(515, 'Reset (hapus)', C.red);
  s.text(X + 350, 752, '(implementasi: tombol aksi ada di tiap kartu provider)', { size: 12, color: '#868e96' });
  out.wire = s.save(`${OUT}/d4-wireframe.png`);
}

// ---------- D5: ERD ----------
{
  const s = new Sketch(1320, 660, 51);
  const ent = (x, y, w, title, rows, fill, tag) => {
    const rh = 27, h = 50 + rows.length * rh + 10;
    s.rect(x, y, w, h, { fill: '#ffffff', fillStyle: 'solid', r: 10 });
    s.rect(x, y, w, 46, { fill, fillStyle: 'hachure', r: 10, label: title, size: 19, bold: true });
    if (tag) s.text(x + w - 8, y - 10, tag, { size: 14, anchor: 'end', color: tag === 'BARU' ? '#2b8a3e' : '#868e96', bold: tag === 'BARU' });
    rows.forEach((r, i) => {
      const [k, t, c] = r;
      s.text(x + 14, y + 72 + i * rh, k, { size: 15, anchor: 'start', color: c || INK });
      s.text(x + w - 14, y + 72 + i * rh, t, { size: 13, anchor: 'end', color: '#868e96' });
    });
    return { x, y, w, h, rowY: (i) => y + 66 + i * rh };
  };
  const tenants = ent(40, 60, 290, 'tenants', [['PK id', 'string', '#c92a2a'], ['database_name', 'string']], C.gray, 'existing');
  const domains = ent(40, 260, 290, 'domains', [['PK id', 'uuid', '#c92a2a'], ['FK tenant_id', 'string', '#1971c2'], ['domain', 'unique']], C.gray, 'existing');
  const cred = ent(470, 40, 390, 'tenant_credentials', [
    ['PK id', 'uuid', '#c92a2a'], ['FK tenant_id', 'string', '#1971c2'], ['provider', "google_oauth|fcm"], ['config', 'json (publik)'],
    ['secrets', 'text (encrypted)', '#c92a2a'], ['is_active', 'bool'], ['version', 'int'], ['last_tested_at', 'timestamp'],
    ['last_test_status', 'ok|failed|null'], ['last_test_message', 'string'], ['created_by / updated_by', 'string'], ['timestamps', ''],
  ], C.blue, 'BARU');
  s.text(665, 470, 'UNIQUE (tenant_id, provider)', { size: 15, color: '#1971c2' });
  const audit = ent(950, 40, 340, 'tenant_credential_audit_logs', [
    ['PK id', 'bigint', '#c92a2a'], ['FK tenant_credential_id', 'nullable', '#1971c2'], ['tenant_id', 'string'], ['provider', 'string'],
    ['action', 'enum'], ['changed_fields', 'json (nama saja)'], ['actor_email', 'string'], ['ip_address', 'string'], ['created_at', 'timestamp'],
  ], C.blue, 'BARU');
  s.arrow([[330, 125], [400, 125], [400, cred.rowY(1)], [470, cred.rowY(1)]], { head: false });
  s.text(345, 112, '1', { size: 18 }); s.text(455, cred.rowY(1) - 12, 'N', { size: 18 });
  s.arrow([[185, 174], [185, 260]], { head: false });
  s.text(170, 194, '1', { size: 18 }); s.text(170, 250, 'N', { size: 18 });
  s.arrow([[860, cred.rowY(0)], [950, cred.rowY(0)]], { head: false });
  s.text(875, cred.rowY(0) - 12, '1', { size: 18 }); s.text(935, cred.rowY(0) - 12, 'N', { size: 18 });
  s.rect(40, 470, 330, 160, { fill: C.yellow, title: false, size: 15, label: ['Catatan:', '- semua di DB central (koneksi mysql)', '- 1 baris per tenant x provider', '- config = data non-rahasia', '- secrets = JSON terenkripsi key khusus', '- audit TIDAK menyimpan nilai'] });
  s.rect(950, 380, 340, 150, { fill: C.green, title: false, size: 15, label: ['action:', 'created | updated | activated', 'deactivated | deleted | tested', '', 'changed_fields contoh:', '["web_client_secret"]'] });
  out.erd = s.save(`${OUT}/d5-erd.png`);
}

// ---------- D6: Sequence Google Web ----------
{
  const s = new Sketch(1400, 1000, 61);
  const P = [
    { key: 'u', label: 'Browser member', x: 110, color: C.gray },
    { key: 'api', label: 'API (AuthDomain)', x: 480, color: C.violet },
    { key: 'res', label: 'CredentialResolver', x: 830, color: C.green },
    { key: 'g', label: 'Google', x: 1220, color: C.yellow },
  ];
  const end = sequence(s, P, [
    { from: 'u', to: 'api', text: 'GET /api/auth/google\nX-Tenant-Domain: hotel-a.com', n: 1 },
    { from: 'api', to: 'res', text: 'for(tenant, google_oauth)', n: 2, hl: '#fff3bf' },
    { from: 'res', to: 'api', text: 'client_id, secret (atau .env)', ret: true, n: 3 },
    { from: 'api', self: true, text: 'Socialite::buildProvider(config tenant)\nredirect = https://hotel-a.com/api/auth/login/google/callback', n: 4, hl: '#fff3bf' },
    { from: 'api', to: 'u', text: '{ url } consent Google', ret: true, n: 5 },
    { from: 'u', to: 'g', text: 'login & consent', n: 6 },
    { from: 'g', to: 'u', text: '302 -> redirect_uri ?code&state', ret: true, n: 7 },
    { from: 'u', to: 'api', text: 'GET /api/auth/login/google/callback', n: 8 },
    { from: 'api', self: true, text: 'parse state.domain -> resolve tenant\nSEBELUM tukar code (urutan dibalik)', n: 9, hl: '#ffd8a8' },
    { from: 'api', to: 'res', text: 'for(tenant, google_oauth)', n: 10, hl: '#fff3bf' },
    { from: 'api', to: 'g', text: 'tukar code (client tenant)', n: 11 },
    { from: 'g', to: 'api', text: 'profil user', ret: true, n: 12 },
    { from: 'api', to: 'u', text: '302 -> hotel-a.com/login?token=...', ret: true, n: 13 },
    { note: 'Kuning = berubah di story ini. Oranye = perubahan urutan penting (fix utama).', over: ['u', 'g'], pad: 90, color: C.gray },
  ], { top: 20, bw: 200 });
  s.h = end + 10;
  out.seqWeb = s.save(`${OUT}/d6-seq-google-web.png`);
}

// ---------- D7: Sequence Google Android ----------
{
  const s = new Sketch(1400, 900, 71);
  const P = [
    { key: 'app', label: 'APK tenant', x: 120, color: C.gray },
    { key: 'g', label: 'Google', x: 450, color: C.yellow },
    { key: 'api', label: 'API verify-token', x: 820, color: C.violet },
    { key: 'res', label: 'CredentialResolver', x: 1200, color: C.green },
  ];
  const end = sequence(s, P, [
    { note: 'serverClientId di APK = web_client_id tenant (di-bake saat build dari mobile-configs/<tenant>.conf)', over: ['app', 'g'], pad: 100, color: C.blue },
    { from: 'app', to: 'g', text: 'SocialLogin.login()', n: 1 },
    { from: 'g', to: 'app', text: 'idToken (aud = web client id)', ret: true, n: 2 },
    { from: 'app', to: 'api', text: 'POST /api/auth/google/verify-token\n{ idToken, platform } + X-Tenant-Domain', n: 3 },
    { from: 'api', to: 'res', text: 'for(tenant, google_oauth)', n: 4, hl: '#fff3bf' },
    { from: 'res', to: 'api', text: 'allowedAudiences: web, android[], ios', ret: true, n: 5 },
    { from: 'api', self: true, text: 'cek iss, exp, email_verified\naud IN audiences tenant  (fallback .env)', n: 6, hl: '#fff3bf' },
    { from: 'api', to: 'app', text: '200 token Sanctum  |  401 Invalid token audience', ret: true, n: 7 },
    { note: 'Sama juga untuk OAuth v2: POST /api/v2/oauth/member/google (OAuthMemberAuthDomain)', over: ['api', 'res'], pad: 120, color: C.yellow },
    { note: 'Out of scope: verifikasi signature JWT (tiket security terpisah)', over: ['g', 'api'], pad: 90, color: C.red },
  ], { top: 20, bw: 210 });
  s.h = end + 10;
  out.seqAndroid = s.save(`${OUT}/d7-seq-google-android.png`);
}

// ---------- D8: Sequence FCM ----------
{
  const s = new Sketch(1400, 960, 81);
  const P = [
    { key: 'd', label: 'Domain\n(Transaksi, Voucher..)', x: 130, color: C.gray },
    { key: 'j', label: 'SendPushNotificationJob', x: 420, color: C.violet },
    { key: 'res', label: 'CredentialResolver', x: 705, color: C.green },
    { key: 'f', label: 'FcmMessagingFactory', x: 985, color: C.orange },
    { key: 'fcm', label: 'FCM (HTTP v1)', x: 1265, color: C.yellow },
  ];
  const end = sequence(s, P, [
    { from: 'd', to: 'j', text: 'dispatch (tenant_id ikut)', n: 1 },
    { from: 'j', self: true, text: 'tenancy()->initialize(tenant)', n: 2 },
    { from: 'j', to: 'res', text: 'for(tenant, fcm)', n: 3, hl: '#fff3bf' },
    { from: 'res', to: 'j', text: 'service account (atau .env)', ret: true, n: 4 },
    { from: 'j', to: 'f', text: 'messaging(credential)', n: 5, hl: '#fff3bf' },
    { from: 'f', self: true, text: 'cache instance per\ntenant + version\n(ganti static singleton)', n: 6, hl: '#ffd8a8' },
    { from: 'f', to: 'fcm', text: 'send (project tenant)', n: 7 },
    { from: 'fcm', to: 'j', text: 'OK  |  UNREGISTERED -> nonaktifkan token', ret: true, n: 8 },
    { note: 'device_token harus berasal dari APK dengan google-services.json project yang SAMA dengan service account tenant', over: ['d', 'fcm'], pad: 90, color: C.red },
  ], { top: 20, bw: 230 });
  s.h = end + 10;
  out.seqFcm = s.save(`${OUT}/d8-seq-fcm.png`);
}

// ---------- D9: Epic & timeline ----------
{
  const s = new Sketch(1400, 765, 91);
  const epic = s.rect(450, 20, 500, 100, { fill: C.violet, label: ['EPIC: Tenant-Isolated Credentials', 'Google OAuth & FCM per tenant via Extranet'], size: 19 });
  const st = [
    [30, 'S1 - Google OAuth Website', ['+ FONDASI: tabel, enkripsi,', 'resolver, registry, menu', 'Credentials (list + detail)'], '~4-5 hari', C.blue],
    [510, 'S2 - Google OAuth Android', ['audience per tenant:', 'verify-token + OAuth v2', '+ field Android/iOS'], '~1.5-2 hari', C.green],
    [990, 'S3 - Firebase Cloud Messaging', ['provider fcm (upload JSON)', 'messaging per tenant', '+ test push'], '~2-3 hari', C.orange],
  ];
  const boxes = st.map(([x, t, l, e, f]) => {
    const b = s.rect(x, 190, 380, 190, { fill: f, label: [t, ...l, e], size: 17 });
    s.arrow([epic.b, b.t]);
    return b;
  });
  s.arrow([[boxes[0].x + 380, 330], [boxes[1].x, 330]], { dash: true, label: 'butuh\nfondasi', size: 13 });
  s.arrow([[boxes[0].cx, 380], [boxes[0].cx, 420], [boxes[2].cx, 420], [boxes[2].cx, 380]], { dash: true, label: 'butuh fondasi S1 (S2 & S3 bisa paralel/urut)', seg: 1, size: 13 });

  // timeline
  const x0 = 150, dw = 112, y0 = 530;
  s.text(40, 478, 'Rencana (1 dev, hari kerja)', { size: 18, anchor: 'start', bold: true });
  for (let d = 0; d <= 10; d++) {
    s.line([[x0 + d * dw, y0], [x0 + d * dw, y0 + 175]], { sw: 0.7, stroke: '#ced4da', roughness: 0.3 });
    if (d < 10) s.text(x0 + d * dw + dw / 2, y0 - 12, `H${d + 1}`, { size: 14, color: '#868e96' });
  }
  const bar = (row, d1, d2, t, f) => s.rect(x0 + d1 * dw + 4, y0 + 12 + row * 52, (d2 - d1) * dw - 8, 40, { fill: f, label: t, size: 15, r: 8 });
  [['S1', 0], ['S2', 1], ['S3', 2], ['QA', 3]].forEach(([t, r]) => s.text(100, y0 + 38 + r * 52, t, { size: 16, bold: true }));
  bar(0, 0, 4.5, 'S1 Fondasi + Google Web', C.blue);
  bar(1, 4.5, 6.5, 'S2 Android', C.green);
  bar(2, 6.5, 9, 'S3 FCM', C.orange);
  bar(3, 4, 4.5, 'QA', C.gray); bar(3, 6.5, 7, 'QA', C.gray); bar(3, 9, 10, 'QA + rollout', C.red);
  out.epic = s.save(`${OUT}/d9-epic-timeline.png`);
}

console.log(`${Object.keys(out).length} diagrams -> ${OUT}`);
