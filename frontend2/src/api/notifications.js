import api from './client'

export async function getNotifications() {
  const { data } = await api.get('/api/notification')
  return data
}

export async function markNotificationRead(notificationId) {
  const { data } = await api.patch(`/api/notification/${notificationId}/read`)
  return data
}

export async function acceptInvitationFromNotification(notificationId) {
  const { data } = await api.post(`/api/notification/${notificationId}/accept`)
  return data
}

export async function rejectInvitationFromNotification(notificationId) {
  const { data } = await api.post(`/api/notification/${notificationId}/reject`)
  return data
}
