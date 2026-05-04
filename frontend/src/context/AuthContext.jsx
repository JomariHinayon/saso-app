import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '@/api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined = loading, null = not logged in

  useEffect(() => {
    api.get('/auth/me/')
      .then(setUser)
      .catch(() => setUser(null))
  }, [])

  // listen for 401 from any API call
  useEffect(() => {
    const handler = () => setUser(null)
    window.addEventListener('auth:unauthorized', handler)
    return () => window.removeEventListener('auth:unauthorized', handler)
  }, [])

  const login = async (username, password) => {
    const data = await api.post('/auth/login/', { username, password })
    setUser(data)
    return data
  }

  const logout = async () => {
    await api.post('/auth/logout/', {}).catch(() => {})
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
