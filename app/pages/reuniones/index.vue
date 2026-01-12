<template>
  <div class="mx-auto max-w-5xl px-4 md:px-6 py-10">

    <!-- 👤 GUEST -->
    <div
      v-if="pageMode === 'guest'"
      class="flex flex-col items-center justify-center text-center gap-4"
    >
      <h1 class="text-xl md:text-2xl font-semibold">
        Acceso restringido
      </h1>

      <p class="text-gray-600 max-w-md">
        Para ver esta página, por favor regístrate o inicia sesión.
      </p>

      <NuxtLink
        to="/login"
        class="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition"
      >
        Registrarse / Iniciar sesión
      </NuxtLink>
    </div>

    <!-- 🚧 WIP -->
    <div
      v-else-if="pageMode === 'wip'"
      class="flex flex-col items-center justify-center text-center gap-3"
    >
      <h1 class="text-xl md:text-2xl font-semibold">
        Página en desarrollo
      </h1>

      <p class="text-gray-600 max-w-md">
        Esta sección estará disponible próximamente para tu comunidad.
      </p>
    </div>

    <!-- ✅ CONTENT -->
    <div v-else>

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
          <li class="text-gray-700">Reuniones</li>
        </ol>
      </nav>

      <!-- Title + actions -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h1 class="text-xl md:text-2xl font-bold">
          Archivo de Juntas
          <span class="text-gray-400 text-base font-normal">
            ({{ filtered.length }})
          </span>
        </h1>

        <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <!-- Estado -->
          <select v-model="estado" class="border border-gray-300 rounded-md px-3 py-2 text-sm">
            <option value="Todos">Todas</option>
            <option value="Programada">Programadas</option>
            <option value="Celebrada">Celebradas</option>
            <option value="Cancelada">Canceladas</option>
          </select>

          <!-- Tipo -->
          <select v-model="tipo" class="border border-gray-300 rounded-md px-3 py-2 text-sm">
            <option value="Todos">Todos los tipos</option>
            <option value="Junta General Ordinaria">Junta General Ordinaria</option>
            <option value="Junta Extraordinaria">Junta Extraordinaria</option>
          </select>

          <!-- Buscar -->
          <input
            v-model.trim="q"
            type="text"
            placeholder="Buscar..."
            class="border border-gray-300 rounded-md px-3 py-2 text-sm w-full sm:w-64"
          />

          <!-- Orden -->
          <select v-model="orden" class="border border-gray-300 rounded-md px-3 py-2 text-sm">
            <option value="desc">Más recientes</option>
            <option value="asc">Más antiguas</option>
          </select>
        </div>
      </div>

      <!-- List -->
      <ul class="space-y-3">
        <li
          v-for="m in paged"
          :key="m.id"
          class="bg-white border border-gray-200 rounded-lg p-4"
        >
          <div class="flex items-start gap-3">
            <div class="font-semibold">
              {{ m.tipo }}
            </div>
            <span class="text-sm text-gray-500">
              {{ prettyDate(m.fecha) }} · {{ m.estado }}
            </span>
          </div>

          <p class="mt-1 text-gray-600">
            {{ m.resumen }}
          </p>
        </li>
      </ul>

      <!-- Empty -->
      <div v-if="filtered.length === 0" class="text-gray-500 mt-4">
        No hay juntas que coincidan con tu búsqueda.
      </div>

      <!-- Pagination -->
      <div v-if="pages > 1" class="flex justify-end gap-2 mt-4">
        <button
          class="px-3 py-1 border rounded disabled:opacity-50"
          :disabled="page === 1"
          @click="page--"
        >
          Anterior
        </button>
        <span class="text-sm text-gray-600">
          Página {{ page }} de {{ pages }}
        </span>
        <button
          class="px-3 py-1 border rounded disabled:opacity-50"
          :disabled="page === pages"
          @click="page++"
        >
          Siguiente
        </button>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

definePageMeta({
  layout: 'default',
  path: '/reuniones',
})

/* =======================
   ACCESS CONTROL
======================= */

const auth = useAuthStore()

const ALLOWED_COMMUNITY_ID = '41caabc5-5264-42ef-86ac-3a68c7662c8e'

type PageMode = 'guest' | 'wip' | 'content'

const pageMode = computed<PageMode>(() => {
  if (auth.isGuest) return 'guest'
  if (auth.community?.id !== ALLOWED_COMMUNITY_ID) return 'wip'
  return 'content'
})

/* =======================
   DOMAIN
======================= */

type Estado = 'Programada' | 'Celebrada' | 'Cancelada'
type Tipo = 'Junta General Ordinaria' | 'Junta Extraordinaria'

type Reunion = {
  id: number
  fecha: string
  tipo: Tipo
  estado: Estado
  resumen?: string
}

const reuniones = ref<Reunion[]>([
  {
    id: 1,
    fecha: '2024-06-15',
    tipo: 'Junta Extraordinaria',
    estado: 'Celebrada',
    resumen: 'Aprobada la reparación del ascensor.',
  },
  {
    id: 2,
    fecha: '2024-09-28',
    tipo: 'Junta General Ordinaria',
    estado: 'Celebrada',
    resumen: 'Aprobados los presupuestos.',
  },
])

/* =======================
   FILTERS + PAGINATION
======================= */

const q = ref('')
const estado = ref<'Todos' | Estado>('Todos')
const tipo = ref<'Todos' | Tipo>('Todos')
const orden = ref<'asc' | 'desc'>('desc')

const filtered = computed(() => {
  return reuniones.value
    .filter(r => (estado.value === 'Todos' || r.estado === estado.value))
    .filter(r => (tipo.value === 'Todos' || r.tipo === tipo.value))
    .filter(r =>
      !q.value ||
      r.resumen?.toLowerCase().includes(q.value.toLowerCase())
    )
    .sort((a, b) =>
      orden.value === 'asc'
        ? +new Date(a.fecha) - +new Date(b.fecha)
        : +new Date(b.fecha) - +new Date(a.fecha)
    )
})

const page = ref(1)
const pageSize = 8

const pages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / pageSize))
)

const paged = computed(() => {
  const start = (page.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})

const prettyDate = (iso: string) => {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('es-ES')
}
</script>
