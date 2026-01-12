<template>
  <div class="mx-auto max-w-4xl">
    <!-- Заголовок + действие -->
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
      <h2 class="text-xl md:text-2xl font-bold">Lista de solicitudes</h2>
      <button
        @click="openCreate"
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm transition w-full sm:w-auto"
        aria-label="Crear nueva solicitud"
      >
        + Nueva solicitud
      </button>
    </div>

    <!-- Фильтры -->
    <div class="flex gap-2 overflow-x-auto pb-2 mb-4">
      <button
        v-for="tipo in tipos"
        :key="tipo"
        @click="cambiarFiltro(tipo)"
        :class="[
          'shrink-0 px-4 py-1 border rounded whitespace-nowrap transition font-medium',
          filtroActivo === tipo
            ? 'bg-blue-600 text-white border-blue-600'
            : 'hover:bg-gray-200 text-gray-700'
        ]"
      >
        {{ tipo }}
      </button>
    </div>

    <!-- Поиск + сортировка -->
    <div class="flex flex-col sm:flex-row gap-2 mb-6">
      <input
        v-model="search"
        type="text"
        placeholder="Buscar solicitud..."
        class="border border-gray-300 rounded px-3 py-2 w-full sm:w-64 shadow-sm"
        aria-label="Buscar"
      />
      <select
        v-model="orderBy"
        class="border border-gray-300 rounded px-3 py-2 w-full sm:w-auto shadow-sm"
        aria-label="Ordenar"
      >
        <option value="new">Ordenar por: Nuevas</option>
        <option value="old">Antiguas</option>
        <option value="alpha">Alfabeto</option>
      </select>
    </div>

    <!-- Loading / Error -->
    <div v-if="loading" class="text-center text-gray-500 mt-8">Cargando...</div>
    <div v-else-if="error" class="text-center text-red-600 mt-8">{{ error }}</div>

    <!-- Cards -->
    <div v-else-if="paginated.length" class="space-y-4">
      <SolicitudCard
        v-for="card in paginated"
        :key="card.id"
        v-bind="card"
        @edit="openEdit(card)"
      />
    </div>
    <div v-else class="text-center text-gray-500 mt-8">
      No hay solicitudes que coincidan con los criterios seleccionados.
    </div>

    <!-- Пагинация -->
    <div class="flex justify-center mt-6">
      <button
        @click="pagina--"
        :disabled="pagina === 1"
        class="px-3 py-1 border rounded mr-2 disabled:opacity-50"
      >
        Anterior
      </button>
      <button
        @click="pagina++"
        :disabled="pagina * porPagina >= filtradasOrdenadas.length"
        class="px-3 py-1 border rounded disabled:opacity-50"
      >
        Siguiente
      </button>
    </div>

    <!-- Модалка формы -->
    <PostForm
      v-if="showForm"
      :mode="formMode"
      :initial="editingPost"
      :communityId="communityId || ''"
      @close="closeForm"
      @saved="onSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import SolicitudCard from '~/components/SolicitudCard.vue'
import PostForm from '~/components/PostForm.vue'

definePageMeta({ layout: 'default' })

type BackendPostType = 'ISSUE' | 'QUESTION'
type UiTipo = 'Todos' | 'Problema' | 'Pregunta'

