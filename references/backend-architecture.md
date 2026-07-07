# Backend Architecture — `membership-api` (Laravel + stancl/tenancy + MySQL)

Semua contoh di sini pakai nama placeholder `Entity`/`entities` — ganti dengan nama nyata sesuai fitur (mengikuti penamaan yang sudah ada di codebase: PascalCase untuk class, snake_case untuk kolom DB, kebab-case untuk sebagian route segment). Jangan menyalin nama entity di sini secara literal — yang penting polanya.

## 1. Multi-tenancy — central vs tenant

Sistem ini pakai `stancl/tenancy`. Ada dua "dunia":

- **Central**: data yang sama untuk semua tenant — `tenants`, `domains`, `tenant_feature_flags`, `api_logs`, dsb. Migration-nya di `database/migrations/` (root, bukan folder `tenant/`).
- **Tenant**: data spesifik per merchant/corporate — `members`, `transactions`, `vouchers`, `branches`, dsb. Migration-nya di `database/migrations/tenant/`. Koneksi database di-switch otomatis oleh middleware tenancy saat request masuk lewat domain tenant.

**Aturan saat bikin fitur baru:**
- Kalau data itu milik satu tenant tertentu (hampir semua fitur membership) → migration masuk ke `database/migrations/tenant/`, model query otomatis kena scope tenant lewat koneksi yang sudah di-switch. Jangan taruh di central kecuali memang lintas tenant (contoh: feature flag, tenant registry, system-wide log).
- Route tenant didaftarkan di `routes/tenant.php` di dalam group middleware yang sudah mencakup `PreventAccessFromCentralDomains` (atau setara) dan grup `api`. Route central/backoffice-only ada di `routes/api.php`.
- **Web vs Native (mobile via Capacitor)**: resolusi tenant di web pakai hostname (subdomain tenant). Di app native, tidak ada hostname yang bisa dipakai, jadi frontend mengirim header `X-Tenant-Domain` secara eksplisit (lihat `helpers/api.js` di frontend). Kalau bikin endpoint baru, ini sudah otomatis ke-handle oleh middleware yang ada — tidak perlu mikirin ulang, tapi kalau menambah middleware baru yang menyentuh resolusi tenant, dua jalur ini (web hostname & native header) harus sama-sama tetap jalan.
- **Job/queue yang butuh tenant context**: lihat bagian Job di bawah — ini sering jadi sumber bug kalau lupa.

## 2. Request lifecycle standar

```
Route (tenant.php / api.php)
  → Middleware (tenancy init, auth:sanctum, abilities:xxx, check.permission:action,module)
  → Controller (tipis, orkestrasi saja)
  → Validator (App\Http\Validators\{Entity}Validator)
  → Domain (App\Domains\{Entity}Domain)
  → Model (Eloquent)
```

### Controller — tipis, cuma orkestrasi

```php
namespace App\Http\Controllers;

use Exception;
use Illuminate\Http\Request;
use App\Exceptions\CustomException;
use App\Domains\EntityDomain;
use App\Http\Validators\EntityValidator;
use App\Http\JsonResponse;

class EntityController extends CommonController
{
    protected EntityValidator $validator;
    protected EntityDomain $domain;

    public function __construct(EntityValidator $validator, EntityDomain $domain)
    {
        $this->validator = $validator;
        $this->domain = $domain;
    }

    public function create(Request $request)
    {
        try {
            $validated = $this->validator->validateCreate($request);
            $data = $this->domain->create($validated);
            return JsonResponse::success('ENTITY.CREATE.SUCCESS', $data);
        } catch (CustomException $cex) {
            return JsonResponse::error($cex->getErrorCodeMessage(), $cex->getMessage());
        } catch (Exception $ex) {
            return JsonResponse::error('ENTITY.CREATE.EXCEPTION.ERROR', $ex);
        }
    }
    // read, readById, updateById, deleteById mengikuti pola yang sama
}
```

