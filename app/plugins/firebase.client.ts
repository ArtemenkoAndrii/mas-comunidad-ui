import { initializeApp } from 'firebase/app'
import { getAuth, setPersistence, inMemoryPersistence, onIdTokenChanged, getIdTokenResult } from 'firebase/auth'

export default defineNuxtPlugin(async () => {
  const cfg = useRuntimeConfig().public

  const app = initializeApp({
    apiKey: cfg.fbApiKey,
    authDomain: cfg.fbAuthDomain,
    projectId: cfg.fbProjectId
  })

  const auth = getAuth(app)
  await setPersistence(auth, inMemoryPersistence)

  const idToken = useState<string | null>('idToken', () => null)
  const role    = useState<string | null>('role',    () => null)

  onIdTokenChanged(auth, async (user) => {
    if (!user) { idToken.value = null; role.value = null; return }
    idToken.value = await user.getIdToken(true)
    const res = await getIdTokenResult(user, true)
    role.value = (res.claims as any).role ?? null
  })

  return { provide: { auth } }
})
