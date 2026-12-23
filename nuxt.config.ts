// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001',
      firebase: {
        apiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
        authDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
        projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
        storageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || '',
        measurementId: process.env.NUXT_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
      },
    },
  },
  routeRules: {
    // SSR — dinamik katalog ve vitrin sayfaları
    '/': { ssr: true },
    '/urunler': { ssr: true },
    '/kategori/**': { ssr: true },
    '/marka/**': { ssr: true },
    '/urun/**': { ssr: true },
    '/arama': { ssr: true },
    '/kampanyalar': { ssr: true },

    // SSG / Prerender — statik kurumsal sayfalar
    '/hakkimizda': { prerender: true },
    '/iletisim': { prerender: true },
    '/sss': { prerender: true },
    '/gizlilik-politikasi': { prerender: true },
    '/iade-kosullari': { prerender: true },
    '/kullanim-kosullari': { prerender: true },

    // CSR — kullanıcıya ve oturuma özel sayfalar
    '/favoriler': { ssr: false },
    '/sepet': { ssr: false },
    '/odeme': { ssr: false },
    '/giris': { ssr: false },
    '/kayit': { ssr: false },
    '/hesabim': { ssr: false },
    '/hesabim/**': { ssr: false },
    '/sifre-sifirla': { ssr: false },
    '/siparis-onayi': { ssr: false },
  },
  nitro: {
    prerender: {
      crawlLinks: false,
      failOnError: false,
      routes: [
        '/hakkimizda',
        '/iletisim',
        '/sss',
        '/gizlilik-politikasi',
        '/iade-kosullari',
        '/kullanim-kosullari',
      ],
    },
  },
  vite: {
  server: {
    fs: {
      strict: false
    }
  }
},
})
