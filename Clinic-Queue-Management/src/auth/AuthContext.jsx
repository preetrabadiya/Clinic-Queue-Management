import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiLogin } from '../lib/cmsApi.js'
import { clearSession, loadSession, saveSession } from '../lib/session.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const s = loadSession()
    if (s?.token && s?.user) {
      setToken(s.token)
      setUser(s.user)
    }
  }, [])

  const login = async (email, password) => {
    const res = await apiLogin({ email, password })
    setToken(res.token)
    setUser(res.user)
    saveSession(res.token, res.user)
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    clearSession()
  }

  const value = {
    token,
    user,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

