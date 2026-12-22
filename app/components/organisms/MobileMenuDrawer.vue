<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAuth } from '~/composables/useAuth'
import { useUiStore } from '~/stores/ui'
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const uiStore = useUiStore()
const { isAuthenticated, displayName, logout } = useAuth()
const { isMobileMenuOpen } = storeToRefs(uiStore)

const menuLinks = [
  { label: 'Tüm Ürünler', to: '/urunler', icon: 'footprints' as const },
  { label: 'Yol Koşu Ayakkabıları', to: '/urunler?category=yol-kosu-ayakkabilari', icon: 'activity' as const },
  { label: 'Patika & Trail', to: '/urunler?category=patika-trail-kosusu', icon: 'mountain' as const },
  { label: 'Yarış & Karbon Plakalı', to: '/urunler?category=yaris-karbon-plakali', icon: 'zap' as const },
  { label: 'Tenis & Kort Sporları', to: '/urunler?category=tenis-kort-sporlari', icon: 'trophy' as const },
  { label: 'Sportstyle & Günlük', to: '/urunler?category=sportstyle-gunluk', icon: 'sparkles' as const },
  { label: 'Giyim & Aksesuar', to: '/urunler?category=kosu-tisort-ust-giyim', icon: 'shirt' as const },
  { label: 'Kampanyalar & İndirim', to: '/urunler?onSale=true', icon: 'zap' as const },
]

function close(): void {
  uiStore.closeMobileMenu()
}

async function handleLogout(): Promise<void> {
  await logout()
  close()
  navigateTo('/')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div
        v-if="isMobileMenuOpen"
        class="mobile-drawer__backdrop"
        role="presentation"
        @click.self="close"
      >
        <aside class="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobil menü">
          <div class="mobile-drawer__header">
            <span class="mobile-drawer__brand">asics</span>
            <BaseButton variant="ghost" size="sm" icon-only aria-label="Menüyü kapat" @click="close">
              <BaseIcon name="x" :size="22" />
            </BaseButton>
          </div>

          <div class="mobile-drawer__account">
            <template v-if="isAuthenticated">
              <BaseAvatar :name="displayName" size="md" />
              <div class="mobile-drawer__account-info">
                <strong>{{ displayName }}</strong>
                <NuxtLink to="/hesabim" class="mobile-drawer__account-link" @click="close">
                  Hesabıma git
                </NuxtLink>
              </div>
            </template>
            <template v-else>
              <NuxtLink to="/giris" class="mobile-drawer__auth-link" @click="close">
                <BaseButton variant="primary" size="sm" block>Giriş Yap / Kayıt Ol</BaseButton>
              </NuxtLink>
            </template>
          </div>

          <BaseDivider spacing="none" />

          <nav class="mobile-drawer__nav" aria-label="Mobil navigasyon">
            <NuxtLink
              v-for="link in menuLinks"
              :key="link.to"
              :to="link.to"
              class="mobile-drawer__link"
              @click="close"
            >
              <BaseIcon
                :name="link.icon"
                :size="18"
                color="var(--color-primary)"
              />
              <span>{{ link.label }}</span>
              <BaseIcon name="chevron-right" :size="16" color="var(--color-text-muted)" class="mobile-drawer__arrow" />
            </NuxtLink>
          </nav>

          <BaseDivider spacing="none" />

          <div class="mobile-drawer__footer">
            <NuxtLink to="/favoriler" class="mobile-drawer__footer-link" @click="close">
              <BaseIcon name="heart" :size="18" />
              Favorilerim
            </NuxtLink>
            <NuxtLink to="/sepet" class="mobile-drawer__footer-link" @click="close">
              <BaseIcon name="cart" :size="18" />
              Sepetim
            </NuxtLink>
            <BaseButton
              v-if="isAuthenticated"
              variant="outline"
              size="sm"
              block
              @click="handleLogout"
            >
              Çıkış Yap
            </BaseButton>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mobile-drawer__backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background-color: rgba(11, 22, 51, 0.55);
  display: flex;
}

.mobile-drawer {
  width: min(340px, 88vw);
  height: 100%;
  background-color: var(--color-white);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
}

.mobile-drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.mobile-drawer__brand {
  font-size: 1.4rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  color: var(--color-primary);
}

.mobile-drawer__account {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background-color: var(--color-surface);
}

.mobile-drawer__account-info {
  display: flex;
  flex-direction: column;
  font-size: var(--text-sm);
}

.mobile-drawer__account-link {
  color: var(--color-accent);
  font-size: var(--text-xs);
  font-weight: 600;
  text-decoration: none;
}

.mobile-drawer__auth-link {
  width: 100%;
  text-decoration: none;
}

.mobile-drawer__nav {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-2) 0;
}

.mobile-drawer__link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  color: var(--color-text);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: 600;
  transition: background-color var(--transition-fast);
}

.mobile-drawer__link:hover {
  background-color: var(--color-surface);
  color: var(--color-primary);
}

.mobile-drawer__arrow {
  margin-left: auto;
}

.mobile-drawer__footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background-color: var(--color-surface);
}

.mobile-drawer__footer-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.2s ease;
}

.drawer-fade-enter-active .mobile-drawer,
.drawer-fade-leave-active .mobile-drawer {
  transition: transform 0.24s cubic-bezier(0.2, 0, 0, 1);
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.drawer-fade-enter-from .mobile-drawer,
.drawer-fade-leave-to .mobile-drawer {
  transform: translateX(-100%);
}
</style>
