import api from './client'

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export async function register({ fullName, email, password }) {
  const { data } = await api.post('/auth/register', { fullName, email, password })
  return data
}

export async function changePassword({ currentPassword, newPassword }) {
  await api.patch('/auth/changePassword', { currentPassword, newPassword })
}
