import { resolve } from 'path'

const isDev = process.env.NODE_ENV !== 'production'

export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: '2025-12-22',
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
  css: [
    resolve(__dirname, 'assets/css/tailwind.css'),
    '@fortawesome/fontawesome-free/css/all.css'
  ],
  runtimeConfig: {
    public: {
      fbApiKey:     process.env.NUXT_PUBLIC_FB_API_KEY  || '',
      fbAuthDomain: process.env.NUXT_PUBLIC_FB_AUTH_DOMAIN || '',
      fbProjectId:  process.env.NUXT_PUBLIC_FB_PROJECT_ID || '',
      apiBase:      process.env.NUXT_PUBLIC_API_BASE || '/api'
    }
  },
  
  nitro: {
    preset: 'static',
    
    // Dev-only proxy: forwards /api/* to local BFF (DX, not production-grade)
    ...(isDev
    ? {
        devProxy: {
          '/api': {
            target: 'http://localhost:8080',
            changeOrigin: true,
            prependPath: false
          }
        }
      }
    : {})
  },

  // Production routing: keep /api/* as frontend contract, forward to BFF
  // Not reachable in dev due the devProxy above
  routeRules: {
    '/': { redirect: { to: '/solicitudes', statusCode: 302 } },
    '/api/**': {
      proxy: { to: (process.env.BFF_ORIGIN) + '/**' }
    }
  },
  sourcemap: { client: true, server: false }
})
