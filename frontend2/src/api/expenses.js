import api from './client'

export async function createExpense(tripId, payload) {
  await api.post(`/api/trips/${tripId}/expenses`, payload)
}

export async function getBalances(tripId) {
  const { data } = await api.get(`/api/trips/${tripId}/balances`)
  return data
}

export async function createSettlement(tripId, payload) {
  await api.post(`/settlement/${tripId}`, payload)
}
