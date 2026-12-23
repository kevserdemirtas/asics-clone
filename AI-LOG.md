# AI Kullanım Günlüğü (AI-LOG)

Bu dosya, ASICS E-Ticaret Klonu (Nuxt 3 + TypeScript + Express + Firebase) geliştirme sürecinde yapay zekâ araçlarının nasıl kullanıldığını şeffaf biçimde belgeler.

## Kullanılan Araçlar
- **Antigravity IDE (Gemini):** Proje mimarisinin planlanması, Atomic Design bileşenlerinin (15 atom, 12 molecule, 11 organism), Pinia store'ların, composable'ların, Express API'nin ve ilk 12 sayfanın oluşturulması.
- **Gemini (Web):** Mimari yönlendirme, kota aşımı sonrası kalan 5 sayfanın (`hesabim/*`, `hakkimizda.vue`, `iletisim.vue`) kodlanması, derleme (`npm run build`) hatalarının giderilmesi ve dokümantasyon hazırlığı.

## Süreç Özeti
1. **Altyapı ve API:** Nuxt 3, `strict` TypeScript (`any` olmadan), Pinia Setup Store, Express mock API (`server-api/`, port 3001) ve Firebase Auth/Firestore (`firestore.rules`) kurulumu.
2. **Atomic Design Bileşenleri:** Atom ve molecule katmanlarında Pinia/API bağımlılığı olmadan 15 atom, 12 molecule; ardından 4 layout ve 11 organism bileşeni geliştirildi.
3. **Sayfalar ve Render Stratejisi:** Toplam 17 Türkçe rotalı sayfa oluşturuldu; `nuxt.config.ts` içinde `routeRules` ile SSR, SSG/prerender ve CSR ayrımı yapıldı.
4. **Hata Giderme ve Doğrulama:** `vite:vue` boş/kaydedilmemiş SFC hataları giderildi ve üretim derlemesi (`npm run build`) sıfır hatayla doğrulandı.