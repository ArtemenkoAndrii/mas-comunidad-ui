<template>
  <footer class="bg-gray-800 text-white text-center p-4 text-sm">
    © {{ year }} Comunidad Haciendo del Mar
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear()
</script>
