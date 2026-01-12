<template>
  <!-- только контент внутри <slot/> лэйаута -->
  <main class="flex-1 flex items-center justify-center p-4 md:p-6">
    <div class="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow p-6">
      <h1 class="text-xl md:text-2xl font-bold mb-1">Iniciar sesión</h1>
      <p class="text-gray-500 text-sm mb-6">
        La creación de cuentas está deshabilitada. Pide acceso al administrador.
      </p>

      <form @submit.prevent="onSubmit" class="space-y-4">
        <!-- Email -->
        <div>
          <label for="email" class="block text-sm mb-1">E-mail</label>
          <div class="relative">
            <i class="fas fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              autocomplete="username"
              class="w-full border border-gray-300 rounded px-3 py-2 pl-10 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="tu@correo.com"
            />
          </div>
        </div>

        <!-- Password -->
        <div>
          <label for="password" class="block text-sm mb-1">Contraseña</label>
          <div class="relative">
            <i class="fas fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              id="password"
              :type="showPassword ? 'text' : 'password'"
              v-model="password"
              required
              autocomplete="current-password"
              class="w-full border border-gray-300 rounded px-3 py-2 pl-10 pr-10 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
              @click="showPassword = !showPassword"
              :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            >
              <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
        </div>

        <!-- Actions -->
        <button
          :disabled="loading"
          class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-md text-sm transition"
        >
          {{ loading ? 'Entrando…' : 'Entrar' }}
        </button>

        <div class="flex items-center justify-between text-sm">
          <button type="button" class="underline hover:opacity-80" @click="resetPassword">
            ¿Olvidaste tu contraseña?
          </button>
          <NuxtLink to="/" class="text-gray-500 hover:text-gray-700">Volver</NuxtLink>
        </div>
      </form>

      <!-- Error / Info -->
      <p v-if="errorMsg" class="mt-4 text-sm text-red-600">{{ errorMsg }}</p>
      <p v-else-if="infoMsg" class="mt-4 text-sm text-emerald-600">{{ infoMsg }}</p>

      <!-- Debug pequeño (opcional): роль -->
      <div v-if="role" class="mt-4 text-xs text-gray-500">
        Rol: <b>{{ role }}</b>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { signInWithEmailAndPassword, sendPasswordResetEmail, getIdToken } from 'firebase/auth'

definePageMeta({ layout: 'auth' })

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMsg = ref<string | null>(null)
const infoMsg = ref<string | null>(null)

const { $auth } = useNuxtApp()

// из плагина firebase.client.ts
const idToken = useState<string | null>('idToken')
const role = useState<string | null>('role')

// если уже авторизован — уводим на главную
watch(idToken, (t) => { if (t) navigateTo('/') }, { immediate: true })

const onSubmit = async () => {
  errorMsg.value = null
  infoMsg.value = null
  loading.value = true
  try {
    const cred = await signInWithEmailAndPassword($auth, email.value, password.value)
    const token = await getIdToken(cred.user, true)
    // const { public: { apiBase } } = useRuntimeConfig()

    // await $fetch(`${apiBase}/auth/login`, {
    //   method: 'POST',
    //   headers: {
    //     Authorization: `Bearer ${token}`
    //   },
    //   credentials: 'include'
    // })

    const { $api } = useNuxtApp()
    await $api('/auth/login', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })

    await navigateTo('/')
  } catch (e: any) {
    if (e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password') {
      errorMsg.value = 'E-mail o contraseña incorrectos'
    } else if (e.code === 'auth/user-disabled') {
      errorMsg.value = 'Tu cuenta está desactivada'
    } else if (e.code === 'auth/user-not-found') {
      errorMsg.value = 'Usuario no encontrado'
    } else {
      errorMsg.value = 'No se pudo iniciar sesión'
    }
  } finally {
    loading.value = false
  }
}

const resetPassword = async () => {
  errorMsg.value = null
  infoMsg.value = null
  if (!email.value) {
    errorMsg.value = 'Indica tu e-mail para recuperar la contraseña'
    return
  }
  try {
    await sendPasswordResetEmail($auth, email.value)
    infoMsg.value = 'Te hemos enviado un correo para restablecer la contraseña'
  } catch {
    errorMsg.value = 'No se pudo enviar el correo de recuperación'
  }
}
</script>
