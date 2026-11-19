# Frontend Architecture — `membership-vue` (Vue 3 + Vuex, juga jadi app mobile lewat Capacitor)

## 1. Data flow standar

```
View (.vue di src/views/)
  → dispatch action ke Vuex module (namespaced, di src/store/)
  → action panggil helpers/api.js (axios wrapper)
  → commit mutation untuk update state
  → component baca state via computed / mapState / mapGetters
```

Jangan pernah panggil `axios` langsung dari component atau bikin `fetch()` manual — selalu lewat `helpers/api.js`. Wrapper ini yang otomatis handle: base URL (beda untuk native app via Capacitor vs web), token auth dari storage yang sesuai (localStorage di web, storage native di app), dan header `X-Tenant-Domain` untuk resolusi tenant di context yang tidak punya hostname (native app / extranet admin yang pilih tenant manual). Kalau bikin request manual di luar wrapper ini, semua itu harus di-reimplement manual dan gampang salah/inkonsisten.

## 2. Vuex module — pola CRUD standar

```js
import api from "@/helpers/api";

const API_READ = `/api/entities/`;
const API_CREATE = API_READ;
const API_UPDATE = API_READ;
const API_DELETE = API_READ;

export default {
    namespaced: true,
    state: {
        status: '',
        entities: [],
        errMessage: '',
        meta: { limit: 10, page: 1, total: 1 },
        filter: {},
        search: {},
    },
    mutations: {
        request(state) { state.status = 'loading'; },
        success(state) { state.status = 'success'; },
        error(state, { message }) { state.status = 'error'; state.errMessage = message; },
        read(state, { entities }) { state.entities = [...entities]; },
        switch_page(state, { meta }) { state.meta = { ...meta }; },
        add_filter(state, { filter }) { state.filter = { ...filter }; },
        set_search(state, { search }) { state.search = { ...search }; },
    },
    actions: {
        read({ commit, state }) {
            commit('request');
            const { meta, filter, search } = state;
            return new Promise((resolve, reject) => {
                api.request('get', API_READ, { meta, filter, search })
                    .then((result) => {
                        commit('read', { entities: result.data.data });
                        commit('switch_page', { meta: { ...result.data.meta } });
                        commit('success');
                        return resolve(result);
                    })
                    .catch((err) => {
                        commit('error', { message: err });
                        return reject(err);
                    });
            });
        },
        // create/update/delete mengikuti pola sama: request → api.request → commit sukses/error → resolve/reject Promise
    },
};
```

Poin penting:
- Setiap action **harus** return `Promise` supaya component pemanggil bisa `await`/`.then()` dan tahu kapan selesai (misal untuk nutup modal setelah submit sukses).
- Mutation `request`/`success`/`error` dipakai konsisten untuk state loading — komponen bisa bind `v-if="status === 'loading'"` untuk spinner tanpa state loading terpisah per-module.
- `meta` (pagination), `filter`, `search` sebagai state module itu pola standar untuk list yang bisa di-paginate/filter — pakai struktur ini kalau fitur baru adalah listing data, jangan bikin struktur pagination baru.
- Daftarkan module baru di `src/store/index.js` dengan `import` + masukkan ke `modules` object di `createStore()`.

## 3. Reuse komponen `OmnihControl` dulu sebelum bikin baru

Folder `src/components/OmnihControl/` adalah design-system internal (prefix `O`): `OButton`, `OCard`, `OModal`, `OTable`, `OSelect`, `OInputText`, `OPagination`, `OSearch`, `OConfirmationDialog`, `OToast`, dsb. Sebelum menulis `<button>`, `<table>`, modal custom, atau input custom — cek dulu apakah sudah ada `O*` component yang cocok. Kalau ada tapi propsnya kurang, **tambah prop baru ke component itu** (backward compatible, kasih default value), jangan bikin component duplikat dengan nama beda.

Kalau memang perlu component baru (kasusnya belum ada padanan), ikuti konvensi yang sudah ada:
- Nama diawali `O` kalau ini reusable design-system element, tanpa prefix kalau ini spesifik satu fitur/domain (ikuti pola folder `member/`, `voucher/`, `product/` untuk component yang spesifik ke satu area).
- Props pakai konvensi yang sama seperti component sejenis (`variant`, `size`, `block`, `disabled`, dst untuk elemen berbasis tombol/input).
- Style pakai `<style scoped>` dan CSS variable untuk warna brand (lihat bagian Theming di bawah), bukan warna hardcode.

