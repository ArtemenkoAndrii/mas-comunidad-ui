export default defineNuxtPlugin(() => {
  const idToken = useState<string | null>('idToken')

  const api = $fetch.create({
    baseURL: '/api',
    onRequest({ options }) {
      const headers = new Headers(options.headers as HeadersInit)

      if (process.server) {
        const reqHeaders = useRequestHeaders(['cookie'])
        if (reqHeaders.cookie) headers.set('cookie', reqHeaders.cookie)
        options.credentials = 'include'
      }

      if (process.client) {
        if (!headers.has('authorization') && idToken.value) {
          headers.set('Authorization', `Bearer ${idToken.value}`)
        }
      }

      options.headers = headers
    }
  })

  return { provide: { api } }
})
