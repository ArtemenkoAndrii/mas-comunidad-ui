<template>
  <!-- Mobile backdrop -->
  <div
    v-if="menuOpen"
    class="fixed inset-0 bg-black/30 z-40 md:hidden"
    @click="closeMenu()"
  />

  <!-- Sidebar -->
  <aside
    id="app-sidebar"
    class="
      fixed inset-y-0 left-0 z-50
      w-64 bg-white border-r border-gray-200
      p-4
      transform transition-transform duration-200 ease-in-out
      -translate-x-full
      md:static md:translate-x-0 md:z-10
    "
    :class="menuOpen ? 'translate-x-0' : ''"
  >
    <!-- Mobile user header -->
    <div class="md:hidden mb-4 pb-4 border-b border-gray-200">
      <div class="flex items-center gap-3">
        <i class="fas fa-user-circle text-xl text-blue-600"></i>
        <div class="text-sm">
          <div class="font-medium">
            {{ displayName }}
          </div>
          <div class="text-xs text-gray-500">
            {{ admin ? 'Administrador' : 'Vecino' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Menu -->
    <h2 class="text-lg font-semibold mb-4">Menú</h2>

    <ul class="space-y-3">
      <li v-for="it in items" :key="it.to">
        <NuxtLink
          :to="it.to"
          class="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition"
          :class="isActive(it.to) ? 'text-blue-600 font-semibold' : ''"
          @click="closeMenu()"
        >
          <i v-if="it.icon" class="fas" :class="`fa-${it.icon}`"></i>
          <span>{{ it.label }}</span>
        </NuxtLink>
      </li>
    </ul>

  </aside>
</template>

<script setup lang="ts">
import { useRoute } from '#imports'

type Item = { to: string; label: string; icon?: string }

const props = defineProps<{
  items: Item[]
  admin?: boolean
}>()

const auth = useAuthStore()

const displayName = computed(() => {
  if (auth.isGuest) return 'Guest'
  if (auth.isAuthenticated) return auth.user?.name
  return null
})

const route = useRoute()
const { menuOpen, closeMenu } = useUi()

const isActive = (to: string) => route.path.startsWith(to)
</script>
