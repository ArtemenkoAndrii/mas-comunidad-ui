<template>
  <div class="mx-auto max-w-4xl px-4 md:px-6 py-4 md:py-6">
    <!-- Breadcrumbs -->
    <nav aria-label="Breadcrumb" class="mb-4">
      <ol class="flex items-center gap-1 text-sm text-gray-500">
        <li>
          <NuxtLink
            to="/solicitudes"
            class="hover:underline focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded"
          >
            Solicitudes
          </NuxtLink>
        </li>
        <li aria-hidden="true" class="px-1 text-gray-400">/</li>
        <li class="truncate" :title="post?.title || ''">
          <span class="text-gray-700">{{ post?.title || '...' }}</span>
        </li>
      </ol>
    </nav>

    <!-- States -->
    <div v-if="loadingPost" class="text-gray-500">Cargando post...</div>
    <div v-else-if="postError" class="text-red-600">{{ postError }}</div>

    <!-- Post card -->
    <article v-else class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 md:p-5">
      <!-- Header line -->
      <header class="flex items-start justify-between gap-3">
        <!-- Left: icon + title + meta -->
        <div class="flex items-start gap-3 min-w-0">
          <div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-blue-600 text-xl shrink-0">
            <i :class="['fas', iconClassForPost]"></i>
          </div>

          <div class="min-w-0">
            <h1 class="text-lg md:text-xl font-semibold leading-snug break-words">
              {{ post?.title }}
            </h1>

            <div class="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <span class="inline-flex items-center gap-1">
                <i class="fas fa-user-circle"></i>
                <span class="truncate">{{ displayNameFrom(post) }}</span>
              </span>
              <span aria-hidden="true">•</span>
              <span>{{ relativeFromNow(post?.createdAt) }}</span>
            </div>
          </div>
        </div>

        <!-- Right: badges + Edit -->
        <div class="flex flex-col sm:flex-row sm:items-start gap-2 shrink-0">
          <span
            v-if="post?.status"
            :class="[
              'px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide h-6 inline-flex items-center justify-center',
              statusClass(post?.status)
            ]"
          >
            {{ post?.status }}
          </span>

          <span
            v-if="postTag"
            :class="[
              'px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide h-6 inline-flex items-center justify-center',
              postTagColor
            ]"
          >
            {{ postTag }}
          </span>

          <!-- Edit button -->
          <button
            v-if="canEditPost"
            class="h-8 px-3 rounded-md border text-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            @click="openEdit"
            aria-label="Editar solicitud"
          >
            Editar
          </button>
        </div>
      </header>

      <!-- Body -->
      <div class="mt-3">
        <p v-if="post?.text" class="text-gray-800 leading-relaxed whitespace-pre-wrap">
          {{ post.text }}
        </p>
      </div>
      <!-- YouTube preview -->
      <div
        v-if="youtubeId"
        class="mt-3 aspect-video rounded overflow-hidden border"
      >
        <iframe
          class="w-full h-full"
          :src="`https://www.youtube.com/embed/${youtubeId}`"
          title="YouTube preview"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        />
      </div>

      <!-- Tags -->
      <div v-if="post?.tags?.length" class="mt-3 flex flex-wrap gap-2">
        <span
          v-for="t in post.tags"
          :key="t"
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs"
        >
          <span>#</span>{{ t }}
        </span>
      </div>

      <!-- Attachments -->
      <div v-if="post?.attachments?.length" class="mt-4">
        <h3 class="text-sm font-semibold text-gray-700 mb-2">Adjuntos</h3>

        <ul class="space-y-3">
          <li v-for="(a, i) in post.attachments" :key="a.id || i" class="text-sm">
            <!-- IMAGE -->
            <div v-if="attachmentTypeOf(a) === 'IMAGE'" class="flex items-start gap-3">
              <a :href="a.url" target="_blank" rel="noopener" class="shrink-0">
                <img
                  :src="a.url"
                  class="w-28 h-20 object-cover rounded-md border"
                  :alt="a.name || 'image'"
                  loading="lazy"
                />
              </a>
              <div class="min-w-0">
                <a :href="a.url" target="_blank" rel="noopener" class="text-blue-700 hover:underline break-all">
                  {{ a.name || a.url }}
                </a>
                <div class="text-gray-400 text-xs mt-0.5">
                  Imagen
                </div>
              </div>
            </div>

            <!-- YOUTUBE -->
            <div v-else-if="attachmentTypeOf(a) === 'YOUTUBE'" class="space-y-2">
              <div class="aspect-video w-full max-w-xl">
                <iframe
                  v-if="youtubeEmbedUrl(a.url)"
                  class="w-full h-full rounded-md border"
                  :src="youtubeEmbedUrl(a.url)!"
                  title="YouTube video"
                  frameborder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowfullscreen
                />
              </div>
              <a :href="a.url" target="_blank" rel="noopener" class="text-blue-700 hover:underline break-all">
                {{ a.name || a.url }}
              </a>
            </div>

            <!-- PDF / fallback -->
            <div v-else class="flex items-center gap-2">
              <a
                :href="a.url"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 px-2 py-1 rounded-md border border-gray-200 hover:bg-gray-50 text-blue-700 hover:underline"
              >
                <i class="fas fa-paperclip"></i>
                <span class="truncate max-w-[32rem]">{{ a.name || a.url }}</span>
              </a>
              <span class="text-gray-400 text-xs">
                {{ attachmentTypeOf(a) === 'PDF' }}
              </span>
            </div>
          </li>
        </ul>
      </div>

    </article>

    <!-- Comments -->
    <section class="mt-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <h2 class="text-base md:text-lg font-semibold">
          Comentarios <span class="text-gray-400">({{ commentCount }})</span>
        </h2>

        <div class="flex items-center gap-2 text-sm">
          <label class="text-gray-500" for="order">Ordenar:</label>
          <select
            id="order"
            v-model="order"
            class="border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="new">Nuevos</option>
            <option value="old">Antiguos</option>
          </select>

          <button
            class="ml-1 px-3 py-1.5 border rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            @click="scrollToForm"
          >
            Añadir comentario
          </button>
        </div>
      </div>

      <!-- Loader / error -->
      <div v-if="loadingComments" class="text-gray-500">Cargando comentarios...</div>
      <div v-else-if="commentsError" class="text-red-600">{{ commentsError }}</div>

      <!-- List -->
      <ul v-else class="space-y-3">
        <CommentItem
          v-for="node in commentTree"
          :key="node.id"
          :node="node"
          :level="0"
          :sending="creatingComment"
          :replying-to-id="replyingTo"
          :reply-drafts="replyDrafts"

          @reply="openReply"
          @send-reply="sendReply"
          @edit="onEditComment"
          @delete="onDeleteComment"
        />
      </ul>

      <div v-if="!loadingComments && !commentsError && commentTree.length === 0" class="text-gray-500 mt-3">
        No hay comentarios aún.
      </div>

      <!-- New comment -->
      <div ref="formBox" class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 md:p-5 mt-4">
        <form @submit.prevent="submitNewComment()">
          <label class="block text-sm font-medium mb-1" for="new-comment">Nuevo comentario</label>
          <textarea
            id="new-comment"
            v-model.trim="newComment"
            rows="3"
            class="w-full border border-gray-300 rounded-md px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Escribe tu comentario..."
          />
          <div class="flex gap-2">
            <button
              :disabled="creatingComment || !newComment"
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
            >
              {{ creatingComment ? 'Enviando...' : 'Publicar' }}
            </button>
            <span v-if="createError" class="text-red-600 text-sm self-center">{{ createError }}</span>
          </div>
        </form>
      </div>
    </section>

    <!-- Modal form for edit -->
    <PostForm
      v-if="showForm"
      :mode="'edit'"
      :initial="editingPost"
      :communityId="communityIdForForm"
      @close="closeForm"
      @saved="onSaved"
      @deleted="onDeleted"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { extractYouTubeId } from '~/utils/youtube'