## 4. Theming — CSS variable, jangan hardcode warna brand

Warna brand di-inject secara dinamis ke `:root` lewat `useTheme.js` (dibaca dari data `ThemeCorporate` per tenant lewat menu Theme). Variable yang tersedia:

- `--primary-color`, `--primary-bg`, `--primary-icon`, `--primary-border`, `--primary-gradient` — turunan dari warna primary button tenant.
- `--secondary-color` — tint lembut dari primary color, dihitung otomatis (`hexToSoftTint`).
- `--top`, `--sidebar`, `--bottom`, `--text-navbar` — warna navbar/layout dari setting tenant.
- Design token statis (bukan per-tenant, di `src/assets/styles/member/variables.css`): `--member-spacing-{xs,sm,md,lg,xl}`, `--member-font-size-{sm,base,lg,xl}`, `--member-border-radius-{sm,md,lg}`, `--member-shadow-{sm,md,lg}`, `--member-z-{navbar,modal,tooltip}`.

**Aturan warna:**
- Warna brand/tema (tombol utama, aksen, background utama) → **wajib** `var(--nama-variable, #fallback-hex)`. Fallback hex diisi biar tetap ada tampilan default kalau theme belum di-load, tapi variable-nya yang dipakai untuk render sesungguhnya.
- Warna semantik (`success` hijau, `warning` kuning, `danger`/`error` merah, `info` biru) → **boleh** hardcode karena maknanya universal, tidak tergantung branding tenant (lihat `.btn-info` di `OButton.vue` sebagai contoh — hardcode biru, bukan pakai variable).
- Kalau butuh variable baru yang belum ada (misal warna untuk elemen baru), tambahkan turunannya di `useTheme.js` (`applyTheme` + `applyDefaultTheme`, dua-duanya harus di-update bareng supaya ada fallback saat theme gagal load) — jangan bikin warna hardcode baru untuk elemen yang seharusnya ikut branding tenant.

## 5. Prinsip UI/UX

- **Minimalis, bukan flat membosankan** — hindari gradient berlebihan, shadow menumpuk, atau dekorasi yang tidak fungsional. Shadow/spacing pakai token yang sudah ada (`--member-shadow-*`, `--member-spacing-*`), jangan angka acak baru tiap component.
- **Konsisten dengan pola yang sudah ada** — kalau fitur mirip list-and-detail (misal seperti Voucher, Member), ikuti struktur halaman yang sama (list dengan `OTable` + `OPagination` + `OSearch`, detail lewat `OModal` atau halaman terpisah — cek pola mana yang dipakai untuk entity sejenis).
- **Mobile-aware** — app ini juga jalan sebagai native app lewat Capacitor (lihat folder `src/mobile/`). Komponen baru harus tetap nyaman disentuh di layar kecil (target tap area cukup besar, tidak bergantung hover-only interaction untuk aksi penting).
- **Loading & error state jelas** — pakai `status` dari Vuex module (`loading`/`success`/`error`) untuk kasih feedback visual (skeleton loader `SkeletonLoader.vue` sudah ada, atau spinner), jangan biarkan UI diam tanpa indikasi saat request jalan.
- **Jangan bikin user mikir** — form panjang dipecah per step kalau memang kompleks (ikuti pola wizard seperti `ConnectionSetupWizard.vue`), validasi error ditampilkan dekat field yang salah, bukan cuma toast generic di pojok.

## 6. Router & layout split

Ada dua "dunia" tampilan besar: portal **member** (`layouts/member/`, `views/member/`) dan portal **admin/extranet** (`layouts/dashboards/`, `views/extranet/` + view-view admin lain di root `views/`). Pastikan fitur baru masuk ke layout yang benar sesuai siapa penggunanya (member biasa vs admin/corporate/branch staff), jangan campur komponen dari dua portal ini kecuali memang dirancang shared (seperti `OmnihControl`).