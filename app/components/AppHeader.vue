<template>
  <header
    class="bg-gray-800 text-white px-6 py-4 shadow flex justify-between items-center border-b border-gray-700"
  >
    <!-- Logo -->
    <NuxtLink
      to="/"
      class="flex items-center gap-2 hover:opacity-80 transition focus:outline-none"
    >
      <img src="/logo.svg" alt="Logo" class="w-7 h-7" />
      <span class="text-xl md:text-2xl font-semibold">
        {{ communityName }}
      </span>
    </NuxtLink>

    <!-- Right side -->
    <div class="flex items-center gap-4">
      <!-- Desktop USER -->
      <div
        v-if="auth.isAuthenticated"
        class="hidden md:flex items-center gap-3"
      >
        <div
          class="h-8 w-8 rounded-full bg-blue-600 text-white
                flex items-center justify-center text-sm font-semibold"
        >
          {{ initials }}
        </div>
        <span class="text-sm font-medium">
          {{ displayName }}
        </span>
      </div>

      <!-- Burger -->
      <button
        class="md:hidden text-white text-2xl"
        @click="toggleMenu()"
        :aria-expanded="menuOpen ? 'true' : 'false'"
        aria-label="Abrir menú"
        aria-controls="app-sidebar"
      >
        <i class="fas fa-bars"></i>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
const props = defineProps<{ suffix?: string }>()
const { menuOpen, toggleMenu } = useUi()

const auth = useAuthStore()

const initials = computed(() =>
  displayName.value
    ?.split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
)

const displayName = computed(() =>
  auth.user?.name || 'Guest'
)

const communityName = computed(() =>
  auth.community?.name || 'Comunidad'
)
</script>
