<template>
  <div
    class="border-2 border-dashed rounded-lg p-4 text-center transition
           flex flex-col items-center justify-center gap-1 select-none"
    :class="wrapperClass"
    @click="onClick"
    @dragover.prevent="onDragOver"
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <input
      ref="input"
      type="file"
      accept="image/*"
      class="hidden"
      @change="onFile"
      :disabled="disabled || loading"
    />

    <!-- Idle -->
    <template v-if="!loading">
      <p class="text-sm font-medium">Subir imagen</p>
      <p class="text-xs text-gray-500">
        Toca o arrastra una imagen
      </p>
    </template>

    <!-- Loading -->
    <template v-else>
      <p class="text-sm text-blue-600">Subiendo…</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * Emits:
 *  uploaded(url: string, localPreviewUrl: string)
 */
const emit = defineEmits<{
  (e: 'uploaded', payload: { url: string; fileName: string; localPreviewUrl: string }): void
}>()

const props = defineProps<{
  disabled?: boolean
}>()

const input = ref<HTMLInputElement | null>(null)
const loading = ref(false)
const dragOver = ref(false)

const { uploadImage } = useImageUpload()

/* =========================
   Computed
========================= */

const wrapperClass = computed(() => {
  if (props.disabled || loading.value) {
    return 'opacity-40 pointer-events-none'
  }
  if (dragOver.value) {
    return 'border-blue-400 bg-blue-50 cursor-pointer'
  }
  return 'cursor-pointer hover:border-blue-400'
})

/* =========================
   Handlers
========================= */

function onClick() {
  if (props.disabled || loading.value) return
  input.value?.click()
}

function onDragOver() {
  if (props.disabled || loading.value) return
  dragOver.value = true
}

function onDragLeave() {
  dragOver.value = false
}

function onDrop(e: DragEvent) {
  dragOver.value = false
  if (props.disabled || loading.value) return
  handleFile(e.dataTransfer?.files?.[0])
}

function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  handleFile(file)
}

/* =========================
   Core logic
========================= */

async function handleFile(file?: File) {
  if (!file) return
  if (!file.type.startsWith('image/')) return

  const localPreviewUrl = URL.createObjectURL(file)

  try {
    loading.value = true

    const url = await uploadImage(file)
    const fileName = file.name

    emit('uploaded', {
      url,
      fileName,
      localPreviewUrl
    })
  } finally {
    loading.value = false
    dragOver.value = false

    // reset input so same file can be selected again
    if (input.value) input.value.value = ''
  }
}

function useImageUpload() {
  const { $api } = useNuxtApp()

  const uploadImage = async (file: File): Promise<string> => {
    const form = new FormData()
    form.append('file', file)

    const res = await $api<{ url: string }>('/uploads/images', {
      method: 'POST',
      body: form
    })

    return res.url
  }

  return { uploadImage }
}
</script>
