const KEY = 'cms.session.v1'

export function saveSession(token, user) {
  localStorage.setItem(KEY, JSON.stringify({ token, user }))
}

export function loadSession() {
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(KEY)
}

