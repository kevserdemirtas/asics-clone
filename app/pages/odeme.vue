<script setup lang="ts">
import { reactive, ref } from 'vue'
import { addDoc, collection } from 'firebase/firestore'
import type { Address, Order, PaymentMethod } from '~~/types'
import { useAuth } from '~/composables/useAuth'
import { useCart } from '~/composables/useCart'
import { useFormValidation, validators } from '~/composables/useFormValidation'
import { useToast } from '~/composables/useToast'
import { getFirebaseErrorMessage } from '~/utils/firebaseErrors'

definePageMeta({
  layout: 'checkout',
  middleware: ['auth', 'cart-not-empty'],
})

useSeoMeta({
  title: 'Güvenli Ödeme — ASICS Clone',
  description: 'Teslimat adresi ve ödeme bilgilerinizi girerek siparişinizi tamamlayın.',
})

const nuxtApp = useNuxtApp()
const auth = useAuth()
const cart = useCart()
const toast = useToast()

const submitting = ref(false)
const completedOrderNumber = ref<string | null>(null)
const paymentMethod = ref<PaymentMethod>('credit_card')

const cityOptions = [
  { label: 'İstanbul', value: 'İstanbul' },
  { label: 'Ankara', value: 'Ankara' },
  { label: 'İzmir', value: 'İzmir' },
  { label: 'Bursa', value: 'Bursa' },
  { label: 'Antalya', value: 'Antalya' },
  { label: 'Adana', value: 'Adana' },
]

const form = reactive({
  fullName: auth.displayName.value || '',
  phone: auth.user.value?.phone || '',
  city: 'İstanbul',
  district: '',
  neighborhood: '',
  streetAddress: '',
  postalCode: '',
  cardHolder: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvv: '',
  notes: '',
})

const { validateAll, validateField, getError } = useFormValidation(form, {
  fullName: [validators.required('Ad soyad zorunludur.')],
  phone: [validators.required('Telefon numarası zorunludur.'), validators.turkishPhone()],
  city: [validators.required('İl seçimi zorunludur.')],
  district: [validators.required('İlçe zorunludur.')],
  streetAddress: [validators.required('Açık adres zorunludur.'), validators.minLength(10)],
})