interface BackendPost {
  id: string
  communityId: string
  authorId?: string | null
  authorName?: string | null
  type: BackendPostType
  title: string
  text?: string | null
  status?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

interface CardVM {
  id: string
  title: string
  tag: string
  tagColor: string
  status?: string
  statusColor?: string
  text?: string
  authorId?: string
  authorName?: string
  time: string
  createdAtTs: number
}

const tipos: UiTipo[] = ['Todos', 'Problema', 'Pregunta']
const filtroActivo = ref<UiTipo>('Todos')
const search = ref('')
const orderBy = ref<'new' | 'old' | 'alpha'>('new')

const pagina = ref(1)
const porPagina = 3

const loading = ref(false)
const error = ref<string | null>(null)

const { $api } = useNuxtApp()

const posts = ref<BackendPost[]>([])

const auth = useAuthStore()
const { auth: authRef, loaded } = storeToRefs(auth)

const communityId = computed(() => authRef.value?.communityId)

const router = useRouter()

const backendTypeToUi = (t: BackendPostType): { tag: UiTipo, color: string } => {
  if (t === 'ISSUE') return { tag: 'Problema', color: 'bg-red-600 text-white' }
  return { tag: 'Pregunta', color: 'bg-amber-500 text-white' }
}

function statusColor(s?: string | null): string {
  const key = (s || '').toUpperCase()
  switch (key) {
    case 'NEW':         return 'bg-blue-100 text-blue-800 border border-blue-200'
    case 'IN_PROGRESS': return 'bg-amber-100 text-amber-800 border border-amber-200'
    case 'CLOSED':      return 'bg-emerald-100 text-emerald-800 border border-emerald-200'
    default:            return 'bg-gray-100 text-gray-700 border border-gray-200'
  }
}

const uiToBackendTypes = (ui: UiTipo): BackendPostType[] => {
  switch (ui) {
    case 'Problema':  return ['ISSUE']
    case 'Pregunta':  return ['QUESTION']
    default: return ['ISSUE', 'QUESTION']
  }
}

function pickAuthorName(p: BackendPost): string {
  return (p.authorName && p.authorName.trim()) ? p.authorName : '—'
}

function relativeFromNow(iso?: string | null): string {
  if (!iso) return ''
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return ''
  const diffMs = Date.now() - ts
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'hace un momento'
  if (minutes < 60) return `hace ${minutes} minutos`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `hace ${hours} horas`
  const days = Math.floor(hours / 24)
  return `hace ${days} días`
}

const cards = computed<CardVM[]>(() => {
  return posts.value.map((p) => {
    const map = backendTypeToUi(p.type)
    const ts = p.createdAt ? new Date(p.createdAt).getTime() : 0
    return {
      id: p.id,
      title: p.title,
      tag: map.tag,
      tagColor: map.color,
      status: p.status ?? undefined,
      statusColor: statusColor(p.status),
      text: p.text ?? undefined,
      authorId: p.authorId ?? undefined,
      authorName: pickAuthorName(p),
      time: relativeFromNow(p.createdAt),
      createdAtTs: Number.isNaN(ts) ? 0 : ts,
    }
  })
})

const filtradasOrdenadas = computed(() => {
  const q = search.value.toLowerCase()

  let arr = cards.value.filter(card => {
    const matchFiltro = filtroActivo.value === 'Todos' || card.tag === filtroActivo.value
    if (!q) return matchFiltro
    const inTitle = card.title?.toLowerCase().includes(q)
    const inText = card.text?.toLowerCase().includes(q)
    return matchFiltro && (inTitle || inText)
  })

  if (orderBy.value === 'alpha') {
    arr = [...arr].sort((a, b) => a.title.localeCompare(b.title))
  } else if (orderBy.value === 'new') {
    arr = [...arr].sort((a, b) => b.createdAtTs - a.createdAtTs)
  } else {
    arr = [...arr].sort((a, b) => a.createdAtTs - b.createdAtTs)
  }
  return arr
})

const paginated = computed(() => {
  const start = (pagina.value - 1) * porPagina
  return filtradasOrdenadas.value.slice(start, start + porPagina)
})

function cambiarFiltro(tipo: UiTipo) {
  filtroActivo.value = tipo
  pagina.value = 1
}

async function fetchPosts() {
  if (!loaded.value) return

  if (!communityId.value) {
    posts.value = []
    return
  }

  try {
    loading.value = true
    error.value = null

    const types = uiToBackendTypes(filtroActivo.value)
    const requests = types.map((t) =>
      $api<BackendPost[]>('/posts', {
        method: 'GET',
        params: { communityId: communityId.value!, type: t }
      })
    )
    if (requests.length === 0) { posts.value = []; return }

    const results = await Promise.all(requests)
    posts.value = results.flat()
  } catch (e: any) {
    console.error(e)
    error.value = e?.message || 'Error al cargar las solicitudes'
    posts.value = []
  } finally {
    loading.value = false
  }
}

watch([search, orderBy], () => {
  pagina.value = 1
})

watch(
  () => [loaded.value, communityId.value, filtroActivo.value],
  () => {
    if (!loaded.value || !communityId.value) return

    pagina.value = 1
    fetchPosts().catch(() => {})
  },
  { immediate: true }
)

// --- modal state
const showForm = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const editingPost = ref<any | null>(null)

function openCreate() {
  if (auth.isGuest) {
    const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
    return navigateTo(`/login?redirect=${redirect}`)
  }
  
  formMode.value = 'create'
  editingPost.value = null
  showForm.value = true
}

function openEdit(post: any) {
  formMode.value = 'edit'
  editingPost.value = post
  showForm.value = true
}

function closeForm() {
  showForm.value = false
}

async function onSaved(_evt: { id: string }) {
  showForm.value = false
  await fetchPosts()
}
</script>
