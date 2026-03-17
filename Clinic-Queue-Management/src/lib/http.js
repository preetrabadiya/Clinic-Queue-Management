import axios from 'axios'
import { loadSession } from './session.js'

export const http = axios.create({
  baseURL: 'https://cmsback.sampaarsh.cloud',
})

http.interceptors.request.use((config) => {
  const s = loadSession()
  if (s?.token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${s.token}`
  }
  return config
})