import CommentItem from '~/components/CommentItem.vue'
import PostForm from '~/components/PostForm.vue'

definePageMeta({ layout: 'default', path: '/solicitudes/:id' })

type BackendPostType = 'ISSUE' | 'QUESTION'
type Attachment = { url: string; mime: string; name?: string; size?: number }

type AttachmentType = 'IMAGE' | 'PDF' | 'YOUTUBE'

type PostAttachment = {
  id?: string
  type?: AttachmentType
  name?: string
  url: string
}

type BackendPost = {
  id: string
  communityId?: string | null
  title: string
  text?: string | null
  type: BackendPostType
  status?: string | null
  tags?: string[]
  attachments?: PostAttachment[]
  createdAt?: string | null
  authorId?: string | null
  authorName?: string | null
  createdBy?: { displayName?: string } | string | null
  author?: { displayName?: string } | string | null
}

type BackendComment = {
  id: string
  text: string
  attachments?: PostAttachment[]
  parentId?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  authorId?: string | null
  authorName?: string | null
  createdBy?: { displayName?: string } | string | null
  author?: { displayName?: string } | string | null
}

type ViewComment = {
  id: string
  text: string
  attachments?: Attachment[]
  parentId?: string
  createdAt?: string
  updatedAt?: string
  authorId?: string
  authorName?: string
  createdBy?: { displayName?: string } | string
  author?: { displayName?: string } | string
}
type TreeNode = ViewComment & { children: TreeNode[] }

