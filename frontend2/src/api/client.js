import axios from 'axios'
import { clearAuth, getToken } from '../utils/storage'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
})

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register']

api.interceptors.request.use((config) => {
  const url = config.url || ''
  const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => url.includes(path))

  if (!isPublicAuth) {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => url.includes(path))

    if (status === 401 && !isPublicAuth) {
      clearAuth()
      if (
        !window.location.pathname.startsWith('/login') &&
        !window.location.pathname.startsWith('/register')
      ) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data
  if (!data) return error?.message || fallback

  if (typeof data === 'string') return data

  const fieldErrors = data.validationErrors
  if (fieldErrors && typeof fieldErrors === 'object') {
    const messages = Object.values(fieldErrors).filter(Boolean)
    if (messages.length) return messages.join('. ')
  }

  if (Array.isArray(data.errors) && data.errors.length) {
    return data.errors
      .map((item) => item.defaultMessage || item.message || String(item))
      .join('. ')
  }

  if (data.message && data.message !== 'Please correct the request field') {
    return data.message
  }

  if (data.error) return data.error
  if (data.message) return data.message

  return fallback
}

export default api
