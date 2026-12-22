<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useCart } from '~/composables/useCart'
import { useFavoritesStore } from '~/stores/favorites'

const auth = useAuth()
const cart = useCart()
const favoritesStore = useFavoritesStore()

onMounted(() => {
  cart.initCart()
  favoritesStore.hydrateFromStorage()
  auth.initAuthListener()
})

watch(
  () => auth.userId.value,
  (uid) => {
    if (uid) {
      cart.loadFromFirestore(true)
    }
  },
)
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