Controller **tidak boleh** berisi query Eloquent langsung, logic bisnis, atau `DB::` apapun. Kalau tergoda menulis query di controller, itu tandanya harus masuk ke Domain.

### Validator — validasi + whitelist input, bukan cuma "rules"

`App\Http\Validators\{Entity}Validator` (namespace `App\Http\Validators`, bukan `App\Validators` — perhatikan ini, ada penamaan folder vs namespace yang beda di beberapa file lama, ikuti namespace `App\Http\Validators` untuk kode baru karena itu yang dipakai fitur-fitur terbaru).

```php
namespace App\Http\Validators;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Exceptions\CustomException;

class EntityValidator
{
    public function validateCreate(Request $request)
    {
        $rules = [
            'corporate_id' => 'required|uuid',
            'name' => 'required|string|max:255',
        ];
        $messages = [
            'corporate_id.required' => 'Corporate ID is required.',
            // pesan spesifik per rule, bukan pesan generik Laravel default
        ];
        $validator = Validator::make($request->all(), $rules, $messages);
        if ($validator->fails()) {
            throw new CustomException($validator->errors(), 'ENTITY.CREATE_VALIDATION.ERROR');
        }
        // validasi business rule tambahan (uniqueness lintas tabel, dsb) ada DI SINI,
        // bukan di Domain — supaya error-nya ketahuan sebelum masuk transaction
        return $request->only(['corporate_id', 'name']);
    }
}
```

Kenapa `$request->only([...])` di akhir, bukan `$request->all()`: ini whitelist eksplisit field yang boleh masuk ke Domain — mencegah mass-assignment field yang tidak diinginkan ikut terbawa.

**Kapan pakai FormRequest Laravel biasa (`App\Http\Requests\...`) sebagai gantinya?** Kalau validasinya murni aturan format (required/string/max) tanpa perlu query DB untuk business-rule check, FormRequest juga valid dan lebih idiomatis Laravel. Tapi kalau ada validasi yang butuh cek data lain (uniqueness custom, cross-field business rule), ikuti pola Validator class supaya konsisten dengan fitur-fitur lain yang sejenis — cek dulu apakah entity yang mirip pakai FormRequest atau Validator class, dan ikuti itu supaya tidak menambah variasi pola baru tanpa alasan.

### Domain — tempat business logic sesungguhnya

```php
namespace App\Domains;

use Exception;
use App\Models\Entity;
use App\Interfaces\Domain;
use App\Exceptions\CustomException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use App\Events\ChangeLogs;

class EntityDomain implements Domain
{
    protected Entity $entity;

    public function __construct(Entity $entity)
    {
        $this->entity = $entity;
    }

    public function eventChangeLogs($payload, $type)
    {
        $user = Auth::user();
        $userInfo = ['user_id' => $user->id, 'user_name' => "{$user->first_name} {$user->last_name}"];
        if ($type === 'create') {
            $payload['before'] = array_fill_keys(array_keys($payload['after']), null);
        } elseif ($type === 'delete') {
            $payload['after'] = array_fill_keys(array_keys($payload['before']), null);
        }
        event(new ChangeLogs($payload, 'Entity', $type, $userInfo));
    }

    // Public API — dipanggil controller. Menerjemahkan Exception generik jadi CustomException.
    public function create($data)
    {
        try {
            return $this->createSingleData($data);
        } catch (CustomException $ex) {
            throw $ex;
        } catch (Exception $ex) {
            throw new CustomException($ex->getMessage(), 'ENTITY.CREATE.DOMAIN.EXCEPTION');
        }
    }

    // Protected — logic sesungguhnya, dibungkus transaction untuk operasi tulis.
    protected function createSingleData($input)
    {
        try {
            DB::beginTransaction();
            $entity = Entity::create($input);
            DB::commit();
            $this->eventChangeLogs(['after' => $entity->toArray()], 'create');
            return $entity;
        } catch (Exception $ex) {
            DB::rollBack();
            throw new CustomException($ex->getMessage(), 'ENTITY.CREATE_SINGLE_DATA.MODEL.EXCEPTION');
        }
    }
}
```