type Authorish = {
  authorName?: string | null
  authorId?: string | null
  createdBy?: { displayName?: string } | string | null
  author?: { displayName?: string } | string | null
}

const route = useRoute()
const { $api } = useNuxtApp()
const postId = computed(() => route.params.id as string)

const post = ref<BackendPost | null>(null)
const loadingPost = ref(false)
const postError = ref<string | null>(null)

const comments = ref<BackendComment[]>([])
const loadingComments = ref(false)
const commentsError = ref<string | null>(null)

const newComment = ref('')
const creatingComment = ref(false)
const createError = ref<string | null>(null)
const replyDrafts = reactive<Record<string, string>>({})
const replyingTo = ref<string | null>(null)

const auth = useAuthStore()
const { auth: authRef, loaded } = storeToRefs(auth)
const communityId = computed(() => authRef.value?.communityId)

const router = useRouter()

const youtubeId = computed(() => {
  if (!post.value?.text) return null
  return extractYouTubeId(post.value.text)
})

const canEditPost = computed(() => {
    console.log('[canEditPost] recompute', {
    loaded: loaded.value,
    isGuest: auth.isGuest,
    postAuthorId: post.value?.authorId,
    principalId: authRef.value?.principalId,
  })
  
  if (!loaded.value) return false
  if (auth.isGuest) return false
  if (!post.value) return false

  return (
    post.value.authorId === authRef.value?.principalId
  )
})

