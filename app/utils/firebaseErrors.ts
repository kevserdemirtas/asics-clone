import { FirebaseError } from 'firebase/app'

const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'Geçersiz bir e-posta adresi girdiniz.',
  'auth/user-disabled': 'Bu hesap devre dışı bırakılmıştır.',
  'auth/user-not-found': 'Bu e-posta adresine kayıtlı kullanıcı bulunamadı.',
  'auth/wrong-password': 'E-posta adresi veya şifre hatalı.',
  'auth/invalid-credential': 'E-posta adresi veya şifre hatalı.',
  'auth/email-already-in-use': 'Bu e-posta adresi zaten kullanımda.',
  'auth/weak-password': 'Şifre en az 6 karakter uzunluğunda olmalıdır.',
  'auth/too-many-requests': 'Çok fazla başarısız deneme yaptınız. Lütfen biraz sonra tekrar deneyin.',
  'auth/network-request-failed': 'Ağ bağlantısı hatası oluştu. İnternet bağlantınızı kontrol edin.',
  'auth/requires-recent-login': 'Güvenlik nedeniyle bu işlem için yeniden giriş yapmanız gerekiyor.',
  'permission-denied': 'Bu işlem için yetkiniz bulunmuyor.',
  'not-found': 'İstenen kayıt bulunamadı.',
  unavailable: 'Hizmet şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.',
}

export function getFirebaseErrorMessage(error: unknown, fallback = 'Bir hata oluştu. Lütfen tekrar deneyin.'): string {
  if (error instanceof FirebaseError) {
    return FIREBASE_ERROR_MESSAGES[error.code] ?? fallback
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}
