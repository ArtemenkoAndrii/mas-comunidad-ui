<template>
  <div class="mx-auto max-w-5xl px-4 md:px-6 py-4 md:py-6">
    <!-- Breadcrumbs -->
    <nav aria-label="Breadcrumb" class="mb-4">
      <ol class="flex items-center gap-1 text-sm text-gray-500">
        <li>
          <NuxtLink
            to="/"
            class="hover:underline focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded"
          >
            Inicio
          </NuxtLink>
        </li>
        <li aria-hidden="true" class="px-1 text-gray-400">/</li>
        <li class="text-gray-700">Vecinos</li>
      </ol>
    </nav>

    <!-- Title + Actions -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
      <h1 class="text-xl md:text-2xl font-bold">
        Lista de vecinos
        <span class="text-gray-400 text-base font-normal">
          ({{ filtered.length }})
        </span>
      </h1>

      <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
        <select
          v-model="roleFilter"
          class="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="Todos">Todos</option>
          <option value="Propietario">Propietario/a</option>
          <option value="Arrendatario">Arrendatario/a</option>
        </select>

        <div class="relative flex-1 sm:flex-initial">
          <input
            v-model.trim="q"
            type="text"
            placeholder="Buscar vecino o vivienda..."
            class="w-full sm:w-80 border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-gray-500">
      Cargando vecinos…
    </div>

    <!-- Error -->
    <div v-else-if="error" class="text-red-600">
      {{ error }}
    </div>

    <!-- List -->
    <ul v-else class="space-y-3">
      <li
        v-for="v in paged"
        :key="v.id"
        class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 md:p-5"
      >
        <div class="flex items-start gap-3">
          <!-- Avatar -->
          <div
            v-if="v.avatarUrl"
            class="w-10 h-10 rounded-full overflow-hidden shrink-0"
          >
            <img
              :src="v.avatarUrl"
              alt=""
              class="w-full h-full object-cover"
            />
          </div>

          <div
            v-else
            class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 font-semibold shrink-0"
          >
            {{ initials(v.name) }}
          </div>

          <!-- Info -->
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h3 class="text-base md:text-lg font-semibold break-words">
                {{ v.name }}
              </h3>

              <span
                :class="[
                  'px-2 py-0.5 rounded-full text-[11px] font-semibold border',
                  v.role.startsWith('Propiet')
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-violet-100 text-violet-800 border-violet-200'
                ]"
              >
                {{ v.role }}
              </span>
            </div>

            <div class="mt-1 text-sm text-gray-500">
              Vivienda:
              <span class="font-medium text-gray-700">
                {{ v.unit }}
              </span>
            </div>
          </div>
        </div>
      </li>
    </ul>

    <!-- Empty -->
    <div v-if="!loading && filtered.length === 0" class="text-gray-500 mt-4">
      No se encontraron vecinos para tu búsqueda.
    </div>

    <!-- Pagination -->
    <div
      v-if="pages > 1"
      class="flex items-center justify-end gap-2 mt-4"
    >
      <button
        class="px-3 py-1.5 rounded-md border text-sm hover:bg-gray-50 disabled:opacity-50"
        :disabled="page === 1"
        @click="page--"
      >
        Anterior
      </button>

      <span class="text-sm text-gray-600">
        Página {{ page }} de {{ pages }}
      </span>

      <button
        class="px-3 py-1.5 rounded-md border text-sm hover:bg-gray-50 disabled:opacity-50"
        :disabled="page === pages"
        @click="page++"
      >
        Siguiente
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: 'default', path: '/vecinos' })

const { $api } = useNuxtApp()

/* =======================
 * Stores
 * ======================= */
const auth = useAuthStore()

/* =======================
 * API types
 * ======================= */
type ApiUser = {
  id: number
  displayName: string
  apartment: string
  avatarUrl?: string | null
  role: 'TENANT' | 'OWNER' | 'PRESIDENT' | 'ADMIN'
  isActive: boolean
}

/* =======================
 * UI types
 * ======================= */
type NeighborRole =
  | 'Propietario/a'
  | 'Arrendatario/a'
  | 'Administrador'
  | 'Presidente'

type Neighbor = {
  id: number
  name: string
  unit: string
  role: NeighborRole
  avatarUrl?: string | null
}

/* =======================
 * State
 * ======================= */
const vecinos = ref<Neighbor[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const q = ref('')
const roleFilter = ref<'Todos' | 'Propietario' | 'Arrendatario'>('Todos')

const page = ref(1)
const pageSize = 8

/* =======================
 * Derived auth state
 * ======================= */
const communityId = computed(() => auth.community?.id)

/* =======================
 * Watch auth → load data
 * ======================= */
watch(
  () => auth.loaded,
  (loaded) => {
    if (loaded && communityId.value) {
      loadNeighbors()
    }
  },
  { immediate: true }
)

/* =======================
 * API
 * ======================= */
async function loadNeighbors() {
  if (!communityId.value) return

  loading.value = true
  error.value = null

  try {
    const data = await $api<ApiUser[]>('/users', {
      query: { communityId: communityId.value }
    })

    vecinos.value = data
      .filter(u => u.isActive)
      .map(toNeighbor)
      .filter(Boolean) as Neighbor[]
  } catch (e) {
    console.error(e)
    error.value = 'No se pudo cargar la lista de vecinos'
  } finally {
    loading.value = false
  }
}

/* =======================
 * Mapping
 * ======================= */
function toNeighbor(u: ApiUser): Neighbor | null {
  switch (u.role) {
    case 'OWNER':
      return {
        id: u.id,
        name: u.displayName,
        unit: u.apartment,
        role: 'Propietario/a',
        avatarUrl: u.avatarUrl
      }

    case 'TENANT':
      return {
        id: u.id,
        name: u.displayName,
        unit: u.apartment,
        role: 'Arrendatario/a',
        avatarUrl: u.avatarUrl
      }

    case 'ADMIN':
      return {
        id: u.id,
        name: u.displayName,
        unit: u.apartment,
        role: 'Administrador',
        avatarUrl: u.avatarUrl
      }

    case 'PRESIDENT':
      return {
        id: u.id,
        name: u.displayName,
        unit: u.apartment,
        role: 'Presidente',
        avatarUrl: u.avatarUrl
      }

    default:
      return null
  }
}

/* =======================
 * Computed
 * ======================= */
const normalizedRole = (r: NeighborRole) => {
  if (r === 'Propietario/a' || r === 'Presidente') return 'Propietario'
  if (r === 'Arrendatario/a') return 'Arrendatario'
  return 'Otros'
}

const filtered = computed(() => {
  const term = q.value.toLowerCase()
  return vecinos.value.filter(v => {
    const matchesText =
      !term ||
      v.name.toLowerCase().includes(term) ||
      v.unit.toLowerCase().includes(term)

    const matchesRole =
      roleFilter.value === 'Todos'
        ? true
        : normalizedRole(v.role) === roleFilter.value

    return matchesText && matchesRole
  })
})

const pages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / pageSize))
)

const paged = computed(() => {
  if (page.value > pages.value) page.value = pages.value
  const start = (page.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})

/* =======================
 * Utils
 * ======================= */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(s => s[0]?.toUpperCase() ?? '')
    .join('')
}
</script>
