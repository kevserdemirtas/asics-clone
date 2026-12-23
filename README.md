# ASICS E-Ticaret Klonu

Web Programlama dersi dönem projesi kapsamında geliştirilmiş, **asics.com.tr** referanslı e-ticaret ön yüz klonudur.

## Hedef Site Seçim Gerekçesi
ASICS Türkiye; geniş ürün kataloğu, çoklu filtreleme, kategori/marka hiyerarşisi ve koşu odaklı sade arayüzü ile Atomic Design ve SSR/SSG/CSR ayrımını uygulamak için uygun bir e-ticaret yapısı sunar.

## Teknoloji Yığını
- **Framework:** Nuxt 3, Vue 3 (Composition API, `<script setup lang="ts">`)
- **Dil:** TypeScript (`strict: true`)
- **State Yönetimi:** Pinia (`auth`, `cart`, `favorites`, `catalog`, `ui`)
- **Mock API:** Express (`server-api/`, port `3001`, 100 ürün)
- **Bulut Veritabanı & Auth:** Firebase Authentication & Cloud Firestore (`firestore.rules`)

## Klasör Yapısı
- `app/components/` (`atoms`, `molecules`, `organisms`)
- `app/layouts/` (`default`, `auth`, `checkout`, `account`)
- `app/pages/` (24 Türkçe rotalı sayfa)
- `app/stores/`, `app/composables/`, `app/middleware/`, `app/plugins/`, `app/utils/`
- `server-api/` (Express mock API ve JSON verileri)
- `types/` (Merkezi TypeScript tipleri)

## Sayfa - Render Modu Tablosu
| Mod | Sayfalar | Gerekçe |
|---|---|---|
| **SSR** | `/`, `/urunler`, `/kategori/**`, `/marka/**`, `/urun/**`, `/arama`, `/kampanyalar` | SEO ve dinamik içerik |
| **SSG (Prerender)** | `/hakkimizda`, `/iletisim`, `/sss`, `/gizlilik-politikasi`, `/iade-kosullari`, `/kullanim-kosullari` | Nadiren değişen kurumsal/bilgi sayfaları |
| **CSR (`ssr: false`)** | `/favoriler`, `/sepet`, `/odeme`, `/siparis-onayi`, `/giris`, `/kayit`, `/sifre-sifirla`, `/hesabim/**` | Kullanıcıya özel ve oturum gerektiren ekranlar |

## Kurulum ve Çalıştırma
```bash
npm install

# 1. Terminal (Express Mock API - port 3001)
npm run api

# 2. Terminal (Nuxt Dev - port 3000)
npm run dev
```

## Build ve Static Generate
```bash
npm run build
npx nuxt generate
```

## Notlar ve Kapsam Dışı Kısımlar
- Ödeme, kargo ve stok güncelleme süreçleri eğitim projesi kapsamında simüle edilmektedir.
- Firebase bağlantısı için `.env.example` dosyasındaki ortam değişkenlerinin yerel `.env` dosyasında tanımlanması gerekir.

## Hazırlayan
- **Ad Soyad:** Kevser Demirtaş
- **Öğrenci No:** 190101061