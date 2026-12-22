import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import type { User as FirebaseUser } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { storeToRefs } from 'pinia'
import type { User } from '~~/types'
import { useAuthStore } from '~/stores/auth'
import { getFirebaseErrorMessage } from '~/utils/firebaseErrors'

let unsubscribeAuthListener: (() => void) | null = null

function mapFirebaseUserToDomain(fbUser: FirebaseUser, existing?: Partial<User>): User {
  const now = new Date().toISOString()
  const displayName = existing?.displayName || fbUser.displayName || fbUser.email?.split('@')[0] || 'Sporcu'
  const nameParts = displayName.trim().split(/\s+/)
  const firstName = existing?.firstName || nameParts[0] || ''
  const lastName = existing?.lastName || nameParts.slice(1).join(' ')

  return {
    uid: fbUser.uid,
    email: existing?.email || fbUser.email || '',
    displayName,
    firstName,
    lastName,
    phone: existing?.phone ?? fbUser.phoneNumber ?? null,
    photoURL: existing?.photoURL ?? fbUser.photoURL ?? null,
    role: existing?.role ?? 'customer',
    emailVerified: fbUser.emailVerified,
    defaultAddressId: existing?.defaultAddressId ?? null,
    wishlistProductIds: existing?.wishlistProductIds ?? [],
    preferences: existing?.preferences ?? {
      newsletterOptIn: true,
      favoriteCategories: [],
      preferredSize: null,
      language: 'tr',
    },
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function useAuth() {
  const nuxtApp = useNuxtApp()
  const authStore = useAuthStore()
  const toast = useToast()
  const { user, isReady, loading, error, isAuthenticated, userId, displayName, userInitials } =
    storeToRefs(authStore)

  function getFirebaseServices() {
    if (!import.meta.client) return null
    return nuxtApp.$firebase
  }

  async function fetchUserProfile(fbUser: FirebaseUser): Promise<User> {
    const services = getFirebaseServices()
    if (!services?.db) {
      return mapFirebaseUserToDomain(fbUser)
    }

    const userRef = doc(services.db, 'users', fbUser.uid)
    const snapshot = await getDoc(userRef)

    if (snapshot.exists()) {
      const data = snapshot.data() as Partial<User>
      return mapFirebaseUserToDomain(fbUser, data)
    }

    const newProfile = mapFirebaseUserToDomain(fbUser)
    await setDoc(userRef, newProfile)
    return newProfile
  }

  function initAuthListener(): void {
    if (!import.meta.client || unsubscribeAuthListener) return
    const services = getFirebaseServices()

    if (!services?.isConfigured || !services.auth) {
      authStore.setReady(true)
      return
    }

    unsubscribeAuthListener = onAuthStateChanged(services.auth, async (fbUser) => {
      if (!fbUser) {
        authStore.clearAuth()
        authStore.setReady(true)
        return
      }

      try {
        const profile = await fetchUserProfile(fbUser)
        authStore.setUser(profile)
      } catch (err) {
        authStore.setUser(mapFirebaseUserToDomain(fbUser))
        authStore.setError(getFirebaseErrorMessage(err))
      } finally {
        authStore.setReady(true)
      }
    })
  }

  async function login(email: string, password: string): Promise<boolean> {
    const services = getFirebaseServices()
    if (!services?.auth) {
      const message = 'Firebase yapılandırması eksik. Lütfen .env dosyasını kontrol edin.'
      authStore.setError(message)
      toast.error(message)
      return false
    }

    authStore.setLoading(true)
    authStore.clearError()

    try {
      const credential = await signInWithEmailAndPassword(services.auth, email.trim(), password)
      const profile = await fetchUserProfile(credential.user)
      authStore.setUser(profile)
      toast.success(`Tekrar hoş geldiniz, ${profile.displayName}!`)
      return true
    } catch (err) {
      const message = getFirebaseErrorMessage(err, 'Giriş yapılamadı.')
      authStore.setError(message)
      toast.error(message)
      return false
    } finally {
      authStore.setLoading(false)
    }
  }

  async function register(input: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
  }): Promise<boolean> {
    const services = getFirebaseServices()
    if (!services?.auth || !services.db) {
      const message = 'Firebase yapılandırması eksik. Lütfen .env dosyasını kontrol edin.'
      authStore.setError(message)
      toast.error(message)
      return false
    }

    authStore.setLoading(true)
    authStore.clearError()

    try {
      const credential = await createUserWithEmailAndPassword(
        services.auth,
        input.email.trim(),
        input.password,
      )
      const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim()
      await updateProfile(credential.user, { displayName: fullName })

      const profile = mapFirebaseUserToDomain(credential.user, {
        displayName: fullName,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        phone: input.phone?.trim() || null,
      })

      await setDoc(doc(services.db, 'users', credential.user.uid), profile)
      authStore.setUser(profile)
      toast.success('Hesabınız başarıyla oluşturuldu!')
      return true
    } catch (err) {
      const message = getFirebaseErrorMessage(err, 'Kayıt işlemi başarısız oldu.')
      authStore.setError(message)
      toast.error(message)
      return false
    } finally {
      authStore.setLoading(false)
    }
  }

  async function logout(): Promise<void> {
    const services = getFirebaseServices()
    authStore.setLoading(true)

    try {
      if (services?.auth) {
        await signOut(services.auth)
      }
      authStore.clearAuth()
      toast.info('Oturumunuz kapatıldı.')
    } catch (err) {
      const message = getFirebaseErrorMessage(err, 'Çıkış yapılamadı.')
      authStore.setError(message)
      toast.error(message)
    } finally {
      authStore.setLoading(false)
    }
  }

  async function resetPassword(email: string): Promise<boolean> {
    const services = getFirebaseServices()
    if (!services?.auth) {
      const message = 'Firebase yapılandırması eksik.'
      authStore.setError(message)
      toast.error(message)
      return false
    }

    authStore.setLoading(true)
    authStore.clearError()

    try {
      await sendPasswordResetEmail(services.auth, email.trim())
      toast.success('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.')
      return true
    } catch (err) {
      const message = getFirebaseErrorMessage(err, 'Şifre sıfırlama e-postası gönderilemedi.')
      authStore.setError(message)
      toast.error(message)
      return false
    } finally {
      authStore.setLoading(false)
    }
  }

  return {
    user,
    isReady,
    loading,
    error,
    isAuthenticated,
    userId,
    displayName,
    userInitials,
    initAuthListener,
    fetchUserProfile,
    login,
    register,
    logout,
    resetPassword,
  }
}