Poin penting yang harus diikuti (bukan sekadar gaya):
- Method public (`create`, `read`, `readById`, `updateById`, `deleteById`) itu kontrak yang dipanggil Controller — jangan ganti nama method ini sembarangan karena banyak Domain lain juga dipakai lintas fitur (misal `MemberDomain` dipakai oleh domain lain lewat dependency injection).
- Method public hanya membungkus try/catch untuk translasi exception. Logic sesungguhnya di method `protected`/`private` bernama deskriptif (`createSingleData`, `readAllData`, dst).
- Filter akses berbasis level user (`root`, `corporate`, `branch`, dst) ada di method `read`/`readAllData` — cek `Auth::user()->levels[0]->name` dan scope query sesuai level, jangan andalkan middleware saja untuk data-level filtering kalau levelnya menentukan *subset data* (bukan cuma boleh/tidak akses endpoint).
- `eventChangeLogs()` dipanggil setiap create/update/delete pada data yang perlu diaudit. Kalau entity baru memang butuh audit trail (hampir semua entity administratif iya, data transaksional besar seperti log mentah biasanya tidak), tambahkan pola ini juga.
- **Catatan perbaikan**: saat menulis `throw new CustomException(...)`, pass `$ex->getMessage()` (string), bukan objek `$ex` itu sendiri, sebagai argumen pertama — beberapa Domain lama pass objek exception langsung, itu bukan pola yang perlu ditiru (lihat `tech-debt-notes.md`).

### Response & error code convention

`App\Http\JsonResponse::success($message, $data, $statusCode = 200)` dan `::error($message, $error, $statusCode = 400)`. Error code string-nya konsisten bergaya `ENTITY.ACTION.LAYER.TYPE`, contoh: `PROMOTION_SETTING.CREATE_VALIDATION.ERROR`, `PROMOTION_SETTING.CREATE.DOMAIN.EXCEPTION`. Pakai pola ini untuk error code baru — jangan bikin skema penamaan error code baru.

`CustomException($message, $errorCode, $code = 0)` — `$message` boleh berupa string atau `MessageBag` (hasil `$validator->errors()`), `render()` bawaannya sudah otomatis jadi JSON response kalau exception ini sampai ke Handler tanpa ketangkep di Controller. Tapi tetap tangkap eksplisit di Controller supaya pesan errornya konsisten dengan endpoint lain.

## 3. Otorisasi — tiga lapis yang hidup berdampingan

Jangan kaget kalau nemu tiga mekanisme otorisasi sekaligus — semuanya dipakai, tergantung konteks:

1. **Sanctum abilities** (`abilities:read`, `abilities:update`, dst) — scope token-level, dicek lewat middleware `abilities`/`ability`.
2. **`check.permission:{action},{module}`** (middleware `App\Http\Middleware\CheckUserPermissions`) — RBAC berbasis role+module untuk user level non-root (level `root` dan `member` otomatis lolos, level lain dicek ke tabel `roles`+`modules` sesuai `corporate_id` user). Ada juga penanganan khusus untuk token yang di-scope ke branch atau merchant (partner API token) — kalau bikin endpoint yang bisa diakses lewat token partner, cek dulu `CheckUserPermissions` untuk lihat prefix yang di-block untuk token jenis itu.
3. **Policy** (`App\Policies\{Entity}Policy` + `Gate`) — dipakai untuk resource tertentu yang butuh cek kepemilikan/relasi spesifik, bukan sekadar role.

**Saat bikin endpoint baru**: jangan menebak kombinasi middleware yang tepat — cari endpoint lain untuk entity yang levelnya mirip (misal sama-sama entity di bawah corporate) dan contek kombinasi middleware-nya persis, lalu sesuaikan `module` name-nya.