async function handlePlaceOrder(): Promise<void> {
  if (!validateAll()) {
    toast.warning('Lütfen teslimat bilgilerini eksiksiz doldurun.')
    return
  }

  if (paymentMethod.value === 'credit_card') {
    if (!form.cardHolder.trim() || form.cardNumber.replace(/\s/g, '').length < 12 || !form.cardExpiry.trim() || form.cardCvv.trim().length < 3) {
      toast.warning('Lütfen kart bilgilerini eksiksiz girin.')
      return
    }
  }

  submitting.value = true
  try {
    const now = new Date().toISOString()
    const orderNumber = `ASC-${Date.now().toString().slice(-6)}`
    const uid = auth.userId.value ?? 'guest'

    const shippingAddress: Address = {
      id: `addr-${Date.now()}`,
      userId: uid,
      title: 'Teslimat Adresi',
      type: 'home',
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      country: 'Türkiye',
      city: form.city,
      district: form.district.trim(),
      neighborhood: form.neighborhood.trim(),
      streetAddress: form.streetAddress.trim(),
      postalCode: form.postalCode.trim(),
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    }

    const orderPayload: Omit<Order, 'id'> = {
      orderNumber,
      userId: uid,
      items: [...cart.items.value],
      subtotal: cart.subtotal.value,
      discountAmount: cart.discountAmount.value,
      shippingCost: cart.shippingCost.value,
      totalAmount: cart.totalAmount.value,
      currency: 'TRY',
      couponCode: cart.couponCode.value,
      status: 'confirmed',
      paymentMethod: paymentMethod.value,
      paymentStatus: 'paid',
      shippingAddress,
      billingAddress: shippingAddress,
      trackingNumber: null,
      notes: form.notes.trim() || null,
      createdAt: now,
      updatedAt: now,
    }

    const db = import.meta.client ? nuxtApp.$firebase?.db : null
    if (db && auth.userId.value) {
      await addDoc(collection(db, 'orders'), orderPayload)
    }

    completedOrderNumber.value = orderNumber
    await cart.clearCart()
    toast.success(`Siparişiniz alındı! Sipariş No: ${orderNumber}`)
  } catch (err) {
    toast.error(getFirebaseErrorMessage(err, 'Sipariş oluşturulurken bir hata oluştu.'))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="checkout-page">
    <section v-if="completedOrderNumber" class="checkout-success">
      <div class="checkout-success__icon">
        <BaseIcon name="check-circle" :size="48" color="var(--color-success)" />
      </div>
      <h1>Siparişiniz Başarıyla Alındı</h1>
      <p>
        Sipariş numaranız: <strong>{{ completedOrderNumber }}</strong>. Hazırlık süreci başladığında sizi bilgilendireceğiz.
      </p>
      <div class="checkout-success__actions">
        <NuxtLink to="/hesabim/siparislerim">
          <BaseButton variant="primary" size="md">Siparişlerimi Görüntüle</BaseButton>
        </NuxtLink>
        <NuxtLink to="/urunler">
          <BaseButton variant="outline" size="md">Alışverişe Dön</BaseButton>
        </NuxtLink>
      </div>
    </section>

    <template v-else>
      <h1 class="checkout-page__title">Ödeme & Teslimat</h1>

      <div class="checkout-page__grid">
        <div class="checkout-page__forms">
          <!-- Delivery Address -->
          <section class="checkout-card">
            <h2 class="checkout-card__title">
              <BaseIcon name="truck" :size="18" />
              Teslimat Adresi
            </h2>
            <div class="checkout-form-grid">
              <FormField label="Ad Soyad" for-id="co-name" required :error="getError('fullName')">
                <BaseInput
                  id="co-name"
                  v-model="form.fullName"
                  placeholder="Adınız Soyadınız"
                  :invalid="Boolean(getError('fullName'))"
                  @blur="validateField('fullName')"
                />
              </FormField>
              <FormField label="Telefon" for-id="co-phone" required :error="getError('phone')">
                <BaseInput
                  id="co-phone"
                  v-model="form.phone"
                  type="tel"
                  placeholder="05XX XXX XX XX"
                  :invalid="Boolean(getError('phone'))"
                  @blur="validateField('phone')"
                />
              </FormField>
              <FormField label="İl" for-id="co-city" required :error="getError('city')">
                <BaseSelect id="co-city" v-model="form.city" :options="cityOptions" />
              </FormField>
              <FormField label="İlçe" for-id="co-district" required :error="getError('district')">
                <BaseInput
                  id="co-district"
                  v-model="form.district"
                  placeholder="Örn. Kadıköy"
                  :invalid="Boolean(getError('district'))"
                  @blur="validateField('district')"
                />
              </FormField>
              <FormField label="Mahalle" for-id="co-neighborhood">
                <BaseInput id="co-neighborhood" v-model="form.neighborhood" placeholder="Örn. Moda Mah." />
              </FormField>
              <FormField label="Posta Kodu" for-id="co-zip">
                <BaseInput id="co-zip" v-model="form.postalCode" placeholder="34710" />
              </FormField>
            </div>
            <FormField label="Açık Adres" for-id="co-address" required :error="getError('streetAddress')">
              <BaseInput
                id="co-address"
                v-model="form.streetAddress"
                placeholder="Cadde, sokak, bina ve daire numarası"
                :invalid="Boolean(getError('streetAddress'))"
                @blur="validateField('streetAddress')"
              />
            </FormField>
          </section>

          <!-- Payment Method -->
          <section class="checkout-card">
            <h2 class="checkout-card__title">
              <BaseIcon name="shield" :size="18" />
              Ödeme Yöntemi
            </h2>

            <div class="checkout-methods">
              <BaseRadio
                id="pay-cc"
                v-model="paymentMethod"
                name="payment-method"
                value="credit_card"
                label="Kredi / Banka Kartı"
              />
              <BaseRadio
                id="pay-bank"
                v-model="paymentMethod"
                name="payment-method"
                value="bank_transfer"
                label="Havale / EFT"
              />
              <BaseRadio
                id="pay-cod"
                v-model="paymentMethod"
                name="payment-method"
                value="cash_on_delivery"
                label="Kapıda Ödeme"
              />
            </div>

            <div v-if="paymentMethod === 'credit_card'" class="checkout-form-grid">
              <FormField label="Kart Üzerindeki İsim" for-id="co-holder" required>
                <BaseInput id="co-holder" v-model="form.cardHolder" placeholder="AD SOYAD" />
              </FormField>
              <FormField label="Kart Numarası" for-id="co-card" required>
                <BaseInput id="co-card" v-model="form.cardNumber" placeholder="0000 0000 0000 0000" />
              </FormField>
              <FormField label="Son Kullanma (AA/YY)" for-id="co-exp" required>
                <BaseInput id="co-exp" v-model="form.cardExpiry" placeholder="12/28" />
              </FormField>
              <FormField label="CVV" for-id="co-cvv" required>
                <BaseInput id="co-cvv" v-model="form.cardCvv" placeholder="123" />
              </FormField>
            </div>
            <AlertBanner
              v-else-if="paymentMethod === 'bank_transfer'"
              variant="info"
              message="Sipariş onayından sonra banka hesap bilgilerimiz e-posta adresinize iletilecektir."
            />
            <AlertBanner
              v-else
              variant="info"
              message="Teslimat sırasında kuryeye nakit veya kart ile ödeme yapabilirsiniz."
            />

            <FormField label="Sipariş Notu (Opsiyonel)" for-id="co-notes">
              <BaseInput id="co-notes" v-model="form.notes" placeholder="Teslimat için özel notunuz..." />
            </FormField>
          </section>
        </div>

        <div class="checkout-page__summary">
          <CheckoutSummary
            cta-label="Siparişi Onayla"
            :show-coupon="false"
            :loading="submitting"
            @submit="handlePlaceOrder"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.checkout-page__title {
  margin: 0 0 var(--space-5);
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.checkout-page__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
  align-items: start;
}

.checkout-page__forms {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.checkout-card {
  padding: var(--space-5);
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.checkout-card__title {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: var(--text-base);
  font-weight: 800;
  text-transform: uppercase;
  color: var(--color-primary);
}

.checkout-form-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

.checkout-methods {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-5);
  padding: var(--space-3);
  background-color: var(--color-surface);
  border-radius: var(--radius-sm);
}

.checkout-success {
  max-width: 560px;
  margin: var(--space-10) auto;
  padding: var(--space-10) var(--space-6);
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

.checkout-success h1 {
  margin: 0;
  font-size: var(--text-2xl);
  font-weight: 900;
  color: var(--color-primary);
}

.checkout-success p {
  margin: 0;
  color: var(--color-text-secondary);
}

.checkout-success__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
}

@media (min-width: 640px) {
  .checkout-form-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .checkout-page__grid {
    grid-template-columns: 1.5fr 0.9fr;
  }
  .checkout-page__summary {
    position: sticky;
    top: var(--space-6);
  }
}
</style>
