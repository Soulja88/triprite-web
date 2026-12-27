import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, post, ApiError } from './api.js'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

// Knows who is signed in. The session lives in an HttpOnly cookie, so this only asks the server "who am I?".
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  const refresh = useCallback(async () => {
    try { setUser((await api('/v1/session')).user) } catch (e) {
      if (!(e instanceof ApiError) || e.status === 401) setUser(null)
    } finally { setReady(true) }
  }, [])
  useEffect(() => { refresh() }, [refresh])

  const value = useMemo(() => ({
    user, ready, refresh,
    signOut: async () => { try { await post('/v1/auth/signout') } catch { /* cookie is cleared by the server when it can */ } setUser(null) },
    setUser,
  }), [user, ready, refresh])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