const order = ref<'new' | 'old'>('new')
const commentCount = computed(() => comments.value.length)
const formBox = ref<HTMLElement | null>(null)
function scrollToForm() { formBox.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

function displayNameFrom(x: Authorish | null | undefined): string {
  if (!x) return '—'
  const byFlat = (x.authorName && x.authorName.trim()) ? x.authorName : null
  if (byFlat) return byFlat
  const fromCreatedBy = typeof x.createdBy === 'string' ? x.createdBy : x.createdBy?.displayName
  const fromAuthorObj = typeof x.author === 'string' ? x.author : x.author?.displayName
  return fromCreatedBy || fromAuthorObj || '—'
}

function relativeFromNow(iso?: string | null): string {
  if (!iso) return ''
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return ''
  const minutes = Math.floor((Date.now() - ts) / 60000)
  if (minutes < 1) return 'hace un momento'
  if (minutes < 60) return `hace ${minutes} minutos`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `hace ${hours} horas`
  const days = Math.floor(hours / 24)
  return `hace ${days} días`
}
function prettySize(n?: number) {
  if (n === undefined || n === null) return ''
  const units = ['B','KB','MB','GB']; let i = 0; let v = n
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++ }
  return `${v.toFixed(1)} ${units[i]}`
}
function statusClass(s?: string | null) {
  const k = (s || '').toUpperCase()
  if (k === 'NEW') return 'bg-blue-100 text-blue-800 border border-blue-200'
  if (k === 'IN_PROGRESS') return 'bg-amber-100 text-amber-800 border border-amber-200'
  if (k === 'CLOSED') return 'bg-emerald-100 text-emerald-800 border border-emerald-200'
  return 'bg-gray-100 text-gray-700 border border-gray-200'
}
const iconClassForPost = computed(() => post.value?.type === 'ISSUE' ? 'fa-triangle-exclamation' : 'fa-question-circle')
const postTag = computed(() => post.value ? (post.value.type === 'ISSUE' ? 'Problema' : 'Pregunta') : '')
const postTagColor = computed(() => post.value ? (post.value.type === 'ISSUE' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white') : '')

async function fetchPost() {
  try {
    loadingPost.value = true; postError.value = null
    post.value = await $api<BackendPost>(`/posts/${postId.value}`)
  } catch (e: any) {
    console.error(e); postError.value = e?.message || 'Error al cargar el post'; post.value = null
  } finally { loadingPost.value = false }
}
async function fetchComments() {
  try {
    loadingComments.value = true; commentsError.value = null
    comments.value = await $api<BackendComment[]>(`/posts/${postId.value}/comments`)
  } catch (e: any) {
    console.error(e); commentsError.value = e?.message || 'Error al cargar comentarios'; comments.value = []
  } finally { loadingComments.value = false }
}

const commentTree = computed<TreeNode[]>(() => {
  const items = comments.value || []
  const map = new Map<string, TreeNode>()
  const roots: TreeNode[] = []

  for (const c of items) {
    map.set(c.id, {
      id: c.id,
      text: c.text,
      parentId: c.parentId ?? undefined,
      createdAt: c.createdAt ?? undefined,
      updatedAt: c.updatedAt ?? undefined,
      authorId: c.authorId ?? undefined,
      authorName: c.authorName ?? undefined,
      createdBy: c.createdBy ?? undefined,
      author: c.author ?? undefined,
      children: []
    })
  }
  for (const c of items) {
    const node = map.get(c.id)!
    const parent = c.parentId ? map.get(c.parentId) : undefined
    if (parent) parent.children.push(node)
    else roots.push(node)
  }

  const asc = (a: TreeNode, b: TreeNode) =>
    new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime()
  const desc = (a: TreeNode, b: TreeNode) => -asc(a, b)

  const sortChildren = (n: TreeNode) => {
    n.children.sort(asc)
    n.children.forEach(sortChildren)
  }
  roots.forEach(sortChildren)

  roots.sort(order.value === 'new' ? desc : asc)
  return roots
})

async function createComment(payload: { text: string; parentId?: string | null }) {
  if (auth.isGuest) {
    const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
    return navigateTo(`/login?redirect=${redirect}`)
  }

  createError.value = null; creatingComment.value = true
  try {
    await $api(`/posts/${postId.value}/comments`, {
      method: 'POST',
      body: { text: payload.text, attachments: null, parentId: payload.parentId ?? null }
    })
    await fetchComments()
  } catch (e: any) {
    console.error(e); createError.value = e?.message || 'No se pudo crear el comentario'
  } finally { creatingComment.value = false }
}
async function submitNewComment() {
  if (!newComment.value) return
  const text = newComment.value
  newComment.value = ''
  await createComment({ text })
}
function openReply(id: string | null) { replyingTo.value = id }
async function sendReply(id: string) {
  const text = (replyDrafts[id] || '').trim()
  if (!text) return
  replyDrafts[id] = ''
  replyingTo.value = null
  await createComment({ text, parentId: id })
}

onMounted(async () => { await Promise.all([fetchPost(), fetchComments()]) })
watch(postId, async () => { await Promise.all([fetchPost(), fetchComments()]) })

/* ---------- Edit (modal) ---------- */
const showForm = ref(false)
const editingPost = ref<any | null>(null)
const communityIdForForm = ref('')

async function openEdit() {
  if (auth.isGuest) {
    const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
    return navigateTo(`/login?redirect=${redirect}`)
  }

  if (!post.value) return
  editingPost.value = {
    id: post.value.id,
    title: post.value.title,
    text: post.value.text ?? '',
    type: post.value.type,
    status: post.value.status ?? '',
    tags: post.value.tags ?? [],
    attachments: post.value.attachments ?? []
  }
  communityIdForForm.value = post.value?.communityId!
  showForm.value = true
}
function closeForm() { showForm.value = false }
async function onSaved() {
  showForm.value = false
  await fetchPost()
}
async function onDeleted() {
  showForm.value = false
  await navigateTo('/solicitudes')
}

function attachmentTypeOf(a: PostAttachment): AttachmentType | 'UNKNOWN' {
  if (a.type) return a.type
  const u = (a.url || '').toLowerCase()
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'YOUTUBE'
  if (u.endsWith('.pdf')) return 'PDF'
  if (u.match(/\.(png|jpg|jpeg|gif|webp)(\?|#|$)/)) return 'IMAGE'
  return 'UNKNOWN'
}

function youtubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url)
    // youtu.be/<id>
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim()
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
    }
    // youtube.com/watch?v=<id>
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v')
      if (id) return `https://www.youtube-nocookie.com/embed/${id}`
      // youtube.com/shorts/<id>
      const m = u.pathname.match(/\/shorts\/([^/]+)/)
      if (m?.[1]) return `https://www.youtube-nocookie.com/embed/${m[1]}`
      // youtube.com/embed/<id>
      const e = u.pathname.match(/\/embed\/([^/]+)/)
      if (e?.[1]) return `https://www.youtube-nocookie.com/embed/${e[1]}`
    }
    return null
  } catch {
    return null
  }
}

async function onEditComment(payload: { id: string; text: string }) {
  if (auth.isGuest) {
    const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
    return navigateTo(`/login?redirect=${redirect}`)
  }

  try {
    await $api(`/comments/${payload.id}`, {
      method: 'PATCH',
      body: { text: payload.text }
    })
    await fetchComments()
  } catch (e: any) {
    console.error(e)
    alert(e?.message || 'No se pudo editar el comentario')
  }
}

async function onDeleteComment(payload: { id: string }) {
  if (auth.isGuest) {
    const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
    return navigateTo(`/login?redirect=${redirect}`)
  }

  try {
    await $api(`/comments/${payload.id}`, {
      method: 'DELETE'
    })
    await fetchComments()
  } catch (e: any) {
    console.error(e)
    alert(e?.message || 'No se pudo eliminar el comentario')
  }
}

</script>
