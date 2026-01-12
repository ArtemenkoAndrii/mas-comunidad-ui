<template>
  <div class="bg-gray-100 min-h-screen flex flex-col">
    <AppHeader />

    <div class="flex flex-1 overflow-hidden">
      <AppSidebar :items="menuItems" />
      <main class="flex-1 p-4 md:p-6 overflow-y-auto">
        <slot />
      </main>
    </div>

    <AppFooter />
  </div>
</template>

<script setup lang="ts">
const menuItems = [
  { to: '/solicitudes', label: 'Solicitudes', icon: 'inbox' },
  { to: '/vecinos',     label: 'Vecinos',     icon: 'users' },
  { to: '/reuniones',   label: 'Reuniones',   icon: 'calendar' },
  { to: '/documentos',  label: 'Documentos',  icon: 'file' },
]
</script>