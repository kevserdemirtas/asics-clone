# AI Kullanım Günlüğü (AI-LOG)

Bu dosya, ASICS E-Ticaret Klonu (Nuxt 3 + Vue 3 + TypeScript + Express + Firebase) geliştirme sürecinde yapay zekâ araçlarının nasıl kullanıldığını belgeler.

## Kullanılan Araçlar
- **Antigravity IDE (Gemini):** Proje mimarisi, Atomic Design bileşenleri, Pinia store'ları, Express API ve ilk 12 sayfanın oluşturulması.
- **Gemini (Web):** Kalan sayfaların kodlanması, `nuxt build` / `nuxt generate` hatalarının giderilmesi ve dokümantasyon.

## Kayıtlar (10 Anlamlı Adım)
1. **Mimari ve `AGENTS.md` Planı:** Nuxt 3, `strict` TypeScript ve Atomic Design kuralları tanımlandı. *Değerlendirme:* Katman bağımlılık yönü (atom → molecule → organism) netleşti.
2. **Express Mock API Kurulumu (`server-api/`):** 100 ürün, 10 kategori, 8 marka, 6 kampanya, 8 banner ve 152 yorum verisi oluşturuldu. *Düzeltme:* Filtreleme ve sayfalama parametreleri doğrulandı.
3. **Atom ve Molecule Bileşenleri:** 15 atom ve 12 molecule bileşeni Pinia/API bağımlılığı olmadan yazıldı. *Değerlendirme:* Yeniden kullanılabilirlik sağlandı.
4. **Organism ve Layout Katmanı:** 11 organism ve 4 layout (`default`, `auth`, `checkout`, `account`) geliştirildi. *Değerlendirme:* Responsive kırılımlar kontrol edildi.
5. **Pinia Store ve Composable'lar:** `auth`, `cart`, `favorites`, `catalog`, `ui` store'ları ve middleware'ler (`auth`, `guest`, `cart-not-empty`) oluşturuldu.
6. **İlk 12 Alışveriş Sayfası:** Ana sayfa, ürün listeleme, kategori, marka, ürün detay, arama, kampanyalar, favoriler, sepet, ödeme, giriş ve kayıt sayfaları kodlandı.
7. **Hesap ve Kurumsal Sayfalar:** `hesabim/*`, `hakkimizda.vue` ve `iletisim.vue` eklendi. *Düzeltme:* İlk `npm run build` sırasındaki boş SFC hatası giderildi.
8. **Eksik SSG ve Sistem Sayfaları:** `sss.vue`, `gizlilik-politikasi.vue`, `iade-kosullari.vue`, `kullanim-kosullari.vue` ve `app/error.vue` (404/genel hata) eklendi.
9. **Kullanıcı Akışı Sayfaları:** `sifre-sifirla.vue`, `siparis-onayi.vue` ve `hesabim/yorumlarim.vue` eklendi. *Düzeltme:* `yorumlarim.vue` doğru klasör olan `app/pages/hesabim/` altına taşındı.
10. **`routeRules` ve `nuxt generate` Doğrulaması:** SSR/SSG/CSR dağılımı `nuxt.config.ts` içine işlendi. *Düzeltme:* Ana sayfanın (`/`) prerender sırasında verdiği `[500] Server Error` hatası `nitro.prerender.crawlLinks: false` ve `routes` tanımıyla çözüldü; 14 rota hatasız üretildi.