import api from './client'

export async function getMyTrips() {
  const { data } = await api.get('/api/trips')
  return data
}

export async function getTrip(tripId) {
  const { data } = await api.get(`/api/trips/${tripId}`)
  return data
}

export async function createTrip(payload) {
  const { data } = await api.post('/api/trips', payload)
  return data
}

export async function updateTrip(tripId, payload) {
  const { data } = await api.patch(`/api/trips/${tripId}`, payload)
  return data
}

export async function deleteTrip(tripId) {
  await api.delete(`/api/trips/${tripId}`)
}

export async function getTripMembers(tripId) {
  const { data } = await api.get(`/api/trips/${tripId}/members`)
  return data
}

export async function updateMemberRole(tripId, userId, role) {
  const { data } = await api.patch(`/api/trips/${tripId}/${userId}`, { role })
  return data
}

export async function removeMember(tripId, userId) {
  await api.delete(`/api/trips/${tripId}/${userId}`)
}
