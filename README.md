# ASICS E-Ticaret Klonu

Nuxt 3, Vue 3 (Composition API), TypeScript (`strict`), Pinia, Express mock API ve Firebase (Auth/Firestore) ile Atomic Design prensiplerine uygun olarak geliştirilmiş e-ticaret web uygulaması.

## Özellikler
- **Atomic Design Mimarisi:** 15 Atom, 12 Molecule, 11 Organism (toplam 38 bileşen) ve 4 Layout.
- **17 Sayfa (Türkçe Rotalar):** Ana vitrin, ürün listeleme/filtreleme, kategori, marka, ürün detay, canlı arama, kampanyalar, favoriler, sepet, ödeme, giriş/kayıt, hesabım (özet, siparişlerim, adreslerim), hakkımızda ve iletişim.
- **Render Stratejisi (SSR / SSG / CSR):** `nuxt.config.ts` üzerinde `routeRules` ile sayfa bazlı yapılandırma.
- **Mock API & State Yönetimi:** Express (port `3001`) üzerinde 100 ürünlük REST API; Pinia Setup Store ve route middleware (`auth`, `guest`, `cart-not-empty`).
- **Güvenlik:** Firebase Auth ve `firestore.rules` erişim kuralları.

## Kurulum ve Çalıştırma
```bash
# Bağımlılıkları yükle
npm install

# 1. Terminal: Express Mock API (port 3001)
npm run api

# 2. Terminal: Nuxt Geliştirme Sunucusu (port 3000)
npm run dev


## ÖĞRENCİ
- **Ad Soyad:** Kevser Demirtaş
- **Öğrenci No:** 190101061

