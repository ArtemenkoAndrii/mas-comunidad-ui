<template>
  <li
    :class="[
      'bg-white border border-gray-200 rounded-lg shadow-sm p-4 md:p-5',
      level ? 'ml-6 pl-4 thread-line' : ''
    ]"
  >
    <div class="flex items-start gap-3">
      <!-- Avatar -->
      <div
        class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 shrink-0"
      >
        <i class="fas fa-user"></i>
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <!-- Meta -->
        <div class="flex items-center justify-between text-xs text-gray-500">
          <!-- Left: author + time -->
          <div class="flex items-center gap-2 min-w-0">
            <span class="font-medium text-gray-700 truncate">
              {{ authorFrom(node) }}
            </span>
            <span aria-hidden="true">•</span>
            <span>
              {{ relativeFromNow(node.updatedAt || node.createdAt) }}
            </span>
            <span
              v-if="node.updatedAt && node.updatedAt !== node.createdAt"
              class="text-gray-400"
            >
              · editado
            </span>
          </div>

          <!-- Right: actions -->
          <div v-if="canEdit" class="relative">
            <button
              class="p-1 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @click="toggleMenu"
              aria-label="Acciones"
              type="button"
            >
              <i class="fas fa-ellipsis-h"></i>
            </button>

            <!-- Dropdown -->
            <div
              v-if="openMenu"
              class="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow z-10"
            >
              <button
                class="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                @click="startEdit"
                type="button"
              >
                Editar
              </button>
              <button
                class="block w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-50"
                @click="confirmDelete"
                type="button"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>

        <!-- Text / Edit -->
        <div class="mt-1">
          <!-- Edit mode -->
          <div v-if="isEditing">
            <textarea
              v-model="editDraft"
              rows="3"
              class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div class="mt-2 flex gap-2">
              <button
                class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm
                       disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
                @click="saveEdit"
                :disabled="sending || !editDraft.trim() || editDraft.trim() === node.text.trim()"
                type="button"
              >
                {{ sending ? 'Guardando...' : 'Guardar' }}
              </button>
              <button
                class="border px-3 py-1.5 rounded-md text-sm
                       focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                @click="cancelEdit"
                :disabled="sending"
                type="button"
              >
                Cancelar
              </button>
            </div>
          </div>

          <!-- View mode -->
          <p v-else class="whitespace-pre-wrap text-sm leading-relaxed break-words">
            {{ node.text }}
          </p>
        </div>

        <!-- Attachments -->
        <ul v-if="node.attachments?.length" class="mt-2 space-y-1">
          <li
            v-for="(a, i) in node.attachments"
            :key="i"
            class="text-sm flex items-center gap-2"
          >
            <a
              :href="a.url"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 px-2 py-1 rounded-md border border-gray-200 hover:bg-gray-50
                     text-blue-700 hover:underline focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <i class="fas fa-paperclip"></i>
              <span class="truncate">{{ a.name || a.url }}</span>
            </a>
            <span class="text-gray-400">
              {{ a.mime }} <span v-if="a.size">· {{ prettySize(a.size) }}</span>
            </span>
          </li>
        </ul>

        <!-- Actions -->
        <div class="mt-2 flex items-center gap-3">
          <button
            v-if="!isEditing"
            class="text-xs text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded"
            @click="$emit('reply', node.id)"
            type="button"
          >
            Responder
          </button>

          <button
            v-if="isEditing"
            class="text-xs text-gray-500 hover:underline focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 rounded"
            @click="cancelEdit"
            type="button"
          >
            Cancelar edición
          </button>
        </div>

        <!-- Reply form -->
        <form
          v-if="isReplying && !isEditing"
          class="mt-3"
          @submit.prevent="$emit('send-reply', node.id)"
        >
          <textarea
            rows="2"
            class="w-full border border-gray-300 rounded-md px-3 py-2 mb-2 text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Tu respuesta..."
            v-model="draft"
          />
          <div class="flex gap-2">
            <button
              class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm
                     disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
              :disabled="sending || !draft"
              type="submit"
            >
              {{ sending ? 'Enviando...' : 'Responder' }}
            </button>
            <button
              type="button"
              class="px-3 py-1.5 rounded-md text-sm border
                     focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
              @click="cancelReply"
              :disabled="sending"
            >
              Cancelar
            </button>
          </div>
        </form>

        <!-- Children -->
        <ul v-if="node.children?.length" class="mt-3 space-y-3">
          <CommentItem
            v-for="child in node.children"
            :key="child.id"
            :node="child"
            :level="level + 1"
            :sending="sending"
            :replying-to-id="replyingToId"
            :reply-drafts="replyDrafts"
            @reply="$emit('reply', $event)"
            @send-reply="$emit('send-reply', $event)"
            @edit="$emit('edit', $event)"
            @delete="$emit('delete', $event)"
          />
        </ul>
      </div>
    </div>
  </li>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'

