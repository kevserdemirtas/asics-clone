<script setup lang="ts">
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import AppFooter from '~/components/organisms/AppFooter.vue'
import AppHeader from '~/components/organisms/AppHeader.vue'
import MiniCartDrawer from '~/components/organisms/MiniCartDrawer.vue'
import MobileMenuDrawer from '~/components/organisms/MobileMenuDrawer.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
import { useAuth } from '~/composables/useAuth'

const { displayName, user, logout } = useAuth()

const accountLinks = [
  { label: 'Hesap Özeti', to: '/hesabim', icon: 'user' as const },
  { label: 'Siparişlerim', to: '/hesabim/siparislerim', icon: 'package' as const },
  { label: 'Adreslerim', to: '/hesabim/adreslerim', icon: 'truck' as const },
  { label: 'Favorilerim', to: '/favoriler', icon: 'heart' as const },
]

async function handleLogout(): Promise<void> {
  await logout()
  navigateTo('/')
}
</script>

<template>
  <div class="layout-account">
    <AppHeader />

    <div class="layout-account__container">
      <aside class="layout-account__sidebar" aria-label="Hesap menüsü">
        <div class="layout-account__profile">
          <BaseAvatar :name="displayName || 'Sporcu'" size="md" />
          <div class="layout-account__profile-info">
            <strong>{{ displayName || 'Hesabım' }}</strong>
            <span>{{ user?.email || 'OneASICS Üyesi' }}</span>
          </div>
        </div>

        <nav class="layout-account__nav">
          <NuxtLink
            v-for="link in accountLinks"
            :key="link.to"
            :to="link.to"
            class="layout-account__link"
          >
            <BaseIcon :name="link.icon" :size="18" />
            <span>{{ link.label }}</span>
          </NuxtLink>
        </nav>

        <BaseButton variant="outline" size="sm" block @click="handleLogout">
          Çıkış Yap
        </BaseButton>
      </aside>

      <main class="layout-account__main">
        <slot />
      </main>
    </div>

    <AppFooter />
    <MiniCartDrawer />
    <MobileMenuDrawer />
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-account {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-surface);
}

.layout-account__container {
  flex: 1;
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
  align-items: start;
}

.layout-account__sidebar {
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.layout-account__profile {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.layout-account__profile-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.layout-account__profile-info strong {
  font-size: var(--text-sm);
  color: var(--color-primary);
}

.layout-account__profile-info span {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.layout-account__nav {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.layout-account__link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-xs);
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: 600;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);
}

.layout-account__link:hover,
.layout-account__link.router-link-exact-active {
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
}

.layout-account__main {
  min-width: 0;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-5);
}

@media (min-width: 1024px) {
  .layout-account__container {
    padding: var(--space-8) var(--space-6);
    grid-template-columns: 270px 1fr;
  }
  .layout-account__sidebar {
    position: sticky;
    top: 112px;
  }
  .layout-account__nav {
    flex-direction: column;
  }
  .layout-account__main {
    padding: var(--space-6);
  }
}
</style>
