import { defineStore } from 'pinia'

export type AuthInfo = {
  authenticated: boolean
  principalId?: string
  principalName?: string
  communityId?: string
  communityName?: string
  roles: string[]
  permissions: string[]
}

export const useAuthStore = defineStore('auth', {
  state: (): {
    loaded: boolean
    auth: AuthInfo | null
  } => ({
    loaded: false,
    auth: null
  }),

  getters: {
    isAuthenticated: (s) => s.auth?.authenticated === true,
    isGuest: (s) => s.auth?.roles.includes('GUEST') === true,

    user: (s) =>
      s.auth && s.auth.principalId
        ? {
            id: s.auth.principalId,
            name: s.auth.principalName ?? 'Unknown'
          }
        : null,

    community: (s) =>
      s.auth && s.auth.communityId
        ? {
            id: s.auth.communityId,
            name: s.auth.communityName ?? ''
          }
        : null,

    hasPermission: (s) => (perm: string) =>
      s.auth?.permissions?.includes(perm) === true
  },

  actions: {
    setAuth(auth: AuthInfo) {
      this.auth = auth
      this.loaded = true
    },
    clear() {
      this.auth = null
      this.loaded = true
    }
  }
})
