<template>
  <div class="bg-gray-100 min-h-screen flex flex-col">
    <AppHeader suffix="Administración" />
    <div class="flex flex-1 overflow-hidden">
      <AppSidebar :items="adminItems" admin />
      <main class="flex-1 p-4 md:p-6 overflow-y-auto">
        <slot />
      </main>
    </div>
    <AppFooter />
  </div>
</template>

<script setup>
const adminItems = [
  { to: '/admin', label: 'Usuarios', icon: 'shield' },
  { to: '/solicitudes', label: 'Solicitudes', icon: 'inbox' },
]
</script>
