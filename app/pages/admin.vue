<template>
  <div class="bg-gray-100 min-h-screen flex flex-col">
    <!-- Header -->
    <header class="bg-gray-800 text-white px-6 py-4 shadow flex justify-between items-center border-b border-gray-700">
      <NuxtLink to="/" class="flex items-center gap-2 hover:opacity-80 transition focus:outline-none">
        <img src="/logo.svg" alt="Logo" class="w-7 h-7" />
        <span class="text-xl md:text-2xl font-semibold">Haciendo del Mar</span>
      </NuxtLink>
      <span class="text-sm opacity-80">Administración</span>
    </header>

    <div class="flex flex-1 overflow-hidden">
      <!-- Sidebar -->
      <aside
        class="bg-white border-r border-gray-200 w-64 p-4 hidden md:block md:relative z-10"
        :class="{ 'block absolute top-0 left-0 h-full shadow-lg': menuOpen }"
      >
        <h2 class="text-lg font-semibold mb-4">Menú</h2>
        <ul class="space-y-3">
          <li><NuxtLink to="/solicitudes" class="text-gray-700 hover:text-blue-600">Solicitudes</NuxtLink></li>
          <li><span class="text-blue-600 font-bold">Administración</span></li>
        </ul>
        <div class="absolute bottom-4 left-4 text-gray-500 text-sm">
          <i class="fas fa-user-shield mr-2"></i> Área admin
        </div>
      </aside>

      <!-- Main -->
      <main class="flex-1 p-4 md:p-6 overflow-y-auto">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <h2 class="text-xl md:text-2xl font-bold">Usuarios</h2>
          <div class="text-sm text-gray-500">Solo para administradores</div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Create user -->
          <section class="bg-white border border-gray-200 rounded-2xl shadow p-4 lg:col-span-1">
            <h3 class="text-lg font-semibold mb-4">Crear usuario</h3>
            <form @submit.prevent="createUser" class="space-y-3">
              <div>
                <label class="block text-sm mb-1">Nombre</label>
                <input v-model.trim="form.displayName" type="text" required class="w-full border rounded px-3 py-2 shadow-sm" />
              </div>
              <div>
                <label class="block text-sm mb-1">E-mail</label>
                <input v-model.trim="form.email" type="email" required class="w-full border rounded px-3 py-2 shadow-sm" />
              </div>
              <div>
                <label class="block text-sm mb-1">Apartamento</label>
                <input v-model.trim="form.apartment" type="text" required class="w-full border rounded px-3 py-2 shadow-sm" />
              </div>
              <div>
                <label class="block text-sm mb-1">Rol</label>
                <select v-model="form.role" class="w-full border rounded px-3 py-2 shadow-sm">
                  <option v-for="r in roleOptions" :key="r.value" :value="r.value">{{ r.label }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm mb-1">Comunidad</label>
                <input v-model.trim="form.communityId" type="text" required class="w-full border rounded px-3 py-2 shadow-sm" />
              </div>

              <button :disabled="creating"
                      class="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm transition disabled:opacity-60">
                {{ creating ? 'Creando…' : 'Crear' }}
              </button>

              <p v-if="createMsg" :class="['text-sm mt-2', createOk ? 'text-emerald-600' : 'text-red-600']">
                {{ createMsg }}
              </p>
            </form>
          </section>

          <!-- Users list -->
          <section class="bg-white border border-gray-200 rounded-2xl shadow p-4 lg:col-span-2">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <h3 class="text-lg font-semibold">Lista</h3>
              <div class="flex gap-2">
                <input v-model.trim="search" type="text" placeholder="Buscar por nombre, email o apt."
                       class="border border-gray-300 rounded px-3 py-2 w-full sm:w-72 shadow-sm" />
                <button @click="reload" class="px-3 py-2 border rounded hover:bg-gray-50">
                  <i class="fas fa-rotate-right"></i>
                </button>
              </div>
            </div>

            <div v-if="loading" class="text-gray-500 text-sm">Cargando usuarios…</div>

            <div v-else>
              <div class="overflow-x-auto">
                <table class="min-w-full text-sm">
                  <thead>
                    <tr class="text-left border-b">
                      <th class="py-2 pr-4">Nombre</th>
                      <th class="py-2 pr-4">E-mail</th>
                      <th class="py-2 pr-4">Apto</th>
                      <th class="py-2 pr-4">Rol</th>
                      <th class="py-2 pr-4">Activo</th>
                      <th class="py-2 pr-2 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="u in filtered" :key="u.id" class="border-b last:border-0">
                      <td class="py-2 pr-4">{{ u.displayName || '—' }}</td>
                      <td class="py-2 pr-4">{{ u.email }}</td>
                      <td class="py-2 pr-4">{{ u.apartment || '—' }}</td>
                      <td class="py-2 pr-4">
                        <span class="px-2 py-0.5 rounded text-xs"
                          :class="badgeClass(u.role)">
                          {{ u.role }}
                        </span>
                      </td>
                      <td class="py-2 pr-4">
                        <label class="inline-flex items-center gap-2 cursor-pointer select-none">
                          <input type="checkbox" class="sr-only" :checked="u.active" @change="toggleActive(u)" />
                          <span class="w-10 h-6 rounded-full transition"
                                :class="u.active ? 'bg-emerald-500' : 'bg-gray-300'"></span>
                        </label>
                      </td>
                      <td class="py-2 pr-2 text-right">
                        <button class="px-2 py-1 rounded hover:bg-gray-100" @click="openEdit(u)">
                          <i class="fas fa-pen"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p v-if="!filtered.length" class="text-center text-gray-500 mt-6">No hay usuarios.</p>
            </div>
          </section>
        </div>
      </main>
    </div>

    <!-- Footer -->
    <footer class="bg-gray-800 text-white text-center p-4 text-sm">
      © 2025 Comunidad Haciendo del Mar
    </footer>

    <!-- Edit modal -->
    <div v-if="editOpen" class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div class="bg-white w-full max-w-lg rounded-2xl shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold">Editar usuario</h3>
          <button @click="editOpen = false" class="text-gray-500 hover:text-gray-700">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <form @submit.prevent="saveEdit" class="space-y-3">
          <div>
            <label class="block text-sm mb-1">Nombre</label>
            <input v-model.trim="editForm.displayName" type="text" class="w-full border rounded px-3 py-2 shadow-sm" />
          </div>
          <div>
            <label class="block text-sm mb-1">E-mail</label>
            <input v-model.trim="editForm.email" type="email" class="w-full border rounded px-3 py-2 shadow-sm" />
          </div>
          <div>
            <label class="block text-sm mb-1">Apartamento</label>
            <input v-model.trim="editForm.apartment" type="text" class="w-full border rounded px-3 py-2 shadow-sm" />
          </div>
          <div>
            <label class="block text-sm mb-1">Rol</label>
            <select v-model="editForm.role" class="w-full border rounded px-3 py-2 shadow-sm">
              <option v-for="r in roleOptions" :key="r.value" :value="r.value">{{ r.label }}</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <input id="act" type="checkbox" v-model="editForm.active" />
            <label for="act" class="text-sm">Activo</label>
          </div>

          <div class="flex gap-2 justify-end pt-2">
            <button type="button" @click="editOpen = false" class="px-4 py-2 border rounded">Cancelar</button>
            <button :disabled="saving" class="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60">
              {{ saving ? 'Guardando…' : 'Guardar' }}
            </button>
          </div>

          <p v-if="editMsg" :class="['text-sm mt-2', editOk ? 'text-emerald-600' : 'text-red-600']">
            {{ editMsg }}
          </p>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

/** серверная модель */
type ServerUser = {
  id: string
  communityId: string
  displayName: string
  email: string
  apartment?: string
  avatarUrl?: string
  role: 'OWNER' | 'MANAGER' | 'ADMIN' | 'RESIDENT' | string
  createdBy?: string
  createdAt?: string
  active: boolean
}

/** UI модель (почти 1-в-1) */
type UiUser = ServerUser

const menuOpen = ref(false)

// guard по роли из твоего плагина
const idToken = useState<string | null>('idToken')
const sessionRole = useState<string | null>('role') // ожидаем 'admin'
const { $api } = useNuxtApp()

// дефолтная комьюнити из конфигурации (если нужна при создании)
const communityIdDefault = useRuntimeConfig().public.communityId || 'community-123'

const roleOptions = [
  { value: 'OWNER', label: 'Proprietario' },
  { value: 'TENANT', label: 'Inquilino' },
  { value: 'PRESIDENT', label: 'Presidente' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'ROOT', label: 'Root' }
]  

// --- создание
const form = ref<{ displayName: string; email: string; apartment: string; role: string; communityId: string }>({
  displayName: '', email: '', apartment: '', role: 'RESIDENT', communityId: communityIdDefault
})
const creating = ref(false)
const createMsg = ref<string | null>(null)
const createOk = ref(false)

// --- список/поиск
const users = ref<UiUser[]>([])
const loading = ref(false)
const search = ref('')

// --- редактирование
const editOpen = ref(false)
const editForm = ref<UiUser | null>(null)
const saving = ref(false)
const editMsg = ref<string | null>(null)
const editOk = ref(false)

// badge цветов по роли
const badgeClass = (role: string) => {
  if (role === 'ADMIN') return 'bg-purple-100 text-purple-700'
  if (role === 'MANAGER') return 'bg-amber-100 text-amber-700'
  if (role === 'OWNER') return 'bg-teal-100 text-teal-700'
  return 'bg-gray-100 text-gray-700'
}

const filtered = computed(() => {
  const q = search.value.toLowerCase().trim()
  if (!q) return users.value
  return users.value.filter(u =>
    (u.displayName || '').toLowerCase().includes(q) ||
    (u.email || '').toLowerCase().includes(q) ||
    (u.apartment || '').toLowerCase().includes(q)
  )
})

const ensureAdmin = () => {
  //if (!idToken.value) return navigateTo('/login')
  //if (sessionRole.value !== 'admin') return navigateTo('/')
}

watch([idToken, sessionRole], () => {
  if (idToken.value && sessionRole.value) {
    if (sessionRole.value !== 'admin') navigateTo('/')
    else if (!users.value.length) reload()
  }
}, { immediate: true })

const reload = async () => {
  ensureAdmin()
  loading.value = true
  try {
    // ← ТВОЙ вызов получения списка пользователей
    const list = await $api<ServerUser[]>('/users?communityId=community-123')
    // маппить почти не нужно, просто сохраняем
    users.value = list
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[admin] load users failed', e)
  } finally {
    loading.value = false
  }
}

const createUser = async () => {
  ensureAdmin()
  createMsg.value = null
  createOk.value = false
  creating.value = true
  try {
    // ожидаемый формат у бэка: те же имена полей
    await $api('/users', { method: 'POST', body: form.value })
    createOk.value = true
    createMsg.value = 'Usuario creado'
    form.value = { displayName: '', email: '', apartment: '', role: 'RESIDENT', communityId: communityIdDefault }
    await reload()
  } catch (e) {
    createOk.value = false
    createMsg.value = 'No se pudo crear usuario'
  } finally {
    creating.value = false
  }
}

const openEdit = (u: UiUser) => {
  editMsg.value = null
  editOk.value = false
  editForm.value = { ...u }
  editOpen.value = true
}

const saveEdit = async () => {
  if (!editForm.value) return
  //ensureAdmin()
  saving.value = true
  editMsg.value = null
  editOk.value = false
  try {
    const body = {
      displayName: editForm.value.displayName,
      email: editForm.value.email,
      apartment: editForm.value.apartment ?? '',
      role: editForm.value.role,
      active: editForm.value.active
    }
    await $api(`/users/${editForm.value.id}`, { method: 'PATCH', body })
    // локально обновим
    const i = users.value.findIndex(u => u.id === editForm.value!.id)
    if (i === -1) return

    const patch = {
    displayName: editForm.value!.displayName,
    email:       editForm.value!.email,
    apartment:   editForm.value!.apartment ?? '',
    role:        editForm.value!.role,
    active:      editForm.value!.active
    }

users.value.splice(i, 1, { ...users.value[i]!, ...patch }) 
    editOk.value = true
    editMsg.value = 'Guardado'
    setTimeout(() => { editOpen.value = false }, 400)
  } catch {
    editOk.value = false
    editMsg.value = 'No se pudo guardar'
  } finally {
    saving.value = false
  }
}

const toggleActive = async (u: UiUser) => {
  ensureAdmin()
  const next = !u.active
  try {
    await $api(`/users/${u.id}`, { method: 'PATCH', body: { active: next } })
    u.active = next
  } catch {
    // eslint-disable-next-line no-console
    console.warn('[admin] toggle active failed')
  }
}
</script>