type Attachment = { url: string; mime: string; name?: string; size?: number }
type BackendComment = {
  id: string
  text: string
  attachments?: Attachment[]
  parentId?: string | null
  createdAt?: string
  updatedAt?: string
  authorId?: string
  authorName?: string
  createdBy?: { displayName?: string } | string | null
  author?: { displayName?: string } | string | null
}
type CommentNode = BackendComment & { children: CommentNode[] }

const props = defineProps<{
  node: CommentNode
  level: number
  sending?: boolean
  replyingToId?: string | null
  replyDrafts?: Record<string, string>
}>()

const emit = defineEmits<{
  (e: 'reply', id: string | null): void
  (e: 'send-reply', id: string): void
  (e: 'edit', payload: { id: string; text: string }): void
  (e: 'delete', payload: { id: string }): void
}>()

const auth = useAuthStore()

const canEdit = computed(() => {
  if (auth.isGuest) return false
  return props.node.authorId === auth.auth?.principalId
})

const openMenu = ref(false)
function toggleMenu() {
  openMenu.value = !openMenu.value
}

const isEditing = ref(false)
const editDraft = ref(props.node.text)

watch(
  () => props.node.text,
  (v) => {
    if (!isEditing.value) editDraft.value = v
  }
)

function startEdit() {
  openMenu.value = false
  editDraft.value = props.node.text
  isEditing.value = true
}

function cancelEdit() {
  isEditing.value = false
  editDraft.value = props.node.text
}

function saveEdit() {
  const text = editDraft.value.trim()
  if (!text) return
  if (text === props.node.text.trim()) {
    isEditing.value = false
    return
  }
  openMenu.value = false
  emit('edit', { id: props.node.id, text })
  isEditing.value = false
}

function confirmDelete() {
  openMenu.value = false
  const ok = window.confirm('¿Eliminar este comentario? Esta acción no se puede deshacer.')
  if (!ok) return
  emit('delete', { id: props.node.id })
}

function authorFrom(x: BackendComment | null | undefined): string {
  if (!x) return '—'
  if (x.authorName) return x.authorName
  const fromCreatedBy = typeof x.createdBy === 'string' ? x.createdBy : x.createdBy?.displayName
  const fromAuthor = typeof x.author === 'string' ? x.author : x.author?.displayName
  return fromCreatedBy || fromAuthor || '—'
}

function relativeFromNow(iso?: string): string {
  if (!iso) return ''
  const now = Date.now()
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return ''
  const minutes = Math.floor((now - ts) / 60000)
  if (minutes < 1) return 'hace un momento'
  if (minutes < 60) return `hace ${minutes} minutos`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `hace ${hours} horas`
  const days = Math.floor(hours / 24)
  return `hace ${days} días`
}

function prettySize(n?: number) {
  if (n === undefined || n === null) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let v = n
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i++
  }
  return `${v.toFixed(1)} ${units[i]}`
}

const isReplying = computed(() => props.replyingToId === props.node.id)
const draft = computed({
  get: () => props.replyDrafts?.[props.node.id] || '',
  set: (v: string) => {
    if (props.replyDrafts) props.replyDrafts[props.node.id] = v
  }
})

function cancelReply() {
  if (props.replyDrafts) props.replyDrafts[props.node.id] = ''
  emit('reply', null)
}
</script>

<style scoped>
.thread-line {
  position: relative;
}
.thread-line::before {
  content: '';
  position: absolute;
  left: -1rem;
  top: 0.5rem;
  bottom: 0.5rem;
  width: 2px;
  background: #e5e7eb; /* gray-200 */
  border-radius: 2px;
}
</style>
