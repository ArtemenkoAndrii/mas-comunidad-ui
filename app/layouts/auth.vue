<template>
  <div class="bg-gray-100 min-h-screen flex flex-col">
    <AppHeader suffix="Acceso" />

    <main class="flex-1 flex items-center justify-center p-4 md:p-6">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>

<script setup lang="ts">
// можно оставить пустым, AppHeader/AppFooter подтянутся из components
</script>
