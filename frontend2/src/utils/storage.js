const TOKEN_KEY = 'tripsync_token'
const EMAIL_KEY = 'tripsync_email'
const NAME_KEY = 'tripsync_name'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getEmail() {
  return localStorage.getItem(EMAIL_KEY)
}

export function getDisplayName() {
  return localStorage.getItem(NAME_KEY)
}

export function saveAuth({ token, email, name }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(EMAIL_KEY, email)
  if (name) localStorage.setItem(NAME_KEY, name)
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(EMAIL_KEY)
  localStorage.removeItem(NAME_KEY)
}

export function isAuthenticated() {
  return Boolean(getToken())
}
