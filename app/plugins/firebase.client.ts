import { getApp, getApps, initializeApp } from 'firebase/app'
import type { FirebaseApp, FirebaseOptions } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import type { Auth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import type { Firestore } from 'firebase/firestore'

export interface FirebaseClientServices {
  app: FirebaseApp | null
  auth: Auth | null
  db: Firestore | null
  isConfigured: boolean
}

function isValidFirebaseConfig(config: FirebaseOptions): boolean {
  return Boolean(
    config.apiKey &&
      config.authDomain &&
      config.projectId &&
      config.appId,
  )
}

export default defineNuxtPlugin(() => {
  const runtimeConfig = useRuntimeConfig()
  const firebaseCfg = runtimeConfig.public.firebase

  const options: FirebaseOptions = {
    apiKey: firebaseCfg.apiKey || undefined,
    authDomain: firebaseCfg.authDomain || undefined,
    projectId: firebaseCfg.projectId || undefined,
    storageBucket: firebaseCfg.storageBucket || undefined,
    messagingSenderId: firebaseCfg.messagingSenderId || undefined,
    appId: firebaseCfg.appId || undefined,
    measurementId: firebaseCfg.measurementId || undefined,
  }

  let services: FirebaseClientServices = {
    app: null,
    auth: null,
    db: null,
    isConfigured: false,
  }

  if (isValidFirebaseConfig(options)) {
    const app = getApps().length > 0 ? getApp() : initializeApp(options)
    const auth = getAuth(app)
    const db = getFirestore(app)

    services = {
      app,
      auth,
      db,
      isConfigured: true,
    }
  } else if (import.meta.dev) {
    console.warn(
      '[firebase] Eksik ortam değişkenleri nedeniyle Firebase başlatılmadı. .env.example dosyasını .env olarak kopyalayıp değerleri doldurun.',
    )
  }

  return {
    provide: {
      firebase: services,
    },
  }
})
