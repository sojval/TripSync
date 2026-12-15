import api from './client'

export async function inviteMember(tripId, payload) {
  const { data } = await api.post(`/api/trips/${tripId}/invitations`, payload)
  return data
}

export async function acceptInvitation(tripId, token) {
  const { data } = await api.post(
    `/api/trips/${tripId}/invitations/accept`,
    null,
    { params: { token } },
  )
  return data
}

export async function rejectInvitation(tripId, token) {
  const { data } = await api.post(
    `/api/trips/${tripId}/invitations/reject`,
    null,
    { params: { token } },
  )
  return data
}
