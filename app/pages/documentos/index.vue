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
          <li class="text-gray-700">Documentos</li>
        </ol>
      </nav>

      <!-- Title + search -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h1 class="text-xl md:text-2xl font-bold">
          Archivo de documentos
          <span class="text-gray-400 text-base font-normal">
            ({{ filtered.length }} categorías)
          </span>
        </h1>

        <div class="relative w-full sm:w-80">
          <label for="q" class="sr-only">Buscar</label>
          <input
            id="q"
            v-model.trim="q"
            type="text"
            placeholder="Buscar categoría o palabras clave…"
            class="w-full border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>
      </div>

      <!-- Hint -->
      <p class="text-sm text-gray-500 mb-3">
        Organizado por carpetas. Entra para ver actas, presupuestos, estatutos y otros archivos.
      </p>

      <!-- Grid -->
      <div class="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
        <NuxtLink
          v-for="c in filtered"
          :key="c.id"
          :to="`/documentos/${c.slug}`"
          class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 md:p-5 hover:shadow transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <div class="flex items-start gap-3">
            <!-- Icon -->
            <div
              :class="[
                'w-10 h-10 rounded-full flex items-center justify-center shrink-0',
                c.colorBg,
                c.colorText
              ]"
            >
              <i :class="['fas', c.icon]"></i>
            </div>

            <!-- Content -->
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <h3 class="text-base md:text-lg font-semibold leading-snug truncate">
                  {{ c.name }}
                </h3>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-800 border border-gray-200">
                  {{ c.items }} docs
                </span>
              </div>

              <p class="mt-1 text-sm text-gray-600 line-clamp-2">
                {{ c.description }}
              </p>

              <div v-if="c.tags?.length" class="mt-2 flex flex-wrap gap-1.5">
                <span
                  v-for="t in c.tags"
                  :key="t"
                  class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700"
                >
                  #{{ t }}
                </span>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="mt-3 flex items-center justify-between text-sm">
            <div class="text-gray-500 inline-flex items-center gap-2">
              <i class="fas fa-calendar-alt"></i>
              <span>Actualizado: {{ c.updated }}</span>
            </div>
            <span class="inline-flex items-center gap-1 text-blue-700">
              Ver carpeta <i class="fas fa-arrow-right"></i>
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- Empty -->
      <div v-if="filtered.length === 0" class="text-gray-500 mt-4">
        No se encontraron categorías para tu búsqueda.
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

definePageMeta({
  layout: 'default',
  path: '/documentos',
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

type Folder = {
  id: number
  slug: string
  name: string
  description: string
  items: number
  updated: string
  icon: string
  colorBg: string
  colorText: string
  tags?: string[]
}

const folders = ref<Folder[]>([
  {
    id: 1,
    slug: 'recibos',
    name: 'Archivo de Recibos',
    description: 'Cuotas de comunidad, agua, luz y otros pagos periódicos.',
    items: 42,
    updated: '15.09.2025',
    icon: 'fa-file-invoice-dollar',
    colorBg: 'bg-amber-100',
    colorText: 'text-amber-700',
    tags: ['cuotas', 'pagos', 'facturas'],
  },
  {
    id: 2,
    slug: 'contabilidad',
    name: 'Documentación Contable',
    description: 'Balances, presupuestos y estados financieros.',
    items: 23,
    updated: '08.09.2025',
    icon: 'fa-calculator',
    colorBg: 'bg-emerald-100',
    colorText: 'text-emerald-700',
    tags: ['presupuestos', 'balances'],
  },
  {
    id: 3,
    slug: 'estatutos',
    name: 'Estatutos de la Comunidad',
    description: 'Normas internas y reglamentos.',
    items: 6,
    updated: '21.07.2025',
    icon: 'fa-scale-balanced',
    colorBg: 'bg-blue-100',
    colorText: 'text-blue-700',
    tags: ['normas'],
  },
  {
    id: 4,
    slug: 'proyectos-tecnicos',
    name: 'Proyectos Técnicos',
    description: 'Planos, memorias y licencias.',
    items: 11,
    updated: '02.09.2025',
    icon: 'fa-drafting-compass',
    colorBg: 'bg-violet-100',
    colorText: 'text-violet-700',
    tags: ['obras', 'planos'],
  },
])

/* =======================
   FILTER
======================= */

const q = ref('')

const filtered = computed(() => {
  const term = q.value.toLowerCase()
  if (!term) return folders.value

  return folders.value.filter(f =>
    f.name.toLowerCase().includes(term) ||
    f.description.toLowerCase().includes(term) ||
    f.tags?.some(t => t.toLowerCase().includes(term))
  )
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
