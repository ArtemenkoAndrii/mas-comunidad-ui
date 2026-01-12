export default defineNuxtRouteMiddleware(async (to) => {
  const publicPaths = new Set(['/login', '/robots.txt', '/favicon.ico'])
  if (publicPaths.has(to.path)) return

  const authStore = useAuthStore()
  const { $api } = useNuxtApp()

  const guestSession = to.query.guest

  //if (authStore.loaded) return

  try {   
    const auth = await $api<AuthInfo>('auth/me', {
      method: 'GET',
      credentials: 'include',
      query: guestSession
        ? { guest: guestSession }
        : undefined
    })

    authStore.setAuth(auth)
  } catch (err: any) {
    // 401 → не user и не guest
    authStore.clear()

    const back = to.fullPath
      ? `?redirect=${encodeURIComponent(to.fullPath)}`
      : ''

    return navigateTo(`/login${back}`)
  }
})
