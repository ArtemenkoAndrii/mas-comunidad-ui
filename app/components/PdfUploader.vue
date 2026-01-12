<template>
  <div
    class="border-2 border-dashed rounded-lg px-4 py-3
           text-sm text-center cursor-pointer
           hover:border-blue-400 transition
           flex items-center justify-center gap-2"
    :class="{ 'opacity-50 pointer-events-none': loading }"
    @click="open"
    @dragover.prevent
    @drop.prevent="onDrop"
  >
    <input
      ref="input"
      type="file"
      accept="application/pdf"
      class="hidden"
      @change="onFile"
    />

    <template v-if="!loading">
      <span class="text-lg">📄</span>
      <span>Subir PDF</span>
    </template>

    <span v-else class="text-blue-600">
      Subiendo…
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'uploaded', payload: { url: string; name: string }): void
}>()

const { $api } = useNuxtApp()

const input = ref<HTMLInputElement | null>(null)
const loading = ref(false)

function open() {
  input.value?.click()
}

async function handleFile(file?: File) {
  if (!file) return
  if (file.type !== 'application/pdf') return

  const form = new FormData()
  form.append('file', file)

  try {
    loading.value = true

    // ⬇️ ЕСЛИ endpoint другой — поменяй здесь
    const res = await $api<{ url: string }>('/uploads/documents', {
      method: 'POST',
      body: form
    })

    emit('uploaded', {
      url: res.url,
      name: file.name
    })
  } finally {
    loading.value = false
    if (input.value) input.value.value = ''
  }
}

function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  handleFile(file)
}

function onDrop(e: DragEvent) {
  handleFile(e.dataTransfer?.files?.[0])
}
</script>