## 4. Event, Listener, Job, dan Horizon

Efek samping dari sebuah action (kirim email, hitung ulang tier, deduct point, dsb) **tidak** ditulis langsung di Domain method yang sama — dilempar sebagai Event, ditangani Listener. Ini menjaga Domain tetap fokus ke satu tanggung jawab dan gampang di-test.

Pendaftaran ada di `App\Providers\EventServiceProvider::$listen` — tambahkan pasangan baru di sana, jangan register listener secara manual di tempat lain.

```php
// Event — cuma data carrier
class EntityCreated
{
    use Dispatchable, InteractsWithSockets, SerializesModels;
    public $entity;
    public function __construct(Entity $entity) { $this->entity = $entity; }
}

// Listener — side effect, implement ShouldQueue kalau kerjanya berat/butuh I/O eksternal
class DoSomethingOnEntityCreated implements ShouldQueue
{
    public function handle(EntityCreated $event) { /* ... */ }
}
```

**Job vs Listener biasa vs sync**: kalau efeknya cepat & murni data lokal (misal update satu kolom), Listener sync (tanpa `ShouldQueue`) cukup. Kalau melibatkan I/O eksternal (email, push notification, kalkulasi berat lintas banyak baris seperti tiering ulang semua member), pakai Job lewat queue (Horizon).

**WAJIB untuk Job yang jalan di background dan butuh tahu tenant mana** (hampir semua Job di sistem ini, karena datanya tenant-scoped):

```php
class SomeJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesAndRestoresModelIdentifiers;

    protected $tenantId;

    public function __construct($payload, $tenantId = null)
    {
        $this->tenantId = $tenantId;
    }

    // tags() bikin job ini muncul ter-tag per-tenant di dashboard Horizon — penting untuk debugging
    public function tags()
    {
        $tenantId = $this->tenantId ?? tenant('id');
        return $tenantId ? [$tenantId] : [];
    }

    public function handle(SomeDomain $domain)
    {
        if ($this->tenantId) {
            tenancy()->initialize($this->tenantId);
        }
        $domain->doWork(/* ... */);
    }
}
```

Kalau job baru lupa `tenancy()->initialize($this->tenantId)`, dia akan jalan pakai koneksi database tenant terakhir yang aktif di worker tersebut (bisa salah tenant) atau gagal karena tidak ada tenant context sama sekali. Ini bug yang sering kejadian dan sulit ketahuan di local testing karena biasanya cuma ada satu tenant waktu development — selalu tes dengan minimal 2 tenant kalau menyentuh job baru.

## 5. Migration — tenant vs central, dan urutan

- Fitur baru yang datanya per-tenant → migration di `database/migrations/tenant/`.
- Nama file ikuti timestamp Laravel standar (`YYYY_MM_DD_HHMMSS_deskripsi.php`).
- Kalau menambah kolom ke tabel besar (`transactions`, `members`) dan kolomnya akan sering dipakai untuk filter/where, tambahkan index di migration yang sama — jangan migration terpisah "nanti", karena biasanya kelupaan (lihat contoh nyata di codebase: ada migration khusus untuk nambah index setelah baru sadar perlu, `add_performance_indexes_to_members_and_device_tokens_table`).
- Kolom baru sebaiknya `nullable` atau ada `default` kalau tabelnya sudah punya data produksi, supaya migration tidak gagal/lock lama di tabel besar.

## 6. Feature Flags

Kalau fitur baru sifatnya opt-in per tenant/corporate (tidak semua tenant harus langsung dapat fitur ini), jangan hardcode `if (tenant_id == 'xxx')` di kode — pakai mekanisme feature flag yang sudah ada (`TenantFeatureFlagDomain`, `App\Services\FeatureFlag\BaseFeatureFlagService` dan turunannya). Buat class flag service baru mengikuti pola `*FlagService` yang sudah ada kalau fitur ini butuh flag baru.