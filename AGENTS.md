# AGENTS.md — ASICS Clone Proje Kuralları ve Mimari Standartlar

Bu dosya, bu depoda çalışan tüm geliştiriciler ve yapay zeka ajanları için bağlayıcı mimari, kodlama ve veri katmanı kurallarını tanımlar.

---

## 1. Proje Yapısı ve Teknoloji Yığını

- **Frontend:** Nuxt 3 (`app/` dizin yapısı), Vue 3, TypeScript (`strict: true`), Pinia (`@pinia/nuxt`)
- **Backend / Katalog API:** Express 5 (`server-api/`, port `3001`) — **`json-server` kesinlikle yasaktır.**
- **Bulut / Auth / Veritabanı:** Firebase (`firebase` SDK — Auth & Firestore)
- **Paylaşılan Tipler:** `types/` (proje kökünde; `~~/types` alias'ı ile içe aktarılır)

```text
asics-clone/
├── AGENTS.md
├── nuxt.config.ts
├── tsconfig.json
├── types/                  # 12 temel TypeScript arayüzü + index.ts barrel export
├── app/
│   ├── app.vue
│   ├── assets/             # Global CSS, değişkenler, fontlar
│   ├── components/
│   │   ├── atoms/          # En küçük, bağımsız UI parçaları
│   │   ├── molecules/      # Atomlardan oluşan bileşik parçalar
│   │   └── organisms/      # Sayfa bölümleri, store/composable kullanan yapılar
│   ├── composables/        # Tekrar kullanılabilir Vue composable'ları (useApi, useFilters vb.)
│   ├── layouts/
│   ├── pages/
│   ├── plugins/            # Firebase client plugin vb.
│   └── stores/             # Pinia setup store'ları
└── server-api/
    ├── index.js            # Express sunucusu (port 3001)
    ├── routes/             # Modüler route tanımları (opsiyonel büyüme)
    ├── utils/              # Filtreleme, sıralama, sayfalama, yanıt yardımcıları
    └── data/               # JSON katalog verileri (100 ürün, 10 kategori, 8 marka, kampanya, banner, yorum)
```

> **Path Alias Kuralı:** `~/` ve `@/` `app/` klasörünü, `~~/` ve `@@/` proje kökünü işaret eder. Kök dizindeki tipler her zaman `import type { Product } from '~~/types'` şeklinde içe aktarılmalıdır.

---

## 2. Nuxt 3 Kuralları

- SSR uyumluluğunu koru: `window`, `document`, `localStorage` gibi tarayıcı API'lerini yalnızca `import.meta.client` kontrolü veya `onMounted` içinde kullan.
- Veri çekme işlemlerinde `useFetch` / `useAsyncData` veya merkezi `useApi` composable'ını kullan; bileşen içine dağınık ham `fetch` URL'leri yazma.
- API base URL (`http://localhost:3001`) ve Firebase yapılandırmasını `nuxt.config.ts` içindeki `runtimeConfig.public` üzerinden oku; ortam değişkenleri (`.env`) dışında sabit anahtar tutma.
- Nuxt auto-import özelliklerinden faydalan, ancak tip import'larını her zaman açıkça `import type` ile yaz.
- Sayfa bazlı SEO meta etiketlerini `useSeoMeta` veya `useHead` ile tanımla.
- `app/components/` altında Atomic Design klasör yapısında dosya adlandırması çakışmasın; Nuxt otomatik bileşen adlandırmasını temiz tut (`BaseButton.vue`, `ProductCard.vue`, `ProductGrid.vue` gibi).

---

## 3. Vue 3 Kuralları

- **Yalnızca `<script setup lang="ts">`** kullan. Options API (`export default { data(), methods: {} }`) kesinlikle yasaktır.
- `props`, `emits` ve `v-model` tanımlarını tip tabanlı yap:
  ```ts
  const props = defineProps<{
    product: Product
    compact?: boolean
  }>()

  const emit = defineEmits<{
    (e: 'add-to-cart', product: Product, size: string): void
    (e: 'toggle-favorite', productId: string): void
  }>()
  ```
- Reaktif veriyi korumak için `props` üzerinde doğrudan destructuring yapma; gerekiyorsa `toRefs` veya `computed` kullan.
- Türetilmiş tüm değerlerde `computed`, yan etkilerde `watch` / `watchEffect` tercih et.
- `v-for` döngülerinde her zaman benzersiz ve kararlı `:key` (ör. `product.id`) kullan; `v-if` ile aynı elemanda `v-for` kullanma.
- Şablon içinde karmaşık iş mantığı yazma; hesaplamaları `<script setup>` içinde `computed` veya yardımcı fonksiyonlara taşı.
- Erişilebilirlik: semantik HTML etiketleri (`button`, `nav`, `main`, `section`, `header`, `footer`), anlamlı `alt` metinleri, `aria-label` ve klavye odağı desteği ekle.

---

## 4. TypeScript Kuralları

- **`strict: true`**, `noUncheckedIndexedAccess: true` ve `verbatimModuleSyntax: true` kurallarına tam uyum zorunludur.
- **`any` kullanımı kesinlikle yasaktır** (`as any`, `: any`, `Array<any>`, `Record<string, any>` dahil).
- Bilinmeyen dış veriler için `unknown` kullan ve type guard / doğrulama fonksiyonu ile tip daraltma yap.
- Tip-only import'larda `import type { ... }` sözdizimini kullan.
- Dizi/indeks erişimlerinde `undefined` ihtimalini kontrol et (`const first = items[0]; if (!first) return`).
- Tüm temel domain modelleri `types/` altında tanımlanır ve `types/index.ts` üzerinden dışa aktarılır:
  `Product`, `Category`, `Brand`, `CartItem`, `Order`, `User`, `Address`, `Review`, `Campaign`, `Banner`, `FilterParams`, `ApiResponse`.
- Generic yanıt zarfını (`ApiResponse<T>`) hem Express API hem Nuxt veri katmanı sözleşmesi olarak kullan.

---

## 5. Pinia Kuralları

- Yalnızca **Setup Store** sözdizimini kullan:
  ```ts
  export const useCartStore = defineStore('cart', () => {
    const items = ref<CartItem[]>([])
    const totalCount = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
    function addItem(item: CartItem): void { /* ... */ }
    return { items, totalCount, addItem }
  })
  ```
- Store'lardan state ve getter okurken reaktiviteyi kaybetmemek için `storeToRefs(store)` kullan; action'ları doğrudan store üzerinden destructure edebilirsin.
- Store state'ini bileşen içinden doğrudan mutate etme; tüm güncellemeleri store action'ları üzerinden yap.
- Sorumlulukları ayır: `cart`, `auth`, `products`, `wishlist`, `filters` gibi tek sorumluluklu store'lar oluştur.
- Misafir sepeti gibi client-side kalıcılık işlemlerinde `import.meta.client` kontrolü yap; kullanıcı giriş yaptığında sepeti Firestore ile senkronize et.

---

## 6. Atomic Design Kuralları (`atoms -> molecules -> organisms`)

Bileşen bağımlılık yönü **tek yönlü ve katıdır:** `atoms` → `molecules` → `organisms` → `pages`.

### Atoms (`app/components/atoms/`)
- En küçük, bölünemez UI yapı taşlarıdır (`BaseButton.vue`, `BaseInput.vue`, `BaseBadge.vue`, `BaseIcon.vue`, `PriceTag.vue`, `RatingStars.vue`, `SkeletonBox.vue`).
- **Kurallar:** Pinia store çağıramaz, API isteği atamaz, sayfa/domain iş mantığı barındıramaz. Yalnızca `props` alır ve `emit` yayar.

### Molecules (`app/components/molecules/`)
- İki veya daha fazla atomun anlamlı birleşimidir (`SearchBar.vue`, `ProductCard.vue`, `ColorSwatchGroup.vue`, `SizeSelector.vue`, `QuantityStepper.vue`, `FilterChip.vue`, `PaginationControl.vue`).
- **Kurallar:** Yalnızca `atoms` kullanabilir. Store ve API çağrısından uzak durmalı, olayları yukarı (`emit`) iletmelidir.

### Organisms (`app/components/organisms/`)
- Bağımsız, eksiksiz arayüz bölümleridir (`AppHeader.vue`, `AppFooter.vue`, `HeroCarousel.vue`, `ProductGrid.vue`, `FilterSidebar.vue`, `CartDrawer.vue`, `ProductDetailSection.vue`, `ReviewSection.vue`).
- **Kurallar:** `atoms`, `molecules` ve gerektiğinde Pinia store / composable kullanabilir. Bir organism başka bir sayfanın layout sorumluluğunu üstlenmemelidir.

### Yasaklar
- Alt katman üst katmanı import edemez (`atom` içinde `molecule` veya `organism` yasak; `molecule` içinde `organism` yasak).
- Döngüsel bileşen bağımlılığı yasaktır.

---

## 7. Express API Kuralları (`server-api/`)

- **`json-server` kesinlikle yasaktır.** Katalog ve ürün API'si yalnızca `server-api/` altında çalışan özel Express sunucusu ile sunulur.
- Varsayılan port: **`3001`** (`process.env.PORT || 3001`).
- CORS middleware aktif olmalı ve Nuxt geliştirme sunucusundan (`http://localhost:3000`) gelen isteklere izin vermelidir.
- Proje kök `package.json` dosyasında `"type": "module"` tanımlı olduğundan `server-api/` dosyaları ES Modules (`import` / `export`) sözdizimini kullanır.
- Tüm yanıtlar tutarlı `ApiResponse<T>` zarfıyla dönmelidir:
  ```json
  {
    "success": true,
    "data": {},
    "message": "İşlem başarılı",
    "meta": { "page": 1, "limit": 12, "total": 100, "totalPages": 9 },
    "timestamp": "2026-12-22T14:00:00.000Z"
  }
  ```
- Hatalar merkezi hata yakalayıcı middleware ile uygun HTTP durum kodlarıyla (`400`, `404`, `500`) ve `success: false` zarfıyla dönmelidir.
- Express 5 kurallarına dikkat et: `req.query` salt okunurdur (mutate etme), catch-all rotalar için parametresiz `app.use((req, res) => ...)` kullan (`app.get('*', ...)` kullanma).
- Katalog verileri `server-api/data/` altında JSON dosyaları olarak saklanır (100 ürün, 10 kategori, 8 marka, kampanyalar, bannerlar, yorumlar).
- Query parametrelerini (`page`, `limit`, `minPrice`, `maxPrice`, `sort`, `q` vb.) güvenli şekilde ayrıştır ve sınırla (`limit` üst sınırı örn. `100`).
- **Endpoint listesi (12 GET):**
  1. `GET /api/health` — Sunucu ve veri sağlığı
  2. `GET /api/products` — Filtre, sıralama ve sayfalama destekli ürün listesi
  3. `GET /api/products/featured` — Öne çıkan / en çok satan ürünler
  4. `GET /api/products/:idOrSlug` — ID veya slug ile ürün detayı
  5. `GET /api/products/:id/reviews` — Ürüne ait yorumlar
  6. `GET /api/products/:id/recommendations` — Benzer/önerilen ürünler
  7. `GET /api/categories` — Tüm kategoriler (ürün sayıları dahil)
  8. `GET /api/categories/:slug` — Kategori detayı
  9. `GET /api/brands` — Tüm markalar (ürün sayıları dahil)
  10. `GET /api/campaigns` — Aktif kampanyalar (`?active=true` destekli)
  11. `GET /api/banners` — Pozisyona göre filtrelenebilir bannerlar (`?position=hero`)
  12. `GET /api/search` — Ürün, kategori ve marka genelinde canlı arama (`?q=...`)

---

## 8. Firebase Kuralları

- Firebase **yalnızca kimlik doğrulama ve kullanıcıya özel kalıcı veriler** için kullanılır:
  - **Firebase Auth:** Kayıt, giriş, çıkış, şifre sıfırlama, oturum durumu takibi.
  - **Cloud Firestore:** `users/{uid}`, `users/{uid}/addresses`, `users/{uid}/cart`, `orders`, `reviews` koleksiyonları.
  - Ürün kataloğu, kategori, marka, kampanya ve banner verileri Express (`server-api/`) üzerinden okunur.
- Firebase SDK'yı `app/plugins/firebase.client.ts` içinde tekil (singleton — `getApps().length` kontrolü ile) başlat.
- Tüm Firebase yapılandırma değerlerini `.env` ve `runtimeConfig.public.firebase` üzerinden oku; API anahtarları, service account JSON veya özel anahtarları **asla** repoya commit etme.
- Firestore Security Rules prensibi: Kullanıcı yalnızca kendi `users/{uid}` belgesini, adreslerini, sepetini ve kendi siparişlerini okuyup yazabilir.
- Firestore belgelerini okurken/yazarken `types/` altındaki arayüzleri (`User`, `Address`, `Order`, `Review`, `CartItem`) kullan ve `converter` veya tip doğrulama yardımcılarını tercih et.
- Firestore hatalarını (`FirebaseError`) kullanıcı dostu Türkçe mesajlara çevir; ham hata stack'ini arayüze yansıtma.
