<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center">
    <!-- backdrop -->
    <div class="absolute inset-0 bg-black/30" @click="onClose" />

    <!-- modal card -->
    <div class="relative w-full max-w-xl bg-white rounded-2xl shadow-xl border border-gray-200 p-5">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-lg md:text-xl font-semibold">
          {{ isEdit ? 'Editar solicitud' : 'Nueva solicitud' }}
        </h3>
        <button class="text-gray-500 hover:text-gray-700" @click="onClose">✕</button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Tipo -->
        <div v-if="!isEdit">
          <label class="block text-sm font-medium mb-1">Tipo</label>
          <div class="flex gap-2">
            <button
              v-for="op in uiTipos"
              :key="op"
              type="button"
              @click="form.uiTipo = op"
              :class="[
                'px-3 py-1 rounded border text-sm transition',
                form.uiTipo === op
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'hover:bg-gray-100'
              ]"
            >
              {{ op }}
            </button>
          </div>
        </div>

        <!-- Título -->
        <div>
          <label class="block text-sm font-medium mb-1">Título</label>
          <input
            v-model.trim="form.title"
            type="text"
            class="w-full border rounded px-3 py-2"
            placeholder="Resumen corto de la solicitud"
            :required="!isEdit"
          />
        </div>

        <!-- Descripción -->
        <div>
          <label class="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            v-model.trim="form.text"
            rows="5"
            class="w-full border rounded px-3 py-2"
            placeholder="Describe el problema o la pregunta con detalles"
            :required="!isEdit"
          />
        </div>

        <!-- Tags -->
        <div>
          <label class="block text-sm font-medium mb-1">Etiquetas (opcional)</label>
          <input
            v-model="form.tagsRaw"
            type="text"
            class="w-full border rounded px-3 py-2"
            placeholder="ej.: ascensor, portal, presupuesto"
          />
        </div>

        <!-- Estado -->
        <div v-if="isEdit">
          <label class="block text-sm font-medium mb-1">Estado</label>
          <select v-model="form.status" class="w-full border rounded px-3 py-2">
            <option value="">(vacío = eliminar)</option>
            <option value="NEW">NEW</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </div>

        <!-- Adjuntos -->
        <div>
          <label class="block text-sm font-medium mb-2">Adjuntos</label>

          <div class="flex gap-2 mb-1">
            <ImageUploader
              :disabled="imageCount >= MAX_IMAGES || totalCount >= MAX_ATTACHMENTS"
              @uploaded="onImageUploaded"
            />
            <PdfUploader
              :disabled="pdfCount >= MAX_PDFS || totalCount >= MAX_ATTACHMENTS"
              @uploaded="onPdfUploaded"
            />
          </div>

          <p class="text-xs text-gray-500 mb-3">
            Máximo {{ MAX_IMAGES }} imágenes y {{ MAX_PDFS }} PDFs
            ({{ totalCount }}/{{ MAX_ATTACHMENTS }})
          </p>

          <div v-if="form.attachments.length === 0" class="text-sm text-gray-500">
            Sin adjuntos
          </div>

          <ul class="space-y-2">
            <li
              v-for="(a, idx) in form.attachments"
              :key="a.id ?? a._tmpId"
              class="flex items-center justify-between border rounded p-2"
            >
              <div class="flex items-center gap-3 min-w-0">
                <!-- IMAGE -->
                <img
                  v-if="a.type === 'IMAGE'"
                  :src="a.localPreviewUrl || a.url"
                  class="w-16 h-16 object-cover rounded border"
                  alt="Imagen adjunta"
                />

                <!-- PDF -->
                <div v-else class="flex items-center gap-2 text-sm truncate">
                  <span>📄</span>
                  <span class="truncate max-w-[200px]">{{ a.name }}</span>
                </div>
              </div>

              <button
                type="button"
                class="text-sm text-red-600 hover:underline"
                @click="removeAttachment(idx)"
              >
                Eliminar
              </button>
            </li>
          </ul>
        </div>
        

        <!-- Footer -->
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" class="px-4 py-2 border rounded" @click="onClose">
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="px-4 py-2 rounded text-white bg-blue-600 hover:bg-blue-700"
          >
            {{ saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear' }}
          </button>
        </div>

        <!-- Danger zone: delete (only in edit) -->
        <div v-if="isEdit" class="pt-4 border-t border-gray-200">
          <button
            type="button"
            class="text-sm text-red-600 hover:underline"
            :disabled="saving"
            @click="onDelete"
          >
            Eliminar solicitud
          </button>
          <p class="text-xs text-gray-500 mt-1">
            Esta acción no se puede deshacer.
          </p>
        </div>

        <p v-if="submitError" class="text-red-600 text-sm">{{ submitError }}</p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import ImageUploader from '~/components/ImageUploader.vue'
import PdfUploader from '~/components/PdfUploader.vue'

type AttachmentType = 'IMAGE' | 'PDF'

type DraftAttachment = {
  id?: string
  _tmpId: string
  type: AttachmentType
  url: string
  name: string
  localPreviewUrl?: string
}

type PostResponse = {
  id: string
}

type AttachmentResponse = {
  id: string
  url: string
  name: string
  type: 'IMAGE' | 'PDF'
}

const props = defineProps<{
  mode: 'create' | 'edit'
  initial?: any
  communityId: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved', payload: { id: string }): void
  (e: 'deleted', payload: { id: string }): void
}>()

const { $api } = useNuxtApp()

const isEdit = computed(() => props.mode === 'edit')
const uiTipos = ['Problema', 'Pregunta'] as const

/* =========================
   State
========================= */

const form = reactive({
  uiTipo: props.initial?.type === 'QUESTION' ? 'Pregunta' : 'Problema',
  title: props.initial?.title ?? '',
  text: props.initial?.text ?? '',
  status: props.initial?.status ?? '',
  tagsRaw: (props.initial?.tags ?? []).join(', '),
  attachments: (props.initial?.attachments ?? []).map((a: any) => ({
    id: a.id,
    _tmpId: crypto.randomUUID(),
    type: a.type,
    url: a.url,
    name: a.name
  })) as DraftAttachment[]
})

const saving = ref(false)
const submitError = ref<string | null>(null)

/* =========================
   Limits
========================= */

const MAX_IMAGES = 5
const MAX_PDFS = 3
const MAX_ATTACHMENTS = 5

const imageCount = computed(() =>
  form.attachments.filter(a => a.type === 'IMAGE').length
)

const pdfCount = computed(() =>
  form.attachments.filter(a => a.type === 'PDF').length
)

const totalCount = computed(() => form.attachments.length)

/* =========================
   Computed
========================= */

const parsedTags = computed(() =>
  form.tagsRaw
    .split(',')
    .map((s: string) => s.trim())
    .filter(Boolean)
)

/* =========================
   Helpers
========================= */

function toBackendType(ui: string) {
  return ui === 'Problema' ? 'ISSUE' : 'QUESTION'
}

function buildCreatePayload() {
  return {
    communityId: props.communityId,
    title: form.title.trim(),
    text: form.text.trim(),
    type: toBackendType(form.uiTipo),
    tags: parsedTags.value.length ? parsedTags.value : null,
    attachments: form.attachments.map(a => ({
      type: a.type,
      url: a.url,
      name: a.name
    }))
  }
}

function buildEditPayload() {
  return {
    title: form.title.trim(),
    text: form.text.trim(),
    status: form.status || null,
    tags: parsedTags.value.length ? parsedTags.value : null
  }
}

/* =========================
   Actions
========================= */

async function handleSubmit() {
  try {
    saving.value = true
    submitError.value = null

    if (isEdit.value) {
      const id = props.initial?.id
      if (!id) {
        throw new Error('Post id is missing')
      }

      await $api(`/posts/${id}`, {
        method: 'PATCH',
        body: buildEditPayload()
      })
    } else {
      await $api('/posts', {
        method: 'POST',
        body: buildCreatePayload()
      })
    }

    emit('saved', { id: props.initial?.id })
  } catch (e: any) {
    submitError.value = e?.message ?? 'Error'
  } finally {
    saving.value = false
  }
}

async function onImageUploaded(payload: {
  url: string
  fileName: string
  localPreviewUrl: string
}) {
  if (imageCount.value >= MAX_IMAGES || totalCount.value >= MAX_ATTACHMENTS) return

  // CREATE mode
  if (!isEdit.value) {
    form.attachments.push({
      _tmpId: crypto.randomUUID(),
      type: 'IMAGE',
      url: payload.url,
      localPreviewUrl: payload.localPreviewUrl,
      name: payload.fileName
    })
    return
  }

  // EDIT mode
  const postId = props.initial?.id
  if (!postId) return

  const res = await $api<AttachmentResponse>(`/posts/${postId}/attachments`, {
    method: 'POST',
    body: {
      type: 'IMAGE',
      url: payload.url,
      name: payload.fileName
    }
  })

  form.attachments.push({
    id: res.id,
    _tmpId: crypto.randomUUID(),
    type: 'IMAGE',
    url: payload.url,
    name: payload.fileName
  })
}

async function onPdfUploaded(payload: { url: string; name: string }) {
  if (pdfCount.value >= MAX_PDFS || totalCount.value >= MAX_ATTACHMENTS) return

  if (!isEdit.value) {
    form.attachments.push({
      _tmpId: crypto.randomUUID(),
      type: 'PDF',
      url: payload.url,
      name: payload.name
    })
    return
  }

  const postId = props.initial?.id
  if (!postId) return

  const res = await $api<AttachmentResponse>(`/posts/${postId}/attachments`, {
    method: 'POST',
    body: {
      type: 'PDF',
      url: payload.url,
      name: payload.name
    }
  })

  form.attachments.push({
    id: res.id,
    _tmpId: crypto.randomUUID(),
    type: 'PDF',
    url: payload.url,
    name: payload.name
  })
}

async function removeAttachment(index: number) {
  const a = form.attachments[index]
  if (!a) return

  // CREATE mode
  if (!isEdit.value) {
    form.attachments.splice(index, 1)
    return
  }

  // EDIT mode
  const postId = props.initial?.id
  if (!postId || !a.id) return

  await $api<void>(`/posts/${postId}/attachments/${a.id}`, {
    method: 'DELETE'
  })

  // удаляем из UI
  const idxNow = form.attachments.findIndex(x =>
    (x.id && x.id === a.id) || x._tmpId === a._tmpId
  )
  if (idxNow !== -1) {
    form.attachments.splice(idxNow, 1)
  }
}

async function onDelete() {
  const id = props.initial?.id
  if (!id) {
    submitError.value = 'Post id is missing'
    return
  }

  const ok = confirm(`¿Eliminar la solicitud "${form.title}"?\n\nEsta acción no se puede deshacer.`)
  if (!ok) return

  try {
    saving.value = true
    submitError.value = null

    await $api(`/posts/${id}`, { method: 'DELETE' })

    emit('deleted', { id })
  } catch (e: any) {
    submitError.value = e?.message ?? 'No se pudo eliminar'
  } finally {
    saving.value = false
  }
}

function onClose() {
  emit('close')
}
</script>
